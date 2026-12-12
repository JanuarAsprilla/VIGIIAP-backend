# Recuperación de VIGIIAP tras una caída

Qué pasa cuando el servidor se reinicia o algo se daña, y qué hacer si el sistema no lo resuelve solo. No contiene credenciales.

## 1. Qué se levanta solo

- **Docker** arranca con el servidor (`docker` y `containerd` habilitados).
- **Contenedores de VIGIIAP** (`vigiiap_*`) tienen `restart: unless-stopped` y comprobaciones de salud (backend, base de datos, Valkey, MinIO).
- **Proxy de entrada** (contenedor `nginx`, puertos 80 y 443, con los certificados): `restart: always`. Su configuración vive en volúmenes de Docker (`nginx-conf`, `nginx-letsencrypt`), no en un compose.

Lo que **no** cubre el reinicio automático: un contenedor que arranca pero enruta mal. Eso ocurrió el 2 de diciembre de 2026: el proxy nuevo mandaba todo `vigiiap.iiap.org.co` al frontend y el API devolvía HTML, con el sitio "arriba".

## 2. Vigilante (`deploy/vigilante/`)

Un servicio de systemd (`vigiiap-vigilante.timer`) que cada minuto comprueba lo que ve un visitante:

| Comprobación | Qué exige |
|---|---|
| Interna: `127.0.0.1:47800/health/ready` | JSON con `"ready"` (base de datos y Redis bien) |
| De borde: `https://vigiiap.iiap.org.co/health/ready` por el proxy de entrada | JSON con `"ready"`, no una página HTML |

Si falla **dos veces seguidas** (para no reaccionar a un parpadeo), repara de forma escalonada y como máximo una vez cada 5 minutos:

1. **Pila interna caída:** arranca lo que esté apagado en orden (PostgreSQL, Valkey, MinIO, backend, frontend, nginx de VIGIIAP); si no responde, reinicia backend y nginx de VIGIIAP.
2. **Proxy de entrada mal enrutado:** arranca el contenedor `nginx` si está apagado; si la configuración de `vigiiap.iiap.org.co` difiere de la **copia de referencia**, la restaura, valida con `nginx -t` y recarga (si la prueba falla, deja la anterior).

Solo toca el archivo de VIGIIAP del proxy; no modifica los otros sitios que atiende (`geo.siatpc.co`). Avisa **por correo** a los super administradores activos (usa el SMTP del propio backend; si el backend está caído, el aviso queda en cola y sale al volver, con la hora en que empezó la caída), por webhook si `VIGILANTE_AVISO_URL` está definida, y, si `VIGILANTE_CORREOS` (lista separada por comas, en `/etc/default/vigiiap-vigilante`) está definida, los avisos van solo a esas direcciones en lugar de a los super administradores. Registra todo en el diario del sistema (`journalctl -t vigiiap-vigilante`).

### Instalación (una vez, como root)

```bash
cd deploy/vigilante && bash instalar.sh
```

Crea la copia de referencia (`/root/vigiiap/proxy/vigiiap.iiap.org.co.conf.oro`) solo si el sitio responde bien en ese momento.

### Mantenimiento de la copia de referencia

Si alguien cambia a propósito la configuración de `vigiiap.iiap.org.co` en el proxy, hay que actualizar la copia o el vigilante la deshará: `cp -p <archivo vivo> /root/vigiiap/proxy/vigiiap.iiap.org.co.conf.oro`. Para probar sin cambiar nada: `VIGILANTE_SIMULAR=1 /usr/local/sbin/vigiiap-vigilante`.

## 3. Procedimiento manual

1. `docker ps -a`: ¿algo apagado o `unhealthy`?
2. `curl -s http://127.0.0.1:47800/health/ready`: si falla, la pila interna; si responde y desde fuera no, el proxy de entrada.
3. `curl -sk --resolve vigiiap.iiap.org.co:443:127.0.0.1 https://vigiiap.iiap.org.co/health/ready`: si devuelve HTML, el destino del proxy está mal. En el bloque de `vigiiap.iiap.org.co` el `proxy_pass` debe ser `http://vigiiap_nginx:80;` y mantener las cabeceras `Host`, `X-Real-IP`, `X-Forwarded-For` y `X-Forwarded-Proto`.
4. `docker exec nginx nginx -t && docker exec nginx nginx -s reload`.
5. Respaldos: ver la sección 3.1.

