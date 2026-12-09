#!/usr/bin/env bash
# Renueva el certificado de Let's Encrypt del proxy de entrada con certbot (--webroot, en un contenedor efímero), recarga
# nginx y avisa por el canal del vigilante si la renovación falla o si el certificado vence pronto.
# Requiere que el vhost del puerto 80 sirva /.well-known/acme-challenge/ desde el volumen nginx-html. Ver docs/RECUPERACION.md.
set -uo pipefail

DOMINIO="${CERT_DOMINIO:-vigiiap.iiap.org.co}"
IMAGEN="${CERT_IMAGEN:-certbot/certbot}"
VOL_CERTS="${CERT_VOLUMEN_CERTS:-nginx-letsencrypt}"
VOL_HTML="${CERT_VOLUMEN_HTML:-nginx-html}"
BORDE="${VIGILANTE_BORDE:-nginx}"
DIR_CERTS="${CERT_DIR:-/var/lib/docker/volumes/${VOL_CERTS}/_data}"
AVISADOR="${CERT_AVISADOR:-/usr/local/sbin/vigiiap-vigilante}"
AVISAR_DIAS="${CERT_AVISAR_DIAS:-21}"

log() { printf '[%s] %s\n' "$(date -Iseconds)" "$*"; }
avisar() { "$AVISADOR" --avisar "$1"; }

CERT="${DIR_CERTS}/live/${DOMINIO}/fullchain.pem"

vencimiento() { openssl x509 -in "$CERT" -noout -enddate 2>/dev/null | cut -d= -f2; }
# Salida 0 si el certificado sigue vigente dentro de AVISAR_DIAS días.
vigente_por() { openssl x509 -in "$CERT" -noout -checkend $(( AVISAR_DIAS * 86400 )) >/dev/null 2>&1; }

renovar() {
  docker run --rm -v "${VOL_CERTS}:/etc/letsencrypt" -v "${VOL_HTML}:/usr/share/nginx/html" "$IMAGEN" renew --quiet
}

recargar_nginx() {
  docker exec "$BORDE" nginx -t >/dev/null 2>&1 && docker exec "$BORDE" nginx -s reload >/dev/null 2>&1
}

problemas=()
if renovar; then log "renovación ejecutada"; else problemas+=("certbot no pudo renovar el certificado de ${DOMINIO}."); fi
recargar_nginx || problemas+=("nginx no pudo recargarse tras la renovación.")

if fin=$(vencimiento) && [ -n "$fin" ]; then
  log "el certificado de ${DOMINIO} vence el ${fin}"
  vigente_por || problemas+=("El certificado de ${DOMINIO} vence el ${fin}, en menos de ${AVISAR_DIAS} días.")
else
  problemas+=("No se pudo leer el certificado de ${DOMINIO} (${CERT}).")
fi

if [ "${#problemas[@]}" -gt 0 ]; then
  texto="Certificado HTTPS con problemas\n"
  for p in "${problemas[@]}"; do texto+="- ${p}\n"; done
  texto+="\nRevisar /root/vigiiap/renovar-certificado.log en el servidor."
  avisar "$texto"
  log "con problemas: ${problemas[*]}"
  exit 1
fi
log "certificado al día"
