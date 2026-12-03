import { query } from '../../config/database.js';
import { memoizar } from '../../utils/cacheLocal.js';
import logger from '../../utils/logger.js';
import {
  getPaginasTop, getDispositivos, getFuentesTrafico, getUbicaciones, getEventosTop,
  getPermanencia, getActividadHoraria, getRecursosPorEvento,
} from './analitica.service.js';

/**
 * Historial permanente de uso. Cada día cerrado (hora de Colombia, sin cambio de horario) se resume en
 * `analytics_resumen_diario` reutilizando las mismas consultas del panel, así las cifras coinciden. El resumen
 * solo guarda agregados y sobrevive a la purga de datos crudos.
 */
const ZONA_HORARIA = 'America/Bogota';
const OFFSET_COLOMBIA = '-05:00';
const MS_POR_DIA = 24 * 60 * 60 * 1000;
const TTL_PANEL_MS = Number(process.env.ANALITICA_CACHE_TTL_MS ?? 30_000);
const DIAS_POR_PASADA = 90;
const TOPE_LISTAS = 10;
const SUFIJO_SIN_RESULTADOS = ' (sin resultados)';

const AGRUPACIONES = { dia: 'day', semana: 'week', mes: 'month', anio: 'year' };

const FORMATO_DIA = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit',
});

export const diaDeColombia = (fecha) => FORMATO_DIA.format(fecha);

const SOLO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Una fecha sin hora (`2026-12-03`) es un día de Colombia completo; con hora se respeta tal cual. */
export function instanteDeFecha(valor, finDelDia = false) {
  if (!SOLO_FECHA.test(valor)) return new Date(valor);
  return new Date(`${valor}T${finDelDia ? '23:59:59.999' : '00:00:00'}${OFFSET_COLOMBIA}`);
}

function rangoDelDia(dia) {
  const desde = new Date(`${dia}T00:00:00${OFFSET_COLOMBIA}`);
  return { desde, hasta: new Date(desde.getTime() + MS_POR_DIA - 1) };
}

const porcentaje = (parte, total) => (total > 0 ? Math.round((parte / total) * 100) : 0);

async function totalesDelDia({ desde, hasta }) {
  const { rows } = await query(
    `SELECT
       (SELECT COUNT(*)::int FROM analytics_sessions
         WHERE primera_visita_en BETWEEN $1 AND $2 AND es_bot = false) AS sesiones,
       (SELECT COUNT(*)::int FROM analytics_pageviews p
         JOIN analytics_sessions s ON s.id = p.session_id
         WHERE p.creado_en BETWEEN $1 AND $2 AND s.es_bot = false AND p.es_area_admin = false) AS paginas_vistas,
       (SELECT COUNT(*)::int FROM (
          SELECT p.session_id FROM analytics_pageviews p
          JOIN analytics_sessions s ON s.id = p.session_id
          WHERE p.creado_en BETWEEN $1 AND $2 AND s.es_bot = false AND p.es_area_admin = false
          GROUP BY p.session_id HAVING COUNT(*) = 1
        ) r) AS sesiones_rebote,
       (SELECT COUNT(DISTINCT e.session_id)::int FROM analytics_eventos e
         JOIN analytics_sessions s ON s.id = e.session_id
         WHERE e.nombre = 'permanencia' AND e.valor IS NOT NULL
           AND e.creado_en BETWEEN $1 AND $2 AND s.es_bot = false) AS sesiones_con_medicion,
       (SELECT COALESCE(SUM(e.valor), 0)::bigint FROM analytics_eventos e
         JOIN analytics_sessions s ON s.id = e.session_id
         WHERE e.nombre = 'permanencia' AND e.valor IS NOT NULL
           AND e.creado_en BETWEEN $1 AND $2 AND s.es_bot = false) AS tiempo_activo_seg`,
    [desde, hasta],
  );
  return rows[0];
}

