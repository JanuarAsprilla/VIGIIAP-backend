/**
 * Entradas con tipo incorrecto en 2FA, sesiones y OAuth: se rechazan con un 400 (o como «falta el código») antes
 * de tocar los servicios y sin consumir un intento del segundo factor.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';

vi.mock('../src/config/database.js', () => ({ query: vi.fn(), getClient: vi.fn() }));
vi.mock('../src/modules/auth/twoFactor.service.js', () => ({
  enableTotp: vi.fn(), disableTotp: vi.fn(), verifyTotpOrBackup: vi.fn(),
}));
vi.mock('../src/modules/auth/twoFactorBloqueo.js', () => ({
  reservarIntentoSegundoFactor: vi.fn(), limpiarFallosSegundoFactor: vi.fn(),
}));

import { query } from '../src/config/database.js';
import * as tfService from '../src/modules/auth/twoFactor.service.js';
import { reservarIntentoSegundoFactor } from '../src/modules/auth/twoFactorBloqueo.js';
import { verify, disable, confirm } from '../src/modules/auth/twoFactor.controller.js';
import { revokeSession } from '../src/modules/auth/sessions.controller.js';
import { callback } from '../src/modules/oauth/oauth.controller.js';

const res = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn(), redirect: vi.fn() });
const next = vi.fn();

beforeEach(() => vi.clearAllMocks());

describe('2FA: el código debe ser texto', () => {
  const NO_TEXTO = [['123456', '000000'], { $gt: '' }, 123456, null];

  it.each(NO_TEXTO)('verify rechaza %j sin llamar al servicio', async (code) => {
    const r = res();
    await verify({ body: { code }, user: { id: 'u1' } }, r, next);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(tfService.enableTotp).not.toHaveBeenCalled();
  });

  it.each(NO_TEXTO)('disable rechaza %j sin consumir un intento', async (code) => {
    const r = res();
    await disable({ body: { code }, user: { id: 'u1' } }, r, next);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(reservarIntentoSegundoFactor).not.toHaveBeenCalled();
    expect(tfService.disableTotp).not.toHaveBeenCalled();
  });

  it.each(NO_TEXTO)('confirm rechaza %j sin consumir un intento del segundo factor', async (code) => {
    const temporal = jwt.sign({ id: 'u1', scope: '2fa' }, process.env.JWT_SECRET, { algorithm: 'HS256' });
    const r = res();
    await confirm({ body: { code }, cookies: { vigiiap_2fa_temp: temporal } }, r, next);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(reservarIntentoSegundoFactor).not.toHaveBeenCalled();
    expect(tfService.verifyTotpOrBackup).not.toHaveBeenCalled();
  });

  it('un código de texto sigue llegando al servicio', async () => {
    reservarIntentoSegundoFactor.mockResolvedValue({ bloqueaAhora: false });
    tfService.disableTotp.mockResolvedValue(undefined);
    const r = res();
    await disable({ body: { code: '123456' }, user: { id: 'u1', email: 'a@b.co' }, ip: '1.1.1.1', headers: {} }, r, next);
    expect(tfService.disableTotp).toHaveBeenCalledWith('u1', '123456');
  });
});

describe('sesiones: el id debe ser un UUID', () => {
  it('rechaza un id mal formado con 400 y sin consultar la base de datos', async () => {
    const r = res();
    await revokeSession({ params: { id: "1' OR '1'='1" }, user: { id: 'u1' } }, r, next);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(query).not.toHaveBeenCalled();
  });
});

describe('OAuth: los parámetros de retorno deben ser texto', () => {
  it('un code repetido (arreglo) se trata como código ausente', async () => {
    const r = res();
    await callback({ params: { provider: 'google' }, query: { code: ['a', 'b'], state: 's' } }, r);
    expect(r.redirect).toHaveBeenCalledWith(expect.stringContaining('oauthError=missing_code'));
  });
});
