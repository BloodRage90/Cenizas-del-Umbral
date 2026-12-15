# Web DEV en Cloudflare Workers Free

La intervención 16.3 usa un Worker independiente de nombre `cenizas-web-dev`
y sirve el paquete DEV mediante Workers Static Assets. La URL estable será
`https://cenizas-web-dev.<subdominio>.workers.dev/`. Zero Trust, Pages y un medio
de pago quedan fuera de la instalación. Si el panel exige registrar un medio de
pago o subir de plan, detener la activación.

El Worker autentica toda solicitud antes de consultar `ASSETS` mediante
`run_worker_first: true`. Solo queda habilitada la URL estable de `workers.dev`,
con `preview_urls: false` y sin dominios ni rutas adicionales configurados por
GitHub. Un intento anónimo recibe 401 con el desafío Basic. Una configuración
incompleta recibe 503. Las respuestas llevan `Cache-Control: private, no-store`.
Cada recurso protegido cuenta como solicitud al Worker. Si se alcanza el
[límite de Workers Free](https://developers.cloudflare.com/workers/platform/limits/),
Cloudflare aplica su límite de servicio.

## Activación por el propietario desde el navegador

1. En el [panel de Cloudflare](https://dash.cloudflare.com/), abrir **Workers &
   Pages**, usar **Create application → Create Worker** y crear
   `cenizas-web-dev` en **Workers Free** con el ejemplo Hello World. El ejemplo
   permite configurar el Worker desde el panel antes de subir el juego.
   Elegir o anotar el subdominio de cuenta `workers.dev` y copiar el **Account ID**
   de la cuenta. En **Settings → Domains & Routes**, desactivar **Preview URLs**
   si están activadas. Mantener solo la URL estable `workers.dev`. Si se llegó a
   publicar el paquete anterior en Pages, comprobar su acceso y desactivar esa
   publicación DEV desde su propio proyecto antes de usar la nueva URL.
2. En el Worker, abrir **Settings → Variables and Secrets → Add**. Crear
   `WEB_DEV_USER` y `WEB_DEV_PASSWORD`, ambos con tipo **Secret**, y aplicar los
   cambios. El usuario usa caracteres ASCII visibles y excluye los dos puntos.
   Generar una contraseña aleatoria de 24 o más caracteres ASCII visibles y
   conservarla en un gestor de contraseñas. Introducir los valores únicamente
   en el panel de Cloudflare. Actions comprobará sus nombres y tipo.
3. En el perfil de Cloudflare, abrir **API Tokens → Create Token**. Usar la
   plantilla **Edit Cloudflare Workers**, limitada a esta cuenta. En GitHub,
   abrir **Settings → Environments → web-dev** y restringir el entorno a la
   rama `feature/intervencion-16-3-web-dev-workers`. Guardar el token de
   despliegue en el secreto de ese entorno `CLOUDFLARE_API_TOKEN`. Añadir las
   variables de entorno `CLOUDFLARE_ACCOUNT_ID` y `WEB_DEV_WORKERS_SUBDOMAIN`.
   El subdominio lleva solo su etiqueta, por ejemplo `mi-cuenta` en
   `cenizas-web-dev.mi-cuenta.workers.dev`.
4. En **Settings → Secrets and variables → Actions → Variables**, crear o
   actualizar la variable del **repositorio** `WEB_DEV_DEPLOY_APPROVAL` con
   valor `workers-basic-verified-16.3`. En **Actions → Web DEV → Run workflow**,
   seleccionar la rama de la intervención y ejecutar el flujo. Si GitHub aún
   no ofrece el botón, abrir la última ejecución de **Web DEV** de esa rama
   y usar **Re-run all jobs**. Cada push posterior actualizará el Worker tras las pruebas
   dirigidas. Para pausar actualizaciones, retirar esta variable o revocar el
   token.
5. Confirmar que el job de despliegue y su comprobación anónima pasan. Desde
   una ventana privada abrir el enlace HTTPS del Worker, probar una contraseña
   incorrecta y luego la correcta. Verificar que la sala muestra la rama y SHA
   del job y abrir un escenario y un audio desde un teléfono. Abrir también
   `/game/chapter.html` y `/labs/combat.html` desde otra sesión sin autenticar
   y confirmar que ambas rutas piden credenciales. Revisar **Domains & Routes**
   para confirmar que las vistas previas siguen desactivadas.

Estas credenciales se comparten entre probadores. Al rotarlas, modificar el
secreto desde el Worker y usar una sesión privada para verificar el cambio.
Usar siempre HTTPS y cerrar la sesión privada al terminar. La protección se
aplica al despliegue, mientras los archivos versionados siguen sujetos a la
visibilidad que ya tiene el repositorio en GitHub.

## Bloque 17.B

El selector del Bosque incluye **Bloque 17.B · Bosque avanzado** junto a la
versión 17.3 y la arena. El [contrato y las evidencias del bloque](BLOQUE-17-B-GAMEPLAY.md)
recogen la ruta J04–C03–Sauce y los controles.

## J04 en el escenario

En **Bosque de los Susurros**, el selector de J04 abre el piloto 17.3 o la
arena anterior desde el mismo punto. El [contrato y las evidencias del
piloto](COMBATE-EN-ESCENA-17-3.md) documentan la recuperación y la ruta C03.

## Comparación de combate

La tarjeta **Combate** permite elegir el sistema actual o el candidato 17.2
bajo las mismas condiciones de encuentro. El [contrato del candidato y las
evidencias](COMBATE-INTERACTIVO-17-2.md) documentan el reloj, la recuperación
por pestaña y los controles de reacción.

## Comparación artística de Valdara

La tarjeta **Estándar pixel** abre el prototipo de cinco personajes en la
plaza. Permite alternar arte y filtrado al mismo zoom. El
[estándar y sus evidencias](ESTANDAR-PIXEL-VALDARA.md) corresponden a la revisión
artística previa a la incorporación a campaña.

## Verificación sin alojamiento

```sh
node scripts/build-web-dev.cjs /tmp/cenizas-web-dev
WEB_DEV_DIR=/tmp/cenizas-web-dev node scripts/serve-web-dev.cjs
```

Abrir `http://127.0.0.1:4173/` para revisar la sala local. El directorio debe ser
nuevo. El empaquetador conserva la sala, dos laboratorios y cinco audios de
demostración, junto con los archivos versionados de `dist/` bajo `game/`. La
campaña DEV conserva su guardado separado. Los escenarios rápidos mantienen
su sesión por pestaña y preservan las claves históricas. El ZIP descargable
se retiró del flujo de GitHub para que el paquete de cada despliegue se entregue
por el Worker protegido.

El flujo de GitHub ejecuta comprobaciones HTTP con Wrangler local y el paquete
real, y las pruebas de la sala en Chromium en los cuatro tamaños configurados.
El job de despliegue vuelve a empaquetar el mismo SHA y comprueba la respuesta
anónima en el host real sin recibir las credenciales de acceso del juego.

- [Configuración de Static Assets](https://developers.cloudflare.com/workers/static-assets/binding/)
- [Vistas previas de Workers](https://developers.cloudflare.com/workers/configuration/previews/)
- [Secretos de Workers](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Flujo Web DEV](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/workflows/web-dev.yml)
