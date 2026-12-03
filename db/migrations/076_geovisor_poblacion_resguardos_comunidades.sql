-- Decisión institucional: los resguardos indígenas y los territorios de comunidades negras se muestran en VIGIIA.
-- Se publican en el geovisor "poblacion". Idempotente; se pueden quitar o mover desde el panel de geovisores.
UPDATE geovisores
SET workspaces_geoserver = CASE
      WHEN 't_32_areas_reglamentacion_especial' = ANY(workspaces_geoserver) THEN workspaces_geoserver
      ELSE array_append(workspaces_geoserver, 't_32_areas_reglamentacion_especial')
    END,
    capas_seleccionadas = capas_seleccionadas || ARRAY(
      SELECT c FROM unnest(ARRAY[
        't_32_areas_reglamentacion_especial:ComunidadesNegras_ANT_2025_100K',
        't_32_areas_reglamentacion_especial:ComunidadesNegras_ANT_Sep_2026_100K',
        't_32_areas_reglamentacion_especial:Resguardos_Indigenas_ANT_2025_100K',
        't_32_areas_reglamentacion_especial:Resguardos_Indigenas_ANT_Sep_2026_100K',
        't_32_areas_reglamentacion_especial:TenenciaColectiva_ChBio_IIAP_ANT_2023_AjustFinal',
        't_32_areas_reglamentacion_especial:TituColectivos_Union_Topology_ANT_2023_100K'
      ]) AS c
      WHERE c <> ALL(capas_seleccionadas)
    )
WHERE slug = 'poblacion' AND deleted_at IS NULL;
