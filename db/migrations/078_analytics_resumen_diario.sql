-- Historial permanente de uso: una fila por día (hora de Colombia) con los totales y un resumen de lo más
-- usado. Solo agregados: sin IP, sin identificadores de sesión ni de persona. Los datos crudos de la
-- analítica se purgan a los 730 días (retencionDatos.js); este resumen se conserva sin límite de tiempo.
CREATE TABLE IF NOT EXISTS analytics_resumen_diario (
  dia                   DATE        PRIMARY KEY,
  sesiones              INTEGER     NOT NULL DEFAULT 0 CHECK (sesiones >= 0),
  paginas_vistas        INTEGER     NOT NULL DEFAULT 0 CHECK (paginas_vistas >= 0),
  sesiones_rebote       INTEGER     NOT NULL DEFAULT 0 CHECK (sesiones_rebote >= 0),
  sesiones_con_medicion INTEGER     NOT NULL DEFAULT 0 CHECK (sesiones_con_medicion >= 0),
  tiempo_activo_seg     BIGINT      NOT NULL DEFAULT 0 CHECK (tiempo_activo_seg >= 0),
  datos                 JSONB       NOT NULL DEFAULT '{}'::jsonb,
  calculado_en          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE analytics_resumen_diario ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role full access" ON analytics_resumen_diario
  TO service_role USING (true) WITH CHECK (true);
