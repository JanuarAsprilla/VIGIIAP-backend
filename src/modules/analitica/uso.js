import { query } from '../../config/database.js';
import { memoizar } from '../../utils/cacheLocal.js';

const ZONA_HORARIA = 'America/Bogota';
const TTL_PANEL_MS = Number(process.env.ANALITICA_CACHE_TTL_MS ?? 30_000);

// Una sesión «interactuó» si estuvo activa al menos este tiempo o vio más de una página.
const SEGUNDOS_MINIMOS_INTERACCION = 10;
const PAGINAS_MINIMAS_INTERACCION = 2;

const porcentaje = (parte, total) => (total > 0 ? Math.round((parte / total) * 100) : 0);

// El tiempo se agrega por (página, sesión): el navegador puede enviarlo en varios tramos y así el promedio no depende de ellos.
async function calcularPermanencia({ desde, hasta, limit = 15 }) {
  const { rows: paginas } = await query(
    `SELECT t.ruta,
            COUNT(*)::int AS sesiones,
            ROUND(AVG(t.segundos))::int AS promedio_seg,
            ROUND(percentile_cont(0.5) WITHIN GROUP (ORDER BY t.segundos))::int AS mediana_seg,
            SUM(t.segundos)::int AS total_seg
     FROM (
       SELECT e.ruta, e.session_id, SUM(e.valor) AS segundos
       FROM analytics_eventos e
       JOIN analytics_sessions s ON s.id = e.session_id
       WHERE e.nombre = 'permanencia' AND e.ruta IS NOT NULL AND e.valor IS NOT NULL
         AND e.creado_en BETWEEN $1 AND $2 AND s.es_bot = false
       GROUP BY e.ruta, e.session_id
     ) t
     GROUP BY t.ruta ORDER BY total_seg DESC LIMIT $3`,
    [desde, hasta, limit],
  );

  const { rows: resumen } = await query(
    `WITH activo AS (
       SELECT e.session_id, SUM(e.valor)::int AS segundos
       FROM analytics_eventos e
       WHERE e.nombre = 'permanencia' AND e.valor IS NOT NULL AND e.creado_en BETWEEN $1 AND $2
       GROUP BY e.session_id
     ), vistas AS (
       SELECT p.session_id, COUNT(*)::int AS paginas
       FROM analytics_pageviews p
       WHERE p.es_area_admin = false AND p.creado_en BETWEEN $1 AND $2
       GROUP BY p.session_id
     )
     SELECT COUNT(*)::int AS sesiones,
            COUNT(a.segundos)::int AS con_medicion,
            ROUND(AVG(a.segundos))::int AS activo_prom_seg,
            COUNT(*) FILTER (
              WHERE COALESCE(a.segundos, 0) >= ${SEGUNDOS_MINIMOS_INTERACCION}
                 OR COALESCE(v.paginas, 0) >= ${PAGINAS_MINIMAS_INTERACCION}
            )::int AS con_interaccion
     FROM analytics_sessions s
     LEFT JOIN activo a ON a.session_id = s.id
     LEFT JOIN vistas v ON v.session_id = s.id
     WHERE s.primera_visita_en BETWEEN $1 AND $2 AND s.es_bot = false`,
    [desde, hasta],
  );

  const fila = resumen[0] ?? {};
  return {
    paginas: paginas.map((p) => ({
      ruta: p.ruta, sesiones: p.sesiones, promedioSeg: p.promedio_seg, medianaSeg: p.mediana_seg, totalSeg: p.total_seg,
    })),
    sesiones: {
      total: fila.sesiones ?? 0,
      conMedicion: fila.con_medicion ?? 0,
      tiempoActivoPromSeg: fila.activo_prom_seg ?? 0,
      tasaInteraccionPct: porcentaje(fila.con_interaccion ?? 0, fila.sesiones ?? 0),
    },
  };
}

// Se agrupa primero por hora (Colombia no tiene cambio de horario, así que la hora UTC y la local
// difieren en un entero fijo) y solo esas filas se convierten a día de la semana y hora local.
async function calcularActividadHoraria({ desde, hasta }) {
  const { rows } = await query(
    `SELECT EXTRACT(DOW FROM h.hora AT TIME ZONE '${ZONA_HORARIA}')::int AS dia,
            EXTRACT(HOUR FROM h.hora AT TIME ZONE '${ZONA_HORARIA}')::int AS hora,
            SUM(h.n)::int AS vistas
     FROM (
       SELECT date_trunc('hour', p.creado_en) AS hora, COUNT(*) AS n
       FROM analytics_pageviews p
       JOIN analytics_sessions s ON s.id = p.session_id
       WHERE p.creado_en BETWEEN $1 AND $2 AND s.es_bot = false AND p.es_area_admin = false
       GROUP BY 1
     ) h
     GROUP BY 1, 2`,
    [desde, hasta],
  );
  return { celdas: rows.map((r) => ({ dia: r.dia, hora: r.hora, vistas: r.vistas })) };
}

async function calcularRecursosPorEvento({ desde, hasta, limit = 10 }) {
  const { rows } = await query(
    `SELECT nombre, recurso, total, sesiones FROM (
       SELECT e.nombre, e.recurso,
              COUNT(*)::int AS total,
              COUNT(DISTINCT e.session_id)::int AS sesiones,
              ROW_NUMBER() OVER (PARTITION BY e.nombre ORDER BY COUNT(*) DESC, e.recurso) AS puesto
       FROM analytics_eventos e
       JOIN analytics_sessions s ON s.id = e.session_id
       WHERE e.nombre <> 'permanencia' AND e.recurso IS NOT NULL
         AND e.creado_en BETWEEN $1 AND $2 AND s.es_bot = false
       GROUP BY e.nombre, e.recurso
     ) t
     WHERE puesto <= $3
     ORDER BY nombre, total DESC, recurso`,
    [desde, hasta, limit],
  );
  const eventos = {};
  for (const { nombre, recurso, total, sesiones } of rows) {
    (eventos[nombre] ??= []).push({ recurso, total, sesiones });
  }
  return { eventos };
}

export const getPermanencia = memoizar(calcularPermanencia, TTL_PANEL_MS);
export const getActividadHoraria = memoizar(calcularActividadHoraria, TTL_PANEL_MS);
export const getRecursosPorEvento = memoizar(calcularRecursosPorEvento, TTL_PANEL_MS);