async function detalleDelDia(rango) {
  const [paginas, dispositivos, fuentes, ubicaciones, eventos, permanencia, horaria, recursos] = await Promise.all([
    getPaginasTop({ ...rango, limit: TOPE_LISTAS }),
    getDispositivos(rango),
    getFuentesTrafico(rango),
    getUbicaciones({ ...rango, limit: TOPE_LISTAS }),
    getEventosTop(rango),
    getPermanencia({ ...rango, limit: TOPE_LISTAS }),
    getActividadHoraria(rango),
    getRecursosPorEvento({ ...rango, limit: TOPE_LISTAS }),
  ]);

  const horas = Array.from({ length: 24 }, () => 0);
  for (const { hora, vistas } of horaria.celdas) horas[hora] += vistas;

  return {
    paginas,
    dispositivos,
    fuentes,
    paises: ubicaciones.paises,
    departamentos: ubicaciones.departamentos,
    eventos: eventos.eventos.filter((e) => e.nombre !== 'permanencia'),
    recursos: recursos.eventos,
    permanencia: permanencia.paginas,
    horas,
  };
}

/** Calcula y guarda (o reemplaza) el resumen de un día `YYYY-MM-DD`. Es idempotente. */
export async function consolidarDia(dia) {
  const rango = rangoDelDia(dia);
  const [totales, datos] = await Promise.all([totalesDelDia(rango), detalleDelDia(rango)]);
  await query(
    `INSERT INTO analytics_resumen_diario
       (dia, sesiones, paginas_vistas, sesiones_rebote, sesiones_con_medicion, tiempo_activo_seg, datos, calculado_en)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (dia) DO UPDATE SET
       sesiones = EXCLUDED.sesiones, paginas_vistas = EXCLUDED.paginas_vistas,
       sesiones_rebote = EXCLUDED.sesiones_rebote, sesiones_con_medicion = EXCLUDED.sesiones_con_medicion,
       tiempo_activo_seg = EXCLUDED.tiempo_activo_seg, datos = EXCLUDED.datos, calculado_en = NOW()`,
    [dia, totales.sesiones, totales.paginas_vistas, totales.sesiones_rebote,
      totales.sesiones_con_medicion, totales.tiempo_activo_seg, JSON.stringify(datos)],
  );
}

/**
 * Resume los días cerrados que faltan (del más antiguo al más reciente, hasta `maxDias` por pasada) y vuelve a
 * calcular los dos últimos, que pueden haber recibido tiempos o eventos tardíos. Hoy no se resume: sigue abierto.
 */
export async function consolidarPendientes({ maxDias = DIAS_POR_PASADA } = {}) {
  const { rows } = await query(
    `WITH limites AS (
       SELECT (MIN(primera_visita_en) AT TIME ZONE '${ZONA_HORARIA}')::date AS primero,
              (NOW() AT TIME ZONE '${ZONA_HORARIA}')::date - 1 AS ayer
       FROM analytics_sessions
     )
     SELECT to_char(d::date, 'YYYY-MM-DD') AS dia
     FROM limites, generate_series(limites.primero, limites.ayer, interval '1 day') AS d
     WHERE d::date NOT IN (SELECT dia FROM analytics_resumen_diario) OR d::date >= limites.ayer - 1
     ORDER BY d LIMIT $1`,
    [maxDias],
  );

  let consolidados = 0;
  for (const { dia } of rows) {
    try {
      await consolidarDia(dia);
      consolidados += 1;
    } catch (err) {
      logger.warn(`[historial] No se pudo resumir ${dia}: ${err.message}`);
    }
  }
  if (consolidados > 0) logger.info(`[historial] Días resumidos: ${consolidados}`);
  return { consolidados, pendientes: rows.length - consolidados };
}

function acumular(listas, clave, campos) {
  const mapa = new Map();
  for (const lista of listas) {
    for (const item of lista ?? []) {
      const llave = item[clave];
      const previo = mapa.get(llave) ?? { ...item, ...Object.fromEntries(campos.map((c) => [c, 0])) };
      for (const campo of campos) previo[campo] += item[campo] ?? 0;
      mapa.set(llave, previo);
    }
  }
  return [...mapa.values()].sort((a, b) => b[campos[0]] - a[campos[0]]);
}

function resumirTotales(fila) {
  const sesiones = fila?.sesiones ?? 0;
  const conMedicion = fila?.con_medicion ?? 0;
  return {
    sesiones,
    paginasVistas: fila?.paginas_vistas ?? 0,
    rebotePct: porcentaje(fila?.rebote ?? 0, sesiones),
    tiempoActivoPromSeg: conMedicion > 0 ? Math.round(Number(fila.tiempo_activo_seg) / conMedicion) : 0,
    dias: fila?.dias ?? 0,
  };
}

