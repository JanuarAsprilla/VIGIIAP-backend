/**
 * Matriz de autorización: recorre TODAS las rutas registradas en la aplicación y comprueba que la protección
 * no se pierda sin que nadie lo note (CWE-306, CWE-862, CWE-863).
 *
 *  - Toda ruta que no esté en RUTAS_PUBLICAS exige credenciales (401 sin ellas).
 *  - Toda ruta de /admin rechaza a un usuario que no es administrador (403).
 *  - Las rutas de /admin/super solo las abre el super administrador.
 *
 * Si agregas una ruta pública a propósito, añádela a RUTAS_PUBLICAS: esa línea es la decisión explícita de
 * que cualquiera puede llamarla sin sesión. Una ruta nueva que olvide su autenticación hace fallar esta prueba.
 */
import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';

vi.mock('../src/config/database.js', () => ({
  query: vi.fn(() => Promise.resolve({ rows: [] })),
  getClient: vi.fn(),
}));

const RUTAS_PUBLICAS = new Set([
  'GET /api/v1/estado',
  'POST /api/v1/auth/login',
  'POST /api/v1/auth/visitante',
  'POST /api/v1/auth/registro',
  'GET /api/v1/auth/verificar-email/:token',
  'POST /api/v1/auth/reenviar-verificacion',
  'POST /api/v1/auth/recuperar-password',
  'POST /api/v1/auth/reset-password',
  'GET /api/v1/auth/oauth/providers',
  'GET /api/v1/auth/oauth/:provider/start',
  'GET /api/v1/auth/oauth/:provider/callback',
  'GET /api/v1/mapas/',
  'GET /api/v1/mapas/:slug',
  'GET /api/v1/documentos/',
  'GET /api/v1/documentos/:slug',
  'GET /api/v1/categorias/',
  'GET /api/v1/herramientas/',
  'GET /api/v1/informes/configuracion/:herramienta',
  'GET /api/v1/informes/biodiversidad/registros',
  'GET /api/v1/biodiversidad/estado',
  'GET /api/v1/biodiversidad/municipios',
  'GET /api/v1/biodiversidad/resumen',
  'GET /api/v1/biodiversidad/especies',
  'GET /api/v1/biodiversidad/series',
  'GET /api/v1/biodiversidad/registros',
  'GET /api/v1/biodiversidad/puntos',
  'GET /api/v1/biodiversidad/opciones',
  'GET /api/v1/biodiversidad/registros/:gbif_id',
  'GET /api/v1/descargar/mapa/:id',
  'GET /api/v1/descargar/documento/:id',
  'GET /api/v1/public/configuracion',
  'GET /api/v1/geovisores/',
  'GET /api/v1/geovisores/:slug',
  'GET /api/v1/geovisores/:slug/capas',
  'GET /api/v1/geovisores/:slug/wms',
  'GET /api/v1/geovisores/:slug/capas/:capaId/leyenda',
  'GET /api/v1/geovisores/:slug/capas/:capaId/consulta',
  'POST /api/v1/analitica/pageview',
  'POST /api/v1/analitica/evento',
]);

const ID_DE_PRUEBA = '00000000-0000-4000-8000-000000000001';

function rutaMontada(capa) {
  if (capa.regexp.fast_slash) return '';
  return capa.regexp.source
    .replace(/^\^/, '')
    .replace(/\\\/\?\(\?=\\\/\|\$\)$/, '')
    .replace(/\\\//g, '/');
}

function listarRutas(pila, prefijo = '') {
  const rutas = [];
  for (const capa of pila) {
    if (capa.route) {
      const caminos = Array.isArray(capa.route.path) ? capa.route.path : [capa.route.path];
      for (const camino of caminos) {
        for (const metodo of Object.keys(capa.route.methods)) {
          rutas.push({ metodo: metodo.toUpperCase(), ruta: `${prefijo}${typeof camino === 'string' ? camino : `<<${String(camino)}>>`}` });
        }
      }
    } else if (capa.name === 'router' && capa.handle?.stack) {
      rutas.push(...listarRutas(capa.handle.stack, prefijo + rutaMontada(capa)));
    }
  }
  return rutas;
}

// /api es un alias de /api/v1: se verifica solo la versión canónica.
const RUTAS = [...new Map(
  listarRutas(app._router.stack)
    .filter((r) => r.ruta.startsWith('/api/v1/') || r.ruta === '/api/v1')
    .map((r) => [`${r.metodo} ${r.ruta}`, r]),
).values()];

const claveDe = (r) => `${r.metodo} ${r.ruta}`;
const urlDe = (r) => r.ruta.replace(/:[A-Za-z_]+/g, ID_DE_PRUEBA);

let contador = 0;
// Una IP distinta por petición evita que el límite de uso de la aplicación interfiera con la recorrida.
const llamar = (r, token) => {
  contador += 1;
  const peticion = request(app)[r.metodo.toLowerCase()](urlDe(r))
    .set('X-Forwarded-For', `10.${Math.floor(contador / 60000) % 250}.${Math.floor(contador / 250) % 250}.${contador % 250}`);
  return token ? peticion.set('Authorization', `Bearer ${token}`) : peticion;
};

const firmar = (rol) => jwt.sign({ id: `uuid-${rol}`, email: `${rol}@iiap.org.co`, rol }, process.env.JWT_SECRET);

const RUTAS_ADMIN = RUTAS.filter((r) => r.ruta.startsWith('/api/v1/admin/') || r.ruta === '/api/v1/admin');
const RUTAS_SUPER = RUTAS_ADMIN.filter((r) => r.ruta.startsWith('/api/v1/admin/super/'));

describe('matriz de autorización', () => {
  it('encuentra las rutas de la aplicación (si falla, cambió la forma de montarlas)', () => {
    expect(RUTAS.length).toBeGreaterThan(100);
    expect(RUTAS_ADMIN.length).toBeGreaterThan(40);
    expect(RUTAS.filter((r) => r.ruta.includes('<<'))).toEqual([]);
  });

  it('la lista de rutas públicas no tiene entradas obsoletas', () => {
    const existentes = new Set(RUTAS.map(claveDe));
    expect([...RUTAS_PUBLICAS].filter((clave) => !existentes.has(clave))).toEqual([]);
  });

  it('toda ruta que no es pública exige credenciales', async () => {
    const abiertas = [];
    for (const r of RUTAS.filter((x) => !RUTAS_PUBLICAS.has(claveDe(x)))) {
      const res = await llamar(r);
      if (res.status !== 401) abiertas.push(`${res.status} ${claveDe(r)}`);
    }
    expect(abiertas).toEqual([]);
  }, 120_000);

  it.each(['publico', 'investigador', 'institucional'])('las rutas de administración rechazan al rol %s (403)', async (rol) => {
    const token = firmar(rol);
    const permitidas = [];
    for (const r of RUTAS_ADMIN) {
      const res = await llamar(r, token);
      if (res.status !== 403) permitidas.push(`${res.status} ${claveDe(r)}`);
    }
    expect(permitidas).toEqual([]);
  }, 120_000);

  it('las rutas exclusivas del super administrador rechazan a un administrador SIG (403)', async () => {
    expect(RUTAS_SUPER.length).toBeGreaterThan(0);
    const token = firmar('admin_sig');
    const permitidas = [];
    for (const r of RUTAS_SUPER) {
      const res = await llamar(r, token);
      if (res.status !== 403) permitidas.push(`${res.status} ${claveDe(r)}`);
    }
    expect(permitidas).toEqual([]);
  }, 120_000);
});
