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
install -d -m 0755 /usr/local/lib/vigiiap-vigilante /var/lib/vigiiap-vigilante/pendientes
install -m 0644 "$AQUI/avisar-correo.mjs" /usr/local/lib/vigiiap-vigilante/avisar-correo.mjs
install -m 0644 "$AQUI/vigiiap-vigilante.service" /etc/systemd/system/vigiiap-vigilante.service
install -m 0644 "$AQUI/vigiiap-vigilante.timer" /etc/systemd/system/vigiiap-vigilante.timer
install -m 0755 "$AQUI/verificar-respaldos.sh" /usr/local/sbin/vigiiap-verificar-respaldos
install -m 0644 "$AQUI/vigiiap-respaldos.service" /etc/systemd/system/vigiiap-respaldos.service
install -m 0644 "$AQUI/vigiiap-respaldos.timer" /etc/systemd/system/vigiiap-respaldos.timer
install -m 0755 "$AQUI/respaldo-plataforma.sh" /usr/local/sbin/vigiiap-respaldo-plataforma
install -m 0644 "$AQUI/vigiiap-respaldo-plataforma.service" /etc/systemd/system/vigiiap-respaldo-plataforma.service
install -m 0644 "$AQUI/vigiiap-respaldo-plataforma.timer" /etc/systemd/system/vigiiap-respaldo-plataforma.timer
install -m 0755 "$AQUI/renovar-certificado.sh" /usr/local/sbin/vigiiap-renovar-certificado
install -m 0644 "$AQUI/vigiiap-certificado.service" /etc/systemd/system/vigiiap-certificado.service
install -m 0644 "$AQUI/vigiiap-certificado.timer" /etc/systemd/system/vigiiap-certificado.timer
[ -f /etc/default/vigiiap-vigilante ] || printf '# Los avisos por correo salen por defecto a los super administradores. Opcional:\n# VIGILANTE_CORREOS=a@dominio,b@dominio  (si se define, los avisos van solo a estas direcciones)\n# VIGILANTE_AVISO_URL=https://...  (webhook)\n' > /etc/default/vigiiap-vigilante

# Copia de referencia del proxy: solo se crea si hoy el sitio responde bien y no existe ya.
if [ ! -f "$ORO" ] && [ -f "$VIVO" ]; then
  if curl -sk -m 8 --resolve "${HOST}:443:127.0.0.1" "https://${HOST}/health/ready" | grep -q '"ready"'; then
    mkdir -p "$(dirname "$ORO")" && cp -p "$VIVO" "$ORO" && echo "copia de referencia creada: $ORO"
  else
    echo "AVISO: el sitio no responde bien ahora; no se creó la copia de referencia ($ORO)" >&2
  fi
fi

systemctl daemon-reload
systemctl enable --now vigiiap-vigilante.timer vigiiap-respaldos.timer vigiiap-respaldo-plataforma.timer vigiiap-certificado.timer
systemctl list-timers vigiiap-vigilante.timer vigiiap-respaldos.timer vigiiap-respaldo-plataforma.timer vigiiap-certificado.timer --no-pager
