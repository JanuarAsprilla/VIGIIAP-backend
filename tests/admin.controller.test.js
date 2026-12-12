/**
 * Tests directos para admin.controller.js — funciones con 0% de cobertura.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/modules/admin/admin.service.js', () => ({
  getConfiguracion:   vi.fn(),
  setConfiguracion:   vi.fn(),
  listarUsuarios:     vi.fn(),
  crearUsuario:       vi.fn(),
  actualizarUsuario:  vi.fn(),
  eliminarUsuario:    vi.fn(),
  getAuditLog:        vi.fn(),
  getErrorLog:        vi.fn(),
  actualizarEstadoError: vi.fn(),
  getSuperStats:      vi.fn(),
  crearAdminSig:      vi.fn(),
  getReporte:         vi.fn(),
  getDashboardTendencias: vi.fn(),
  listarAdministradores: vi.fn(),
}));

vi.mock('../src/config/database.js', () => ({
  query: vi.fn().mockResolvedValue({ rows: [{ count: '5' }] }),
  getClient: vi.fn(),
}));

vi.mock('../src/modules/admin/modulos.service.js', () => ({
  MODULOS: [
    { clave: 'usuarios', nombre: 'Usuarios' },
    { clave: 'mapas', nombre: 'Mapas' },
  ],
  setPermisosAdmin: vi.fn(),
}));

vi.mock('../src/utils/dataCustody.js', () => ({
  getCadenaCustodia:    vi.fn().mockResolvedValue([]),
  getDescargasRecurso:  vi.fn().mockResolvedValue([]),
  ACCION: {},
  registrarCustodia:    vi.fn(),
  registrarDescarga:    vi.fn(),
  registrarScanArchivo: vi.fn(),
}));

vi.mock('../src/utils/auditLog.js', () => ({
  registrarAuditoria: vi.fn(),
}));

vi.mock('../src/utils/mailer.js', () => ({
  notifyUsuarioActivacion: vi.fn().mockResolvedValue(undefined),
  notifyRolCambiado:       vi.fn().mockResolvedValue(undefined),
  sendTestEmail:           vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../src/modules/admin/solicitudesAcceso.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  aprobarSolicitud:  vi.fn(),
  rechazarSolicitud: vi.fn(),
}));

vi.mock('../src/modules/auth/auth.service.js', () => ({
  revokeAllRefreshTokens: vi.fn().mockResolvedValue(undefined),
}));

import * as adminService from '../src/modules/admin/admin.service.js';
import { query } from '../src/config/database.js';
import { aprobarSolicitud, rechazarSolicitud } from '../src/modules/admin/solicitudesAcceso.service.js';
import { getCadenaCustodia, getDescargasRecurso } from '../src/utils/dataCustody.js';
import { registrarAuditoria } from '../src/utils/auditLog.js';
import { notifyUsuarioActivacion, notifyRolCambiado, sendTestEmail } from '../src/utils/mailer.js';
import { revokeAllRefreshTokens } from '../src/modules/auth/auth.service.js';
import { setPermisosAdmin } from '../src/modules/admin/modulos.service.js';
import {
  getConfiguracion, setConfiguracion, probarCorreo, stats, resetStatsCache,
  dashboardTendencias,
  listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario,
  auditLog, errorLog, actualizarEstadoError, superStats, crearAdmin, custodiaRecurso, descargasRecurso,
  descargasStats, scanLog, batchUsuarios, reportes,
  listarAdministradores, setPermisosAdminController, resolverSolicitudUsuario,
} from '../src/modules/admin/admin.controller.js';

const mockNext = vi.fn();
const ADMIN = { id: 'uuid-admin', email: 'admin@iiap.org.co', rol: 'admin_sig' };
const SUPERADMIN = { id: 'uuid-super', email: 'super@iiap.org.co', rol: 'super_admin', ip: '127.0.0.1' };
const TARGET_1 = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
const TARGET_2 = 'b2c3d4e5-f6a7-8901-bcde-f01234567891';
const SUPER_TARGET = 'c3d4e5f6-a7b8-9012-cdef-012345678912';

function res() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn(), end: vi.fn() };
}

describe('admin.controller → reportes()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('responde con el resultado de adminService.getReporte(req.query)', async () => {
    adminService.getReporte.mockResolvedValue({ periodo: 'semana' });
    const r = res();
    await reportes({ query: { periodo: 'semana' } }, r, mockNext);
    expect(adminService.getReporte).toHaveBeenCalledWith({ periodo: 'semana' });
    expect(r.json).toHaveBeenCalledWith({ periodo: 'semana' });
  });

  it('llama next(err) si el servicio lanza (ej. período inválido → 400)', async () => {
    adminService.getReporte.mockRejectedValue(Object.assign(new Error('bad'), { status: 400 }));
    await reportes({ query: { periodo: 'x' } }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── getConfiguracion() ────────────────────────────────────────────────────

describe('admin.controller → getConfiguracion()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('a super_admin le retorna la configuración completa', async () => {
    adminService.getConfiguracion.mockResolvedValue({ siteName: 'VIGIIAP' });
    const r = res();
    await getConfiguracion({ user: SUPERADMIN }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ siteName: 'VIGIIAP', mail_pass_configurado: false });
  });

  it('nunca devuelve mail_pass en texto plano — solo si hay algo guardado', async () => {
    adminService.getConfiguracion.mockResolvedValue({ siteName: 'VIGIIAP', mail_pass: 'secreto-real' });
    const r = res();
    await getConfiguracion({ user: SUPERADMIN }, r, mockNext);
    const body = r.json.mock.calls[0][0];
    expect(body.mail_pass).toBeUndefined();
    expect(body.mail_pass_configurado).toBe(true);
  });

  it('a admin_sig le quita todas las claves exclusivas de super_admin, no solo mail_pass', async () => {
    adminService.getConfiguracion.mockResolvedValue({
      siteName: 'VIGIIAP',
      mail_host: 'smtp.gmail.com', mail_port: '587', mail_secure: 'false', mail_user: 'x@iiap.org.co', mail_pass: 'secreto',
      modoMantenimiento: 'true', mensajeMantenimiento: 'En mantenimiento',
      politicaPrivacidad: 'texto legal',
      cors_extra_origins: 'https://otro.co', rate_limit_max: '200', admin_email_fallback: 'r@iiap.org.co',
    });
    const r = res();
    await getConfiguracion({ user: ADMIN }, r, mockNext);
    const body = r.json.mock.calls[0][0];
    expect(body).toEqual({ siteName: 'VIGIIAP' });
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.getConfiguracion.mockRejectedValue(new Error('db'));
    await getConfiguracion({ user: SUPERADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── setConfiguracion() ────────────────────────────────────────────────────

describe('admin.controller → setConfiguracion()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 400 si body es null', async () => {
    const r = res();
    await setConfiguracion({ body: null, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si body es array', async () => {
    const r = res();
    await setConfiguracion({ body: [], user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 con claves no permitidas', async () => {
    const r = res();
    await setConfiguracion({ body: { claveRara: 'x' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/no permitidas/i);
  });

  it('retorna 400 si booleano recibe un string inválido', async () => {
    const r = res();
    await setConfiguracion({ body: { emailNotifs: 'si' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si string supera maxLength', async () => {
    const r = res();
    await setConfiguracion({ body: { siteName: 'x'.repeat(101) }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si valor de campo string no es string', async () => {
    const r = res();
    await setConfiguracion({ body: { siteName: 123 }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('guarda configuración válida y responde con mensaje', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({ body: { siteName: 'VIGIIAP' }, user: ADMIN }, r, mockNext);
    expect(adminService.setConfiguracion).toHaveBeenCalledOnce();
    expect(r.json).toHaveBeenCalledWith({ message: expect.any(String) });
  });

  it('acepta booleano true como modoMantenimiento', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({ body: { modoMantenimiento: true }, user: SUPERADMIN }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ message: expect.any(String) });
  });

  it('retorna 403 si admin_sig intenta modificar modoMantenimiento', async () => {
    const r = res();
    await setConfiguracion({ body: { modoMantenimiento: true }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('retorna 403 si admin_sig intenta modificar mensajeMantenimiento', async () => {
    const r = res();
    await setConfiguracion({ body: { mensajeMantenimiento: 'Volvemos pronto.' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.setConfiguracion.mockRejectedValue(new Error('db'));
    await setConfiguracion({ body: { siteName: 'X' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('retorna 403 si admin_sig intenta modificar cualquier ajuste SMTP (mail_host, mail_pass, etc.)', async () => {
    const r = res();
    await setConfiguracion({ body: { mail_host: 'smtp.evil.co' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('super_admin sí puede guardar la config SMTP completa', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({
      body: { mail_host: 'smtp.instituto.co', mail_port: '587', mail_secure: false, mail_user: 'x@iiap.org.co', mail_pass: 'clave' },
      user: SUPERADMIN,
    }, r, mockNext);
    expect(adminService.setConfiguracion).toHaveBeenCalledOnce();
    expect(r.json).toHaveBeenCalledWith({ message: expect.any(String) });
  });

  it('retorna 400 si mail_port no es un número', async () => {
    const r = res();
    await setConfiguracion({ body: { mail_port: 'ochenta-y-siete' }, user: SUPERADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('retorna 403 si admin_sig intenta modificar mail_remitente o mail_remitente_nombre', async () => {
    const r = res();
    await setConfiguracion({ body: { mail_remitente: 'notificaciones@iiap.org.co' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('super_admin sí puede guardar mail_remitente y mail_remitente_nombre', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({
      body: { mail_remitente: 'notificaciones@iiap.org.co', mail_remitente_nombre: 'VIGIIAP' },
      user: SUPERADMIN,
    }, r, mockNext);
    expect(adminService.setConfiguracion).toHaveBeenCalledOnce();
  });

  it.each(['email', 'mail_remitente', 'mail_user'])('retorna 400 si %s no tiene formato de correo válido', async (campo) => {
    const r = res();
    await setConfiguracion({ body: { [campo]: 'no-es-un-correo' }, user: SUPERADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/formato inválido/i);
    expect(adminService.setConfiguracion).not.toHaveBeenCalled();
  });

  it('acepta un correo con formato válido en email', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({ body: { email: 'info@iiap.org.co' }, user: ADMIN }, r, mockNext);
    expect(adminService.setConfiguracion).toHaveBeenCalledOnce();
  });

  it('email vacío no dispara el error de formato (campo opcional)', async () => {
    adminService.setConfiguracion.mockResolvedValue(undefined);
    const r = res();
    await setConfiguracion({ body: { email: '' }, user: ADMIN }, r, mockNext);
    expect(adminService.setConfiguracion).toHaveBeenCalledOnce();
  });
});

// ── probarCorreo() ────────────────────────────────────────────────────────

describe('admin.controller → probarCorreo()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('envía el correo de prueba a la dirección del propio usuario autenticado, nunca a una del body', async () => {
    const r = res();
    await probarCorreo({ user: SUPERADMIN, body: { to: 'otro@fuera.co' } }, r, mockNext);
    expect(sendTestEmail).toHaveBeenCalledWith(SUPERADMIN.email);
    expect(sendTestEmail).not.toHaveBeenCalledWith('otro@fuera.co');
    expect(r.json).toHaveBeenCalledWith({ message: expect.stringContaining(SUPERADMIN.email) });
  });

  it('llama next(err) si el envío falla — el super_admin necesita ver la razón real', async () => {
    sendTestEmail.mockRejectedValue(Object.assign(new Error('SMTP no configurado'), { status: 400 }));
    await probarCorreo({ user: SUPERADMIN, body: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── stats() ───────────────────────────────────────────────────────────────

describe('admin.controller → stats()', () => {
  beforeEach(() => { vi.clearAllMocks(); resetStatsCache(); });

  it('retorna objeto de estadísticas', async () => {
    query.mockResolvedValue({ rows: [{ count: '10' }] });
    const r = res();
    await stats({}, r, mockNext);
    const body = r.json.mock.calls[0][0];
    expect(body).toHaveProperty('usuarios');
    expect(body).toHaveProperty('solicitudesPendientes');
  });

  it('incluye el desglose de usuarios por rol, activos y sin el super administrador', async () => {
    query.mockImplementation(async (sql) => (
      sql.includes('GROUP BY rol')
        ? { rows: [{ rol: 'admin_sig', count: '3' }, { rol: 'institucional', count: '1' }, { rol: 'publico', count: '1' }] }
        : { rows: [{ count: '5' }] }
    ));
    const r = res();
    await stats({}, r, mockNext);

    expect(r.json.mock.calls[0][0].usuariosPorRol).toEqual({ admin_sig: 3, institucional: 1, publico: 1 });
    const sqlPorRol = query.mock.calls.map(([s]) => s).find((s) => s.includes('GROUP BY rol'));
    expect(sqlPorRol).toContain('activo = true');
    expect(sqlPorRol).toContain("rol != 'super_admin'");
  });

  it('llama next(err) si query lanza', async () => {
    query.mockRejectedValue(new Error('db'));
    await stats({}, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('retorna la respuesta cacheada sin volver a consultar la BD dentro de 30s', async () => {
    query.mockResolvedValue({ rows: [{ count: '10' }] });
    const r1 = res();
    await stats({}, r1, mockNext);
    expect(query).toHaveBeenCalled();

    query.mockClear();
    const r2 = res();
    await stats({}, r2, mockNext);
    expect(query).not.toHaveBeenCalled();
    expect(r2.json).toHaveBeenCalledWith(r1.json.mock.calls[0][0]);
  });
});

// ── listarUsuarios() ──────────────────────────────────────────────────────

describe('admin.controller → listarUsuarios()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('delega al servicio y retorna el resultado', async () => {
    adminService.listarUsuarios.mockResolvedValue({ data: [], meta: {} });
    const r = res();
    await listarUsuarios({ query: {} }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [], meta: {} });
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.listarUsuarios.mockRejectedValue(new Error('db'));
    await listarUsuarios({ query: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── crearUsuario() ────────────────────────────────────────────────────────

describe('admin.controller → crearUsuario()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 422 si faltan campos obligatorios (Zod)', async () => {
    const r = res();
    await crearUsuario({ body: { nombre: 'Juan' }, user: ADMIN }, r, mockNext);
    // Zod lanza ZodError → errorHandler devuelve 422 (no 400)
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('crea usuario y retorna 201 sin exponer _passwordTemporal', async () => {
    adminService.crearUsuario.mockResolvedValue({
      id: 'u1', nombre: 'Juan', email: 'j@j.co', _passwordTemporal: 'secret',
    });
    const r = res();
    await crearUsuario({
      body: { nombre: 'Juan', email: 'j@j.co', rol: 'investigador' },
      user: ADMIN,
    }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(201);
    expect(r.json.mock.calls[0][0]).not.toHaveProperty('_passwordTemporal');
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.crearUsuario.mockRejectedValue(new Error('dup'));
    await crearUsuario({
      body: { nombre: 'X', email: 'x@x.co', rol: 'investigador' },
      user: ADMIN,
    }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('pasa el rol del caller (adminRol) al servicio — necesario para el guard anti-escalación', async () => {
    adminService.crearUsuario.mockResolvedValue({ id: 'u1', nombre: 'Juan', email: 'j@j.co' });
    await crearUsuario({
      body: { nombre: 'Juan', email: 'j@j.co', rol: 'investigador' },
      user: ADMIN,
    }, res(), mockNext);
    expect(adminService.crearUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ adminRol: ADMIN.rol })
    );
  });
});

// ── actualizarUsuario() ───────────────────────────────────────────────────

describe('admin.controller → actualizarUsuario()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('actualiza y retorna el usuario', async () => {
    adminService.actualizarUsuario.mockResolvedValue({ id: 'u1', rol: 'admin_sig' });
    const r = res();
    await actualizarUsuario({ params: { id: 'u1' }, body: { rol: 'admin_sig' }, user: ADMIN }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ rol: 'admin_sig' }));
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.actualizarUsuario.mockRejectedValue(new Error('db'));
    await actualizarUsuario({ params: { id: 'u1' }, body: {}, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  // Regresión: activo debe validarse como boolean real, no coercionarse con
  // Boolean(). Boolean("false") === true — un admin que envíe activo:"false"
  // (ej. desde un formulario sin JS o un cliente que serializa a string)
  // dejaría la cuenta activa creyendo haberla desactivado.
  it('rechaza activo como string en vez de silenciarlo con Boolean()', async () => {
    await actualizarUsuario({ params: { id: 'u1' }, body: { activo: 'false' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    expect(adminService.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('acepta activo como boolean real y lo pasa tal cual al servicio', async () => {
    adminService.actualizarUsuario.mockResolvedValue({ id: 'u1', activo: false });
    await actualizarUsuario({ params: { id: 'u1' }, body: { activo: false }, user: ADMIN }, res(), mockNext);
    expect(adminService.actualizarUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ activo: false })
    );
  });
});

// ── eliminarUsuario() ─────────────────────────────────────────────────────

describe('admin.controller → eliminarUsuario()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('elimina el usuario y responde 204', async () => {
    adminService.eliminarUsuario.mockResolvedValue(undefined);
    const r = res();
    await eliminarUsuario({ params: { id: 'u1' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(204);
    expect(r.end).toHaveBeenCalled();
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.eliminarUsuario.mockRejectedValue(new Error('db'));
    await eliminarUsuario({ params: { id: 'u1' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── auditLog() ────────────────────────────────────────────────────────────

describe('admin.controller → auditLog()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna el log de auditoría', async () => {
    adminService.getAuditLog.mockResolvedValue({ data: [{ id: 1 }], meta: {} });
    const r = res();
    await auditLog({ query: {} }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ data: expect.any(Array) }));
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.getAuditLog.mockRejectedValue(new Error('db'));
    await auditLog({ query: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  // REGRESIÓN (auditoría dinámica con ZAP, mismo patrón que el 500 de
  // documentos?anio=): fechaDesde/fechaHasta llegaban crudos hasta
  // `creado_en >= $N` contra una columna TIMESTAMPTZ sin validar el
  // formato -- ahora el esquema Zod lo rechaza antes de llegar al servicio.
  it('llama next(ZodError) si fechaDesde no tiene formato YYYY-MM-DD, sin llegar al servicio', async () => {
    await auditLog({ query: { fechaDesde: 'no-es-una-fecha' } }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    expect(adminService.getAuditLog).not.toHaveBeenCalled();
  });
});

// ── errorLog() ───────────────────────────────────────────────────────────

describe('admin.controller → errorLog()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna el registro de errores', async () => {
    adminService.getErrorLog.mockResolvedValue({ data: [{ id: 1 }], meta: {} });
    const r = res();
    await errorLog({ query: {} }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ data: expect.any(Array) }));
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.getErrorLog.mockRejectedValue(new Error('db'));
    await errorLog({ query: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── actualizarEstadoError() ──────────────────────────────────────────────────

describe('admin.controller → actualizarEstadoError()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('actualiza el estado y registra auditoría', async () => {
    adminService.actualizarEstadoError.mockResolvedValue({ id: 7, estado: 'revisando' });
    const r = res();
    await actualizarEstadoError({ params: { id: '7' }, body: { estado: 'revisando' }, user: ADMIN }, r, mockNext);

    expect(adminService.actualizarEstadoError).toHaveBeenCalledWith('7', 'revisando', ADMIN.email);
    expect(r.json).toHaveBeenCalledWith({ id: 7, estado: 'revisando' });
    expect(registrarAuditoria).toHaveBeenCalledWith(expect.objectContaining({
      accion: 'update_error_estado', modulo: 'errores', entidadId: '7',
    }));
  });

  it('rechaza un estado fuera del enum antes de llegar al servicio', async () => {
    await actualizarEstadoError({ params: { id: '7' }, body: { estado: 'archivado' }, user: ADMIN }, res(), mockNext);

    expect(adminService.actualizarEstadoError).not.toHaveBeenCalled();
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('llama next(err) si el servicio lanza (ej. 404 error no encontrado)', async () => {
    adminService.actualizarEstadoError.mockRejectedValue(Object.assign(new Error('Error no encontrado'), { status: 404 }));
    await actualizarEstadoError({ params: { id: '999' }, body: { estado: 'resuelto' }, user: ADMIN }, res(), mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    expect(registrarAuditoria).not.toHaveBeenCalled();
  });
});

// ── superStats() ──────────────────────────────────────────────────────────

describe('admin.controller → superStats()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna super estadísticas', async () => {
    adminService.getSuperStats.mockResolvedValue({ total: 100 });
    const r = res();
    await superStats({}, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ total: 100 });
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.getSuperStats.mockRejectedValue(new Error('db'));
    await superStats({}, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── crearAdmin() ──────────────────────────────────────────────────────────

describe('admin.controller → crearAdmin()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 422 si faltan nombre o email (Zod)', async () => {
    const r = res();
    await crearAdmin({ body: { nombre: 'Juan' }, user: ADMIN }, r, mockNext);
    // Zod lanza ZodError → errorHandler devuelve 422 (no 400)
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('crea admin y retorna 201 sin exponer _passwordTemporal', async () => {
    adminService.crearAdminSig.mockResolvedValue({
      id: 'a1', nombre: 'Admin', email: 'a@a.co', _passwordTemporal: 'secret',
    });
    const r = res();
    await crearAdmin({ body: { nombre: 'Admin', email: 'a@a.co' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(201);
    expect(r.json.mock.calls[0][0]).not.toHaveProperty('_passwordTemporal');
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.crearAdminSig.mockRejectedValue(new Error('db'));
    await crearAdmin({ body: { nombre: 'X', email: 'x@x.co' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── listarAdministradores() ───────────────────────────────────────────────

describe('admin.controller → listarAdministradores()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna el resultado del servicio', async () => {
    adminService.listarAdministradores.mockResolvedValue({ data: [], meta: { total: 0 } });
    const r = res();
    await listarAdministradores({ query: {} }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [], meta: { total: 0 } });
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.listarAdministradores.mockRejectedValue(new Error('db'));
    await listarAdministradores({ query: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── setPermisosAdminController() ──────────────────────────────────────────

describe('admin.controller → setPermisosAdminController()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 422 si el body no valida (Zod)', async () => {
    await setPermisosAdminController(
      { params: { id: 'a1' }, body: { permisos: [{ modulo: 'inventado', puede_ver: true }] }, user: SUPERADMIN },
      res(), mockNext,
    );
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('llama a setPermisosAdmin con el id y los permisos, retorna el resultado', async () => {
    setPermisosAdmin.mockResolvedValue([{ modulo: 'mapas', puede_ver: true, puede_editar: true }]);
    const r = res();
    await setPermisosAdminController(
      { params: { id: 'a1' }, body: { permisos: [{ modulo: 'mapas', puede_ver: true, puede_editar: true }] }, user: SUPERADMIN },
      r, mockNext,
    );
    expect(setPermisosAdmin).toHaveBeenCalledWith(
      'a1',
      [{ modulo: 'mapas', puede_ver: true, puede_editar: true }],
      { superAdminId: SUPERADMIN.id },
    );
    expect(r.json).toHaveBeenCalledWith({ data: [{ modulo: 'mapas', puede_ver: true, puede_editar: true }] });
  });

  it('llama next(err) si el servicio lanza', async () => {
    setPermisosAdmin.mockRejectedValue(Object.assign(new Error('no admin_sig'), { status: 400 }));
    await setPermisosAdminController(
      { params: { id: 'u1' }, body: { permisos: [{ modulo: 'mapas', puede_ver: true }] }, user: SUPERADMIN },
      res(), mockNext,
    );
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── custodiaRecurso() ─────────────────────────────────────────────────────

describe('admin.controller → custodiaRecurso()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 400 si faltan tipo o id', async () => {
    const r = res();
    await custodiaRecurso({ query: { tipo: 'mapa' } }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si tipo no es mapa|documento', async () => {
    const r = res();
    await custodiaRecurso({ query: { tipo: 'otro', id: 'uuid-x' } }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('llama next(err) si getCadenaCustodia lanza', async () => {
    getCadenaCustodia.mockRejectedValueOnce(new Error('db'));
    await custodiaRecurso({ query: { tipo: 'mapa', id: 'uuid-x' } }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── descargasRecurso() ────────────────────────────────────────────────────

describe('admin.controller → descargasRecurso()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 400 si faltan tipo o id', async () => {
    const r = res();
    await descargasRecurso({ query: {} }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si tipo es inválido', async () => {
    const r = res();
    await descargasRecurso({ query: { tipo: 'otro', id: 'x' } }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('llama next(err) si getDescargasRecurso lanza', async () => {
    getDescargasRecurso.mockRejectedValueOnce(new Error('db'));
    await descargasRecurso({ query: { tipo: 'documento', id: 'uuid-x' } }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── descargasStats() ──────────────────────────────────────────────────────

describe('admin.controller → descargasStats()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna estadísticas de descargas', async () => {
    query.mockResolvedValueOnce({ rows: [{ tipo_recurso: 'mapa', total_descargas: 5, recurso_id: 'u1', recurso_titulo: 'Mapa', usuarios_unicos: 3, ultima_descarga: new Date() }] });
    const r = res();
    await descargasStats({}, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: expect.any(Array) });
  });

  it('llama next(err) si query lanza', async () => {
    query.mockRejectedValueOnce(new Error('db'));
    await descargasStats({}, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ─── Success paths for custodiaRecurso and descargasRecurso ───────────────

describe('admin.controller → custodiaRecurso() — success', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna custodia de mapa', async () => {
    getCadenaCustodia.mockResolvedValueOnce([{ accion: 'ingreso' }]);
    const r = res();
    await custodiaRecurso({ query: { tipo: 'mapa', id: 'uuid-m1' }, user: { rol: 'admin_sig' } }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [{ accion: 'ingreso' }] });
    expect(getCadenaCustodia).toHaveBeenCalledWith('mapa', 'uuid-m1', { viewerRol: 'admin_sig' });
  });

  it('retorna custodia de documento', async () => {
    getCadenaCustodia.mockResolvedValueOnce([]);
    const r = res();
    await custodiaRecurso({ query: { tipo: 'documento', id: 'uuid-d1' } }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [] });
  });
});

describe('admin.controller → descargasRecurso() — success', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna descargas de mapa', async () => {
    getDescargasRecurso.mockResolvedValueOnce([{ usuario_email: 'a@a.co' }]);
    const r = res();
    await descargasRecurso({ query: { tipo: 'mapa', id: 'uuid-m1' }, user: { rol: 'admin_sig' } }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [{ usuario_email: 'a@a.co' }] });
    expect(getDescargasRecurso).toHaveBeenCalledWith('mapa', 'uuid-m1', { viewerRol: 'admin_sig' });
  });

  it('retorna descargas de documento', async () => {
    getDescargasRecurso.mockResolvedValueOnce([]);
    const r = res();
    await descargasRecurso({ query: { tipo: 'documento', id: 'uuid-d1' } }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [] });
  });
});

// ── scanLog() ────────────────────────────────────────────────────────────

describe('admin.controller → scanLog()', () => {
  beforeEach(() => vi.clearAllMocks());
  const SUPER = { rol: 'super_admin' };

  it('a un admin_sig le oculta los escaneos subidos por cuentas super_admin', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    await scanLog({ user: { rol: 'admin_sig' }, query: { resultado: 'rejected' } }, res(), mockNext);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/uploaded_by IS NULL OR uploaded_by NOT IN \(SELECT id FROM usuarios WHERE rol = 'super_admin'\)/);
    expect(params).toEqual(['rejected', 50]);
  });

  it('retorna el log de escaneo sin filtros', async () => {
    query.mockResolvedValueOnce({ rows: [{ id: 1, resultado: 'clean' }] });
    const r = res();
    await scanLog({ user: SUPER, query: {} }, r, mockNext);
    expect(r.json).toHaveBeenCalledWith({ data: [{ id: 1, resultado: 'clean' }] });
    const [sql, params] = query.mock.calls[0];
    expect(sql).not.toContain('WHERE');
    expect(params).toEqual([50]);
  });

  it('filtra por resultado cuando es un valor permitido', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const r = res();
    await scanLog({ user: SUPER, query: { resultado: 'rejected' } }, r, mockNext);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toContain('WHERE resultado = $1');
    expect(params).toEqual(['rejected', 50]);
  });

  it('ignora resultado con valor no permitido', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const r = res();
    await scanLog({ user: SUPER, query: { resultado: 'malware' } }, r, mockNext);
    const [sql, params] = query.mock.calls[0];
    expect(sql).not.toContain('WHERE');
    expect(params).toEqual([50]);
  });

  it('limita el limit a un máximo de 200', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const r = res();
    await scanLog({ user: SUPER, query: { limit: '9999' } }, r, mockNext);
    const [, params] = query.mock.calls[0];
    expect(params).toEqual([200]);
  });

  it('usa 50 como límite por defecto si limit no es numérico', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const r = res();
    await scanLog({ user: SUPER, query: { limit: 'abc' } }, r, mockNext);
    const [, params] = query.mock.calls[0];
    expect(params).toEqual([50]);
  });

  it('llama next(err) si query lanza', async () => {
    query.mockRejectedValueOnce(new Error('db'));
    await scanLog({ user: SUPER, query: {} }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── batchUsuarios() ──────────────────────────────────────────────────────

describe('admin.controller → batchUsuarios()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('retorna 400 si ids no es un array', async () => {
    const r = res();
    await batchUsuarios({ body: { ids: 'no-array', accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si ids es un array vacío', async () => {
    const r = res();
    await batchUsuarios({ body: { ids: [], accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
  });

  it('retorna 400 si ids supera los 50 elementos', async () => {
    const r = res();
    const ids = Array.from({ length: 51 }, () => TARGET_1);
    await batchUsuarios({ body: { ids, accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/Máximo 50/);
  });

  it('retorna 400 si algún id no es un UUID válido', async () => {
    const r = res();
    await batchUsuarios({ body: { ids: ['no-uuid'], accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/UUIDs válidos/);
  });

  it('retorna 400 si accion no es válida', async () => {
    const r = res();
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'volar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/accion debe ser/);
  });

  it('retorna 400 si accion es cambiar-rol con rol inválido', async () => {
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1], accion: 'cambiar-rol', rol: 'super_admin' }, user: ADMIN,
    }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/rol inválido/);
  });

  it('retorna 403 si admin_sig intenta asignar rol admin_sig', async () => {
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1], accion: 'cambiar-rol', rol: 'admin_sig' }, user: ADMIN,
    }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(r.json.mock.calls[0][0].error).toMatch(/super_admin puede asignar/);
  });

  it('permite a super_admin asignar rol admin_sig', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'investigador' }] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ email: 't1@iiap.org.co', nombre: 'T1', rol: 'admin_sig', activo: true }] });
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1], accion: 'cambiar-rol', rol: 'admin_sig' }, user: SUPERADMIN,
    }, r, mockNext);
    expect(r.status).not.toHaveBeenCalledWith(403);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ afectados: 1 }));
  });

  it('retorna 400 si un usuario intenta operar sobre su propia cuenta', async () => {
    const selfAdmin = { ...ADMIN, id: TARGET_1 };
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1], accion: 'activar' }, user: selfAdmin,
    }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].error).toMatch(/propia cuenta/);
  });

  it('retorna 403 si algún target es super_admin', async () => {
    query.mockResolvedValueOnce({ rows: [{ id: SUPER_TARGET, rol: 'super_admin' }] });
    const r = res();
    await batchUsuarios({ body: { ids: [SUPER_TARGET], accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(r.json.mock.calls[0][0].error).toMatch(/super_admin en batch/);
  });

  it('retorna 403 si admin_sig intenta desactivar a otro admin_sig', async () => {
    query.mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'admin_sig' }] });
    const r = res();
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'desactivar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(r.json.mock.calls[0][0].error).toMatch(/otros admin_sig/);
  });

  it('retorna 403 si admin_sig intenta REACTIVAR a otro admin_sig', async () => {
    query.mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'admin_sig' }] });
    const r = res();
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'activar' }, user: ADMIN }, r, mockNext);
    expect(r.status).toHaveBeenCalledWith(403);
  });

  it('desactivar en lote revoca las sesiones de renovación de cada cuenta', async () => {
    revokeAllRefreshTokens.mockClear();
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'investigador' }] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ email: 't1@iiap.org.co', nombre: 'T1', rol: 'investigador', activo: false }] });
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'desactivar' }, user: ADMIN }, res(), mockNext);
    expect(revokeAllRefreshTokens).toHaveBeenCalledWith(TARGET_1);
  });

  it('permite a super_admin desactivar a un admin_sig', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'admin_sig' }] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ email: 't1@iiap.org.co', nombre: 'T1', rol: 'admin_sig', activo: false }] });
    const r = res();
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'desactivar' }, user: SUPERADMIN }, r, mockNext);
    expect(r.status).not.toHaveBeenCalledWith(403);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ afectados: 1 }));
  });

  it('activa usuarios en lote, notifica y registra auditoría', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'investigador', activo: true }, { id: TARGET_2, rol: 'tecnico', activo: true }] })
      .mockResolvedValueOnce({ rowCount: 2 })
      .mockResolvedValueOnce({ rows: [
        { email: 't1@iiap.org.co', nombre: 'T1', rol: 'investigador', activo: true },
        { email: 't2@iiap.org.co', nombre: 'T2', rol: 'tecnico', activo: true },
      ] });
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1, TARGET_2], accion: 'activar' }, user: ADMIN,
    }, r, mockNext);

    expect(r.json).toHaveBeenCalledWith({ message: '2 usuarios actualizados', afectados: 2 });
    expect(notifyUsuarioActivacion).toHaveBeenCalledTimes(2);
    expect(revokeAllRefreshTokens).not.toHaveBeenCalled();
    expect(registrarAuditoria).toHaveBeenCalledWith(expect.objectContaining({
      accion: 'batch_activar',
      entidadTipo: 'usuario',
      cambios: { [TARGET_1]: { antes: true, despues: true }, [TARGET_2]: { antes: true, despues: true } },
    }));
  });

  it('desactiva usuarios en lote y notifica', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'investigador' }] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ email: 't1@iiap.org.co', nombre: 'T1', rol: 'investigador', activo: false }] });
    const r = res();
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'desactivar' }, user: ADMIN }, r, mockNext);

    expect(r.json).toHaveBeenCalledWith({ message: '1 usuarios actualizados', afectados: 1 });
    expect(notifyUsuarioActivacion).toHaveBeenCalledOnce();
  });

  it('cambia el rol en lote, revoca refresh tokens y notifica', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: TARGET_1, rol: 'investigador' }] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ email: 't1@iiap.org.co', nombre: 'T1', rol: 'investigador', activo: true }] });
    const r = res();
    await batchUsuarios({
      body: { ids: [TARGET_1], accion: 'cambiar-rol', rol: 'tecnico' }, user: ADMIN,
    }, r, mockNext);

    expect(r.json).toHaveBeenCalledWith({ message: '1 usuarios actualizados', afectados: 1 });
    expect(revokeAllRefreshTokens).toHaveBeenCalledWith(TARGET_1);
    expect(notifyRolCambiado).toHaveBeenCalledOnce();
  });

  it('llama next(err) si query de targets lanza', async () => {
    query.mockRejectedValueOnce(new Error('db'));
    await batchUsuarios({ body: { ids: [TARGET_1], accion: 'activar' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── dashboardTendencias() ────────────────────────────────────────────────────

describe('admin.controller → dashboardTendencias()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('responde con el resultado del servicio', async () => {
    const tendencias = { usuarios: { serie7: [0,0,0,0,0,0,1], semanaActual: 1, semanaAnterior: 0, deltaPct: 100 } };
    adminService.getDashboardTendencias.mockResolvedValue(tendencias);
    const r = res();
    await dashboardTendencias({}, r, mockNext);
    expect(r.json).toHaveBeenCalledWith(tendencias);
  });

  it('llama next(err) si el servicio lanza', async () => {
    adminService.getDashboardTendencias.mockRejectedValue(new Error('db'));
    await dashboardTendencias({}, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});

// ── resolverSolicitudUsuario() ────────────────────────────────────────────

describe('admin.controller → resolverSolicitudUsuario()', () => {
  beforeEach(() => vi.clearAllMocks());

  it('aprueba con el rol pedido cuando no se indica otro', async () => {
    aprobarSolicitud.mockResolvedValue({ id: TARGET_1, rol: 'investigador', activo: true });
    const r = res();
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'aprobar' }, user: ADMIN }, r, mockNext);
    expect(aprobarSolicitud).toHaveBeenCalledWith({ id: TARGET_1, adminId: ADMIN.id, adminEmail: ADMIN.email, rol: undefined });
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ rol: 'investigador' }));
  });

  it('aprueba con otro rol elegido por el administrador', async () => {
    aprobarSolicitud.mockResolvedValue({ id: TARGET_1, rol: 'tecnico', activo: true });
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'aprobar', rol: 'tecnico' }, user: ADMIN }, res(), mockNext);
    expect(aprobarSolicitud).toHaveBeenCalledWith(expect.objectContaining({ rol: 'tecnico' }));
  });

  it('rechaza el rol admin_sig como destino de una aprobación', async () => {
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'aprobar', rol: 'admin_sig' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    expect(aprobarSolicitud).not.toHaveBeenCalled();
  });

  it('rechaza la solicitud con motivo', async () => {
    rechazarSolicitud.mockResolvedValue({ id: TARGET_1, activo: false });
    const r = res();
    await resolverSolicitudUsuario(
      { params: { id: TARGET_1 }, body: { decision: 'rechazar', motivo: 'No pudimos verificar tu institución.' }, user: ADMIN },
      r, mockNext
    );
    expect(rechazarSolicitud).toHaveBeenCalledWith({
      id: TARGET_1, adminId: ADMIN.id, adminEmail: ADMIN.email, motivo: 'No pudimos verificar tu institución.',
    });
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ activo: false }));
  });

  it('exige motivo al rechazar y no llama al servicio sin él', async () => {
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'rechazar' }, user: ADMIN }, res(), mockNext);
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'rechazar', motivo: 'corto' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledTimes(2);
    expect(rechazarSolicitud).not.toHaveBeenCalled();
  });

  it('rechaza una decisión desconocida', async () => {
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'ignorar' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('pasa a next() el error del servicio (por ejemplo 409 ya resuelta)', async () => {
    const err = Object.assign(new Error('ya resuelta'), { status: 409 });
    aprobarSolicitud.mockRejectedValue(err);
    await resolverSolicitudUsuario({ params: { id: TARGET_1 }, body: { decision: 'aprobar' }, user: ADMIN }, res(), mockNext);
    expect(mockNext).toHaveBeenCalledWith(err);
  });
});
