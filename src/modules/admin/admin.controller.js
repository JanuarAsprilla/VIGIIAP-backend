import { z } from 'zod';
import { query } from '../../config/database.js';
import { notifyUsuarioActivacion, notifyRolCambiado, sendTestEmail } from '../../utils/mailer.js';
import * as adminService from './admin.service.js';
import { MODULOS, setPermisosAdmin } from './modulos.service.js';
import { getCadenaCustodia, getDescargasRecurso } from '../../utils/dataCustody.js';
import { registrarAuditoria } from '../../utils/auditLog.js';
import { verificarIntegridadAuditoria } from './integridadAuditoria.js';
import { CONFIG_SCHEMA, SUPER_ADMIN_ONLY_KEYS } from './configSchema.js';
import { excluirSuperAdminDe } from './auditoriaCatalogo.js';
import { cambiosDeLote } from './batchCambios.js';
import { aprobarSolicitud, rechazarSolicitud, ROLES_APROBABLES, MOTIVO_RECHAZO_MIN } from './solicitudesAcceso.service.js';
import {
  paginationQuerySchema, listUsuariosQuerySchema, auditLogQuerySchema,
  listAdministradoresQuerySchema, reportesQuerySchema,
} from './admin.schema.js';

/** GET /api/admin/reportes?periodo=dia|semana|mes|anio|custom&desde=&hasta= */
export async function reportes(req, res, next) {
  try {
    const listQuery = reportesQuerySchema.parse(req.query);
    res.json(await adminService.getReporte(listQuery));
  } catch (err) { next(err); }
}

/** GET /api/admin/configuracion */
export async function getConfiguracion(req, res, next) {
  try {
    res.json(redactConfig(await adminService.getConfiguracion(), req.user.rol));
  } catch (err) { next(err); }
}

/** mail_pass es un secreto — nunca viaja de vuelta al navegador, ni siquiera
 *  al propio super_admin que lo guardó. Se reemplaza por un booleano de
 *  "¿hay algo guardado?" para que la UI pueda mostrar "configurado" sin
 *  reexponer la contraseña real en cada GET.
 *
 *  Para admin_sig, además, se quitan por completo las claves de
 *  SUPER_ADMIN_ONLY_KEYS — el frontend ya oculta esas secciones, pero antes
 *  de este cambio la respuesta cruda del endpoint las seguía trayendo (SMTP,
 *  CORS extra, rate limit, modo mantenimiento, política de privacidad), así
 *  que cualquiera que mirara la petición directamente las veía igual. Un
 *  admin_sig no puede escribir esas claves (ver setConfiguracion) y ahora
 *  tampoco puede leerlas. */
function redactConfig(config, viewerRol) {
  const { mail_pass, ...rest } = config;
  const redacted = { ...rest, mail_pass_configurado: Boolean(mail_pass) };
  if (viewerRol === 'super_admin') return redacted;
  for (const key of SUPER_ADMIN_ONLY_KEYS) delete redacted[key];
  delete redacted.mail_pass_configurado;
  return redacted;
}

/** PUT /api/admin/configuracion */
export async function setConfiguracion(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Body debe ser un objeto clave→valor' });
    }

    const unknownKeys = Object.keys(req.body).filter((k) => !Object.hasOwn(CONFIG_SCHEMA, k));
    if (unknownKeys.length) {
      return res.status(400).json({ error: `Claves no permitidas: ${unknownKeys.join(', ')}` });
    }

    const restrictedKeysSent = Object.keys(req.body).filter((k) => SUPER_ADMIN_ONLY_KEYS.has(k));
    if (restrictedKeysSent.length && req.user.rol !== 'super_admin') {
      return res.status(403).json({
        error: `Solo el Super Administrador puede modificar: ${restrictedKeysSent.join(', ')}`,
      });
    }

    const errors = [];
    for (const [key, value] of Object.entries(req.body)) {
      const rule = CONFIG_SCHEMA[key];
      if (rule.type === 'boolean' && typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
        errors.push(`'${key}' debe ser booleano`);
      } else if (rule.type === 'string') {
        if (typeof value !== 'string') { errors.push(`'${key}' debe ser texto`); continue; }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors.push(`'${key}' supera el máximo de ${rule.maxLength} caracteres`);
        }
        if (rule.pattern && value && !rule.pattern.test(value)) {
          errors.push(`'${key}' tiene un formato inválido`);
        }
      }
    }
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    await adminService.setConfiguracion(req.body, req.user.id, req.user.email);
    res.json({ message: 'Configuración guardada' });
  } catch (err) { next(err); }
}

