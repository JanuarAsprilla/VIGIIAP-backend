#!/usr/bin/env bash
# Comprueba cada día que las copias de seguridad existan, sean recientes, no estén sospechosamente pequeñas y se puedan
# leer, y avisa por el canal del vigilante si algo falla. No modifica ninguna copia. Ver docs/RECUPERACION.md.
set -u

DIR="${VIGILANTE_DIR:-/root/vigiiap}"
RESPALDOS="${RESPALDOS_DIR:-${DIR}/backups}"
LOG_OFFSITE="${RESPALDOS_LOG_OFFSITE:-${DIR}/backup-offsite.log}"
LOG_PLATAFORMA="${RESPALDOS_LOG_PLATAFORMA:-${DIR}/backup-plataforma.log}"
POSTGRES="${RESPALDOS_POSTGRES:-vigiiap_postgres}"
AVISADOR="${RESPALDOS_AVISADOR:-/usr/local/sbin/vigiiap-vigilante}"
MAX_EDAD_H="${RESPALDOS_MAX_EDAD_H:-30}"
MIN_TAMANO_PCT="${RESPALDOS_MIN_TAMANO_PCT:-50}"
DIA_RESUMEN="${RESPALDOS_DIA_RESUMEN:-1}"

problemas=()
detalle=""

epoca_de_archivo() { stat -c %Y "$1" 2>/dev/null || stat -f %m "$1"; }
epoca_de_fecha() {
  local f="$1"
  date -u -d "$f" +%s 2>/dev/null && return 0
  date -u -j -f '%Y-%m-%dT%H:%M:%S%z' "${f%:*}${f##*:}" +%s 2>/dev/null
}
horas_desde() { echo $(( ($(date +%s) - $1) / 3600 )); }
tamano() { wc -c < "$1" | tr -d ' '; }

verificar_dump_local() {
  local dumps ultimo anterior edad t_ultimo t_anterior
  dumps=$(ls -1t "$RESPALDOS"/vigiiap-*.dump 2>/dev/null)
  ultimo=$(printf '%s\n' "$dumps" | sed -n 1p)
  anterior=$(printf '%s\n' "$dumps" | sed -n 2p)
  if [ -z "$ultimo" ]; then problemas+=("No hay ninguna copia local de la base de datos en $RESPALDOS."); return; fi

  edad=$(horas_desde "$(epoca_de_archivo "$ultimo")")
  t_ultimo=$(tamano "$ultimo")
  detalle+="Última copia local: $(basename "$ultimo"), hace ${edad} h, $((t_ultimo / 1048576)) MiB.\n"
  [ "$edad" -le "$MAX_EDAD_H" ] || problemas+=("La última copia local tiene ${edad} horas (límite ${MAX_EDAD_H}): $(basename "$ultimo").")
  [ "$t_ultimo" -gt 0 ] || problemas+=("La última copia local está vacía: $(basename "$ultimo").")

  if [ -n "$anterior" ]; then
    t_anterior=$(tamano "$anterior")
    if [ "$t_anterior" -gt 0 ] && [ $(( t_ultimo * 100 / t_anterior )) -lt "$MIN_TAMANO_PCT" ]; then
      problemas+=("La última copia pesa menos de la mitad que la anterior ($((t_ultimo / 1048576)) MiB frente a $((t_anterior / 1048576)) MiB).")
    fi
  fi

  if ! docker exec -i "$POSTGRES" pg_restore --list < "$ultimo" >/dev/null 2>&1; then
    problemas+=("La última copia local no se puede leer con pg_restore: $(basename "$ultimo").")
  fi
}

# Última ejecución registrada en un log con líneas «[ISO8601] <patrón> ok…»: debe haber terminado bien y ser reciente.
verificar_ejecucion() {
  local etiqueta="$1" log="$2" patron="$3" linea marca epoca edad
  linea=$(grep "$patron" "$log" 2>/dev/null | tail -n 1)
  if [ -z "$linea" ]; then problemas+=("El registro de «${etiqueta}» no tiene ninguna ejecución ($log)."); return; fi
  case "$linea" in *"$patron ok"*) ;; *) problemas+=("La última ejecución de «${etiqueta}» no terminó bien: ${linea}"); return ;; esac
  marca=$(printf '%s' "$linea" | sed -n 's/^\[\([^]]*\)\].*/\1/p')
  epoca=$(epoca_de_fecha "$marca") || { problemas+=("No se pudo leer la fecha de la última ejecución de «${etiqueta}»."); return; }
  edad=$(horas_desde "$epoca")
  detalle+="Última ejecución de «${etiqueta}»: hace ${edad} h.\n"
  [ "$edad" -le "$MAX_EDAD_H" ] || problemas+=("La última ejecución de «${etiqueta}» tiene ${edad} horas (límite ${MAX_EDAD_H}).")
}

verificar_dump_local
verificar_ejecucion "copia externa a Drive" "$LOG_OFFSITE" "respaldo offsite"
verificar_ejecucion "respaldo de la plataforma" "$LOG_PLATAFORMA" "respaldo plataforma"

if [ "${#problemas[@]}" -gt 0 ]; then
  texto="Copias de seguridad con problemas\n"
  for p in "${problemas[@]}"; do texto+="- ${p}\n"; done
  texto+="\nRevisar backup.log, backup-offsite.log y backup-plataforma.log en /root/vigiiap del servidor."
  "$AVISADOR" --avisar "$texto"
  printf '%b\n' "$texto"
  exit 1
fi

printf '%b' "$detalle"
[ "$(date +%u)" = "$DIA_RESUMEN" ] && "$AVISADOR" --avisar "Copias de seguridad al día\n${detalle}Se verificó que la copia local se puede leer con pg_restore."
exit 0
