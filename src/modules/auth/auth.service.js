import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { query } from '../../config/database.js';
import { registrarAuditoria, enmascararEmail } from '../../utils/auditLog.js';
import { evaluarUbicacionNueva, registrarFalloLogin } from '../../utils/alertasSeguridad.js';
import { notifyNuevoInicioSesion } from '../../utils/mailer.js';
import { notificacionHabilitada } from '../../utils/configFlags.js';
import logger from '../../utils/logger.js';
import { permisosDeAdmin } from '../admin/modulos.service.js';
import { getRequire2faAdmins } from '../../config/dynamicConfig.js';
import { invalidarAccesoDeUsuario } from '../../utils/tokenBlacklist.js';

const SALT_ROUNDS = 12;

function signToken(payload, expiresIn) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: expiresIn ?? process.env.JWT_EXPIRES_IN ?? '15m',
  });
}

export function generateSecureToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Tokens se almacenan como SHA-256 para que una brecha de BD no permita usarlos directamente.
// El valor original solo existe en el email enviado al usuario. Exportado porque
// oauth.service.js reutiliza el mismo mecanismo para su propia verificación de correo
// (ver findOrCreateUser) en vez de duplicar la lógica de hashing.
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const REFRESH_EXPIRES_DAYS = parseInt(process.env.JWT_REFRESH_EXPIRES_DAYS ?? '30', 10);
const ACCESS_EXPIRES        = process.env.JWT_EXPIRES_IN ?? '15m';

// Emite access token (corto) + refresh token (largo), persiste el refresh en BD.
export async function issueTokenPair(user, { ip, userAgent } = {}) {
  const accessToken  = signToken({ id: user.id, email: user.email, rol: user.rol, scope: 'access' }, ACCESS_EXPIRES);
  const refreshToken = generateSecureToken();
  const tokenHash    = crypto.createHash('sha256').update(refreshToken).digest('hex');
  const expiraEn     = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 86_400_000);

  await query(
    `INSERT INTO refresh_tokens (token_hash, usuario_id, expira_en, ip, user_agent)
     VALUES ($1, $2, $3, $4, $5)`,
    [tokenHash, user.id, expiraEn, ip ?? null, userAgent ?? null]
  );

  return { accessToken, refreshToken };
}

// Ventana de gracia para reuso de un token recién rotado — una segunda petición
// que llega casi al mismo tiempo que la primera (doble clic, reintento de red
// del navegador, dos pestañas abiertas) no es robo, es una carrera benigna del
// mismo cliente legítimo. Solo un reuso mucho después de la rotación es sospechoso.
const REUSE_GRACE_MS = 15_000;

// ─── Refresh token — renueva el par con rotación atómica ─────────────────────
export async function refreshTokens(rawToken, { ip, userAgent } = {}) {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  // El UPDATE atómico con WHERE revocado=false y expira_en>NOW() garantiza
  // que solo un proceso puede usar el token — si dos requests llegan al
  // mismo tiempo, solo uno obtiene filas en el RETURNING.
  const { rows } = await query(
    `UPDATE refresh_tokens rt
     SET    revocado = true, revocado_en = NOW()
     FROM   usuarios u
     WHERE  rt.token_hash  = $1
       AND  rt.revocado    = false
       AND  rt.expira_en   > NOW()
       AND  u.id           = rt.usuario_id
       AND  u.activo       = true
     RETURNING rt.id, rt.usuario_id,
               u.id AS uid, u.email, u.rol`,
    [tokenHash]
  );

  if (!rows[0]) {
    // Token inválido/ya-usado puede indicar robo. Buscamos si el token
    // existía pero estaba revocado — si es así, invalidamos
    // TODA la familia de tokens del usuario (evicción total del posible atacante),
    // salvo que la revocación haya ocurrido hace muy poco (ventana de gracia):
    // ahí es casi seguro una carrera del propio cliente, no un atacante.
    const { rows: stolen } = await query(
      `SELECT usuario_id, revocado_en FROM refresh_tokens WHERE token_hash = $1 AND revocado = true`,
      [tokenHash]
    );
    if (stolen[0]) {
      const revocadoHaceMs = stolen[0].revocado_en ? Date.now() - new Date(stolen[0].revocado_en).getTime() : Infinity;
      if (revocadoHaceMs > REUSE_GRACE_MS) {
        await revokeAllRefreshTokens(stolen[0].usuario_id);
        registrarAuditoria({
          accion:      'refresh_token_reuse',
          modulo:      'auth',
          resultado:   'fallo',
          entidadId:   stolen[0].usuario_id,
          descripcion: 'Refresh token reutilizado fuera de la ventana de gracia — posible robo de token. Sesiones revocadas.',
          ip:          ip ?? null,
          userAgent,
        });
      } else {
        // Dentro de la ventana de gracia no se revoca la familia (sería
        // expulsar al propio cliente legítimo por una carrera benigna),
        // pero SIEMPRE queda un rastro de severidad menor -- antes esto no
        // dejaba ninguna señal, indistinguible de un doble-submit normal
        // incluso para quien audite después. Ver audit finding
        // refresh-token-reuse-grace-window-race.
        registrarAuditoria({
          accion:      'refresh_token_reuse_grace_window',
          modulo:      'auth',
          entidadId:   stolen[0].usuario_id,
          descripcion: `Refresh token reutilizado ${revocadoHaceMs}ms después de su rotación (dentro de la ventana de gracia de ${REUSE_GRACE_MS}ms) — tratado como carrera benigna, sin revocar la familia. Revisar si se repite.`,
          ip:          ip ?? null,
          userAgent,
        });
      }
    }
    throw Object.assign(new Error('Refresh token inválido, expirado o ya usado'), { status: 401 });
  }

  const user = { id: rows[0].uid, email: rows[0].email, rol: rows[0].rol };
  return issueTokenPair(user, { ip, userAgent });
}