/** POST /api/admin/configuracion/probar-correo — solo super_admin (ver rutas).
 *  Envía un correo de prueba real al propio super_admin que lo pide, nunca a
 *  una dirección del body — evita que este endpoint se use como relay abierto. */
export async function probarCorreo(req, res, next) {
  try {
    await sendTestEmail(req.user.email);
    res.json({ message: `Correo de prueba enviado a ${req.user.email}` });
  } catch (err) { next(err); }
}

/** GET /api/admin/stats */
let _statsCache = null;
let _statsCacheAt = 0;
/** Solo para tests — permite resetear el cache entre casos sin reiniciar el módulo. */
export function resetStatsCache() { _statsCache = null; _statsCacheAt = 0; }
export async function stats(req, res, next) {
  try {
    if (_statsCache && Date.now() - _statsCacheAt < 30_000) {
      return res.json(_statsCache);
    }
    const [usuarios, porRol, solicitudes, documentos, mapas, visitantes] = await Promise.all([
      query("SELECT COUNT(*) FROM usuarios WHERE activo = true AND rol != 'super_admin'"),
      query("SELECT rol, COUNT(*) FROM usuarios WHERE activo = true AND rol != 'super_admin' GROUP BY rol"),
      query("SELECT COUNT(*) FROM solicitudes WHERE estado IN ('pendiente','en_revision')"),
      query('SELECT COUNT(*) FROM documentos WHERE activo = true'),
      query('SELECT COUNT(*) FROM mapas WHERE activo = true AND deleted_at IS NULL'),
      query("SELECT COUNT(*) FROM visitantes WHERE creado_en >= NOW() - INTERVAL '30 days'"),
    ]);

    const result = {
      usuarios:              Number(usuarios.rows[0].count),
      usuariosPorRol:        Object.fromEntries(porRol.rows.filter((f) => f.rol).map((f) => [f.rol, Number(f.count)])),
      solicitudesPendientes: Number(solicitudes.rows[0].count),
      documentos:            Number(documentos.rows[0].count),
      mapasPublicados:       Number(mapas.rows[0].count),
      visitantesUltimos30d:  Number(visitantes.rows[0].count),
    };
    _statsCache = result;
    _statsCacheAt = Date.now();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/dashboard/tendencias — deltas semana-vs-anterior + serie de 7 días por KPI */
export async function dashboardTendencias(req, res, next) {
  try {
    res.json(await adminService.getDashboardTendencias());
  } catch (err) { next(err); }
}

/** GET /api/admin/usuarios */
export async function listarUsuarios(req, res, next) {
  try {
    const listQuery = listUsuariosQuerySchema.parse(req.query);
    const result = await adminService.listarUsuarios(listQuery);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/** POST /api/admin/usuarios */
export async function crearUsuario(req, res, next) {
  try {
    const crearUsuarioSchema = z.object({
      nombre:      z.string().trim().min(2).max(150),
      email:       z.string().email('Email inválido').toLowerCase(),
      rol:         z.enum(['investigador', 'tecnico', 'institucional', 'publico']),
      institucion: z.string().trim().max(200).optional(),
      tipoAcceso:  z.enum(['institucional', 'externo']).optional(),
    });
    const { nombre, email, rol, institucion, tipoAcceso } = crearUsuarioSchema.parse(req.body);
    const usuario = await adminService.crearUsuario({
      nombre,
      email,
      rol,
      institucion,
      tipoAcceso,
      adminId:    req.user.id,
      adminRol:   req.user.rol,
      adminEmail: req.user.email,
    });
    const { _passwordTemporal, ...usuarioSafe } = usuario;
    res.status(201).json(usuarioSafe);
  } catch (err) {
    next(err);
  }
}

const actualizarUsuarioSchema = z.object({
  rol:    z.enum(['admin_sig', 'investigador', 'tecnico', 'institucional', 'publico']).optional(),
  activo: z.boolean().optional(),
});

/** PATCH /api/admin/usuarios/:id */
export async function actualizarUsuario(req, res, next) {
  try {
    const { rol, activo } = actualizarUsuarioSchema.parse(req.body);
    const usuario = await adminService.actualizarUsuario({
      id:         req.params.id,
      rol,
      activo,
      adminId:    req.user.id,
      adminRol:   req.user.rol,
      adminEmail: req.user.email,
    });
    res.json(usuario);
  } catch (err) {
    next(err);
  }
}

const resolverSolicitudSchema = z.discriminatedUnion('decision', [
  z.object({
    decision: z.literal('aprobar'),
    rol: z.enum(ROLES_APROBABLES).optional(),
  }),
  z.object({
    decision: z.literal('rechazar'),
    motivo: z.string().trim().min(MOTIVO_RECHAZO_MIN, `El motivo debe tener al menos ${MOTIVO_RECHAZO_MIN} caracteres`).max(500),
  }),
]);

/** POST /api/admin/usuarios/:id/solicitud — aprueba o rechaza una solicitud de acceso */
export async function resolverSolicitudUsuario(req, res, next) {
  try {
    const cuerpo = resolverSolicitudSchema.parse(req.body);
    const base = { id: req.params.id, adminId: req.user.id, adminEmail: req.user.email };
    const usuario = cuerpo.decision === 'aprobar'
      ? await aprobarSolicitud({ ...base, rol: cuerpo.rol })
      : await rechazarSolicitud({ ...base, motivo: cuerpo.motivo });
    res.json(usuario);
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/admin/usuarios/:id */
export async function eliminarUsuario(req, res, next) {
  try {
    await adminService.eliminarUsuario({
      id:         req.params.id,
      adminId:    req.user.id,
      adminRol:   req.user.rol,
      adminEmail: req.user.email,
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/audit */
export async function auditLog(req, res, next) {
  try {
    const listQuery = auditLogQuerySchema.parse(req.query);
    const result = await adminService.getAuditLog(listQuery, req.user?.rol);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/audit/resumen */
export async function auditResumen(req, res, next) {
  try {
    res.json(await adminService.getAuditResumen(req.user?.rol));
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/audit/integridad — exclusivo super_admin */
export async function auditIntegridad(req, res, next) {
  try {
    const resultado = await verificarIntegridadAuditoria();
    registrarAuditoria({
      accion: 'verificar_integridad_auditoria', modulo: 'admin', usuarioId: req.user.id, usuarioEmail: req.user.email,
      descripcion: resultado.integra
        ? `Integridad verificada: ${resultado.verificados} eventos sin alteraciones`
        : `Integridad comprometida: ${resultado.problemas.length} evento(s) con problemas`,
    });
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/errores */
export async function errorLog(req, res, next) {
  try {
    const listQuery = paginationQuerySchema.parse(req.query);
    const result = await adminService.getErrorLog(listQuery);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

const estadoErrorSchema = z.object({ estado: z.enum(['pendiente', 'revisando', 'resuelto']) });

/** PATCH /api/admin/errores/:id/estado */
export async function actualizarEstadoError(req, res, next) {
  try {
    const { estado } = estadoErrorSchema.parse(req.body);
    const error = await adminService.actualizarEstadoError(req.params.id, estado, req.user.email);
    registrarAuditoria({
      accion:       'update_error_estado',
      modulo:       'errores',
      entidadId:    String(req.params.id),
      descripcion:  `Error #${req.params.id} marcado como "${estado}"`,
      usuarioId:    req.user.id,
      usuarioEmail: req.user.email,
      ip:           req.ip,
    });
    res.json(error);
  } catch (err) { next(err); }
}

/** GET /api/admin/administradores — exclusivo super_admin */
export async function listarAdministradores(req, res, next) {
  try {
    const listQuery = listAdministradoresQuerySchema.parse(req.query);
    res.json(await adminService.listarAdministradores(listQuery));
  } catch (err) { next(err); }
}

const permisosSchema = z.object({
  permisos: z.array(z.object({
    modulo:       z.enum(MODULOS.map((m) => m.clave)),
    puede_ver:    z.boolean(),
    puede_editar: z.boolean().optional().default(false),
  })).max(MODULOS.length),
});

/** PUT /api/admin/administradores/:id/permisos — exclusivo super_admin */
export async function setPermisosAdminController(req, res, next) {
  try {
    const { permisos } = permisosSchema.parse(req.body);
    const result = await setPermisosAdmin(req.params.id, permisos, { superAdminId: req.user.id });
    res.json({ data: result });
  } catch (err) { next(err); }
}

/** GET /api/admin/super/stats — exclusivo super_admin */
export async function superStats(req, res, next) {
  try {
    res.json(await adminService.getSuperStats());
  } catch (err) { next(err); }
}

/** POST /api/admin/super/crear-admin — exclusivo super_admin */
export async function crearAdmin(req, res, next) {
  try {
    const crearAdminSchema = z.object({
      nombre:      z.string().trim().min(2).max(150),
      email:       z.string().email('Email inválido').toLowerCase(),
      institucion: z.string().trim().max(200).optional(),
    });
    const { nombre, email, institucion } = crearAdminSchema.parse(req.body);
    const usuario = await adminService.crearAdminSig({
      nombre, email, institucion,
      superAdminId: req.user.id,
    });
    const { _passwordTemporal: _p, ...adminSafe } = usuario;
    res.status(201).json(adminSafe);
  } catch (err) { next(err); }
}

/** GET /api/admin/custodia?tipo=mapa&id=UUID */
export async function custodiaRecurso(req, res, next) {
  try {
    const { tipo, id } = req.query;
    if (!tipo || !id) {
      return res.status(400).json({ error: 'Parámetros requeridos: tipo (mapa|documento) e id (UUID)' });
    }
    if (!['mapa', 'documento'].includes(tipo)) {
      return res.status(400).json({ error: 'tipo debe ser "mapa" o "documento"' });
    }
    const rows = await getCadenaCustodia(tipo, id, { viewerRol: req.user?.rol });
    res.json({ data: rows });
  } catch (err) { next(err); }
}

/** GET /api/admin/descargas?tipo=mapa&id=UUID */
export async function descargasRecurso(req, res, next) {
  try {
    const { tipo, id } = req.query;
    if (!tipo || !id) {
      return res.status(400).json({ error: 'Parámetros requeridos: tipo (mapa|documento) e id (UUID)' });
    }
    if (!['mapa', 'documento'].includes(tipo)) {
      return res.status(400).json({ error: 'tipo debe ser "mapa" o "documento"' });
    }
    const rows = await getDescargasRecurso(tipo, id, { viewerRol: req.user?.rol });
    res.json({ data: rows });
  } catch (err) { next(err); }
}

/** GET /api/admin/descargas/stats */
export async function descargasStats(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT tipo_recurso, recurso_id, recurso_titulo,
              total_descargas, usuarios_unicos, ultima_descarga
       FROM v_descargas_stats
       ORDER BY total_descargas DESC
       LIMIT 100`,
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
}

/** GET /api/admin/scan-log?resultado=rejected&limit=50 */
export async function scanLog(req, res, next) {
  try {
    const resultado = req.query.resultado ?? null;
    const limit     = Math.min(Number(req.query.limit) || 50, 200);

    const conditions = req.user?.rol === 'super_admin' ? [] : [excluirSuperAdminDe('uploaded_by')];
    const params     = [];

    if (resultado && ['clean', 'rejected', 'suspicious'].includes(resultado)) {
      params.push(resultado);
      conditions.push(`resultado = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    params.push(limit);

    const { rows } = await query(
      `SELECT id, archivo_key, sha256_hash, mime_type, tamano_bytes,
              uploaded_by, ip_origen, resultado, detalle, created_at
       FROM file_scan_log
       ${where}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
}

/** PATCH /api/admin/usuarios/batch — activar/desactivar/cambiar-rol en lote */
export async function batchUsuarios(req, res, next) {
  try {
    const { ids, accion, rol } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'ids debe ser un array no vacío' });
    }
    if (ids.length > 50) {
      return res.status(400).json({ error: 'Máximo 50 usuarios por operación batch' });
    }
    // Validar formato UUID — sin esto, IDs malformados generan error 500 de Postgres
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!ids.every((id) => typeof id === 'string' && UUID_RE.test(id))) {
      return res.status(400).json({ error: 'Todos los ids deben ser UUIDs válidos' });
    }
    const ACCIONES = ['activar', 'desactivar', 'cambiar-rol'];
    if (!ACCIONES.includes(accion)) {
      return res.status(400).json({ error: `accion debe ser uno de: ${ACCIONES.join(', ')}` });
    }
    const ROLES_BATCH = ['admin_sig', 'investigador', 'tecnico', 'institucional', 'publico'];
    if (accion === 'cambiar-rol' && !ROLES_BATCH.includes(rol)) {
      return res.status(400).json({ error: `rol inválido. Opciones: ${ROLES_BATCH.join(', ')}` });
    }
    // Solo super_admin puede promover a admin_sig
    if (accion === 'cambiar-rol' && rol === 'admin_sig' && req.user.rol !== 'super_admin') {
      return res.status(403).json({ error: 'Solo el super_admin puede asignar el rol admin_sig' });
    }

    // Proteger contra auto-operación y cuentas super_admin
    if (ids.includes(req.user.id)) {
      return res.status(400).json({ error: 'No puedes operar sobre tu propia cuenta en batch' });
    }
    const { rows: targets } = await query(
      'SELECT id, rol, activo FROM usuarios WHERE id = ANY($1::uuid[])', [ids]
    );
    if (targets.some((u) => u.rol === 'super_admin')) {
      return res.status(403).json({ error: 'No se puede operar sobre cuentas super_admin en batch' });
    }
    // admin_sig no puede activar, desactivar ni cambiar rol de otros admin_sig
    if (req.user.rol !== 'super_admin' && ['activar', 'desactivar', 'cambiar-rol'].includes(accion)) {
      if (targets.some((u) => u.rol === 'admin_sig')) {
        return res.status(403).json({ error: 'No puedes operar sobre otros admin_sig' });
      }
    }

    let sql;
    const params = [ids];
    if (accion === 'activar')    sql = 'UPDATE usuarios SET activo = true,  actualizado_en = NOW() WHERE id = ANY($1::uuid[])';
    if (accion === 'desactivar') sql = 'UPDATE usuarios SET activo = false, actualizado_en = NOW() WHERE id = ANY($1::uuid[])';
    if (accion === 'cambiar-rol') {
      sql = 'UPDATE usuarios SET rol = $2, actualizado_en = NOW() WHERE id = ANY($1::uuid[])';
      params.push(rol);
    }

    const result = await query(sql, params);

    // Revocar refresh tokens cuando cambia el rol o se desactiva la cuenta
    if (accion === 'cambiar-rol' || accion === 'desactivar') {
      const { revokeAllRefreshTokens } = await import('../auth/auth.service.js');
      await Promise.allSettled(ids.map((id) => revokeAllRefreshTokens(id)));
    }

    // Notificar por email a los usuarios afectados
    const { rows: afectados } = await query(
      'SELECT email, nombre, rol, activo FROM usuarios WHERE id = ANY($1::uuid[])', [ids]
    );
    for (const u of afectados) {
      if (accion === 'activar' || accion === 'desactivar') {
        notifyUsuarioActivacion({ email: u.email, nombre: u.nombre, activo: u.activo, rol: u.rol })
          .catch(() => {});
      } else if (accion === 'cambiar-rol' && rol) {
        notifyRolCambiado({ email: u.email, nombre: u.nombre, rolAnterior: u.rol, rolNuevo: rol })
          .catch(() => {});
      }
    }

    registrarAuditoria({
      accion:       `batch_${accion.replace('-', '_')}`,
      modulo:       'admin',
      descripcion:  `Batch ${accion}: ${result.rowCount} usuarios afectados`,
      usuarioId:    req.user.id,
      usuarioEmail: req.user.email,
      ip:           req.ip,
      entidadTipo:  'usuario',
      cambios:      cambiosDeLote(targets, accion, rol),
    });

    res.json({ message: `${result.rowCount} usuarios actualizados`, afectados: result.rowCount });
  } catch (err) { next(err); }
}
