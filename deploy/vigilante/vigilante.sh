#!/usr/bin/env bash
# Vigilante de VIGIIAP: comprueba lo que ve un visitante y repara solo lo que es seguro reparar.
# Lo ejecuta systemd cada minuto (vigiiap-vigilante.timer). Ver docs/RECUPERACION.md.
set -u

HOST="${VIGILANTE_HOST:-vigiiap.iiap.org.co}"
BORDE="${VIGILANTE_BORDE:-nginx}"
INTERNO="${VIGILANTE_INTERNO:-http://127.0.0.1:47800}"
DIR="${VIGILANTE_DIR:-/root/vigiiap}"
VHOST_VIVO="${VIGILANTE_VHOST_VIVO:-/var/lib/docker/volumes/nginx-conf/_data/${HOST}.conf}"
VHOST_ORO="${VIGILANTE_VHOST_ORO:-${DIR}/proxy/${HOST}.conf.oro}"
ESTADO="${VIGILANTE_ESTADO:-/run/vigiiap-vigilante}"
AVISO_URL="${VIGILANTE_AVISO_URL:-}"
FALLOS_PARA_REPARAR="${VIGILANTE_FALLOS_PARA_REPARAR:-2}"
ESPERA_ENTRE_REPARACIONES_S="${VIGILANTE_ESPERA_S:-300}"
SIMULAR="${VIGILANTE_SIMULAR:-0}"

# Orden de arranque: datos primero, después la aplicación, al final lo que la expone.
ORDEN_ARRANQUE=(vigiiap_postgres vigiiap_valkey vigiiap_minio vigiiap_backend vigiiap_frontend vigiiap_nginx)

mkdir -p "$ESTADO"

log() { logger -t vigiiap-vigilante -- "$*" 2>/dev/null || true; printf '%s %s\n' "$(date -u +%FT%TZ)" "$*"; }

avisar() {
  [ -n "$AVISO_URL" ] || return 0
  curl -s -m 10 -H 'Content-Type: application/json' \
    -d "{\"text\":\"VIGIIAP vigilante: $1\"}" "$AVISO_URL" >/dev/null 2>&1 || true
}

ejecutar() {
  if [ "$SIMULAR" = 1 ]; then log "SIMULACIÓN: $*"; return 0; fi
  "$@"
}

# La respuesta de salud debe ser JSON con "ready"; una página HTML (el frontend) no cuenta.
sano() {
  local cuerpo tipo
  cuerpo="$(curl -sk -m 8 -o /dev/stdout -w '\n%{content_type}' "$@" 2>/dev/null)" || return 1
  tipo="${cuerpo##*$'\n'}"
  case "$tipo" in *json*) ;; *) return 1 ;; esac
  case "$cuerpo" in *'"ready"'*) return 0 ;; *) return 1 ;; esac
}

sano_interno() { sano "${INTERNO}/health/ready" -H "Host: ${HOST}"; }
sano_borde() { sano --resolve "${HOST}:443:127.0.0.1" "https://${HOST}/health/ready"; }

corriendo() { [ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null)" = true ]; }

levantar_pila() {
  local c i
  for c in "${ORDEN_ARRANQUE[@]}"; do
    if ! corriendo "$c"; then log "arrancando $c"; ejecutar docker start "$c" >/dev/null 2>&1 || log "no se pudo arrancar $c"; fi
  done
  for i in $(seq 1 18); do sano_interno && return 0; sleep 5; done
  log "la pila no respondió tras arrancar; reiniciando backend y nginx de VIGIIAP"
  ejecutar docker restart vigiiap_backend vigiiap_nginx >/dev/null 2>&1
  for i in $(seq 1 12); do sano_interno && return 0; sleep 5; done
  return 1
}

recargar_borde() {
  docker exec "$BORDE" nginx -t >/dev/null 2>&1 && ejecutar docker exec "$BORDE" nginx -s reload >/dev/null 2>&1
}

restaurar_vhost() {
  [ -f "$VHOST_ORO" ] && [ -f "$VHOST_VIVO" ] || return 1
  cmp -s "$VHOST_ORO" "$VHOST_VIVO" && return 1
  local copia="${VHOST_VIVO}.vigilante-$(date -u +%Y%m%d%H%M%S)"
  ejecutar cp -p "$VHOST_VIVO" "$copia" || return 1
  ejecutar cp -p "$VHOST_ORO" "$VHOST_VIVO" || return 1
  if recargar_borde; then log "configuración del proxy restaurada desde la copia de referencia (anterior en $copia)"; return 0; fi
  ejecutar cp -p "$copia" "$VHOST_VIVO"; recargar_borde
  log "la copia de referencia no pasó nginx -t; se dejó la configuración anterior"
  return 1
}

reparar_borde() {
  if ! corriendo "$BORDE"; then
    log "el contenedor del proxy ($BORDE) estaba apagado; arrancándolo"
    ejecutar docker start "$BORDE" >/dev/null 2>&1; sleep 5
    sano_borde && return 0
  fi
  restaurar_vhost && sleep 2 && sano_borde && return 0
  recargar_borde; sleep 2; sano_borde
}

puede_reparar() {
  local ultima=0 ahora; ahora="$(date +%s)"
  [ -f "$ESTADO/ultima_reparacion" ] && ultima="$(cat "$ESTADO/ultima_reparacion")"
  [ $((ahora - ultima)) -ge "$ESPERA_ENTRE_REPARACIONES_S" ]
}

fallos=0; [ -f "$ESTADO/fallos" ] && fallos="$(cat "$ESTADO/fallos")"

if sano_interno && sano_borde; then
  if [ "$fallos" -ge "$FALLOS_PARA_REPARAR" ]; then log "recuperado: la plataforma responde de nuevo"; avisar "recuperada, responde de nuevo"; fi
  echo 0 > "$ESTADO/fallos"
  exit 0
fi

fallos=$((fallos + 1)); echo "$fallos" > "$ESTADO/fallos"
if sano_interno; then fallo="el proxy de entrada no enruta bien (el API no llega al backend)"; else fallo="la pila interna no responde"; fi
log "fallo $fallos: $fallo"
[ "$fallos" -ge "$FALLOS_PARA_REPARAR" ] || exit 1
[ "$fallos" -eq "$FALLOS_PARA_REPARAR" ] && avisar "caída detectada: $fallo; intentando reparar"
puede_reparar || { log "reparación reciente; se espera"; exit 1; }
date +%s > "$ESTADO/ultima_reparacion"

if ! sano_interno; then
  levantar_pila || { log "no se pudo levantar la pila; hace falta intervención"; avisar "NO se pudo levantar la pila, hace falta intervención"; exit 2; }
fi
if ! sano_borde; then
  reparar_borde || { log "el proxy de entrada sigue mal; hace falta intervención"; avisar "el proxy de entrada sigue mal, hace falta intervención"; exit 2; }
fi
log "reparado"; avisar "reparada automáticamente"; echo 0 > "$ESTADO/fallos"