// Cierra todas las sesiones de un usuario (logout total): revoca sus refresh tokens e invalida los tokens de acceso
// que tenga en circulación, para que una contraseña cambiada o una cuenta desactivada surtan efecto al instante.
export async function revokeAllRefreshTokens(userId) {
  await query(
    'UPDATE refresh_tokens SET revocado = true, revocado_en = NOW() WHERE usuario_id = $1 AND revocado = false',
    [userId]
  );
  await invalidarAccesoDeUsuario(userId);
}

// ─── Login institucional / externo ────────────────────────────────────────────
const MAX_INTENTOS = 5;
const LOCKOUT_MINS = 15;

// Hash dummy precalculado — previene timing attack: si el email no existe,
// bcrypt.compare() corre igualmente para que el tiempo de respuesta sea indistinguible.
const DUMMY_HASH = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj0D4U0W5mFS';

// Único mensaje para cuenta inexistente, contraseña incorrecta y cuenta sin contraseña propia (OAuth).
export const MENSAJE_CREDENCIALES = 'Credenciales incorrectas. Si creaste tu cuenta con Google o Microsoft, usa ese botón.';

export async function login(email, password, ip, userAgent) {
  const { rows } = await query(
    `SELECT id, nombre, email, password_hash, rol, activo, email_verified,
            intentos_fallidos, bloqueado_hasta, password_changed_at, creado_en,
            institucion, tipo_acceso, avatar_url, totp_enabled
     FROM usuarios WHERE email = $1`,
    [email.toLowerCase()]
  );

  const user = rows[0];
  if (!user) {
    // Comparación dummy para igualar tiempo de respuesta con cuentas inexistentes
    await bcrypt.compare(password, DUMMY_HASH);
    // Sin await: el tiempo de respuesta debe seguir igualando al de una cuenta existente.
    registrarAuditoria({
      accion: 'login_failed', modulo: 'auth', resultado: 'fallo',
      descripcion: `Login fallido — cuenta inexistente (${enmascararEmail(email)})`,
      ip, userAgent,
    });
    registrarFalloLogin(ip);
    throw Object.assign(new Error(MENSAJE_CREDENCIALES), { status: 401 });
  }

  // Cuenta creada vía OAuth (ver src/modules/oauth/) — no tiene contraseña propia. Misma respuesta que una cuenta
  // inexistente o una contraseña incorrecta (si no, el mensaje delataría qué correos existen y con qué proveedor): la pista
  // para quien se registró con Google o Microsoft va en el mensaje común.
  if (!user.password_hash) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw Object.assign(new Error(MENSAJE_CREDENCIALES), { status: 401 });
  }

  // Bloqueo temporal: misma respuesta y mismo coste que una cuenta inexistente, para no delatar qué correos existen.
  if (user.bloqueado_hasta && new Date() < new Date(user.bloqueado_hasta)) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw Object.assign(new Error(MENSAJE_CREDENCIALES), { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password_hash);

  if (!valid) {
    // UPDATE atómico: el incremento y el chequeo de umbral pasan en la misma
    // instrucción SQL. La versión anterior leía intentos_fallidos al inicio
    // de login() y escribía ese valor+1 en un UPDATE separado -- peticiones
    // paralelas leían el mismo valor obsoleto y cada una escribía el mismo
    // "+1", así que el contador nunca pasaba de 1 bajo una ráfaga paralela
    // (el rate limiter sigue siendo la otra capa, no reemplaza esto). Ver
    // audit finding login-lockout-counter-toctou-race.
    //
    // La primera versión de este fix tenía su propia carrera: la rama ELSE
    // limpiaba bloqueado_hasta a NULL sin condición. En una ráfaga de
    // intentos concurrentes que ya pasaron el chequeo previo a bcrypt (todos
    // leyeron bloqueado_hasta=NULL de la misma SELECT inicial), el UPDATE #5
    // bloqueaba la cuenta y reseteaba el contador a 0 -- pero el UPDATE #6,
    // ya en cola, veía ese 0 recién puesto, su propio "+1" no llegaba al
    // umbral, y su rama ELSE volvía a poner bloqueado_hasta en NULL,
    // desbloqueando la cuenta que el intento anterior acababa de bloquear.
    // Por eso ahora cada CASE primero pregunta si YA hay un bloqueo vigente
    // y, si es así, no toca ni el contador ni la fecha -- un bloqueo activo
    // nunca lo limpia un intento fallido concurrente, solo su propio
    // vencimiento natural.
    const { rows: actualizado } = await query(
      `UPDATE usuarios
       SET intentos_fallidos = CASE
             WHEN bloqueado_hasta IS NOT NULL AND bloqueado_hasta > NOW() THEN intentos_fallidos
             WHEN intentos_fallidos + 1 >= $2 THEN 0
             ELSE intentos_fallidos + 1
           END,
           bloqueado_hasta = CASE
             WHEN bloqueado_hasta IS NOT NULL AND bloqueado_hasta > NOW() THEN bloqueado_hasta
             WHEN intentos_fallidos + 1 >= $2 THEN NOW() + ($3 * INTERVAL '1 minute')
             ELSE NULL
           END,
           actualizado_en = NOW()
       WHERE id = $1
       RETURNING intentos_fallidos, bloqueado_hasta`,
      [user.id, MAX_INTENTOS, LOCKOUT_MINS]
    );
    const bloquear       = Boolean(actualizado[0].bloqueado_hasta);
    const nuevosIntentos = actualizado[0].intentos_fallidos;
    registrarAuditoria({
      accion:      bloquear ? 'login_blocked' : 'login_failed',
      modulo:      'auth',
      resultado:   'fallo',
      entidadId:   user.id,
      descripcion: bloquear
        ? `Cuenta bloqueada ${LOCKOUT_MINS}min por ${MAX_INTENTOS} intentos fallidos — ${user.email}`
        : `Login fallido (intento ${nuevosIntentos}/${MAX_INTENTOS}) — ${user.email}`,
      usuarioId:   user.id,
      usuarioEmail: user.email,
      ip,
      userAgent,
    });
    registrarFalloLogin(ip);
    throw Object.assign(new Error(MENSAJE_CREDENCIALES), { status: 401 });
  }

  // Login exitoso — resetear contador de intentos y registrar último acceso. Con 2FA activo el contador NO se
  // reinicia aquí (si no, quien conoce la contraseña lo borraría entre intentos de código): lo limpia el 2FA.
  await query(
    `UPDATE usuarios
     SET intentos_fallidos = CASE WHEN $2 THEN intentos_fallidos ELSE 0 END,
         bloqueado_hasta   = CASE WHEN $2 THEN bloqueado_hasta ELSE NULL END,
         last_login_at = NOW()
     WHERE id = $1`,
    [user.id, Boolean(user.totp_enabled)]
  );

  if (!user.email_verified) {
    throw Object.assign(
      new Error('Debes verificar tu correo electrónico antes de ingresar. Revisa tu bandeja de entrada.'),
      { status: 403, code: 'EMAIL_NOT_VERIFIED' }
    );
  }

  if (!user.activo) {
    throw Object.assign(
      new Error('Tu cuenta está pendiente de aprobación. Recibirás un correo cuando sea activada.'),
      { status: 403, code: 'ACCOUNT_INACTIVE' }
    );
  }

  // Verificar si la contraseña expiró (solo roles institucionales)
  const EXPIRY_ROLES = ['admin_sig', 'investigador', 'tecnico', 'institucional'];
  if (EXPIRY_ROLES.includes(user.rol)) {
    const { rows: cfg } = await query(
      "SELECT valor FROM configuracion WHERE clave = 'passwordExpiryDays'", []
    );
    const expiryDays = parseInt(cfg[0]?.valor ?? '90', 10);
    const changedAt  = user.password_changed_at ?? user.creado_en;
    const expired    = new Date(changedAt) < new Date(Date.now() - expiryDays * 86_400_000);
    if (expired) {
      const expiredJti = generateSecureToken();
      // Almacenar jti en BD para invalidar el token una vez usado (previene replay)
      await query(
        'UPDATE usuarios SET expired_token_jti = $1 WHERE id = $2',
        [expiredJti, user.id]
      );
      const expiredToken = jwt.sign(
        { id: user.id, email: user.email, rol: user.rol, scope: 'password-change', jti: expiredJti },
        process.env.JWT_SECRET,
        { expiresIn: '15m', algorithm: 'HS256' }
      );
      return { passwordExpired: true, expiredToken };
    }
  }

  // Verificar si el usuario tiene 2FA activo
  const { rows: tfRows } = await query(
    'SELECT totp_enabled FROM usuarios WHERE id = $1', [user.id]
  );
  if (tfRows[0]?.totp_enabled) {
    // Emitir token temporal de scope '2fa' válido 15 minutos
    const twoFactorToken = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol, scope: '2fa' },
      process.env.JWT_SECRET,
      { expiresIn: '15m', algorithm: 'HS256' }
    );
    return { requiresTwoFactor: true, twoFactorToken };
  }

  const { accessToken, refreshToken } = await issueTokenPair(
    { id: user.id, email: user.email, rol: user.rol },
    { ip, userAgent }
  );

  cerrarLoginExitoso(user, { ip, userAgent, descripcion: `Login exitoso — ${user.email}` });

  return {
    token: accessToken,
    refreshToken,
    // Mismo shape que /auth/me (getProfile) — el frontend igual pide el perfil
    // completo tras el login vía refreshProfile(), pero se mantiene consistente
    // para no dejar una trampa a otros consumidores (apps móviles, integraciones).
    user: {
      id: user.id, nombre: user.nombre, email: user.email, rol: user.rol,
      institucion: user.institucion, tipo_acceso: user.tipo_acceso,
      avatar_url: user.avatar_url, twoFactorEnabled: user.totp_enabled,
    },
  };
}

