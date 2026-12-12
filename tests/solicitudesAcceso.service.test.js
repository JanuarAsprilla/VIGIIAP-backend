/**
 * Tests unitarios de solicitudesAcceso.service.js (aprobar / rechazar solicitudes de acceso).
 * Mockea BD, sesiones, correo y auditoría. Sin conexión real.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/config/database.js', () => ({ query: vi.fn(), getClient: vi.fn() }));
vi.mock('../src/modules/auth/auth.service.js', () => ({
  revokeAllRefreshTokens: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('../src/utils/mailer.js', () => ({
  notifySolicitudAcceso: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('../src/utils/auditLog.js', () => ({ registrarAuditoria: vi.fn() }));

import { query } from '../src/config/database.js';
import { revokeAllRefreshTokens } from '../src/modules/auth/auth.service.js';
import { notifySolicitudAcceso } from '../src/utils/mailer.js';
import { registrarAuditoria } from '../src/utils/auditLog.js';
import {
  aprobarSolicitud,
  rechazarSolicitud,
  MOTIVO_RECHAZO_MIN,
} from '../src/modules/admin/solicitudesAcceso.service.js';

const ADMIN = { adminId: 'admin-1', adminEmail: 'admin@iiap.org.co' };

const SOLICITANTE = {
  id: 'usr-1',
  nombre: 'Ana Rivas',
  email: 'ana@universidad.edu.co',
  rol: 'publico',
  activo: false,
  rol_solicitado: 'investigador',
  pendiente: true,
};

const MOTIVO_VALIDO = 'No pudimos verificar tu vínculo con la institución indicada.';

beforeEach(() => {
  vi.clearAllMocks();
});

function cargaSolicitante(fila) {
  query.mockResolvedValueOnce({ rows: fila ? [fila] : [] });
}

describe('aprobarSolicitud()', () => {
  it('activa la cuenta con el rol que pidió la persona y le avisa por correo', async () => {
    cargaSolicitante(SOLICITANTE);
    query.mockResolvedValueOnce({
      rows: [{ id: 'usr-1', nombre: 'Ana Rivas', email: SOLICITANTE.email, rol: 'investigador', activo: true }],
    });

    const resultado = await aprobarSolicitud({ id: 'usr-1', ...ADMIN });

    const [sql, params] = query.mock.calls[1];
    expect(sql).toMatch(/solicitud_decision = 'aprobada'/);
    expect(params).toEqual(['investigador', 'admin-1', 'usr-1']);
    expect(resultado.rol).toBe('investigador');
    expect(revokeAllRefreshTokens).toHaveBeenCalledWith('usr-1');
    expect(notifySolicitudAcceso).toHaveBeenCalledWith(
      expect.objectContaining({ decision: 'aprobada', rol: 'investigador', email: SOLICITANTE.email })
    );
    expect(registrarAuditoria).toHaveBeenCalledWith(
      expect.objectContaining({ accion: 'aprobar_solicitud_usuario', entidadId: 'usr-1', usuarioId: 'admin-1' })
    );
  });

  it('permite aprobar con otro rol distinto al pedido y lo deja en la auditoría', async () => {
    cargaSolicitante(SOLICITANTE);
    query.mockResolvedValueOnce({
      rows: [{ id: 'usr-1', nombre: 'Ana Rivas', email: SOLICITANTE.email, rol: 'tecnico', activo: true }],
    });

    await aprobarSolicitud({ id: 'usr-1', rol: 'tecnico', ...ADMIN });

    expect(query.mock.calls[1][1][0]).toBe('tecnico');
    expect(registrarAuditoria).toHaveBeenCalledWith(
      expect.objectContaining({ descripcion: expect.stringContaining('pedía investigador') })
    );
  });

  it('no revoca sesiones si el rol no cambia', async () => {
    cargaSolicitante({ ...SOLICITANTE, rol: 'publico', rol_solicitado: null });
    query.mockResolvedValueOnce({
      rows: [{ id: 'usr-1', nombre: 'Ana Rivas', email: SOLICITANTE.email, rol: 'publico', activo: true }],
    });

    await aprobarSolicitud({ id: 'usr-1', ...ADMIN });

    expect(revokeAllRefreshTokens).not.toHaveBeenCalled();
  });

  it('rechaza asignar admin_sig o un rol inexistente', async () => {
    cargaSolicitante(SOLICITANTE);
    await expect(aprobarSolicitud({ id: 'usr-1', rol: 'admin_sig', ...ADMIN })).rejects.toMatchObject({ status: 400 });
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('no deja resolver la propia solicitud', async () => {
    cargaSolicitante({ ...SOLICITANTE, id: 'admin-1' });
    await expect(aprobarSolicitud({ id: 'admin-1', ...ADMIN })).rejects.toMatchObject({ status: 400 });
  });

  it('responde 404 si el usuario no existe', async () => {
    cargaSolicitante(null);
    await expect(aprobarSolicitud({ id: 'nadie', ...ADMIN })).rejects.toMatchObject({ status: 404 });
  });

  it('responde 403 si el destino es una cuenta de administración', async () => {
    cargaSolicitante({ ...SOLICITANTE, rol: 'admin_sig' });
    await expect(aprobarSolicitud({ id: 'usr-1', ...ADMIN })).rejects.toMatchObject({ status: 403 });
    cargaSolicitante({ ...SOLICITANTE, rol: 'super_admin' });
    await expect(aprobarSolicitud({ id: 'usr-1', ...ADMIN })).rejects.toMatchObject({ status: 403 });
  });

  it('responde 409 si la solicitud ya fue resuelta', async () => {
    cargaSolicitante({ ...SOLICITANTE, pendiente: false });
    await expect(aprobarSolicitud({ id: 'usr-1', ...ADMIN })).rejects.toMatchObject({ status: 409 });
    expect(notifySolicitudAcceso).not.toHaveBeenCalled();
  });
});

describe('rechazarSolicitud()', () => {
  it('desactiva la cuenta, guarda el motivo, cierra sesiones y avisa a la persona', async () => {
    cargaSolicitante(SOLICITANTE);
    query.mockResolvedValueOnce({
      rows: [{ id: 'usr-1', nombre: 'Ana Rivas', email: SOLICITANTE.email, rol: 'publico', activo: false }],
    });

    await rechazarSolicitud({ id: 'usr-1', motivo: `  ${MOTIVO_VALIDO}  `, ...ADMIN });

    const [sql, params] = query.mock.calls[1];
    expect(sql).toMatch(/solicitud_decision = 'rechazada'/);
    expect(params).toEqual(['admin-1', MOTIVO_VALIDO, 'usr-1']);
    expect(revokeAllRefreshTokens).toHaveBeenCalledWith('usr-1');
    expect(notifySolicitudAcceso).toHaveBeenCalledWith(
      expect.objectContaining({ decision: 'rechazada', motivo: MOTIVO_VALIDO })
    );
    expect(registrarAuditoria).toHaveBeenCalledWith(
      expect.objectContaining({ accion: 'rechazar_solicitud_usuario', entidadId: 'usr-1' })
    );
  });

  it('exige un motivo de al menos el mínimo de caracteres, sin tocar la base', async () => {
    await expect(rechazarSolicitud({ id: 'usr-1', motivo: 'corto', ...ADMIN })).rejects.toMatchObject({ status: 400 });
    await expect(rechazarSolicitud({ id: 'usr-1', motivo: ' '.repeat(MOTIVO_RECHAZO_MIN + 5), ...ADMIN }))
      .rejects.toMatchObject({ status: 400 });
    await expect(rechazarSolicitud({ id: 'usr-1', ...ADMIN })).rejects.toMatchObject({ status: 400 });
    expect(query).not.toHaveBeenCalled();
  });

  it('no permite rechazar cuentas de administración ni solicitudes ya resueltas', async () => {
    cargaSolicitante({ ...SOLICITANTE, rol: 'super_admin' });
    await expect(rechazarSolicitud({ id: 'usr-1', motivo: MOTIVO_VALIDO, ...ADMIN })).rejects.toMatchObject({ status: 403 });
    cargaSolicitante({ ...SOLICITANTE, pendiente: false });
    await expect(rechazarSolicitud({ id: 'usr-1', motivo: MOTIVO_VALIDO, ...ADMIN })).rejects.toMatchObject({ status: 409 });
    expect(notifySolicitudAcceso).not.toHaveBeenCalled();
  });
});