const SUMAS_SQL = `SUM(sesiones)::int AS sesiones, SUM(paginas_vistas)::int AS paginas_vistas,
  SUM(sesiones_rebote)::int AS rebote, SUM(sesiones_con_medicion)::int AS con_medicion,
  SUM(tiempo_activo_seg)::bigint AS tiempo_activo_seg, COUNT(*)::int AS dias`;

function sumarDetalle(filas) {
  const datos = filas.map((f) => f.datos ?? {});
  const busquedas = acumular(datos.map((d) => d.recursos?.buscar), 'recurso', ['total', 'sesiones']);
  return {
    paginas: acumular(datos.map((d) => d.paginas), 'ruta', ['vistas', 'visitantes']).slice(0, TOPE_LISTAS),
    dispositivos: acumular(datos.map((d) => d.dispositivos), 'dispositivo', ['sesiones']),
    fuentes: acumular(datos.map((d) => d.fuentes), 'fuente', ['sesiones']),
    departamentos: acumular(datos.map((d) => d.departamentos), 'departamento', ['sesiones']).slice(0, TOPE_LISTAS),
    eventos: acumular(datos.map((d) => d.eventos), 'nombre', ['total', 'sesiones']),
    busquedasSinResultados: busquedas
      .filter((b) => b.recurso.endsWith(SUFIJO_SIN_RESULTADOS))
      .map((b) => ({ ...b, recurso: b.recurso.slice(0, -SUFIJO_SIN_RESULTADOS.length) }))
      .slice(0, TOPE_LISTAS),
    horas: Array.from({ length: 24 }, (_, h) => datos.reduce((suma, d) => suma + (d.horas?.[h] ?? 0), 0)),
  };
}

/** Serie por día, semana, mes o año; totales del período, del período anterior de igual duración y lo más usado. */
async function calcularHistorial({ desde, hasta, agrupar = 'mes' }) {
  const unidad = AGRUPACIONES[agrupar] ?? AGRUPACIONES.mes;
  const diaDesde = diaDeColombia(desde);
  const diaHasta = diaDeColombia(hasta);
  const dias = Math.round((new Date(`${diaHasta}T00:00:00Z`) - new Date(`${diaDesde}T00:00:00Z`)) / MS_POR_DIA) + 1;
  const mediodiaDesde = new Date(`${diaDesde}T12:00:00${OFFSET_COLOMBIA}`).getTime();
  const anteriorHasta = diaDeColombia(new Date(mediodiaDesde - MS_POR_DIA));
  const anteriorDesde = diaDeColombia(new Date(mediodiaDesde - dias * MS_POR_DIA));

  const [serie, actual, anterior, detalle, primero] = await Promise.all([
    query(
      `SELECT to_char(date_trunc('${unidad}', dia), 'YYYY-MM-DD') AS periodo, ${SUMAS_SQL}
       FROM analytics_resumen_diario WHERE dia BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 1`,
      [diaDesde, diaHasta],
    ),
    query(`SELECT ${SUMAS_SQL} FROM analytics_resumen_diario WHERE dia BETWEEN $1::date AND $2::date`, [diaDesde, diaHasta]),
    query(`SELECT ${SUMAS_SQL} FROM analytics_resumen_diario WHERE dia BETWEEN $1::date AND $2::date`, [anteriorDesde, anteriorHasta]),
    query('SELECT datos FROM analytics_resumen_diario WHERE dia BETWEEN $1::date AND $2::date', [diaDesde, diaHasta]),
    query("SELECT to_char(MIN(dia), 'YYYY-MM-DD') AS primero FROM analytics_resumen_diario"),
  ]);

  return {
    agrupar: Object.keys(AGRUPACIONES).find((k) => AGRUPACIONES[k] === unidad),
    primerDia: primero.rows[0]?.primero ?? null,
    serie: serie.rows.map((f) => ({ periodo: f.periodo, ...resumirTotales(f) })),
    totales: resumirTotales(actual.rows[0]),
    anterior: resumirTotales(anterior.rows[0]),
    tops: sumarDetalle(detalle.rows),
  };
}

export const getHistorial = memoizar(calcularHistorial, TTL_PANEL_MS);