// ─── Login visitante (acceso rápido sin credenciales) ─────────────────────────
export async function loginVisitante({ nombre: nombreCrudo, ip, userAgent }) {
  const nombre = typeof nombreCrudo === 'string' ? nombreCrudo.trim() || null : null;
  const { rows } = await query(
    `INSERT INTO visitantes (nombre, tipo, ip, user_agent)
     VALUES ($1, 'externo', $2, $3) RETURNING id`,
    [nombre, ip ?? null, userAgent ?? null]
  );

  const visitanteId = rows[0].id;

  const token = signToken(
    { visitanteId, rol: 'visitante', tipo: 'visitante' },
    '8h'
  );

  registrarAuditoria({
    accion: 'login_visitante',
    modulo: 'auth',
    entidadId: visitanteId,
    descripcion: `Acceso visitante${nombre ? ` — ${nombre}` : ' — anónimo'}`,
    ip,
    userAgent,
  });

  return {
    token,
    user: {
      id:     visitanteId,
      nombre: nombre ?? 'Visitante',
      email:  null,
      rol:    'visitante',
      tipo:   'visitante',
    },
  };
}

/** Nombre que el visitante dio al entrar (el token no lo lleva); null si entró sin nombre. */
export async function getNombreVisitante(visitanteId) {
  const { rows } = await query('SELECT nombre FROM visitantes WHERE id = $1', [visitanteId]);
  return rows[0]?.nombre ?? null;
}

