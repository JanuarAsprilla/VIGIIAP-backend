import { z } from 'zod';
import * as analiticaService from './analitica.service.js';
import { EVENTOS_PERMITIDOS } from './eventos.js';
import { getHistorial, instanteDeFecha } from './historial.js';

const rutaSchema = z.string().min(1).max(300);
const pageviewSchema = z.object({
  sessionId: z.guid(),
  ruta: rutaSchema,
  titulo: z.string().max(200).nullable().optional(),
  dispositivo: z.enum(['movil', 'tablet', 'escritorio']),
  navegador: z.string().max(40).nullable().optional(),
  sistemaOperativo: z.string().max(40).nullable().optional(),
  referrerInicial: z.string().max(300).nullable().optional(),
  utmSource: z.string().max(100).nullable().optional(),
  utmMedium: z.string().max(100).nullable().optional(),
  utmCampaign: z.string().max(100).nullable().optional(),
  esAreaAdmin: z.boolean().optional().default(false),
});

function rangoFechas(req) {
  const hasta = req.query.hasta ? new Date(req.query.hasta) : new Date();
  const desde = req.query.desde
    ? new Date(req.query.desde)
    : new Date(hasta.getTime() - 14 * 24 * 60 * 60 * 1000);
  return { desde, hasta };
}

export async function pageview(req, res, next) {
  try {
    const parseResult = pageviewSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.issues[0].message });
    }
    await analiticaService.registrarPageview({
      ...parseResult.data,
      userAgent: req.get('user-agent'),
      ip: req.ip,
    });
    res.status(204).end();
  } catch (err) { next(err); }
}

const eventoSchema = z.object({
  sessionId: z.guid(),
  nombre: z.enum(EVENTOS_PERMITIDOS),
  recurso: z.string().max(200).nullable().optional(),
  ruta: rutaSchema.nullable().optional(),
  valor: z.number().int().min(0).max(86_400).nullable().optional(),
});

export async function evento(req, res, next) {
  try {
    const parseResult = eventoSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.issues[0].message });
    }
    await analiticaService.registrarEvento(parseResult.data);
    res.status(204).end();
  } catch (err) { next(err); }
}

export async function eventosTop(req, res, next) {
  try {
    res.json(await analiticaService.getEventosTop(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function embudos(req, res, next) {
  try {
    res.json(await analiticaService.getEmbudos(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function comparativa(req, res, next) {
  try {
    res.json(await analiticaService.getComparativa(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function flujoNavegacion(req, res, next) {
  try {
    res.json(await analiticaService.getFlujoNavegacion(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function tiempoReal(_req, res, next) {
  try {
    res.json(await analiticaService.getTiempoReal());
  } catch (err) { next(err); }
}

export async function resumen(_req, res, next) {
  try {
    res.json(await analiticaService.getResumen());
  } catch (err) { next(err); }
}

export async function paginasTop(req, res, next) {
  try {
    res.json(await analiticaService.getPaginasTop(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function dispositivos(req, res, next) {
  try {
    res.json(await analiticaService.getDispositivos(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function fuentesTrafico(req, res, next) {
  try {
    res.json(await analiticaService.getFuentesTrafico(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function entradaSalida(req, res, next) {
  try {
    res.json(await analiticaService.getEntradaSalida(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function ubicaciones(req, res, next) {
  try {
    res.json(await analiticaService.getUbicaciones(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function sesionesRecientes(_req, res, next) {
  try {
    res.json(await analiticaService.getSesionesRecientes());
  } catch (err) { next(err); }
}

export async function permanencia(req, res, next) {
  try {
    res.json(await analiticaService.getPermanencia(rangoFechas(req)));
  } catch (err) { next(err); }
}

export async function actividadHoraria(req, res, next) {
  try {
    res.json(await analiticaService.getActividadHoraria(rangoFechas(req)));
  } catch (err) { next(err); }
}

const DIAS_HISTORIAL_POR_DEFECTO = 365;
const agruparSchema = z.enum(['dia', 'semana', 'mes', 'anio']).default('mes');

export async function historial(req, res, next) {
  try {
    const agrupar = agruparSchema.safeParse(req.query.agrupar);
    const hasta = req.query.hasta ? instanteDeFecha(String(req.query.hasta), true) : new Date();
    const desde = req.query.desde
      ? instanteDeFecha(String(req.query.desde))
      : new Date(hasta.getTime() - DIAS_HISTORIAL_POR_DEFECTO * 24 * 60 * 60 * 1000);
    if (!agrupar.success || Number.isNaN(desde.getTime()) || Number.isNaN(hasta.getTime()) || desde > hasta) {
      return res.status(400).json({ error: 'Rango de fechas o agrupación no válidos' });
    }
    res.json(await getHistorial({ desde, hasta, agrupar: agrupar.data }));
  } catch (err) { next(err); }
}

export async function recursosPorEvento(req, res, next) {
  try {
    res.json(await analiticaService.getRecursosPorEvento(rangoFechas(req)));
  } catch (err) { next(err); }
}
