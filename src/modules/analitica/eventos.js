/** Catálogo cerrado: un nombre fuera de esta lista se rechaza, así nadie puede inflar la tabla. */
export const EVENTOS_PERMITIDOS = [
  'descarga_mapa', 'descarga_documento', 'abrir_geovisor', 'usar_herramienta', 'buscar', 'compartir',
  // Lo que se hace dentro del geovisor, y el tiempo activo de una página (su cifra va en `valor`, en segundos).
  'activar_capa', 'cambiar_mapa_base', 'consultar_punto', 'permanencia',
];