// ─── Registro ─────────────────────────────────────────────────────────────────
// Normaliza el perfil declarado en el formulario — 'publico' es el valor por
// defecto para cualquier entrada no reconocida, nunca se asigna directo como
// rol (ver register()).
function perfilToRol(perfil) {
  if (perfil === 'investigador') return 'investigador';
  if (perfil === 'tecnico') return 'tecnico';
  if (perfil === 'institucional') return 'institucional';
  return 'publico';
}

/**
 * Cuando el correo ya existe el registro no crea nada, pero debe tardar lo mismo que uno real (el hash de la
 * contraseña domina el tiempo): así la respuesta no delata si el correo estaba registrado.
 */
export async function igualarTiempoDeRegistro(password) {
  await bcrypt.hash(password, SALT_ROUNDS);
}

export async function register(data, { ip, userAgent } = {}) {
  const { nombre, email, password, institucion, motivo, tipoAcceso, perfil } = data;

  const existing = await query('SELECT id, email_verified, creado_en FROM usuarios WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows[0]?.email_verified) {
    throw Object.assign(new Error('El email ya está registrado'), { status: 409, code: 'EMAIL_ALREADY_REGISTERED' });
  }
  // REGRESIÓN (account takeover / carrera de reclamo, hallazgo de la
  // revisión automática sobre el primer intento de este mismo fix): no
  // basta con "sin verificar" para permitir el reclamo de abajo -- si la
  // fila es de alguien que acaba de registrarse de buena fe dentro de las
  // últimas 24h, dejar que OTRA persona que solo conoce ese correo la
  // reescriba en este mismo instante le "roba" la cuenta real con solo
  // ganarle la carrera.
  //
  // DELIBERADAMENTE se usa creado_en, no email_verification_expires: ese
  // segundo campo lo puede renovar cualquiera, sin autenticarse, llamando a
  // reenviarVerificacion(email) -- segundo hallazgo de la revisión
  // automática: un atacante podía mantener su propio reclamo "vigente" para
  // siempre reenviando la verificación cada tanto, recreando el DoS
  // permanente que este fix existe para cerrar. creado_en no lo toca ni el
  // reclamo ni el resend -- es la única fecha que de verdad no se extiende.
  if (
    existing.rows[0] &&
    new Date(existing.rows[0].creado_en) > new Date(Date.now() - 24 * 60 * 60 * 1000)
  ) {
    throw Object.assign(
      new Error('Ya hay un registro en curso para este correo. Revisa tu bandeja de entrada o intenta más tarde.'),
      { status: 409, code: 'EMAIL_VERIFICATION_PENDING' }
    );
  }

  // La cuenta siempre nace 'publico' — igual que el registro por OAuth
  // (ver oauth.service.js#findOrCreateUser). Un rol elevado pedido aquí queda
  // como solicitud pendiente (rol_solicitado), nunca se asigna directo: antes
  // este flujo sí lo asignaba de una vez, sin aval de ningún admin, a
  // diferencia de Google/Microsoft que ya pasaban por completarPerfil().
  const rolSolicitadoInicial = perfilToRol(perfil);
  const rolSolicitado = rolSolicitadoInicial !== 'publico' ? rolSolicitadoInicial : null;
  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  const verificationToken = generateSecureToken();
  const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

  // configuracion.requireApproval controla si un usuario nuevo queda activo de inmediato
  // o pendiente de aprobación manual. Ausente/'true' (o cualquier valor que no sea el
  // string exacto 'false') → seguro por defecto: requiere aprobación (activo=false),
  // igual que el comportamiento histórico de esta función.
  const { rows: cfg } = await query(
    "SELECT valor FROM configuracion WHERE clave = 'requireApproval'", []
  );
  const activoInicial = cfg[0]?.valor === 'false';

  let rows;
  if (existing.rows[0]) {
    // REGRESIÓN (pre-hijacking / backdoor de verificación, misma clase que
    // oauth.service.js#findOrCreateUser): esta fila existe pero su correo
    // NUNCA quedó verificado -- ni por la contraseña que alguien puso antes
    // (nadie la confirmó), ni por un proveedor OAuth cuyo intento tampoco se
    // verificó. Responder 409 aquí le negaría el registro PARA SIEMPRE a la
    // dueña real del correo si alguien más lo "reservó" antes sin
    // verificarlo. Y si en vez de bloquear se dejara la contraseña anterior
    // intacta, quien la puso conservaría acceso permanente el día que la
    // dueña real termine verificando el correo por cualquier camino (p.ej.
    // reenviarVerificacion) -- login() solo exige password_hash correcto +
    // email_verified, nunca valida QUIÉN puso esa contraseña. Por eso esta
    // fila se reescribe con los datos de ESTE intento: la contraseña, el
    // token y cualquier vínculo OAuth previos dejan de servir.
    // `AND email_verified = false AND creado_en <= hace 24h` cierra la
    // carrera contra una verificación concurrente de esta misma fila Y
    // contra un segundo intento concurrente que pase el chequeo de arriba
    // justo en el límite -- ambas condiciones se vuelven a confirmar
    // atómicamente en el propio UPDATE (Postgres evalúa el WHERE contra el
    // valor de creado_en ANTES de este mismo UPDATE), no solo en el SELECT
    // de más arriba (mismo patrón que oauth.service.js#findOrCreateUser).
    // `creado_en = NOW()` en el SET es igual de importante: sin esto, la
    // fila reclamada seguiría teniendo un creado_en viejo (>24h) para
    // siempre, así que cualquiera podría volver a "reclamarla" de inmediato
    // -- el reclamo de ESTE intento también necesita su propia ventana de
    // 24h, no heredar la del squat anterior ya vencido.
    const result = await query(
      `UPDATE usuarios SET
         nombre = $1, password_hash = $2, institucion = $3, motivo_acceso = $4,
         rol = 'publico', rol_solicitado = $5, tipo_acceso = $6, activo = $7,
         email_verification_token = $8, email_verification_expires = $9,
         oauth_provider = NULL, oauth_id = NULL, creado_en = NOW(), actualizado_en = NOW()
       WHERE id = $10 AND email_verified = false AND creado_en <= NOW() - INTERVAL '24 hours'
       RETURNING id, nombre, email, rol, rol_solicitado AS "rolSolicitado"`,
      [
        nombre, password_hash, institucion ?? null, motivo ?? null,
        rolSolicitado, tipoAcceso ?? 'externo', activoInicial,
        hashToken(verificationToken), verificationExpires,
        existing.rows[0].id,
      ]
    );
    if (!result.rows[0]) {
      throw Object.assign(
        new Error('Ya hay un registro en curso para este correo. Revisa tu bandeja de entrada o intenta más tarde.'),
        { status: 409, code: 'EMAIL_VERIFICATION_PENDING' }
      );
    }
    rows = result.rows;
  } else {
    const result = await query(
      `INSERT INTO usuarios
         (nombre, email, password_hash, institucion, motivo_acceso, rol, rol_solicitado, tipo_acceso, activo,
          email_verified, email_verification_token, email_verification_expires)
       VALUES ($1, $2, $3, $4, $5, 'publico', $6, $7, $8, false, $9, $10)
       RETURNING id, nombre, email, rol, rol_solicitado AS "rolSolicitado"`,
      [
        nombre,
        email.toLowerCase(),
        password_hash,
        institucion ?? null,
        motivo ?? null,
        rolSolicitado,
        tipoAcceso ?? 'externo',
        activoInicial,
        hashToken(verificationToken), // almacenar hash — no el token original
        verificationExpires,
      ]
    );
    rows = result.rows;
  }

  registrarAuditoria({
    accion: 'registro',
    modulo: 'auth',
    entidadId: rows[0].id,
    descripcion: rolSolicitado
      ? `Registro exitoso — ${rows[0].email} (solicita rol: ${rolSolicitado}, pendiente de aprobación)`
      : `Registro exitoso — ${rows[0].email}`,
    usuarioId: rows[0].id,
    usuarioEmail: rows[0].email,
    ip,
    userAgent,
  });

  return { ...rows[0], verificationToken }; // devolver token original al llamador para el email
}