### 3.1 Copias de seguridad

| Qué | Cuándo | Dónde | Cuánto se conserva |
|---|---|---|---|
| Volcado de la base de datos (`pg_dump -Fc`) | 03:00, cron `backup-db.sh` | `/root/vigiiap/backups/vigiiap-AAAAMMDD-HHMMSS.dump` | 15 días en el servidor |
| Copia externa cifrada (rclone crypt) a Google Drive | 03:30, cron `backup-offsite.sh` | carpeta cifrada con `db/`, `config/` (variables y compose) y `minio/` (archivos subidos) | 30 días en `db/` y `config/`; `minio/` solo agrega |
| Plataforma: bases `pamas` y `geonetwork` (PostGIS), configuración de GeoServer y GeoNetwork, proxy, certificados, `cargas`, `despliegue_mapas` e `investigaciones/docker-compose.yml` | 03:45, `vigiiap-respaldo-plataforma.timer` | `/root/vigiiap/backups-plataforma/` y, cifrado, `plataforma/` en Drive | 14 días en el servidor; 30 días en Drive |
| Datos de capas de GeoServer (`data/`, ~3,7 GB) | 03:45, mismo respaldo | solo copia local en `backups-plataforma/geoserver-data/`; no caben en los 5 GB de Drive | espejo (se reemplaza) |
| Verificación diaria | 05:00, `vigiiap-respaldos.timer` | avisa por correo si algo falla | resumen semanal los lunes |

La verificación (`verificar-respaldos.sh`) comprueba que la última copia local y la externa tengan menos de 30 horas, que la local no pese menos de la mitad que la anterior y que `pg_restore --list` pueda leerla. No modifica ninguna copia.

**Restaurar la base** (en una base nueva, nunca encima de la de producción sin parar el backend):

1. Elegir el volcado en `/root/vigiiap/backups/` o descargarlo de Drive con `rclone copy vigiiap-cifrado:db/<archivo> .`.
2. `docker exec -i vigiiap_postgres pg_restore --list < archivo.dump | head` para confirmar que se lee.
3. Crear una base vacía y restaurar: `docker exec -i vigiiap_postgres pg_restore -U <usuario> -d <base_nueva> --no-owner < archivo.dump`.
4. Con la copia de `config/` se recuperan las claves (`.env.backend`): sin ellas los campos cifrados de la base no se pueden leer.

Las claves de cifrado de rclone solo existen fuera del servidor; sin ellas la copia externa no se puede abrir. Guardarlas además en un gestor de contraseñas.

### 3.2 Certificado HTTPS

El certificado de Let's Encrypt vive en el volumen `nginx-letsencrypt` (montado en `/etc/letsencrypt` del proxy). Se renueva con `vigiiap-certificado.timer` (03:10 y 15:10): `certbot renew` en un contenedor efímero con `--webroot` sobre el volumen `nginx-html`, y recarga nginx. El vhost del puerto 80 debe servir `/.well-known/acme-challenge/` y redirigir el resto a HTTPS (ver `vigiiap.iiap.org.co.conf.oro`). Avisa por el vigilante si la renovación falla o si faltan menos de 21 días. Probar sin riesgo: `docker run --rm -v nginx-letsencrypt:/etc/letsencrypt -v nginx-html:/usr/share/nginx/html certbot/certbot renew --dry-run`.

### 3.3 Proxy de entrada: lo que no se debe perder

El contenedor `nginx` debe: tener `nginx -g 'daemon off;'` como proceso principal (si es una shell, nginx no arranca tras un reinicio), estar en las redes `despliegue_mapas_pamas` y `vigiiap_net`, y montar `nginx-conf`, `nginx-html` y `nginx-letsencrypt`. Si se recrea, usar:

