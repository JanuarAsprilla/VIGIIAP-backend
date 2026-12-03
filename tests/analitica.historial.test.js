import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/config/database.js', () => ({ query: vi.fn() }));
vi.mock('../src/utils/logger.js', () => ({
  default: { warn: vi.fn(), info: vi.fn(), error: vi.fn() },
}));
vi.mock('../src/modules/analitica/analitica.service.js', () => ({
  getPaginasTop: vi.fn(),
  getDispositivos: vi.fn(),
  getFuentesTrafico: vi.fn(),
  getUbicaciones: vi.fn(),
  getEventosTop: vi.fn(),
  getPermanencia: vi.fn(),
  getActividadHoraria: vi.fn(),
  getRecursosPorEvento: vi.fn(),
}));

import { query } from '../src/config/database.js';
import * as servicio from '../src/modules/analitica/analitica.service.js';
import {
  consolidarDia, consolidarPendientes, getHistorial, diaDeColombia, instanteDeFecha,
} from '../src/modules/analitica/historial.js';

function prepararDetalle() {
  servicio.getPaginasTop.mockResolvedValue([{ ruta: '/mapas', vistas: 12, visitantes: 9 }]);
  servicio.getDispositivos.mockResolvedValue([{ dispositivo: 'movil', sesiones: 7 }]);
  servicio.getFuentesTrafico.mockResolvedValue([{ fuente: 'Directo', sesiones: 5 }]);
  servicio.getUbicaciones.mockResolvedValue({
    paises: [{ pais: 'CO', sesiones: 10 }], departamentos: [{ departamento: 'Chocó', sesiones: 6 }], sinUbicacion: 0,
  });
  servicio.getEventosTop.mockResolvedValue({
    eventos: [{ nombre: 'buscar', total: 4, sesiones: 3 }, { nombre: 'permanencia', total: 99, sesiones: 9 }],
    recursos: [],
  });
  servicio.getPermanencia.mockResolvedValue({ paginas: [{ ruta: '/mapas', sesiones: 2, promedioSeg: 30, medianaSeg: 30, totalSeg: 60 }] });
  servicio.getActividadHoraria.mockResolvedValue({ celdas: [{ dia: 3, hora: 10, vistas: 4 }, { dia: 3, hora: 15, vistas: 2 }] });
  servicio.getRecursosPorEvento.mockResolvedValue({ eventos: { buscar: [{ recurso: 'oro (sin resultados)', total: 2, sesiones: 2 }] } });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('historial → diaDeColombia()', () => {
  it('usa la fecha de Colombia aunque en UTC ya sea el día siguiente', () => {
    expect(diaDeColombia(new Date('2026-12-02T03:30:00Z'))).toBe('2026-12-01');
  });
});

describe('historial → instanteDeFecha()', () => {
  it('una fecha sin hora cubre el día completo de Colombia, del inicio al final', () => {
    expect(instanteDeFecha('2026-12-03').toISOString()).toBe('2026-12-03T05:00:00.000Z');
    expect(instanteDeFecha('2026-12-03', true).toISOString()).toBe('2026-12-04T04:59:59.999Z');
    expect(diaDeColombia(instanteDeFecha('2026-12-03', true))).toBe('2026-12-03');
  });

  it('una fecha con hora se respeta tal cual y una inválida da fecha inválida', () => {
    expect(instanteDeFecha('2026-12-03T10:00:00Z').toISOString()).toBe('2026-12-03T10:00:00.000Z');
    expect(Number.isNaN(instanteDeFecha('no-es-fecha').getTime())).toBe(true);
  });
});

describe('historial → consolidarDia()', () => {
  it('guarda los totales y un resumen de lo más usado del día, sin bots ni datos personales', async () => {
    prepararDetalle();
    query.mockResolvedValueOnce({
      rows: [{ sesiones: 10, paginas_vistas: 30, sesiones_rebote: 4, sesiones_con_medicion: 6, tiempo_activo_seg: 600 }],
    });
    query.mockResolvedValueOnce({ rows: [] });

    await consolidarDia('2026-12-01');

    const [sqlTotales, paramsTotales] = query.mock.calls[0];
    expect(sqlTotales).toMatch(/es_bot = false/);
    expect(paramsTotales[0].toISOString()).toBe('2026-12-01T05:00:00.000Z');
    expect(paramsTotales[1].toISOString()).toBe('2026-12-02T04:59:59.999Z');

    const [sqlGuardar, params] = query.mock.calls[1];
    expect(sqlGuardar).toMatch(/INSERT INTO analytics_resumen_diario/);
    expect(sqlGuardar).toMatch(/ON CONFLICT \(dia\) DO UPDATE/);
    expect(params.slice(0, 6)).toEqual(['2026-12-01', 10, 30, 4, 6, 600]);

    const datos = JSON.parse(params[6]);
    expect(datos.horas[10]).toBe(4);
    expect(datos.horas[15]).toBe(2);
    expect(datos.horas.reduce((a, b) => a + b, 0)).toBe(6);
    expect(datos.eventos).toEqual([{ nombre: 'buscar', total: 4, sesiones: 3 }]);
    expect(datos.recursos.buscar[0].recurso).toBe('oro (sin resultados)');
    expect(datos.departamentos).toEqual([{ departamento: 'Chocó', sesiones: 6 }]);
    expect(JSON.stringify(datos)).not.toMatch(/"ip"|session_id/i);
  });
});

describe('historial → consolidarPendientes()', () => {
  it('resume cada día pendiente en orden y sigue aunque uno falle', async () => {
    prepararDetalle();
    query.mockResolvedValueOnce({ rows: [{ dia: '2026-11-29' }, { dia: '2026-11-30' }] });
    query.mockImplementation(async (sql, params) => {
      if (/SELECT\s+\(SELECT COUNT/.test(sql) && params[0].toISOString().startsWith('2026-11-29')) throw new Error('falla puntual');
      return { rows: [{ sesiones: 1, paginas_vistas: 1, sesiones_rebote: 0, sesiones_con_medicion: 0, tiempo_activo_seg: 0 }] };
    });

    const r = await consolidarPendientes({ maxDias: 5 });

    expect(r).toEqual({ consolidados: 1, pendientes: 1 });
    expect(query.mock.calls[0][1]).toEqual([5]);
    expect(query.mock.calls[0][0]).toMatch(/NOT IN \(SELECT dia FROM analytics_resumen_diario\)/);
    expect(query.mock.calls[0][0]).toMatch(/limites\.ayer - 1/);
  });

  it('sin datos crudos no hace nada', async () => {
    query.mockResolvedValueOnce({ rows: [] });

    expect(await consolidarPendientes()).toEqual({ consolidados: 0, pendientes: 0 });
    expect(query).toHaveBeenCalledTimes(1);
  });
});

describe('historial → getHistorial()', () => {
  const filaPeriodo = { sesiones: 100, paginas_vistas: 400, rebote: 25, con_medicion: 50, tiempo_activo_seg: 5000, dias: 30 };

  it('devuelve la serie, el período anterior de igual duración y lo más usado sumado', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ periodo: '2026-11-01', ...filaPeriodo }] })
      .mockResolvedValueOnce({ rows: [filaPeriodo] })
      .mockResolvedValueOnce({ rows: [{ sesiones: 50, paginas_vistas: 100, rebote: 10, con_medicion: 0, tiempo_activo_seg: 0, dias: 30 }] })
      .mockResolvedValueOnce({
        rows: [
          { datos: { paginas: [{ ruta: '/a', vistas: 3, visitantes: 2 }], horas: [1, 0], recursos: { buscar: [{ recurso: 'oro (sin resultados)', total: 2, sesiones: 2 }, { recurso: 'río', total: 1, sesiones: 1 }] } } },
          { datos: { paginas: [{ ruta: '/a', vistas: 4, visitantes: 3 }, { ruta: '/b', vistas: 9, visitantes: 5 }], horas: [2, 5] } },
        ],
      })
      .mockResolvedValueOnce({ rows: [{ primero: '2026-06-01' }] });

    const r = await getHistorial({
      desde: new Date('2026-11-01T12:00:00Z'), hasta: new Date('2026-11-30T12:00:00Z'), agrupar: 'mes',
    });

    expect(r.agrupar).toBe('mes');
    expect(r.primerDia).toBe('2026-06-01');
    expect(r.serie).toEqual([{ periodo: '2026-11-01', sesiones: 100, paginasVistas: 400, rebotePct: 25, tiempoActivoPromSeg: 100, dias: 30 }]);
    expect(r.totales.sesiones).toBe(100);
    expect(r.anterior).toMatchObject({ sesiones: 50, rebotePct: 20, tiempoActivoPromSeg: 0 });
    expect(r.tops.paginas.map((p) => [p.ruta, p.vistas])).toEqual([['/b', 9], ['/a', 7]]);
    expect(r.tops.horas.slice(0, 2)).toEqual([3, 5]);
    expect(r.tops.busquedasSinResultados).toEqual([{ recurso: 'oro', total: 2, sesiones: 2 }]);
    expect(query.mock.calls[0][0]).toMatch(/date_trunc\('month', dia\)/);
    expect(query.mock.calls[2][1]).toEqual(['2026-10-02', '2026-10-31']);
  });

  it('con un período vacío devuelve ceros sin dividir por cero', async () => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ sesiones: null, paginas_vistas: null, rebote: null, con_medicion: null, tiempo_activo_seg: null, dias: 0 }] })
      .mockResolvedValueOnce({ rows: [{}] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ primero: null }] });

    const r = await getHistorial({ desde: new Date('2026-12-01T12:00:00Z'), hasta: new Date('2026-12-02T12:00:00Z'), agrupar: 'xyz' });

    expect(r.agrupar).toBe('mes');
    expect(r.primerDia).toBeNull();
    expect(r.serie).toEqual([]);
    expect(r.totales).toEqual({ sesiones: 0, paginasVistas: 0, rebotePct: 0, tiempoActivoPromSeg: 0, dias: 0 });
    expect(r.tops.horas).toHaveLength(24);
  });
});