// ─── Verificar email ──────────────────────────────────────────────────────────
export async function verifyEmail(token, { ip, userAgent } = {}) {
  const { rows } = await query(
    `SELECT id, nombre, email, email_verified, email_verification_expires
     FROM usuarios
     WHERE email_verification_token = $1`,
    [hashToken(token)]
  );

  const user = rows[0];
  if (!user) {
    throw Object.assign(new Error('El enlace de verificación no es válido.'), { status: 400 });
  }
  if (user.email_verified) {
    return { alreadyVerified: true, nombre: user.nombre };
  }
  if (new Date() > new Date(user.email_verification_expires)) {
    throw Object.assign(
      new Error('El enlace de verificación ha expirado. Solicita uno nuevo.'),
      { status: 400, code: 'TOKEN_EXPIRED' }
    );
  }

  await query(
    `UPDATE usuarios
     SET email_verified = true,
         email_verification_token = NULL,
         email_verification_expires = NULL,
         actualizado_en = NOW()
     WHERE id = $1`,
    [user.id]
  );

  registrarAuditoria({
    accion: 'email_verificado',
    modulo: 'auth',
    entidadId: user.id,
    descripcion: `Email verificado — ${user.email}`,
    usuarioId: user.id,
    usuarioEmail: user.email,
    ip,
    userAgent,
  });

  return { alreadyVerified: false, nombre: user.nombre, email: user.email };
}

