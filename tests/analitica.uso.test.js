import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/config/database.js', () => ({ query: vi.fn() }));

import { query } from '../src/config/database.js';
import {
  getPermanencia, getActividadHoraria, getRecursosPorEvento,
} from '../src/modules/analitica/uso.js';
import { EVENTOS_PERMITIDOS, registrarEvento, getEventosTop } from '../src/modules/analitica/analitica.service.js';

const SESION = '11111111-1111-4111-8111-111111111111';
const RANGO = { desde: new Date('2026-12-01'), hasta: new Date('2026-12-03') };

beforeEach(() => vi.resetAllMocks());

describe('analitica.uso → getPermanencia()', () => {
  it('devuelve el tiempo activo por página y el resumen por sesión, sin bots', async () => {
    query.mockResolvedValueOnce({ rows: [
      { ruta: '/geovisores/poblacion', mediciones: 40, promedio_seg: 215, mediana_seg: 120, total_seg: 8600 },
    ] });
    query.mockResolvedValueOnce({ rows: [{ sesiones: 100, con_medicion: 80, activo_prom_seg: 95, con_interaccion: 64 }] });

    const r = await getPermanencia(RANGO);

    expect(r.paginas).toEqual([
      { ruta: '/geovisores/poblacion', mediciones: 40, promedioSeg: 215, medianaSeg: 120, totalSeg: 8600 },
    ]);
    expect(r.sesiones).toEqual({ total: 100, conMedicion: 80, tiempoActivoPromSeg: 95, tasaInteraccionPct: 64 });
    expect(query.mock.calls[0][0]).toMatch(/nombre = 'permanencia'/);
    expect(query.mock.calls[0][0]).toMatch(/es_bot = false/);
    expect(query.mock.calls[1][0]).toMatch(/es_bot = false/);
  });

  it('sin sesiones no divide por cero', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    query.mockResolvedValueOnce({ rows: [{ sesiones: 0, con_medicion: 0, activo_prom_seg: null, con_interaccion: 0 }] });

    const r = await getPermanencia(RANGO);

    expect(r.paginas).toEqual([]);
    expect(r.sesiones).toEqual({ total: 0, conMedicion: 0, tiempoActivoPromSeg: 0, tasaInteraccionPct: 0 });
  });
});

describe('analitica.uso → getActividadHoraria()', () => {
  it('agrupa las vistas por día de la semana y hora de Colombia', async () => {
    query.mockResolvedValueOnce({ rows: [{ dia: 2, hora: 14, vistas: 33 }, { dia: 5, hora: 9, vistas: 8 }] });

    const r = await getActividadHoraria(RANGO);

    expect(r.celdas).toEqual([{ dia: 2, hora: 14, vistas: 33 }, { dia: 5, hora: 9, vistas: 8 }]);
    const [sql] = query.mock.calls[0];
    expect(sql).toMatch(/America\/Bogota/);
    expect(sql).toMatch(/es_bot = false/);
    expect(sql).toMatch(/es_area_admin = false/);
  });
});

describe('analitica.uso → getRecursosPorEvento()', () => {
  it('agrupa los recursos más frecuentes por evento y excluye la permanencia', async () => {
    query.mockResolvedValueOnce({ rows: [
      { nombre: 'activar_capa', recurso: 'poblacion · Resguardos', total: 9, sesiones: 4 },
      { nombre: 'buscar', recurso: 'oro', total: 3, sesiones: 3 },
      { nombre: 'activar_capa', recurso: 'poblacion · Veredas', total: 2, sesiones: 2 },
    ] });

    const r = await getRecursosPorEvento({ ...RANGO, limit: 5 });

    expect(r.eventos).toEqual({
      activar_capa: [
        { recurso: 'poblacion · Resguardos', total: 9, sesiones: 4 },
        { recurso: 'poblacion · Veredas', total: 2, sesiones: 2 },
      ],
      buscar: [{ recurso: 'oro', total: 3, sesiones: 3 }],
    });
    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/nombre <> 'permanencia'/);
    expect(sql).toMatch(/es_bot = false/);
    expect(params[2]).toBe(5);
  });
});

describe('analitica.service → eventos con valor', () => {
  it('el catálogo incluye la permanencia y las acciones dentro del geovisor', () => {
    expect(EVENTOS_PERMITIDOS).toEqual(expect.arrayContaining([
      'permanencia', 'activar_capa', 'cambiar_mapa_base', 'consultar_punto',
    ]));
  });

  it('guarda el valor numérico del evento', async () => {
    query.mockResolvedValueOnce({ rows: [{ es_bot: false }] });
    query.mockResolvedValueOnce({ rows: [] });

    await registrarEvento({ sessionId: SESION, nombre: 'permanencia', recurso: null, ruta: '/mapas', valor: 42 });

    const [sql, params] = query.mock.calls[1];
    expect(sql).toMatch(/INSERT INTO analytics_eventos \(session_id, nombre, recurso, ruta, valor\)/);
    expect(params).toEqual([SESION, 'permanencia', null, '/mapas', 42]);
  });

  it('«Acciones de los visitantes» no cuenta la permanencia como una acción', async () => {
    query.mockResolvedValue({ rows: [] });

    await getEventosTop(RANGO);

    expect(query.mock.calls[0][0]).toMatch(/nombre <> 'permanencia'/);
    expect(query.mock.calls[1][0]).toMatch(/nombre <> 'permanencia'/);
  });
});
