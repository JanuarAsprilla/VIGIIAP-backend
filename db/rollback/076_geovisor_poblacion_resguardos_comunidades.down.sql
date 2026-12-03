-- Reversión de 076_geovisor_poblacion_resguardos_comunidades.sql (se ejecuta a mano con psql -f).
-- Después: DELETE FROM _migraciones WHERE nombre = '076_geovisor_poblacion_resguardos_comunidades.sql';
UPDATE geovisores
SET workspaces_geoserver = array_remove(workspaces_geoserver, 't_32_areas_reglamentacion_especial'),
    capas_seleccionadas = ARRAY(
      SELECT c FROM unnest(capas_seleccionadas) AS c WHERE c NOT LIKE 't_32_areas_reglamentacion_especial:%'
    )
WHERE slug = 'poblacion';