// ─── Reenviar email de verificación ──────────────────────────────────────────
// RESIDUAL CONOCIDO (no cerrado aquí, requiere decisión de producto): a
// diferencia de register()/findOrCreateUser(), esta función reemite un
// token sin limpiar un password_hash/oauth_provider previos. Si una fila
// quedó "reclamable" (ver REGRESIÓN en register()) y en vez de pasar por
// register()/OAuth de nuevo el dueño real usa este resend directo, la
// credencial anterior seguiría siendo válida tras verificar. Cerrarlo bien
// exige forzar un reset de contraseña tras cualquier resend -- una UX peor
// para el caso común y benigno (solo no llegó el primer correo) que no se
// cambia unilateralmente sin decidirlo con el usuario.
export async function reenviarVerificacion(email) {
  const { rows } = await query(
    'SELECT id, nombre, email, email_verified FROM usuarios WHERE email = $1',
    [email.toLowerCase()]
  );

  // Respuesta genérica para no revelar si el email existe
  if (!rows[0] || rows[0].email_verified) return;

  const token = generateSecureToken();
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await query(
    `UPDATE usuarios
     SET email_verification_token = $1,
         email_verification_expires = $2,
         actualizado_en = NOW()
     WHERE id = $3`,
    [hashToken(token), expires, rows[0].id]
  );

  return { nombre: rows[0].nombre, email: rows[0].email, verificationToken: token };
}

