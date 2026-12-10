# Web DEV de Cenizas del Umbral

Intervención 16.2. Base `daf1a08c2051136cd801ffeb51e9cb11ca8009b4`. Rama
`feature/intervencion-16-2-web-dev`. Prioridad de entrega · acceso DEV separado
y revisión móvil, con autorización del propietario para activar el alojamiento.

## Alojamiento

**Cloudflare Pages Direct Upload con Cloudflare Access** es la opción propuesta.
El alias de vista previa `https://dev.<proyecto>.pages.dev/` sigue al último
despliegue de la rama Pages `dev` y funciona aunque Codex esté apagado. El plan
Pages Free admite 20.000 archivos y 25 MiB por archivo. Usar el plan Zero Trust
Free dentro del cupo que muestre la cuenta para el grupo de pruebas.
[Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Límites de Pages](https://developers.cloudflare.com/pages/platform/limits/) · [Planes de Zero Trust](https://www.cloudflare.com/plans/zero-trust-services/)

Las vistas previas de Pages nacen públicas hasta que se activa Access. La
política de vistas previas cubre el alias y las direcciones por despliegue.
El dominio raíz `<proyecto>.pages.dev` corresponde a producción y queda
reservado en un proyecto separado, sin contenido del juego. GitHub Pages
privado requiere una organización con GitHub Enterprise Cloud y queda fuera
de la opción gratuita para este repositorio.
[Access para vistas previas](https://developers.cloudflare.com/pages/configuration/preview-deployments/#customize-preview-deployments-access) · [GitHub Pages privado](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site)

## Activación por el propietario

1. Crear o elegir un equipo Cloudflare Zero Trust Free. En el entorno desde
   el que administre Cloudflare, preparar **un proyecto Pages Direct Upload
   dedicado**. Sustituir `cenizas-web-dev-equipo` por un nombre libre que empiece
   por `cenizas-web-dev-`. Los comandos esperan una sesión Wrangler autorizada
   por el propietario o un token de cuenta configurado fuera del repositorio.
   El marcador técnico se usa para comprobar Access antes de subir el juego.

   ```bash
   project=cenizas-web-dev-equipo
   npx --yes wrangler@4.173.0 pages project create "$project" \
     --production-branch unused-production
   canary=$(mktemp -d)
   printf '%s\n' '<!doctype html><title>Comprobación DEV</title>' > "$canary/index.html"
   npx --yes wrangler@4.173.0 pages deploy "$canary" \
     --project-name "$project" --branch dev
   ```

   Wrangler 4.173.0 requiere Node 22.19 o posterior. El flujo usa Node
   22.22.3 para el despliegue.

2. En **Workers & Pages → proyecto DEV → Settings → General**, activar
   **Enable access policy**. En **Zero Trust → Access → Applications**, abrir
   la aplicación creada para previews. Mantener `*.<proyecto>.pages.dev` como
   destino público de Access para **todas** las rutas del host. Configurar
   **Allow** únicamente para los correos del grupo de pruebas. Comprobar en
   ventana privada que **el alias `dev` y la URL con hash del canario** piden
   iniciar sesión y que un correo autorizado puede acceder. Comprobar la
   denegación con un correo fuera del grupo. Mantener el proyecto sin dominios
   personalizados y la rama de producción reservada, sin desplegar en ella.

3. En GitHub, crear el entorno **`web-dev`**. Limitar las ramas autorizadas de
   ese entorno a `feature/intervencion-16-2-web-dev`. Configurar sus variables
   y su secreto en Settings → Environments → web-dev.

   | Configuración | Valor |
   |---|---|
   | Variable `CLOUDFLARE_ACCOUNT_ID` | ID de la cuenta Cloudflare |
   | Variable `WEB_DEV_PAGES_PROJECT` | Nombre del proyecto Pages dedicado |
   | Variable `WEB_DEV_ACCESS_TEAM` | Nombre del equipo, sin `.cloudflareaccess.com` |
   | Variable `WEB_DEV_ACCESS_APP_ID` | ID de la aplicación Access que protege el comodín de previews |
   | Secreto `CLOUDFLARE_API_TOKEN` | Token de esa cuenta con Pages Edit y Access: Apps and Policies Read |

   Las credenciales van en Secrets, nunca en el historial ni en el paquete.

4. Tras comprobar Access, crear **como variable del repositorio** (Settings →
   Secrets and variables → Actions → Variables)
   `WEB_DEV_DEPLOY_APPROVAL=access-verified-16.2`. Ejecutar **Actions → Web DEV →
   Run workflow** desde la rama `feature/intervencion-16-2-web-dev`. Los pushes
   siguientes a esa rama actualizan el alias. Para desactivar las
   actualizaciones, retirar la variable. El empaquetado y las pruebas siguen
   disponibles como artefacto de Actions.

5. Tras el primer despliegue, abrir en un móvil el alias
   `https://dev.<proyecto>.pages.dev/`. Comprobar la autenticación, que la rama
   y SHA coincidan con Actions y que pueda entrar al Bosque, abrir un combate
   y reproducir C03. Repetir la comprobación sin sesión en el alias y en la URL
   inmutable que informa Actions.

El guardia del despliegue comprueba por API el proyecto dedicado, la rama
reservada y el comodín de Access. Antes y después de subir, consulta el alias
y la URL inmutable sin sesión para comprobar la redirección al equipo
esperado en portada, metadatos, capítulo y laboratorio. Tras la subida
también verifica el SHA de Pages. Ante un rechazo previo no se inicia la
subida. Si falla una comprobación posterior, detener futuras actualizaciones
y revisar Access desde Cloudflare antes de compartir la URL.

## Uso y verificación sin alojamiento

```sh
node scripts/build-web-dev.cjs /tmp/cenizas-web-dev
WEB_DEV_DIR=/tmp/cenizas-web-dev node scripts/serve-web-dev.cjs
```

Abrir `http://127.0.0.1:4173/` en el navegador de ese entorno. El directorio de
salida debe ser nuevo. Actions genera el mismo paquete desde el checkout
versionado, con la rama y SHA de origen. El juego se sirve bajo `game/` a
partir de los archivos versionados de `dist/`. El paquete agrega únicamente
la sala, dos laboratorios existentes y cinco audios de demostración
enumerados en el empaquetador. Los manuscritos, los respaldos y el resto del
árbol de trabajo quedan fuera del paquete.

**Abrir campaña DEV** conserva un guardado propio en ese navegador.
**Entrar al escenario** usa un guardado separado por pestaña y lo reinicia
al elegir otro escenario. El artefacto DEV adapta el almacenamiento al
empaquetar. Las tres claves históricas del juego publicado quedan intactas.
El laboratorio de combate conserva su sesión separada. Para sesiones DEV,
preferir entrar al juego desde la sala, que elige el modo en esa pestaña.

El empaquetador local produjo 200 archivos, con un máximo de 9.484.703
bytes por archivo. Las pruebas dirigidas cubren el guardia de despliegue con
respuestas simuladas y el paquete en Chromium a 1280×720, 844×390, 667×375 y
390×844, incluido el perfil táctil de Playwright. El flujo Web DEV registra
los resultados y el ZIP jugable del SHA de entrega. Hasta la activación quedan
sin comprobar Cloudflare Access en vivo y el acceso desde un teléfono físico.
[Actions Web DEV](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/workflows/web-dev.yml)
