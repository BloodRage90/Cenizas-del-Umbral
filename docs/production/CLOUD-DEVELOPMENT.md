# Desarrollo reproducible en la nube

## Contrato

- Node 22.14.0, pnpm 11.25.0 y lockfile versionado.
- Playwright Chromium para las cuatro viewports.
- FFmpeg/FFprobe, FluidSynth, FluidR3Mono_GM.sf3, zip y unzip para audio y
  empaquetado.
- Servidor estático local o del entorno remoto en el puerto 4173.
- No se requieren credenciales, node_modules, caches ni bancos de instrumentos
  dentro del repositorio.

## Dev Container

Abrir el repositorio con .devcontainer/devcontainer.json. El Dockerfile instala
las herramientas multimedia y el comando posterior instala dependencias con
pnpm install --frozen-lockfile y el navegador de Playwright.

## CI

.github/workflows/ci.yml instala exactamente esas herramientas en Ubuntu,
ejecuta build:info, la suite Node, estática, lint, formato y E2E, y publica solo
el artifact temporal cenizas-preview-SHA. E2E tiene un segundo intento explícito
para aislar flakes transitorios del navegador; un fallo reproducible mantiene el
job rojo. El workflow identity-review.yml instala el mismo conjunto multimedia
antes de ejecutar el preflight completo de publicación, de modo que FFprobe no
depende de la imagen base del runner. CI renderiza además un demo orquestal
temporal con el SoundFont del paquete antes de comprobar las métricas de audio.
El artifact no es el Site oficial.

## Recuperación desde un clone limpio

1. Instalar Docker/Dev Container o Node 22 y pnpm 11.25.0.
2. Ejecutar pnpm install --frozen-lockfile.
3. Ejecutar pnpm exec playwright install --with-deps chromium.
4. Configurar SOUNDFONT_PATH y FLUIDSYNTH_BIN solo para composición local.
5. Ejecutar pnpm run build:info, node --test tests/*.cjs y pnpm test:e2e.

format:check verifica todos los archivos tocados por esta intervención. El
repositorio histórico contiene scripts/tests preexistentes con un estilo anterior;
la migración masiva de formato queda separada para no mezclarla con cambios de
jugabilidad. Puede auditarse con prettier --check scripts tests cuando se decida
hacer esa migración global.

Si alguna herramienta audiovisual no está disponible, la tarea debe quedar
bloqueada y documentada; no se sustituyen pruebas por mocks silenciosos.