// ─── Solicitar recuperación de contraseña ────────────────────────────────────
export async function solicitarRecuperacion(email, { ip, userAgent } = {}) {
  const { rows } = await query(
    'SELECT id, nombre, email, email_verified, activo FROM usuarios WHERE email = $1',
    [email.toLowerCase()]
  );

  // Respuesta genérica para no revelar si el email existe
  if (!rows[0]) return null;

  const user = rows[0];
  const resetToken = generateSecureToken();
  const resetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos

  await query(
    `UPDATE usuarios
     SET password_reset_token = $1,
         password_reset_expires = $2,
         actualizado_en = NOW()
     WHERE id = $3`,
    [hashToken(resetToken), resetExpires, user.id]
  );

  // Señal de seguridad relevante aunque todavía no cambie nada -- varias
  // solicitudes seguidas sobre la misma cuenta, o desde IPs distintas, son
  // indicio de un intento de account takeover en curso.
  registrarAuditoria({
    accion: 'password_recuperacion_solicitada',
    modulo: 'auth',
    entidadId: user.id,
    descripcion: `Recuperación de contraseña solicitada — ${user.email}`,
    usuarioId: user.id,
    usuarioEmail: user.email,
    ip,
    userAgent,
  });

  return { nombre: user.nombre, email: user.email, resetToken };
}

// ─── Resetear contraseña ──────────────────────────────────────────────────────
export async function resetPassword(token, newPassword, { ip, userAgent } = {}) {
  const { rows } = await query(
    `SELECT id, email, password_reset_expires
     FROM usuarios
     WHERE password_reset_token = $1`,
    [hashToken(token)]
  );

  const user = rows[0];
  if (!user) {
    throw Object.assign(new Error('El enlace de recuperación no es válido.'), { status: 400 });
  }
  if (new Date() > new Date(user.password_reset_expires)) {
    throw Object.assign(
      new Error('El enlace de recuperación ha expirado. Solicita uno nuevo.'),
      { status: 400, code: 'TOKEN_EXPIRED' }
    );
  }

  const password_hash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await query(
    `UPDATE usuarios
     SET password_hash = $1,
         password_reset_token = NULL,
         password_reset_expires = NULL,
         password_changed_at = NOW(),
         actualizado_en = NOW()
     WHERE id = $2`,
    [password_hash, user.id]
  );

  // Revocar todas las sesiones — quien recupera su cuenta invalida sesiones previas comprometidas
  await revokeAllRefreshTokens(user.id);

  registrarAuditoria({
    accion: 'password_reset',
    modulo: 'auth',
    entidadId: user.id,
    descripcion: `Contraseña restablecida por recuperación — ${user.email}`,
    usuarioId: user.id,
    usuarioEmail: user.email,
    ip,
    userAgent,
  });

  return { email: user.email };
}

