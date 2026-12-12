-- Reversión de 079_solicitud_acceso_resolucion.sql (se ejecuta a mano con psql -f).
-- Pierde el historial de quién aprobó o rechazó cada solicitud.
-- Después: DELETE FROM _migraciones WHERE nombre = '079_solicitud_acceso_resolucion.sql';
ALTER TABLE usuarios
  DROP COLUMN IF EXISTS solicitud_motivo_rechazo,
  DROP COLUMN IF EXISTS solicitud_resuelta_por,
  DROP COLUMN IF EXISTS solicitud_resuelta_en,
  DROP COLUMN IF EXISTS solicitud_decision;
