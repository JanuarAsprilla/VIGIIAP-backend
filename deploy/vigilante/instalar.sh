#!/usr/bin/env bash
# Instala el vigilante en el servidor (como root). Se puede repetir sin riesgo.
# Uso: bash instalar.sh [ruta-al-vhost-vivo]
set -eu
AQUI="$(cd "$(dirname "$0")" && pwd)"
HOST="${VIGILANTE_HOST:-vigiiap.iiap.org.co}"
DIR="${VIGILANTE_DIR:-/root/vigiiap}"
VIVO="${1:-/var/lib/docker/volumes/nginx-conf/_data/${HOST}.conf}"
ORO="${DIR}/proxy/${HOST}.conf.oro"

install -m 0755 "$AQUI/vigilante.sh" /usr/local/sbin/vigiiap-vigilante
install -m 0644 "$AQUI/vigiiap-vigilante.service" /etc/systemd/system/vigiiap-vigilante.service
install -m 0644 "$AQUI/vigiiap-vigilante.timer" /etc/systemd/system/vigiiap-vigilante.timer
[ -f /etc/default/vigiiap-vigilante ] || printf '# VIGILANTE_AVISO_URL=https://...  (webhook opcional para avisos)\n' > /etc/default/vigiiap-vigilante

# Copia de referencia del proxy: solo se crea si hoy el sitio responde bien y no existe ya.
if [ ! -f "$ORO" ] && [ -f "$VIVO" ]; then
  if curl -sk -m 8 --resolve "${HOST}:443:127.0.0.1" "https://${HOST}/health/ready" | grep -q '"ready"'; then
    mkdir -p "$(dirname "$ORO")" && cp -p "$VIVO" "$ORO" && echo "copia de referencia creada: $ORO"
  else
    echo "AVISO: el sitio no responde bien ahora; no se creó la copia de referencia ($ORO)" >&2
  fi
fi

systemctl daemon-reload
systemctl enable --now vigiiap-vigilante.timer
systemctl list-timers vigiiap-vigilante.timer --no-pager
