/**
 * VIGIIAP — Solicitudes de acceso
 * Un administrador aprueba (con el rol pedido u otro) o rechaza, con motivo, la
 * cuenta que una persona creó por formulario o por Google/Microsoft.
 */
import { query } from '../../config/database.js';
import { revokeAllRefreshTokens } from '../auth/auth.service.js';
import { registrarAuditoria } from '../../utils/auditLog.js';
import { notifySolicitudAcceso } from '../../utils/mailer.js';

export const ROLES_APROBABLES = ['investigador', 'tecnico', 'institucional', 'publico'];
export const MOTIVO_RECHAZO_MIN = 10;

/** SQL de "pendiente de revisión": sin decisión y con un rol por aprobar o la cuenta sin activar. */
export const CONDICION_PENDIENTE =
  '(solicitud_decision IS NULL AND (rol_solicitado IS NOT NULL OR (activo = false AND last_login_at IS NULL)))';

function fallo(mensaje, status) {
  return Object.assign(new Error(mensaje), { status });
}

async function cargarSolicitante(id) {
  const { rows } = await query(
    `SELECT id, nombre, email, rol, activo, rol_solicitado, ${CONDICION_PENDIENTE} AS pendiente
     FROM usuarios WHERE id = $1`,
    [id]
  );
  return rows[0];
}

function validarResolucion(destino, id, adminId) {
  if (id === adminId) throw fallo('No puedes resolver tu propia solicitud', 400);
  if (!destino) throw fallo('Usuario no encontrado', 404);
  if (destino.rol === 'super_admin' || destino.rol === 'admin_sig') {
    throw fallo('Las cuentas de administración no pasan por solicitudes de acceso', 403);
  }
  if (!destino.pendiente) throw fallo('Esta solicitud ya fue resuelta o no está pendiente', 409);
}

/** Aprueba la solicitud: activa la cuenta y asigna el rol pedido (o el que elija el admin). */
export async function aprobarSolicitud({ id, rol, adminId, adminEmail }) {
  const destino = await cargarSolicitante(id);
  validarResolucion(destino, id, adminId);

  const rolFinal = rol ?? destino.rol_solicitado ?? destino.rol;
  if (!ROLES_APROBABLES.includes(rolFinal)) throw fallo('Rol inválido', 400);

  const { rows } = await query(
    `UPDATE usuarios
        SET rol = $1, rol_solicitado = NULL, activo = true,
            solicitud_decision = 'aprobada', solicitud_resuelta_en = NOW(),
            solicitud_resuelta_por = $2, solicitud_motivo_rechazo = NULL,
            actualizado_en = NOW()
      WHERE id = $3
      RETURNING id, nombre, email, rol, activo`,
    [rolFinal, adminId, id]
  );
  const usuario = rows[0];

  // El token de acceso lleva el rol: se revocan las sesiones para que no siga vigente el anterior.
  if (rolFinal !== destino.rol) await revokeAllRefreshTokens(id).catch(() => {});

  notifySolicitudAcceso({ email: usuario.email, nombre: usuario.nombre, decision: 'aprobada', rol: rolFinal }).catch(() => {});
  const pedia = destino.rol_solicitado && destino.rol_solicitado !== rolFinal ? ` (pedía ${destino.rol_solicitado})` : '';
  registrarAuditoria({
    accion: 'aprobar_solicitud_usuario',
    modulo: 'admin',
    entidadId: id,
    descripcion: `Admin aprobó el acceso de ${usuario.email} con rol ${rolFinal}${pedia}`,
    usuarioId: adminId,
    usuarioEmail: adminEmail,
  });
  return usuario;
}

/** Rechaza la solicitud: la cuenta queda inactiva y la persona recibe el motivo por correo. */
export async function rechazarSolicitud({ id, motivo, adminId, adminEmail }) {
  const texto = (motivo ?? '').trim();
  if (texto.length < MOTIVO_RECHAZO_MIN) {
    throw fallo(`El motivo del rechazo debe tener al menos ${MOTIVO_RECHAZO_MIN} caracteres`, 400);
  }
  const destino = await cargarSolicitante(id);
  validarResolucion(destino, id, adminId);

  const { rows } = await query(
    `UPDATE usuarios
        SET rol_solicitado = NULL, activo = false,
            solicitud_decision = 'rechazada', solicitud_resuelta_en = NOW(),
            solicitud_resuelta_por = $1, solicitud_motivo_rechazo = $2,
            actualizado_en = NOW()
      WHERE id = $3
      RETURNING id, nombre, email, rol, activo`,
    [adminId, texto, id]
  );
  const usuario = rows[0];

  await revokeAllRefreshTokens(id).catch(() => {});
  notifySolicitudAcceso({ email: usuario.email, nombre: usuario.nombre, decision: 'rechazada', motivo: texto }).catch(() => {});
  registrarAuditoria({
    accion: 'rechazar_solicitud_usuario',
    modulo: 'admin',
    entidadId: id,
    descripcion: `Admin rechazó el acceso de ${usuario.email}`,
    usuarioId: adminId,
    usuarioEmail: adminEmail,
  });
  return usuario;
}