`docker create --name nginx --network despliegue_mapas_pamas -p 80:80 -p 443:443 -v nginx-conf:/etc/nginx/conf.d/ -v nginx-html:/usr/share/nginx/html/ -v nginx-letsencrypt:/etc/letsencrypt --restart always --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID --cap-add NET_BIND_SERVICE --security-opt no-new-privileges --pids-limit 256 --memory 256m nginx:1.31.10-alpine && docker network connect vigiiap_net nginx && docker start nginx`

No borrar los volúmenes `nginx-*`: contienen el certificado y la configuración. El vigilante reconecta la red y arranca nginx si faltan.

### 3.4 DNS del servidor

El servidor es un contenedor de Proxmox cuyo `/etc/resolv.conf` se regenera al arrancar; llegó a apuntar solo al DNS de Tailscale del anfitrión (`100.100.100.100`), que no responde desde el contenedor: sin DNS fallan las copias a Drive, el correo y la renovación del certificado. Hoy está fijado a `1.1.1.1` y `8.8.8.8` con `/etc/.pve-ignore.resolv.conf` para que Proxmox no lo pise. Tras cambiar el DNS hay que reiniciar los contenedores que necesiten salir a internet (`vigiiap_backend`).

## 4. Pendiente de decisión (no lo hace este PR)

- Un destino fuera del servidor para los datos de capas de GeoServer (~3,7 GB): Drive tiene 5 GB en total. Con más cupo o un disco externo basta `RESPALDO_GEOSERVER_REMOTO=1` en `/etc/default/vigiiap-vigilante`.
- Una instantánea de la VM completa en Proxmox, para recuperar el servidor entero y no solo sus datos.
- Llevar el proxy de entrada a un compose versionado (hoy es un contenedor suelto).
- Un aviso externo que no dependa del servidor (monitor desde fuera) para cuando se caiga la máquina entera, porque el vigilante vive en ella.
- Reinicios por caída de energía del anfitrión (hubo cortes el 14 y 16 de octubre y el 30 de noviembre): revisar UPS o el arranque automático de la VM en Proxmox.

### 3.5 Puertos y recreación de contenedores

Solo 22, 80 y 443 deben estar abiertos a internet. MinIO (9000) y la entrada interna de la aplicación (47800) escuchan solo en `127.0.0.1` (ver `docker-compose.yml`); el backend habla con MinIO por la red interna (`S3_ENDPOINT=http://minio:9000`). El puerto 47801 es de otro proyecto.

Si se recrea `vigiiap_nginx` (por ejemplo al cambiar `ports` o la imagen), el proxy de entrada conserva la dirección anterior y responde 502: después de recrearlo hay que ejecutar `docker exec nginx nginx -s reload`.

### 3.6 Contenedores endurecidos

Todos los servicios de `/root/vigiiap/docker-compose.yml` llevan `cap_drop: [ALL]`, `security_opt: [no-new-privileges:true]` y un límite de procesos (`pids_limit`), además de su límite de memoria. Solo conservan las capacidades que su programa necesita para arrancar:

| Servicio | Capacidades que conserva | `pids_limit` |
|---|---|---|
| backend | ninguna (ya corre como `appuser`) | 512 |
| frontend, nginx | `CHOWN`, `SETUID`, `SETGID`, `NET_BIND_SERVICE` | 512 |
| valkey | `CHOWN`, `SETUID`, `SETGID` | 512 |
| minio | ninguna | 256 |
| postgres | `CHOWN`, `DAC_OVERRIDE`, `FOWNER`, `SETUID`, `SETGID` | 300 |

El proxy de entrada (contenedor `nginx`, fuera del compose) se crea con las mismas opciones (ver 3.3). El contenedor desechable de la actualización de biodiversidad corre con `--cap-drop ALL`, solo lectura, 1 GB y 256 procesos.

Si un servicio no arranca tras recrearlo, revisar primero que no le falte una capacidad: los programas que bajan de privilegios al arrancar (postgres, valkey, nginx) necesitan `SETUID` y `SETGID`.