// ─── Perfil ───────────────────────────────────────────────────────────────────
export async function getProfile(userId) {
  const { rows } = await query(
    `SELECT id, nombre, email, rol, tipo_acceso, institucion, avatar_url, creado_en, last_login_at, tema,
            totp_enabled AS "twoFactorEnabled", perfil_completo AS "perfilCompleto"
     FROM usuarios WHERE id = $1`,
    [userId]
  );
  if (!rows[0]) throw Object.assign(new Error('Usuario no encontrado'), { status: 404 });
  const usuario = rows[0];

  // Módulos habilitados — solo aplica a admin_sig, para que el sidebar filtre
  // por función real en vez de por rol atómico. super_admin y roles no-admin
  // no tienen restricción, así que no cargan este dato.
  if (usuario.rol === 'admin_sig') {
    usuario.modulos = await permisosDeAdmin(userId);
  }

  // Solo admin_sig/super_admin les importa -- el frontend usa esto en
  // RequireAdmin para bloquear el panel hasta que activen 2FA cuando el
  // super_admin lo exige. Roles no-admin nunca lo necesitan.
  if (['admin_sig', 'super_admin'].includes(usuario.rol)) {
    usuario.require2FA = await getRequire2faAdmins();
  }
  return usuario;
}

// Completa el perfil de una cuenta creada por OAuth (ver src/modules/oauth/)
// que nació sin institución, y opcionalmente registra una solicitud de rol
// elevado (perfilSolicitado). Esa solicitud NUNCA se autoconcede — solo
// queda en rol_solicitado, pendiente de que un admin la apruebe cambiando
// "rol" a mano desde el panel de Usuarios (mismo mecanismo que ya usa el
// registro tradicional vía "Solicitar acceso institucional").
export async function completarPerfil(userId, { nombre, institucion, perfilSolicitado, motivo }) {
  const { rows } = await query(
    `UPDATE usuarios
     SET institucion     = $1,
         nombre          = COALESCE($2, nombre),
         perfil_completo = true,
         rol_solicitado  = COALESCE($3, rol_solicitado),
         motivo_acceso   = COALESCE($4, motivo_acceso),
         actualizado_en  = NOW()
     WHERE id = $5
     RETURNING id, nombre, email, rol, institucion, perfil_completo AS "perfilCompleto",
               rol_solicitado AS "rolSolicitado"`,
    [institucion, nombre ?? null, perfilSolicitado ?? null, motivo ?? null, userId]
  );
  if (!rows[0]) throw Object.assign(new Error('Usuario no encontrado'), { status: 404 });
  return rows[0];
}

/** Lo que sigue a un inicio de sesión exitoso: aviso de ubicación nueva, evento de auditoría y aviso opcional por correo. */
function cerrarLoginExitoso(user, { ip, userAgent, descripcion }) {
  evaluarUbicacionNueva(user, ip);
  registrarAuditoria({
    accion: 'login',
    modulo: 'auth',
    entidadId: user.id,
    descripcion,
    usuarioId: user.id,
    usuarioEmail: user.email,
    ip,
    userAgent,
  });

  // Alerta de seguridad al propio usuario — apagada por defecto (loginNotifs)
  notificacionHabilitada('loginNotifs').then((habilitado) => {
    if (!habilitado) return;
    notifyNuevoInicioSesion({
      email: user.email, nombre: user.nombre, ip, userAgent,
      fecha: new Date().toLocaleString('es-CO'),
    }).catch((err) => logger.error('[auth] Error email login notif:', err.message));
  }).catch((err) => logger.error('[auth] Error chequeando loginNotifs:', err.message));
}

/**
 * Cierre de un inicio de sesión que pasó por el segundo factor (contraseña o Google + 2FA): el login directo se detiene
 * antes de esto, así que sin esta llamada no quedaba ni el último acceso, ni el evento de auditoría, ni la alerta de
 * ubicación nueva de los administradores.
 */
export async function cerrarLoginConSegundoFactor(user, { ip, userAgent } = {}) {
  await query('UPDATE usuarios SET last_login_at = NOW() WHERE id = $1', [user.id]);
  cerrarLoginExitoso(user, { ip, userAgent, descripcion: `Login exitoso con 2FA — ${user.email}` });
}
