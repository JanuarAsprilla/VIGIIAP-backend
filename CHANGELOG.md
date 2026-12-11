# Changelog

## [1.19.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.18.0...v1.19.0) (2026-12-11)


### Features

* **admin:** revisar solicitudes de acceso (aprobar, aprobar con otro rol, rechazar con motivo) ([#449](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/449)) ([3c0513f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3c0513fdbb1cd39053bd9a188e7117781828301d))
* **certificado:** renovación automática del certificado HTTPS ([#427](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/427)) ([13906d7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/13906d729e75b87336f31fd6799d945cd1d2a2f7))


### Bug Fixes

* **admin:** /admin/stats con desglose de usuarios por rol ([#430](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/430)) ([1839856](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/183985695095affafe14882c9b32b51d8873c360))
* **auth:** registrar el inicio de sesión tras el segundo factor ([#445](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/445)) ([970655b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/970655b0868f7a1b2d7883fe29a4dcc166c00055))
* **privacidad:** no registrar correos en los logs ([#436](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/436)) ([7f7c814](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7f7c8144dfe60e68fc42d529a2c938db671a28db))
* **seguridad:** clave CSRF separable y algoritmo fijo en OAuth ([#434](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/434)) ([74ba76f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/74ba76fb2a948ad895329899e9184c1efbacaac0))
* **seguridad:** validar el tipo de las entradas de 2FA, sesiones y OAuth ([#444](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/444)) ([7156f4a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7156f4a1289d413de2280f50e29e3f228239da2e))

## [1.18.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.17.0...v1.18.0) (2026-12-09)


### Features

* **respaldos:** respaldo cifrado de la plataforma completa ([#423](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/423)) ([37dd699](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/37dd699d366ee3ef0110c4f63c6fa69c682725da))


### Bug Fixes

* **vigilante:** reparar el proxy sin nginx corriendo o fuera de la red de VIGIIAP ([#424](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/424)) ([7f94442](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7f94442d66023d4ad27576c68c62378beb9987e6))

## [1.17.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.16.0...v1.17.0) (2026-12-04)


### Features

* **respaldos:** verificación diaria de copias de seguridad ([#414](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/414)) ([92c6cd5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/92c6cd5fab60a0ec603af50a0d76d7ec31e415e5))

## [1.16.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.15.0...v1.16.0) (2026-12-04)


### Features

* **analitica:** historial permanente de uso (resumen diario) ([#409](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/409)) ([159c337](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/159c3377d00904d4e57b1f0a08ef489083a69f11))

## [1.15.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.14.0...v1.15.0) (2026-12-03)


### Features

* **analitica:** tiempo activo, actividad por hora y detalle de uso ([#407](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/407)) ([fe91c9d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/fe91c9d6a8e3f99c5cf632fcaa41d05d68e030c6))
* **deploy:** el vigilante avisa por correo ([#402](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/402)) ([c040e05](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c040e05fd971080b42a687e142bb81e25add6c82))


### Bug Fixes

* **deploy:** avisos del vigilante solo a VIGILANTE_CORREOS si está definido ([#406](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/406)) ([35d8db7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/35d8db7c6ba6d32a93f40d0fd0ebf5fccaf1fcbf))

## [1.14.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.13.0...v1.14.0) (2026-12-03)


### Features

* **deploy:** vigilante de recuperación y guía de caída ([#394](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/394)) ([7646f0d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7646f0d7c3e9b9e2adcd6b6e708f92051de69c69))


### Bug Fixes

* **geovisores:** mostrar resguardos y comunidades étnicas (t_32) ([#392](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/392)) ([e1ff060](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e1ff060bd687b6e2fc83b5479cb7ff95a38f4662))

## [1.13.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.12.0...v1.13.0) (2026-11-24)


### Features

* **geovisores:** sincronización completa del inventario de GeoServer ([#379](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/379)) ([5d36703](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5d36703d762c27c8fcfacc45094bf24614b8da0d))

## [1.12.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.11.1...v1.12.0) (2026-11-23)


### Features

* **geovisores:** capas nuevas automáticas por conexión de GeoServer ([#375](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/375)) ([3f19489](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3f19489bf48c6e324a5810c0863c93ed4596ae46))

## [1.11.1](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.11.0...v1.11.1) (2026-11-23)


### Bug Fixes

* **geovisores:** los visores no se quedan sin capas cuando GeoServer rechaza la clave guardada ([#371](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/371)) ([4811994](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4811994a0e534ba64f77ff6c178e6ad3ccce2c8b))

## [1.11.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.10.0...v1.11.0) (2026-11-19)


### Features

* **escala:** /health/ready (readiness) y /health/live para balanceadores ([#358](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/358)) ([ebcaf57](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ebcaf57da92d9c13f5f87ce1707b9618709f2323))
* **escala:** analítica pública por lotes con cola acotada ([#354](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/354)) ([d58fcd4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d58fcd457f2f3faf25b06aa75caf7eda823acc22))
* **escala:** cabeceras de caché para CDN en respuestas públicas ([#356](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/356)) ([86a4214](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/86a4214e6949f08c7e90bf7620001ef2e3755d5f))
* **escala:** hilos de libuv y pool de Postgres configurables ([#353](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/353)) ([055926d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/055926d5f0918d436f49c80bd7ba7ed167b75ab4))
* **escala:** modo degradado (load shedding) activable por LOAD_SHEDDING ([#357](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/357)) ([a0ec11e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a0ec11ef713ba17e63fd27f6c3eec66a9023d01c))


### Bug Fixes

* **descargas:** destruir el origen S3 si el cliente aborta la descarga ([#355](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/355)) ([d0baece](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d0baecea22e75f1c7f51ccc512733cda0a168e4a))
* **migraciones:** candado de asesoría para aplicar migraciones entre réplicas ([#363](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/363)) ([5adbc22](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5adbc22bff2c8e297d83223b7053b0a3f89389eb))

## [1.10.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.9.0...v1.10.0) (2026-11-18)


### Features

* **auth:** exigir 2FA a administradores también en la API (auditoría run-4) ([#347](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/347)) ([910b4a3](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/910b4a3726eed2a72ae28fd05717e1761485277b))
* **informes:** configuración de informes descargables desde el panel ([#325](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/325)) ([dc90d32](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/dc90d32b300b3e29759bb1b611e8533f7349baeb))
* **informes:** exportación de registros de Biodiversidad (Excel y CSV) ([#332](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/332)) ([c4da1ce](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c4da1ce88c9b831bd22a6bb04b355e97f346fcd9))


### Bug Fixes

* **admin:** auditoría y configuración más estrictas (auditoría run-4, grupo B) ([#343](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/343)) ([393a491](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/393a491b45611965ef4a8065448ac9c2a9a586ea))
* **admin:** ocultar identidad de super_admin en custodia/exportes y verificar cuentas creadas por admin ([#340](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/340)) ([7b99603](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7b996036a5dc24a45f870a86a0e278917f758081))
* **analitica:** no guardar ni devolver tokens en rutas, títulos y referrer ([#341](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/341)) ([4e73fb6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4e73fb64d17e59b0ad2e4976694006cc1951cbfc))
* **auth:** cortar los access token al cerrar sesiones, borrar cuenta o expulsar por reuso ([#338](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/338)) ([3815b54](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3815b544288e10cd2dd9473bc35cd1293f7316fe))
* **auth:** endurecimientos de autenticación (auditoría run-4, grupo A) ([#342](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/342)) ([bf19170](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bf19170f658883307c5ac14e92632ecdf301f1d0))
* **authz:** correcciones menores de autorización (documentos, descargas, solicitudes, vista admin) ([#339](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/339)) ([16dad58](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/16dad583cb50d086682f28a7eb1ac90ef720b893))
* **geovisores:** la miniatura ya no puede borrar archivos de otros módulos ([#337](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/337)) ([88cf06b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/88cf06b8e36a385994976172a82d7958d1c725c6))
* **ratelimit:** límites de tasa más difíciles de manipular (auditoría run-4, grupo D) ([#345](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/345)) ([d77268d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d77268d673837afa1957ecb0f7e4d8e911c2d8cc))
* **seguridad:** caché, subidas y cuota de solicitudes (auditoría run-4, grupo C) ([#344](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/344)) ([29b9e04](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/29b9e04cf0e3ab7f3856556e789a305b6f089f28))
* **seguridad:** límites multipart en solicitudes y capaId estricto en GeoServer (auditoría run-4, grupo E) ([#346](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/346)) ([8a1311f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8a1311ff40e0637a63626c0226460fe163f41cc3))
* **seguridad:** sesiones cerradas al instante, login uniforme y clave de 2FA obligatoria ([#329](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/329)) ([4afde18](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4afde186b93c3fac29ba9c95bc37442ab8ea796a))

## [1.9.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.8.0...v1.9.0) (2026-11-09)


### Features

* **actividad:** fase 1 — registro legible, filtros, gravedad y resumen ([#194](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/194)) ([88004ad](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/88004ad70c6f1381f3bdbe04247263e046110ba6))
* **actividad:** fase 2 — resultado, request id, accesos denegados y cambios ([#196](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/196)) ([56437ef](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/56437ef5323b4260b658237920d9d6ab3d169505))
* **actividad:** fase 3 — ubicación e IP de las visitas, retención y alertas de seguridad ([#200](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/200)) ([dc124b7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/dc124b7aa21b5206fa5d6ac72b2d9dccefc5f20d))
* **actividad:** registro de auditoría encadenado, de solo anexado y con retención ([#202](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/202)) ([b2aa5af](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b2aa5afeb71d2263e496c423cc9d75657197cb78))
* actualización automática de biodiversidad con configuración del Super Administrador ([bf96571](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bf9657158ab97751ef3fc007fb918e3c4d4faac4))
* actualización automática de biodiversidad con configuración del Super Administrador ([7899cdd](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7899cddb8e93b1b476224be394a81f0f3d6f49a8))
* API de lectura de biodiversidad (PR 2 de 4) ([a13f775](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a13f77577288f995179e07c84e35269e8b31f042))
* API de lectura de biodiversidad detrás de un interruptor ([01a83a0](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/01a83a0fb1b3b2c922fd862d55ba5b1b1e6e62c3))
* API v2 de biodiversidad (resumen, especies, series, detalle, fotos y conservación) ([#241](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/241)) ([bdd68a9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bdd68a91a41c30ec7be21b098efd651f6343e90f))
* API v2.2 de biodiversidad (filtros transversales, /opciones y /puntos) ([#252](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/252)) ([e2fa15d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e2fa15d153699016b26c52aac26f5801423c3809))
* cargador de datos de biodiversidad y workflow de carga ([2eb59d1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2eb59d11d20df191b5e02b9710849c854c6c773f))
* cargador de datos de biodiversidad y workflow de carga (PR 3) ([5ba6045](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5ba6045725897712b6243ddd905ecde13d62c911))
* cola de reintentos de correo y conexión SMTP reutilizable ([#254](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/254)) ([7a6952d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7a6952d0377e87d25c4aada826a901cdcc10ffdc))
* comparación de la analítica con el período anterior ([#260](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/260)) ([7d0cc5e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7d0cc5e5ea77d5a4e63a4f19de4c9f4a2b7bc43a))
* contadores del limitador de tráfico compartidos entre instancias vía Redis ([#277](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/277)) ([b2ca57b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b2ca57b2f15162d1592d62f119e5050f8523954e))
* **cumplimiento:** prueba de la autorizacion de tratamiento de datos (Ley 1581) ([64b0c2a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/64b0c2a89c363f785f49702ad665073b1f41057b))
* **cumplimiento:** prueba de la autorización de tratamiento de datos (Ley 1581) ([72ff6ba](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/72ff6ba24ff658c8e5d945d052aaa4c733147d1d))
* embudos de conversión y flujo de navegación en la analítica propia ([#257](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/257)) ([eb3d056](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/eb3d056e2410914e6a2d3ab65c4dff01678ccc3f))
* esquema base de biodiversidad (migración 062) ([79affac](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/79affac6f9ef703d234007d4681e316804d5ab76))
* esquema base de biodiversidad (PR 1 de 4) ([daff850](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/daff850631a2a730a00d786961c2443b40cd2b09))
* eventos personalizados y tiempo real en la analítica propia ([#239](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/239)) ([1c63535](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1c635355c8135e9169e51b83bfc18c1195742125))
* exportar a CSV por bloques actividad y descargas ([#280](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/280)) ([74ee556](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/74ee556715a5422d25845dba701ea6261d78917f))
* foto representativa por especie en grupos agregados (aves, insectos, plantas) ([cee036b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/cee036b84cb82c9e86105870e9e3e48e396d6d56))
* foto representativa por especie en los grupos agregados (aves, insectos, plantas) ([ccceb7f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ccceb7fdc987ea058ed3644ce988e8479d6fcec8))
* foto representativa y con_foto por especie en /biodiversidad/especies ([#246](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/246)) ([2519ee2](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2519ee2fa46c47173270661eaa0ccb06aa4f95a2))
* **mantenimiento:** pausa total de la API y endpoint público de estado ([#208](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/208)) ([30ac6a9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/30ac6a9b3c380c5680cb283ddc2d93ac16e40519))
* **oauth:** Google vincula las cuentas existentes con contrasena cuando certifica el correo ([#310](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/310)) ([d32915f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d32915f50f9f84bbc5b4b38e5e37d970d512e8fe))
* **privacidad:** eliminar y exportar mi cuenta, claves foraneas y retencion de registros ([#299](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/299)) ([092f49a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/092f49affaaca9028a43ddb68177bf6247454076))
* tareas programadas en una sola instancia y revocación de tokens compartida ([#274](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/274)) ([b00c44b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b00c44b10a47431753080a613f7aafdd6227bc26))


### Bug Fixes

* **cache:** categorías devolvía documentos por colisión de claves; solo cachea 200 y usa SCAN ([#213](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/213)) ([ce00334](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ce00334abd3489fc93d5395de379f51956242a78))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([5c5283d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5c5283db0e67269c05c4ec81839fdba974217dc6))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([8401092](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8401092e3b81e6170e121f7dc56eb821eba15d25))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([5b38440](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5b384408e5bdc7e020b0e98248098ce80f359e4b))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([a8a6fb6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a8a6fb6ad0be85f967ef2a6e93b2a88b6a920a31))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([fd7f387](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/fd7f387f785b82a4d46865619bc4a62ed52bf11c))
* **cache:** las claves incluyen el montaje del router (categorías devolvía documentos), solo cachea 200 y usa SCAN ([b436a1f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b436a1f6287c4b4375eea92fd18693f18c3370ba))
* cierra hallazgos de auditoría de seguridad + residual nOAuth (OAuth email verification) ([d1aac10](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d1aac10e2d973abfcc7785e1f5080ab22962ec3a))
* **ci:** release-please publica desde main aunque develop sea la rama por defecto ([#192](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/192)) ([2220f6d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2220f6de355bc87e47d59ebbd1009cea6fd7a420))
* **deps:** corrige las vulnerabilidades de npm audit (zod 4, undici, multer, body-parser, nodemailer) ([#224](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/224)) ([ae8e26b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ae8e26b9033ca3c5684120b4b24745a9ca09ba38))
* el archivo de datos de biodiversidad no viaja por GitHub ([2f74506](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2f74506765c263273440776c5f4c77801d9bd7d4))
* el buscador de fotos distingue «sin foto» de «GBIF falló» ([ec727a1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ec727a134810b26a10269237d57a995588869761))
* el buscador de fotos distingue «sin foto» de «GBIF falló» ([2507403](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2507403995226a1413e206964229dededd2a53dc))
* **geovisores:** elegir conexiones con el módulo Geovisores, sin acceso al módulo Conexiones ([#223](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/223)) ([b12918f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b12918f89b681be11aa443982fc174bc3e9f0adf))
* **geovisores:** explicar el 400 por campo de fichas inexistente y la causa de los fallos de red ([#205](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/205)) ([d520a65](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d520a65fcddd964dedffb389ca252864b512259a))
* la invalidación del cache público cubre /api y /api/v1, y los geovisores invalidan ([#231](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/231)) ([be0d37e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/be0d37e72e764450a0d214757a943a744c68cd55))
* no cachear las rutas de biodiversidad con parámetros ([0df264c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0df264cfa84a60f4a15c0db46a01fd3ee6295949))
* **oauth:** las cookies del flujo de Google y Microsoft no volvian al callback ([#305](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/305)) ([807bbf4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/807bbf4776507bac7f6c0d94f03e3734bff4eef4))
* permisos de modulos y pasos intermedios del login (2FA y contrasena vencida) ([#302](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/302)) ([d8b99bb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d8b99bbec78dc5a0155b28017373fa3a23ee9e7f))
* **seguridad:** bloqueo por cuenta en el segundo factor (2FA) ([0d29939](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0d299396dae5fc7a744aadcdbe049af313257d3f))
* **seguridad:** bloqueo por cuenta en el segundo factor (2FA) ([df2860a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/df2860ad798181f91341108374d671fcdcf4c6cc))
* **seguridad:** cifrar en reposo la contraseña SMTP ([bcf0aa8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bcf0aa8db229c0746d4cdc6bbc399d3201ce5041))
* **seguridad:** cifrar en reposo la contrasena SMTP guardada en configuracion ([e06065e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e06065ed1b94428b54d90a3c3112afcd31bb9d21))
* **seguridad:** cuentas desactivadas, reactivacion accidental y lectura de solicitudes por modulo ([1822607](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/182260735282de40e86d2404b2e0231f9854c4dc))
* **seguridad:** cuentas desactivadas, reactivación accidental y lectura de solicitudes por módulo ([12fe1e3](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/12fe1e337f33c7c843677710c1415dbd8a6cfbd5))
* **seguridad:** el intento 2FA se reserva de forma atomica y el login no reinicia el contador ([6d48281](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/6d48281af231de85cc364cde5bef698ba8f569cc))
* **seguridad:** el registro no revela si un correo ya existe ([24d7e51](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/24d7e512b03fa0b3652b42b45636e15aac3dcbf0))
* **seguridad:** el registro no revela si un correo ya existe ([120f1c5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/120f1c52a28ac622ff4618e0524143bf01330f40))
* **seguridad:** ffmpeg acotado, Node 22 y seguimiento de la imagen base ([#313](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/313)) ([d57cffb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d57cffb23b7e45d3743b134ae92e5454e5349667))
* **seguridad:** lote 1 de blindaje tras la auditoria complementaria ([#295](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/295)) ([2c3763e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2c3763ebe9251c483a70f1f9d7a0e1a371e4fd0b))
* **seguridad:** lote 2 — borrado arbitrario de archivos, límites de subida, limitador y OAuth ([4f12381](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4f123818e0268dc6de063fad59a199b7af2ad7c1))
* **seguridad:** lote 2 (borrado arbitrario de archivos, limites de subida, limitador y OAuth) ([0d083f2](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0d083f22abe368376068dad8c3e3ad002880d466))
* **seguridad:** pool de conexiones aislado para la API publica del Observatorio ([472e0db](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/472e0db5654b4e241adc79149a7c73972603dd54))
* **seguridad:** pool de conexiones aislado para la API pública del Observatorio ([5eaacf7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5eaacf71840c6acd59e2614d00860d326aa87155))
* **seguridad:** proxy WMS sin evasión por mayúsculas + límites + puertos locales ([2eea7d7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2eea7d72ccae2368ea6d900f16cd7db79a6b33e8))
* **seguridad:** proxy WMS sin evasion por mayusculas, limites de tamano y puertos locales ([b683f7e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b683f7eb81a6472ff6ea59e256c39b1177c8ee32))
* tiempo límite de 30-60 s en las peticiones a GBIF ([660a5e1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/660a5e1051181cca4b38cc96bd795e0cd81a7d6e))
* **visitante:** conservar el nombre que da al entrar al recargar la página ([#209](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/209)) ([e77ff02](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e77ff02a100e7962da4152dc425a4bf3c35f574a))


### Performance Improvements

* analítica de administración contada en SQL con caché local de 30 s ([#244](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/244)) ([3dc83a6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3dc83a6b9268eba8f994dcfa7e39d48f6f4aa0ff))
* el buscador de fotos filtra la licencia en GBIF y pide pocas ocurrencias ([5f78853](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5f78853c0a3da7d7e43a561d4f94e891686e79b4))
* el buscador de fotos salta las consultas lentas de GBIF ([970a5ef](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/970a5ef1c00f1415a37822733bec2b01c78e267c))
* el buscador de fotos salta las consultas que GBIF tarda en responder ([7f5a14b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7f5a14b469abf6f517d4c096a148428e8a802ab9))
* índices medidos, resumen de auditoría acotado por tiempo y limpieza de duplicados ([#230](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/230)) ([aa9ba75](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/aa9ba75cbcae251930d0f4e20ba28167709c7b43))

## [1.8.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.7.1...v1.8.0) (2026-10-09)


### Features

* capas nuevas de GeoServer aparecen solas en los geovisores ([#178](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/178)) ([5dc7453](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5dc7453b15e9eea611151d1fdbff7e774dbed6bf))
* el selector del constructor marca las capas nuevas del servidor ([#183](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/183)) ([b0c772b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b0c772b898f9d9152c129dc3768a0c8190810814))


### Bug Fixes

* npm audit fix (proxy-addr crítico, sharp, ip-address) ([#179](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/179)) ([09f2d3a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/09f2d3aacda9130c022ae798567af29e57e74163))

## [1.7.1](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.7.0...v1.7.1) (2026-10-01)


### Bug Fixes

* la descripcion del Validador ya no menciona la comparacion de municipios ([#174](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/174)) ([93fe6ca](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/93fe6caac9874ed9148405bf57eb35447ef3e97d))

## [1.7.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.6.0...v1.7.0) (2026-10-01)


### Features

* **fichas:** endpoint de importación en lote de títulos y descripciones ([#171](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/171)) ([2b236f8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2b236f8dbcc5253d58efa5de9f9fe8b84f144d2d))
* **fichas:** endpoint para quitar la configuración de fichas de una capa ([#173](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/173)) ([4a00ed9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4a00ed9ce15bd7ed6bcb99e7f27cbb32c1db5125))

## [1.6.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.5.0...v1.6.0) (2026-10-01)


### Features

* publica el Validador de Coordenadas en el catálogo y retira el Conversor ([#169](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/169)) ([dde3a19](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/dde3a196834df636301899b12a5e8c3689f2d405))

## [1.5.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.4.0...v1.5.0) (2026-09-29)


### Features

* analítica de uso anónima (pageviews, sesiones, tendencias) ([#150](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/150)) ([c9da239](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c9da239cc3550efd33071ceed78b80ef9769084a))
* asignar explícitamente a qué módulos pertenece cada categoría ([#134](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/134)) ([49b20f8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/49b20f837d520dda263a084138cb49028971d94f))
* captura eventos de seguridad de auth en el log de auditoría + filtros reales en Actividad ([#139](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/139)) ([7ffc659](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7ffc659fefe081d553f5a8839b9b52408b8f0f60))
* catálogo de tipos de notificación y preferencias por usuario (Fases 2-3) ([#130](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/130)) ([275c7d6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/275c7d6cfcd3f962146c5f88593b249453d34c76))
* conteo por módulo de cada categoría calculado en el servidor ([#132](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/132)) ([1fe9bc7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1fe9bc7b1c264f1f5a7b7955b542fdef8a177d3a))
* estado de seguimiento en el registro de errores + corrige causas reales de 4 errores reportados ([#158](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/158)) ([446e72e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/446e72e5cebea642fc37917cefdf16f134f1eaee))
* expone y hace borrables los metadatos técnicos de mapas (EPSG/escala/fuente/bbox) ([#145](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/145)) ([062f903](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/062f903a38bc2b650e15bd0dea9beb09254216c8))
* fase 1 de fichas por punto en geovisores (config de capa + CRUD) ([#161](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/161)) ([95a5251](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/95a5251394a74cdb0ebc0c627aa74dd00806eaf9))
* fase 2 de fichas por punto — subida de medios (imagen síncrona, video async) ([#162](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/162)) ([790dd2a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/790dd2a0e90b0f1d280acaf045f627fd73a8934b))
* fase 3 de fichas por punto — ficha por feature en el visor público ([#163](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/163)) ([205b79c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/205b79cea55a774f0b8907546f360191f75cbd9d))
* fase 4 de fichas por punto — completitud y bloqueo de publicación ([#164](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/164)) ([7937e5a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7937e5ac336436709b9db168af740196c4658659))
* módulo de administración real de herramientas (/api/herramientas) ([33deb2b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/33deb2bafffe903030e07083dca7b7e29cc69d57))
* módulo de administración real de herramientas (/api/herramientas) ([aa76731](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/aa76731e3a0d539605d4cba1b50f668e544c93bd))
* persistir preferencia de tema por usuario ([#128](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/128)) ([c9fffa8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c9fffa87898d9b39042124b4d995441089258bdb))
* política de contraseñas configurable y 2FA obligatorio para admins ([#147](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/147)) ([8ae2a8c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8ae2a8c25b88acb6478f73f8e14ae020fbb788b6))
* serie de tiempo día a día en el reporte de actividad ([#151](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/151)) ([4474e8f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4474e8f55cb44c18741c8c89e3c1ce0a6f7ac6a3))
* soporte para conexiones a geovisores/WMS externos de terceros ([#133](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/133)) ([ddf8623](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ddf8623246545181aed7e19fce542702a6602339))
* subir miniatura de geovisor como archivo (arrastrar y soltar) ([#131](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/131)) ([33c3b71](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/33c3b71dc10eb97e980455947158568e1f0b4f39))
* visibilidad publico/usuarios por herramienta ([3dd9c35](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3dd9c35aaab7f2c4b20efbca74538b1a82ca813d))


### Bug Fixes

* cierra el hueco de permisos de mail_remitente y valida formato de correo ([#152](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/152)) ([e7d2197](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e7d2197a82752a8ab7fde373ef3804a13f451fce))
* corrige conteo y geometría de fichas contra GeoServer real ([#165](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/165)) ([34f2963](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/34f2963dda717bef26453664ef9b748844f7ca27))
* corrige el workflow de respaldo para que funcione contra la infraestructura real ([#155](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/155)) ([c709b28](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c709b289ea28a6df7986a419028f99a14b70f801))
* hardening del guard SSRF de conexiones GeoServer (TOCTOU + IPv6) ([#138](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/138)) ([b88ca4a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b88ca4a970fba1b32ff8408043c09d41c4f7758c))
* la url de una conexión GeoServer podía apuntar a una red interna (SSRF) ([#137](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/137)) ([3f299ac](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3f299ac4f3a362f346256844a3be54d5f5019877))
* los tiles WMS/leyenda de geovisores agotaban el rate limit general ([#136](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/136)) ([a0c538a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a0c538a95f51bff61b11e2fd030778d50a6b6ad1))
* mueve GET completitud a /admin/geovisores para calzar con el frontend ([#168](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/168)) ([b12ff03](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b12ff031675ac15da0d8ce9de744a91ee4d6c719))
* obtenerFicha/crearMedioImagen/actualizarMedio devuelven url en vez de object_key crudo ([#167](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/167)) ([9223450](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9223450a7cb515bade5a7e84fb11edc665258997))
* reescribe el contrato de GET .../features para calzar con el frontend real ([#166](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/166)) ([91a1fce](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/91a1fce16ec49bd37a1a752739cdba0089635491))
* **seguridad:** deja de exponer URLs prefirmadas de S3/MinIO al navegador ([#148](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/148)) ([3e26ccb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3e26ccb3931dda0ec02b48e1067ad1319ea7116d))
* subir la portada de una categoría rechazaba cualquier imagen real ([#135](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/135)) ([920dba0](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/920dba0ddef9ae1b61fdb0b824cfe72a8cad2416))
* visibilidadPermitida fallaba abierto ante un rol no reconocido ([5cd9d6a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5cd9d6aa7b05eace1c03a054be6d97081f467d36))


### Performance Improvements

* agrega Cache-Control a los archivos privados servidos por stream ([#156](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/156)) ([11a3a44](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/11a3a44b52b3b2fa8aa17399acfc986cef07bd36))
* cachea de forma inmutable las imágenes públicas subidas a R2/MinIO ([#157](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/157)) ([305e2d0](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/305e2d051705fe77881b93eb027a94781f875b32))
* redimensiona y comprime imágenes/thumbnails antes de subirlas a R2 ([#149](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/149)) ([36f0a5b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/36f0a5b9d141fa91706abb28a15f3a6d8836f838))

## [1.4.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.3.0...v1.4.0) (2026-09-19)


### Features

* notificaciones persistentes en BD (Fase 1 del plan de módulos) ([#126](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/126)) ([684ce00](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/684ce00f48f06d2998878667d1ea85e5bb4ff8ed))

## [1.3.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.2.1...v1.3.0) (2026-09-19)


### Features

* agrega terminosUso como campo público editable de configuración ([#125](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/125)) ([3c3167d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3c3167da6b043ecbeebbde5ca16e010fe1b82047))
* ajuste automático y gradual del límite de peticiones ([#123](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/123)) ([78b7e0f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/78b7e0f29009fbcebfe4e52ed5bfa473fe37fd82))
* soft delete para geovisores + purga permanente en Papelera ([#124](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/124)) ([5992947](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/599294749f5c808ecf381ec064d6ad0968192177))


### Bug Fixes

* eleva límites de rate limiting general y de autenticación ([#121](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/121)) ([109420c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/109420c382b9de60c936c1ee9becf246629a7d77))

## [1.2.1](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.2.0...v1.2.1) (2026-09-19)


### Bug Fixes

* valida GEOSERVER_ENCRYPTION_KEY al arrancar y la documenta en .env.example ([#107](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/107)) ([b3a5c5d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b3a5c5dc8de8d5d5a67aa61c6d01b83ac8c37a1f))

## [1.2.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.1.0...v1.2.0) (2026-09-19)


### Features

* capas individuales por geovisor (sin importar workspace/tema) ([786b169](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/786b1692f30bfb61e8ea2b219b3cce4b402921c2))
* endpoint de tendencias para el dashboard admin ([d48852f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d48852f05f427aade5f35387668afa9fe766bd4a))
* seleccionar capas individuales por geovisor, sin importar el workspace/tema ([64493a4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/64493a4780c0ef26339571bf0dda4f6dd9000eae))


### Bug Fixes

* registro tradicional ahora requiere aval de admin para roles elevados ([99ee868](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/99ee868eeeb4a0c372eb14c67354781cd1f5ccd8))
* registro tradicional ya no asigna investigador/tecnico/institucional sin aval de admin ([a42ebb8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a42ebb868b401b81f6b2a7b05adaa308d2142ada))

## [1.1.0](https://github.com/JanuarAsprilla/VIGIIAP-backend/compare/v1.0.0...v1.1.0) (2026-09-18)


### Features

* CORS extra, tope de rate limit y correo de respaldo dinámicos ([#97](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/97)) ([54f0da6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/54f0da6dbb00190623a8b7aee7765c88ac618d42))
* CRUD completo de categorías — agrega renombrar ([292dfcf](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/292dfcf0ba0a0b12a2988b639ec4da0c2bb4f5aa))
* CRUD completo de categorías — agrega renombrar ([480ade8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/480ade861724e542f00fcf517836d48f2ce1a0ef))
* endpoint de consulta de features para el popup por capa + corrige acceso a capas no permitidas ([#108](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/108)) ([8e264dd](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8e264dd3486f9ce7cf3cd2637312808d9df52ac2))
* login con Google y Microsoft (OAuth2) + flujo de completar perfil ([#105](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/105)) ([8767d0f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8767d0f64689460939e54d9cf0db0875ea692a60))
* modulo nativo de geovisores (backend fase 1) - conector GeoServer, catalogo, CRUD, conexiones cifradas ([7936baa](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7936baab3f547003e526714e8fbc26e4507fc1d3))
* **seguridad:** PKCE (RFC 7636) para el login OAuth ([#106](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/106)) ([0962c2b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0962c2bd33fcaec27d59077a1d03fca18f22ce19))
* separar administradores de usuarios y permisos por módulo ([8460ffc](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8460ffcb4f6e1b82d07789866a57fdd8ee981860))
* separar administradores de usuarios y permisos por módulo ([f1caf6c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/f1caf6c3640820718e1572a4957403ec5625eabc))
* SMTP dinámico desde el panel + alerta de cambios críticos ([#96](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/96)) ([e938c90](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e938c901996ce6af5133fae68e58b99094fb8044))
* solicitud de rol elevado desde "Completar Perfil" (login OAuth) ([#115](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/115)) ([226df78](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/226df78e787815d0cda4b3c5eb6e3c20795e7014))


### Bug Fixes

* agrega descubrimiento de workspaces y preview WMS por conexión ([b4ef03a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b4ef03a2e0119513f324610869c789d7ffb4d3e4))
* agrega descubrimiento de workspaces y preview WMS por conexión ([f251428](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/f25142883965396e22ec384d824ed03f679fdc7d))
* CORS bloqueaba TODA petición real de navegador en producción ([#93](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/93)) ([c58ef71](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c58ef71c27dffdda6486f4acde1fca13f0153c6d))
* elimina bypass de autorizacion en getBySlug y unifica el parseo de query en el proxy WMS ([b6b054d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b6b054d8b28ba1cbf7834434a796c38595343d16))
* incluir el detalle de capas por workspace en el descubrimiento ([312a1d5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/312a1d533ef6e740702b263b718fde2ce50d3668))
* no exponer al admin_sig las claves de configuración exclusivas de super_admin ([#101](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/101)) ([cdb29d7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/cdb29d7704501d9aad79eb9eccee350ba52ce083))
* nombre real del visitante en vez de 'Visitante' fijo ([#95](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/95)) ([9484e45](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9484e4525ccfe24d47585ede13e69c7cacd16c36))

## 1.0.0 (2026-09-10)


### Features

* /admin/notificaciones endpoint + getAdminEmails con fallback ADMIN_EMAIL ([709b61f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/709b61fcec56f4f3bc7cc91583acb38712da4ae8))
* /health endpoint + graceful shutdown + account lockout ([6f6c8f2](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/6f6c8f2e59015651122bcabc048ab396a4e17273))
* /health endpoint + graceful shutdown + account lockout ([5323cb2](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5323cb22216fe69ee572a5530bf94f4881a9aa50))
* add TIPO_LABEL map and fix readable labels in email notifications ([9b8d91a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9b8d91a6725e5ffc830fea10dcc28a0cc03d3a8f))
* **admin:** hace real el Modo Mantenimiento — antes el toggle no tenía ningún efecto ([#61](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/61)) ([3ead7e0](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3ead7e0963a695c0f2d0213736f4292759cb1751))
* **admin:** papelera — GET /api/admin/papelera + PATCH restaurar para super_admin ([0468741](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/04687416bd41adb787701c97296b4d4eac9e58e9))
* **api:** filtro q (búsqueda por nombre/email) en /admin/solicitudes ([3de2b60](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3de2b60c6e48b12dbf4f4b6acc43f7b1d18950c3))
* **api:** toggle activo/publicado en documentos y noticias ([e574cd1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e574cd199dca116189ff703410f9846cbc4d5e62))
* arquitectura base Fase 2 — API REST VIGIIAP ([1e546d8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1e546d85c1137e57a369aa2fd57cefaea44bc525))
* audit log en mapas, noticias y documentos ([569af7c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/569af7c9c9f93c9105340e890c7a72eeba40fb7c))
* **auth:** JWT en cookie HttpOnly — modo dual cookie + Bearer ([423ae4c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/423ae4c605ae39dccfa67aa630887398dabfad0b))
* **auth:** last_login_at en login + resetPassword revoca sesiones activas ([2429b4c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2429b4c46f925e095223e2942a1d4394b7a8db93))
* **auth:** verificación de email, recuperación de contraseña y CRUD admin completo ([2122eb4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2122eb43cbe11ea454a7ab450e9dd609d5e02f49))
* auto-aplicar migraciones al iniciar + validar env vars R2/JWT en startup ([3b8c3b6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3b8c3b6ecd06abf51ca87636e5aa84f56daa225b))
* configuracion API, strongPassword validation, admin config endpoints ([16189c5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/16189c58ed9dda39c9152570a4c4255655a42d58))
* **data:** soft deletes en mapas, documentos, noticias, categorias — hard DELETE eliminado ([2ea6d91](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2ea6d91fbe8585a268582e70ab329999442ef52f))
* **db:** migración 020 — columna last_login_at en usuarios ([0e0c01d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0e0c01d6d9469a54fb8155ed72fac55079717484))
* **db:** migración 021 — soft deletes en mapas, documentos, noticias, categorias ([83eb015](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/83eb015ede32ff6ed31741284c4fa4faab99fb8b))
* **db:** soporte DATABASE_URL — simplifica configuración en Render/AWS ([6d5a35d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/6d5a35dd484221c5b1ff4a897c9da4a8e4eb6fa0))
* documentos — columna tamano_bytes, schema y service actualizados para Word/Excel ([a4da455](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a4da4554dbb08a6f6ed2a1c7e4ffe4f6ef86665f))
* elimina módulo noticias del backend ([d75509c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d75509cb6669038a5e67286d37426ba62e5b4ffd))
* **infra:** API v1 + keepalive GitHub Action ([d19ccb7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d19ccb707d9c8ec9cc9cad2d4a1ff9f0b5198009))
* login dual visitante/institucional, emails y auditoría completa ([d317027](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d31702730855a1c2e2e26906da14cf69811b739e))
* make privacy policy editable, restricted to super_admin, and expose it publicly ([#55](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/55)) ([eea8e2c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/eea8e2c4c21420b591eef2d9923cc6fe0dd6cd29))
* módulo admin — endpoint GET /api/admin/stats ([230b02f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/230b02f77db63d87910e2fc6baee535a340a5bed))
* módulo de categorías con thumbnails — tabla, CRUD, rutas y JOIN en documentos ([1801c34](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1801c34c83551519f55941b2238682e17451f131))
* monitoreo de errores propio, sin depender de Sentry ([#79](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/79)) ([cc84d5c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/cc84d5c95a926610c28eb17b91a89ad5c7f1f860))
* notificaciones reales de admin/login + reportes de actividad bajo demanda ([#73](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/73)) ([9a283ac](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9a283accb4ac06a64e36affb3ae3e9368da3e10f))
* OpenAPI/Swagger docs + refresh tokens con rotación ([5844ad5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5844ad5ef97c28c9ea6032afa9622a60b5e203db))
* OpenAPI/Swagger docs + refresh tokens con rotación ([78980e1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/78980e12999fc62409752eadb3000f699ca872c9))
* **ops:** /health verifica conectividad BD — 503 si está caída ([c763b09](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c763b09a659f54d21e4446841b84bbf4305749a1))
* PATCH /usuarios/me — actualizar nombre e institución del perfil propio ([34cd465](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/34cd4653e095a4f3f2ba0d8975bd1e17aaa01419))
* PUT /documentos/:id — endpoint de actualización de documentos ([3971796](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3971796c47e3b9ccf24e2d04e54bc0bfbce0037d))
* **quality:** auditoría de calidad — performance, funcionalidad, API y observabilidad ([b19f6c6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b19f6c6318b20b9dffd238db47c5f9b2175d563b))
* **quality:** completar plataforma — tests de integración, API consistente y correcciones finales ([d727c0e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d727c0e56d65514aea59f0faa1f49712c3de6eb0))
* R2 dual-bucket, superadmin, VIGI-IIAP brand y seguridad integral ([2e3afb5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2e3afb5db6531ae98af73ca27b67ee6b61f5713a))
* rediseña la plantilla de los correos con la paleta real de marca ([#74](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/74)) ([0bfd2c1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0bfd2c1bf0dd6d03b6d2666a7bc5573817e9580f))
* reporte semanal automático real + limpieza de infra muerta ([#77](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/77)) ([f66b123](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/f66b123ed1bd90f996315479241713963f7ef094))
* security hardening — helmet/CSP/CORS estricto, RLS, admin script, supabase migrations ([40f87e6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/40f87e6b8230d134925575a86a9994e101fdcce3))
* **security:** 2FA TOTP — setup, verify, disable, login de dos pasos, backup codes ([374b090](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/374b090d9385fdecc630ef67e4445294c1fc5ff2))
* seguridad integral — custodia de datos, validación de archivos y revocación JWT ([8019eca](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8019ecaac558e402208dff481412e8a3f5d8072d))
* **sentry:** integración Sentry + render.yaml + env vars ([db732f1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/db732f1f53bb2ac00cf51adeb29ab15a86a32c12))
* **sentry:** integración Sentry + render.yaml + env vars ([5b8151d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5b8151d41225d7a5a43ccee53ae793d833a93d85))
* **solicitudes:** adjuntos R2, email confirmación + 318 tests ([02aedcf](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/02aedcfc411a1db831fb76e03f50340bdd1dbf71))
* **solicitudes:** adjuntos R2, email recibida + tests completos ([2bda09b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2bda09ba8997cf9d6360fb40b95b1542f2fec03b))
* **solicitudes:** máquina de estados + GET por ID + rate limit ([61042ef](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/61042ef5b76846dee950ea2c1a6573d867e8594d))
* **solicitudes:** máquina de estados + GET por ID + rate limit + días pendiente ([a600e49](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a600e49ddf4f89679d23e18c0194cd9dac0ad57e))
* soporte de dos buckets R2 — privado para PDFs, público para media ([bee692c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bee692cc0af044d8528b9aaa5284832fc4686ced))
* soporte para despliegue en servidor propio (sin AWS/Supabase/R2) ([#71](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/71)) ([15959d6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/15959d6ed317f94da18d4e62b68de99f0a403871))
* **t1:** Foundation — 9 gaps de seguridad y calidad cerrados ([6e3bf86](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/6e3bf867c05eee35c2d13704e7d7a6091980b194))
* **t2:** email queue BullMQ + session management API + nodemailer CVE fix ([b3eb8d9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b3eb8d9b2aa5dde477bfe7b684e1cf3888c53738))
* **t2:** Robustness — soft deletes, email queue, sessions API, OpenAPI completa ([22bf46e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/22bf46e1c747aa9aaf1fc275d394ea6c774f0d88))
* **t2:** X-Response-Time + audit log categorias + OpenAPI spec completa (32 paths) ([dac5e08](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/dac5e0831d96ae162abb2d451581fab11fefdc94))
* **t3:** Advanced — 2FA TOTP, cache Redis, exports, password expiry, batch ops ([7749c6c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7749c6c8c928a68311f65e6f2fa93f88b0b4f66d))
* **t3:** cache Redis TTL + rate limit por usuario + exports CSV/JSON sin dependencias vulnerables ([bddf8eb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bddf8eb4244d9c18c5da5e070470cb4ca86b8a31))
* **t3:** password expiry 90d + cambio forzado + batch operations hasta 50 usuarios ([39c0d42](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/39c0d42cefa56d96a1b4a8aa9d341a670bc8fac7))
* **testing:** cobertura backend ≥80% — 691 tests, nuevos endpoints solicitudes ([0eed7c7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0eed7c70aac765da3e77829dcc8291d26a07dbbf))
* **usuarios:** permite subir foto de perfil real y corrige 2FA nunca reportado ([#58](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/58)) ([0d32f46](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0d32f4620f0ce3801df68cb7f1e1d58df8af3723))
* validación Zod, upload R2, tests y deploy config ([3893158](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/389315853400a5d818b3cd97fc1fe29fa7114dd4))
* visibilidad en módulo mapas ([5912f01](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5912f019b3f58b8fc8d97843e2f1801ecd2c2f81))
* X-Request-Id middleware + schema max lengths (nombre/institucion/motivo/email/descripcion) ([b3d4b3d](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b3d4b3db39b02874c6b7c035179d82a27835b545))


### Bug Fixes

* **2fa:** otplib CJS→ESM via createRequire — corrige crash en producción ([5d81116](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5d811165dcce64aa7439c162c10f8b5ebaee6e65))
* 3 vulnerabilidades refresh token + eslint.config + swagger dep ([bc6a5b4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bc6a5b4fcd0f1c79dec0e28d7610da849db786fe))
* actualiza comentario de REDIS_URL en render.yaml ([#78](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/78)) ([8578491](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8578491415068d97ad61a6dc52869ee5214df480))
* **admin,auth:** corrige 500 real en Papelera y evita cierre de sesión por carreras de refresh ([#60](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/60)) ([283c439](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/283c439adf4535490a3311da4a274cf4cdcd3b39))
* agregar handlers globales de unhandledRejection/uncaughtException ([#67](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/67)) ([4b53529](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/4b53529472a6f8a9dfa023d579f44670d550bc39))
* **api:** error format { error } en controllers + validación ENV de email al arrancar ([e75c253](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e75c2530bd3f9355d86e21edd04899bbbd922e69))
* audit follow-up hardening (registro audit log, solicitudes race guard, role-change session revocation, login rate limit defense-in-depth) ([#54](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/54)) ([bd2f05c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bd2f05c9da85f964e1e2f6cc7f6e73fa044e0ebb))
* aumentar límite thumbnail a 50 MB en backend ([3c2b006](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3c2b006e60d0010da11d1a5aae3fe7a1f7133ff5))
* **auth:** corrige el path de la cookie de refresh — causaba cierre de sesión a los 15 minutos ([#49](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/49)) ([a6d3bb5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a6d3bb5bb4fc8628ce4673ff918b8add69513c8c))
* authorize() — super_admin acceso absoluto incondicional a todas las rutas ([7eeff37](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7eeff37e701bddcc66ce947e55c3c11fc7779d57))
* **auth:** SameSite=None para cookie cross-origin (frontend y backend en subdominios distintos de onrender.com) ([e80fcc3](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e80fcc39b1c03d41080a1918db59c1dbdfb92fff))
* **auth:** unifica el shape del usuario en login/2fa-confirm con /auth/me ([#65](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/65)) ([ab57fde](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ab57fde95b106721ad8b9f2a1e1a2f50d7a4b94b))
* **auth:** validación fuerte de contraseña y emails con logging explícito ([c81ce42](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c81ce42ef83680c10f2b4c36943ea7bf6da0630b))
* block admin_sig self-escalation in crearUsuario and whitelist config booleans ([#50](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/50)) ([84f5ab5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/84f5ab5f6a40c9c48f6f883ad67f01f4a5b87242))
* cerrar acceso a recursos en papelera, validar activo y limitar mail-bombing ([#85](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/85)) ([d877451](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d877451625a7adebdf39aac1aa7b5847ed596e47))
* **ci:** agrega swagger-ui-express a package.json (faltaba en la rama) ([dd9d34e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/dd9d34e372df83e102888a6ab637cc825067e94a))
* cierra huecos de seguridad y bug de build en deploy.yml ([#88](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/88)) ([ad13171](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ad131713dcbb495c5819d81dd195a1bc4d87e5b3))
* **ci:** eslint.config.js para ESLint 9 + mocks de auth.service tests tras refresh tokens ([15a1bab](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/15a1baba40327326deb2c1960096dbce875f08cb))
* **ci:** release-please — skip PR creation (GitHub Actions no tiene permisos de PR) ([511ce6e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/511ce6e401a6c1e3da3b8fddf71f34e1715dca6a))
* **ci:** restaura @eslint/js en devDependencies ([8026a57](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8026a57c3e838de7c7101ab3b538e91fad73d83f))
* **config:** vitest excluye .claude/ + helmet 8 — remueve xssFilter y contentTypeOptions deprecados ([b9123b9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b9123b981a05a93bb74a371f27347b492fa5606e))
* cookies de sesion SameSite=Lax en vez de None ([#90](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/90)) ([079da2e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/079da2e3604c54ce0b98391cee4859da1deee9f2))
* corregir flujo completo de verificación de email y gaps en módulos ([1d94e1e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1d94e1ed7f67811394b12096f2c05eaee1aa11cb))
* corrige tests desactualizados tras actualización de schema y firma de servicio ([0532907](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/053290747a35c574e8efe977a47de8e2e1be7278))
* **cors:** agrega X-CSRF-Token a allowedHeaders — bloqueaba todo guardado en producción ([#59](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/59)) ([f742e55](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/f742e55c7303d21562e23d11d90ba695ab722fe8))
* **critical:** reemplaza otplib v13 roto con otpauth — servidor arranca de nuevo ([472c24f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/472c24f3b1707d31b461698636bb48fd5b8c43e5))
* **db:** elimina RLS sobre spatial_ref_sys — tumbaba el arranque en cada deploy ([#46](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/46)) ([70e302e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/70e302eed84cb7390904bb0751cfdb9f50aae174))
* **db:** rejectUnauthorized false por defecto en producción — Supabase usa CA propia ([037d298](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/037d298b23d3cb1ab352007dee39030a0ab07cce))
* **deploy:** rateLimiter IPv6 — normalizeIp() para express-rate-limit v8 ([b829715](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b829715fa90e24e89740568e2e3a0b1ed4ca614f))
* elimina notifyNuevoInicioSesion duplicada en mailer.js ([#75](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/75)) ([09d4ef4](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/09d4ef4779db74e3ca07e5a334d4a010f3e661a7))
* eliminar archivos de R2 al borrar mapa + hard delete real ([a9dab0c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a9dab0cf512ea0966667a109ec5442b74b686a67))
* enforce Roles y Permisos toggles instead of leaving them decorative ([#57](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/57)) ([320a117](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/320a11786874f1488ae2c71844731624be846d1c))
* exportar optionalAuthenticate en auth middleware ([9501bfb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9501bfb34ef331ea00f894a193e413618ba0e93a))
* hard delete + R2 cleanup en documentos y noticias; migración 006 incluida; visibilidad y schemas ([f013acc](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/f013acc4a26c9e400cfdcb4a3b95c13952669a07))
* **internal:** 12 tests corregidos + email configurable + cache categorías ([#38](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/38)) ([0377e16](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0377e16ba5dac93a98fd4bb3c0d5df65d157a665))
* **migration:** 021 usa nombre en lugar de id para índice de categorias ([3bbd87f](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3bbd87f1f1910a3397f8583d7624a9f850d07efc))
* motivo opcional, perfil→rol en registro, activar usuario separado de rol ([27b21e3](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/27b21e326e3102a0374135a43edd9a3a75daff0e))
* nombre de repositorio en minusculas para el tag de Docker ([#89](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/89)) ([c936e11](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c936e11438a1dcd8889813d0b48a00c940eaf66f))
* rate limiter never blocked anyone due to ipKeyGenerator(req) misuse ([#53](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/53)) ([015ba66](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/015ba665793cca61a5c56d3c805f5929c970a0ce))
* refresco periódico del modo mantenimiento — no dependía solo de restart ([#72](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/72)) ([ef36003](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ef3600371d09746abda017167f187ace859fa516))
* renombrar VIGIIAP → VIGI-IIAP en emails y scripts de bootstrap ([e29d025](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e29d025d5430b31c9dcc012560c3b33a6819a977))
* responder 409 claro ante título duplicado en mapas/documentos ([#66](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/66)) ([29737ef](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/29737ef36ac5bc87c351af26fc5024158a8b0610))
* restrict GitHub Actions token permissions to read-only ([#52](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/52)) ([95cbe51](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/95cbe5163e26f9d1f2240fd9f725abdf98254e65))
* restrict maintenance mode config to super_admin only ([#56](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/56)) ([3641a8b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/3641a8ba15bc920f3efc62febaabe66c909e1683))
* **runtime:** ipKeyGenerator helper + CURRENT_YEAR definido — crashes al arrancar en Render ([98e96c0](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/98e96c0fe3936b2ea7d2868c75f98617411d114e))
* **security:** 10 hallazgos críticos/altos de auditoría ([a0e233e](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/a0e233ea96940dea3dff1228aa24360fe73a1c21))
* **security:** 10 hallazgos críticos/altos de auditoría ([51a157c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/51a157cf6732ef47d7ffd266892b1e9ec79935c3))
* **security:** 20 hallazgos de auditoría — hardening nivel producción ([8f0a17b](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/8f0a17b930b17c093cb2a780ea8514188b40ca21))
* **security:** 20 hallazgos de auditoría — hardening nivel producción ([ffe90f8](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ffe90f8bbdc04f1e94d54262c83e2236c27181de))
* **security:** 2FA requerido en cambio forzado de contraseña + batch guards (auto-op + admin_sig escalation) ([9956f02](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/9956f02f6d51be29c1cf60c87e77c19a7c9bcaa6))
* **security:** 3 hallazgos del audit de seguridad pre-producción ([48bee23](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/48bee231ce75ff207d074821215a75189ca84ebc))
* **security:** 3 vulnerabilidades en refresh token detectadas por security review ([e02171c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/e02171cc1a9c61f86b08238bf8565fdbf875d4f1))
* **security:** añade protección CSRF explícita en rutas de estado mutante ([#51](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/51)) ([0e75905](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/0e75905edc9dc6d0c3539ab24e705ef373c442ab))
* **security:** auditoría exhaustiva pre-producción — 55 hallazgos corregidos en 4 rondas ([c97b1c9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c97b1c95ca54c6714966bfa5e264947d399ebb90))
* **security:** auditoría pre-producción — 9 hallazgos corregidos ([5737f34](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5737f344672330f07315b5d5b4cc1eafb25c5c11))
* **security:** Cache-Control no-store + parche CVEs HIGH (brace-expansion, postcss) ([#37](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/37)) ([2fccb7c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/2fccb7c9262615329f77050793f389c3da344785))
* **security:** changePassword revoca sesiones activas y blacklistea token actual ([56b24b5](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/56b24b582b8abb1b43c500e94ce91cafa23b627b))
* **security:** CSV formula injection — prefijo ' en celdas con =+-@\t\r ([12a642a](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/12a642a5a4747ebb70ff9babee133afb2b72e9ca))
* **security:** cuarta ronda — auditoría completa, todos los hallazgos resueltos ([1b87372](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/1b8737242f846cc9a6ef4f670fce0cdf21eca489))
* **security:** endurece RBAC — super_admin invisible, escalada horizontal y roles no verificados ([ca26e26](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/ca26e267242c2affbb326c77ac2118eda707d755))
* **security:** habilita RLS en 11 tablas expuestas vía PostgREST + ín… ([#41](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/41)) ([c3dfdf7](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c3dfdf7c150b2e7a80420d1bc58a347ceb2ada6e))
* **security:** hallazgos de auditoría — LIKE escape, rate limit email, audit log y validación env ([407c145](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/407c14531c122a102aa93b36f9c12a6da2558692))
* **security:** hardening completo — crypto, XSS, SSL, JWT, proxy, deps ([c5148de](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c5148de3e912bbf1e2fc84b6d04c9d5fa4f4522b))
* **security:** hardening completo + JWT cookie HttpOnly ([b528482](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b528482b888d3ba7bc00a2560cd6fcbe392c52f7))
* **security:** hardening completo + JWT cookie HttpOnly ([#10](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/10)) ([b528482](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/b528482b888d3ba7bc00a2560cd6fcbe392c52f7))
* **security:** oculta super_admin completamente de la vista admin_sig ([5b818f6](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/5b818f6e65c56469b78ab6c2cbb9d0b2af4714d7))
* **security:** roles en endpoints y visibilidad de contenido ([c8bb4c2](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/c8bb4c26e399eb3cc35e82c5c34f3efc61cb097f))
* **security:** scope separation en JWT 2FA + guard en setupTotp contra overwrite ([d0bd7cb](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/d0bd7cba14262e167825f1650330fee454a6c24a))
* **security:** segunda ronda de auditoría — 23 hallazgos adicionales corregidos ([7a178a1](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7a178a1fc31e2889ad52acc205e22453462ef626))
* **security:** tercera ronda de auditoría — 18 hallazgos adicionales corregidos ([7da8731](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/7da873185070f62d1ea5b1706e3eb3ba1f3e5314))
* **startup:** valida CORS_ORIGIN al arrancar — falla rápido si hay orígenes inválidos ([346378c](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/346378c101cf75def7faf3c5e3ab1a8a0a40e711))
* **startup:** valida también las variables del bucket R2 público ([#64](https://github.com/JanuarAsprilla/VIGIIAP-backend/issues/64)) ([bc64584](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/bc64584f29959428df4155de902f7f502c8879a7))
* tipos de solicitud sincronizados con el frontend ([451ede9](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/451ede9aea26a2924ce34b0180c4577dd946f5ca))
* verificación email y roles tecnico/institucional ([72af576](https://github.com/JanuarAsprilla/VIGIIAP-backend/commit/72af576a7b4fdf225a58ea9ca5fa33122b29013a))
