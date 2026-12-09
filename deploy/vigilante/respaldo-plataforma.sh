#!/usr/bin/env bash
# Respalda lo que no cubren backup-db.sh y backup-offsite.sh: las bases de la pila de mapas (PostGIS), la configuración
# de GeoServer y GeoNetwork, el proxy, los certificados y las cargas. Todo sale cifrado con rclone crypt. Los datos de
# capas de GeoServer (varios GB) quedan en copia local; RESPALDO_GEOSERVER_REMOTO=1 los sube también cuando haya cupo.
set -uo pipefail

REMOTO="${RESPALDO_REMOTO:-vigiiap-cifrado}"
LOCAL="${RESPALDO_LOCAL:-/root/vigiiap/backups-plataforma}"
VOLUMENES="${RESPALDO_VOLUMENES:-/var/lib/docker/volumes}"
PG_CONTENEDOR="${RESPALDO_PG_CONTENEDOR:-pamas_postgis}"
PG_USUARIO="${RESPALDO_PG_USUARIO:-pamas}"
PG_BASES="${RESPALDO_PG_BASES:-pamas geonetwork}"
RETENCION_LOCAL_DIAS="${RESPALDO_RETENCION_LOCAL_DIAS:-14}"
RETENCION_REMOTA="${RESPALDO_RETENCION_REMOTA:-30d}"
GEOSERVER_REMOTO="${RESPALDO_GEOSERVER_REMOTO:-0}"
SELLO="$(date +%Y%m%d)"

GEOSERVER="${VOLUMENES}/despliegue_mapas_geoserver_data/_data"
GEONETWORK="${VOLUMENES}/despliegue_mapas_geonetwork_data/_data"

# Rutas del host que forman la configuración de la plataforma; las que no existan se omiten.
RUTAS_CONFIG=(
  /root/despliegue_mapas
  /root/investigaciones/docker-compose.yml
  /root/vigiiap/proxy
  /root/vigiiap/cargas
  "${VOLUMENES}/nginx-conf/_data"
  "${VOLUMENES}/nginx-ssl/_data"
  "${VOLUMENES}/nginx-letsencrypt/_data"
  "${VOLUMENES}/nginx-html/_data"
  "$GEONETWORK"
)
CONFIG_GEOSERVER=(workspaces styles security gwc-layers legendsamples layouts wfs gwc/geowebcache.xml global.xml logging.xml wms.xml wfs.xml wcs.xml wmts.xml)

umask 077
mkdir -p "$LOCAL"
fallos=()

log() { printf '[%s] %s\n' "$(date -Iseconds)" "$*"; }
paso() {
  local nombre="$1"; shift
  if "$@"; then log "ok: ${nombre}"; else log "FALLO: ${nombre}"; fallos+=("$nombre"); fi
}

volcar_base() {
  local base="$1" destino="${LOCAL}/pamas-${base}-${SELLO}.dump"
  docker exec "$PG_CONTENEDOR" pg_dump -U "$PG_USUARIO" -d "$base" -Fc > "$destino" || return 1
  [ -s "$destino" ] || return 1
  docker exec -i "$PG_CONTENEDOR" pg_restore --list < "$destino" >/dev/null
}

empaquetar_config() {
  local paquete="${LOCAL}/config-plataforma-${SELLO}.tgz" ruta existentes=() geo=()
  for ruta in "${RUTAS_CONFIG[@]}"; do [ -e "$ruta" ] && existentes+=("$ruta"); done
  for ruta in "${CONFIG_GEOSERVER[@]}"; do [ -e "${GEOSERVER}/${ruta}" ] && geo+=("${GEOSERVER}/${ruta}"); done
  [ "${#existentes[@]}" -gt 0 ] || return 1
  tar czf "$paquete" "${existentes[@]}" "${geo[@]}" 2>/dev/null
  [ -s "$paquete" ] && tar tzf "$paquete" >/dev/null
}

copia_local_geoserver() {
  [ -d "${GEOSERVER}/data" ] || return 0
  rclone sync "${GEOSERVER}/data" "${LOCAL}/geoserver-data" --checksum --transfers 2
}

subir() {
  rclone copy "$LOCAL" "${REMOTO}:plataforma" --include "pamas-*-${SELLO}.dump" --include "config-plataforma-${SELLO}.tgz" || return 1
  rclone delete "${REMOTO}:plataforma" --min-age "$RETENCION_REMOTA"
}

subir_geoserver() {
  [ "$GEOSERVER_REMOTO" = 1 ] || return 0
  rclone copy "${LOCAL}/geoserver-data" "${REMOTO}:geoserver-data" --transfers 2 --checksum
}

rotar_local() {
  find "$LOCAL" -maxdepth 1 -type f \( -name 'pamas-*.dump' -o -name 'config-plataforma-*.tgz' \) -mtime "+${RETENCION_LOCAL_DIAS}" -delete
}

for base in $PG_BASES; do paso "volcado de la base ${base}" volcar_base "$base"; done
paso "paquete de configuración" empaquetar_config
paso "copia local de los datos de GeoServer" copia_local_geoserver
paso "subida cifrada a Drive" subir
paso "subida de los datos de GeoServer" subir_geoserver
paso "rotación local" rotar_local

if [ "${#fallos[@]}" -gt 0 ]; then
  log "respaldo plataforma con FALLOS: ${fallos[*]}"
  exit 1
fi
log "respaldo plataforma ok: ${SELLO}"
