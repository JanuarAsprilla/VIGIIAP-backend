import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';
import * as tfService from './twoFactor.service.js';
import * as authService from './auth.service.js';
import {
  COOKIE_NAME, REFRESH_COOKIE_NAME, RUTA_COOKIES_TEMPORALES,
  authCookieOptions, refreshCookieOptions,
} from '../../utils/cookieOptions.js';
import { query } from '../../config/database.js';
import { registrarAuditoria } from '../../utils/auditLog.js';
import { reservarIntentoSegundoFactor, limpiarFallosSegundoFactor } from './twoFactorBloqueo.js';
import { olvidarEstado2fa } from '../../utils/politica2fa.js';
import { z } from 'zod';
import logger from '../../utils/logger.js';

// El código llega en el cuerpo de la petición: debe ser texto (un objeto o arreglo no es un código válido).
const codigoSchema = z.object({ code: z.string().min(1).max(64) });
const leerCodigo = (cuerpo) => {
  const r = codigoSchema.safeParse(cuerpo);
  return r.success ? r.data.code : null;
};

/** POST /api/auth/2fa/setup — genera secret + QR */
export async function setup(req, res, next) {
  try {
    const { secret, otpauthUrl } = await tfService.setupTotp(req.user.id, req.user.email);
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl);
    res.json({ secret, qrDataUrl });
  } catch (err) { next(err); }
}

/** POST /api/auth/2fa/verify — confirma código y activa 2FA */
export async function verify(req, res, next) {
  try {
    const code = leerCodigo(req.body);
    if (!code) return res.status(400).json({ error: 'Código TOTP requerido' });
    const { backupCodes } = await tfService.enableTotp(req.user.id, code);
    olvidarEstado2fa(req.user.id);
    registrarAuditoria({
      accion: '2fa_activado',
      modulo: 'auth',
      entidadId: req.user.id,
      descripcion: `2FA activado — ${req.user.email}`,
      usuarioId: req.user.id,
      usuarioEmail: req.user.email,
      ip: req.ip,
      userAgent: req.headers?.['user-agent'],
    });
    res.json({ message: '2FA activado. Guarda estos códigos de emergencia en un lugar seguro.', backupCodes });
  } catch (err) { next(err); }
}

/** POST /api/auth/2fa/disable — desactiva 2FA */
export async function disable(req, res, next) {
  try {
    const code = leerCodigo(req.body);
    if (!code) return res.status(400).json({ error: 'Código TOTP requerido para desactivar' });
    await reservarIntentoSegundoFactor(req.user.id);
    await tfService.disableTotp(req.user.id, code);
    await limpiarFallosSegundoFactor(req.user.id);
    olvidarEstado2fa(req.user.id);
    // Desactivar 2FA es un evento de seguridad de alto valor -- un atacante
    // con la sesión ya comprometida suele apagar el segundo factor antes de
    // moverse; que quede en el log permite correlacionarlo con lo que sigue.
    registrarAuditoria({
      accion: '2fa_desactivado',
      modulo: 'auth',
      entidadId: req.user.id,
      descripcion: `2FA desactivado — ${req.user.email}`,
      usuarioId: req.user.id,
      usuarioEmail: req.user.email,
      ip: req.ip,
      userAgent: req.headers?.['user-agent'],
    });
    res.json({ message: '2FA desactivado' });
  } catch (err) { next(err); }
}

/** POST /api/auth/2fa/confirm — paso 2 del login cuando 2FA está activo */
export async function confirm(req, res, next) {
  try {
    const rawToken = req.cookies?.['vigiiap_2fa_temp'];
    if (!rawToken) return res.status(401).json({ error: 'Token 2FA no encontrado. Inicia sesión de nuevo.' });

    let payload;
    try {
      payload = jwt.verify(rawToken, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ error: 'Token 2FA inválido o expirado' });
    }
    if (payload.scope !== '2fa') {
      return res.status(401).json({ error: 'Token incorrecto para este endpoint' });
    }

    const code = leerCodigo(req.body);
    if (!code) return res.status(400).json({ error: 'Código TOTP requerido' });

    const { bloqueaAhora } = await reservarIntentoSegundoFactor(payload.id);
    try {
      await tfService.verifyTotpOrBackup(payload.id, code);
    } catch (err) {
      if (err.status !== 401) throw err;
      registrarAuditoria({
        accion: bloqueaAhora ? '2fa_bloqueo' : '2fa_fallido',
        modulo: 'auth',
        resultado: 'fallo',
        entidadId: payload.id,
        descripcion: bloqueaAhora ? 'Cuenta bloqueada por códigos 2FA incorrectos' : 'Código 2FA incorrecto',
        usuarioId: payload.id,
        ip: req.ip,
        userAgent: req.headers?.['user-agent'],
      });
      if (!bloqueaAhora) throw err;
      res.clearCookie('vigiiap_2fa_temp', { httpOnly: true, secure: true, sameSite: 'Lax', path: RUTA_COOKIES_TEMPORALES });
      return res.status(429).json({ error: 'Cuenta bloqueada temporalmente por demasiados códigos incorrectos.', code: 'ACCOUNT_LOCKED' });
    }
    await limpiarFallosSegundoFactor(payload.id);

    const { rows } = await query(
      `SELECT id, nombre, email, rol, institucion, tipo_acceso, avatar_url, totp_enabled
       FROM usuarios WHERE id = $1`, [payload.id]
    );
    const user = rows[0];
    const tokens = await authService.issueTokenPair(user, {
      ip: req.ip, userAgent: req.headers['user-agent'],
    });
    try {
      await authService.cerrarLoginConSegundoFactor(user, { ip: req.ip, userAgent: req.headers['user-agent'] });
    } catch (errCierre) {
      logger.error('[2fa] No se pudo registrar el inicio de sesión:', errCierre.message);
    }

    res.clearCookie('vigiiap_2fa_temp', { httpOnly: true, secure: true, sameSite: 'Lax', path: RUTA_COOKIES_TEMPORALES });
    res.cookie(COOKIE_NAME, tokens.accessToken, authCookieOptions());
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, refreshCookieOptions());
    // Mismo shape que /auth/me — el frontend igual pide el perfil completo tras
    // confirmar el 2FA vía refreshProfile(), pero se mantiene consistente para
    // no dejar una trampa a otros consumidores (apps móviles, integraciones).
    res.json({
      token: tokens.accessToken,
      user: {
        id: user.id, nombre: user.nombre, email: user.email, rol: user.rol,
        institucion: user.institucion, tipo_acceso: user.tipo_acceso,
        avatar_url: user.avatar_url, twoFactorEnabled: user.totp_enabled,
      },
    });
  } catch (err) { next(err); }
}
