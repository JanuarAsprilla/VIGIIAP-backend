import { describe, it, expect } from 'vitest';
import { enmascararCorreo } from '../src/utils/enmascararCorreo.js';

describe('enmascararCorreo', () => {
  it('deja solo la primera letra y el dominio', () => {
    expect(enmascararCorreo('januar@iiap.org.co')).toBe('j***@iiap.org.co');
  });

  it('usa la última arroba si la parte local trae otra', () => {
    expect(enmascararCorreo('a@b@dominio.co')).toBe('a***@dominio.co');
  });

  it('no revela nada cuando no es un correo', () => {
    expect(enmascararCorreo(undefined)).toBe('[correo oculto]');
    expect(enmascararCorreo('sin-arroba')).toBe('[correo oculto]');
  });
});
