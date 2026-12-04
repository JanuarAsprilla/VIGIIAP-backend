-- Reversión de 078_analytics_resumen_diario.sql (se ejecuta a mano con psql -f).
-- Borra el historial permanente: solo hacerlo si se va a recalcular desde datos crudos que aún existan.
-- Después: DELETE FROM _migraciones WHERE nombre = '078_analytics_resumen_diario.sql';
DROP TABLE IF EXISTS analytics_resumen_diario;
