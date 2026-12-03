-- Reversión de 077_analytics_eventos_valor.sql (se ejecuta a mano con psql -f).
-- Después: DELETE FROM _migraciones WHERE nombre = '077_analytics_eventos_valor.sql';
ALTER TABLE analytics_eventos DROP COLUMN IF EXISTS valor;
