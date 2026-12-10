# Postura de seguridad frente al CWE Top 25 (2025) y debilidades afines

Revisión del 2026-12-09 sobre el código del backend y del frontend y sobre la configuración de producción. Es una lectura de código y configuración, no una prueba de penetración. Se revisaron el Top 25 de 2025 y unas 30 debilidades más que aplican a esta pila (Node, React, Postgres, Docker, nginx, el servidor).

## Resultado

Sin fallas graves. Estado de cada punto encontrado:

| # | Hallazgo | CWE | Estado |
|---|---|---|---|
| 1 | Puertos 47800 (app en HTTP), 9000 (MinIO) y 47801 (`investigaciones`) abiertos a internet; sin firewall en el servidor | 284, 319, 1188 | 47800 y 9000 enlazados a `127.0.0.1` (2026-12-09). 47801 pendiente de decisión |
| 2 | OAuth sin `BACKEND_PUBLIC_URL`: la URL de retorno salía de la cabecera `Host` | 601, 346 | Corregido: variable definida en producción y verificado con un `Host` falso |
| 3 | Atributos HTML con texto de Excel sin escapar comillas (Panel Chocó) | 79 | Corregido en PR (escape en `panelChoco.motor.ts`) |
| 4 | Sin análisis estático en el CI | 1395 | CodeQL activado en los dos repositorios (configuración predeterminada de GitHub). El escaneo de secretos, su protección al empujar y las alertas de Dependabot ya estaban activos |
| 5 | Imágenes sin versión fija y versión de nginx visible | 494, 497 | MinIO y `mc` fijados por huella; `server_tokens off` en el proxy de entrada. Quedan las imágenes propias (`latest`, desplegadas por el CI) |
| 6 | Copias antiguas de `.env.backend` y permisos amplios en secretos | 922, 212 | Copias eliminadas, permisos 600, contraseña de MinIO rotada |
| 7 | Clave del CSRF derivada del secreto del JWT; algoritmo no fijado en el `state` de OAuth | 321 | PR: `CSRF_SECRET` opcional y HS256 fijo. Falta definir `CSRF_SECRET` en el servidor |
| 8 | Node 20 (sin soporte) en la etapa de compilación del frontend | 1104 | Pendiente |
| 9 | Contenedores sin capacidades ni límite de procesos; proyectos distintos comparten el servidor | 250, 770 | Corregido en lo propio (2026-12-10): `cap_drop ALL`, `no-new-privileges` y `pids_limit` en toda la pila, el proxy y el contenedor de biodiversidad. Quedan los proyectos `pamas` e `investigaciones` (otros equipos) |

## Lo que ya está bien

SQL parametrizado (las interpolaciones salen de tablas fijas del servidor), CSRF con token firmado y cookies `HttpOnly`/`Secure`/`SameSite`, autorización por módulo en todo el router de administración, bcrypt con coste 12, JWT con algoritmo fijo, sin `eval` ni deserialización insegura, guardián anti-SSRF que valida el DNS al conectar, subidas validadas por firma de bytes y malware, revocación de tokens, auditoría con control de integridad, CSP estricta, TLS 1.2 y 1.3, HSTS, SSH solo con llave, `fail2ban` y actualizaciones automáticas.

Las debilidades de memoria del Top 25 (787, 416, 125, 120, 121, 122, 476) no aplican al código JavaScript; el riesgo está en los programas externos (Node, ffmpeg, Postgres, nginx) y se cubre manteniéndolos actualizados.

## Plan pendiente

1. Decidir qué hacer con el puerto 47801 (`investigaciones`, otro proyecto): enlazarlo a `127.0.0.1` y servirlo solo por su dominio, o dejarlo.
2. Definir `CSRF_SECRET` en el servidor tras fusionar el PR correspondiente.
3. Subir la etapa de compilación del frontend a Node 22 o 24.
4. ~~Una prueba automática que recorra todas las rutas~~ Hecho: `tests/autorizacion.matriz.test.js` verifica 401 sin credenciales, 403 al rol sin permiso y la exclusividad del super administrador; una ruta nueva sin autenticación hace fallar el CI.
5. ~~`zod` en los 7 controladores~~ Revisado (2026-12-10): ya validaban a mano (UUID, listas de valores) y los errores de formato de Postgres salen como 4xx. Se reforzó el tipo de la entrada con `zod` en 2FA, sesiones y el callback de OAuth, donde un arreglo u objeto llegaba al servicio.
6. Sistema de archivos de solo lectura donde sea posible (el backend necesita `/tmp` para videos) y usar una cuenta de servicio de MinIO con acceso solo a sus buckets en lugar del usuario root.
7. Prueba de penetración externa antes de dar la plataforma por cerrada.
