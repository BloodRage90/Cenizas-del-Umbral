# Intervención 15 · Conciliación de Valdara y validación del Bosque

- **Prioridad** · Continuidad del canon y guardado, seguida de validación jugable del Libro II.
- **Rama** · `feature/intervencion-15-valdara-bosque-qa`. La comparación del remoto confirmó `feature/snes-book-i-ii-production` en `8a037f8deaac4c5ef52ceeb7ca0e72e956292999`, sin commits posteriores ni rama de trabajo previa. El checkout limpio partía de `2573a2a` y admitió avance rápido hasta la base.
- **Recuperación** · El bundle de la intervención 12 no estaba en el espacio de trabajo ni en los archivos compartidos. GitHub respondió `not our ref` al solicitar `56de451458a3babd394030a5b8a170655d94d3c4`. Los cambios se aplicaron al código del checkpoint de producción.
- **Archivos y dependencias** · `dist/chapter.js`, `dist/investigation.js` y `dist/prologue-cinema.js` usan Phaser, el motor de combate, la navegación y los atlas existentes. `tests/mara-consistency.cjs` y los E2E `c02-recovery.spec.cjs` y `book2.spec.cjs` recogen las regresiones. Las fuentes externas consultadas y su uso constan en `REFERENCES.md`.

## Contratos verificados por las pruebas

- **Mara** · Sereth revela en la capilla que Mara es su hermana. El epílogo conserva ese parentesco. El registro acredita la muerte durante la inundación antes de la revelación. La mochila y el diario muestran el texto corregido al leer las dos entradas históricas, conservando sus datos originales. Se verifica la lectura de `cenizas-campaign-v2` junto con las claves `cenizas-character-v1` y `cenizas-valdara-v1`.
- **C02** · Fotograma de reposo frontal del atlas aprobado del protagonista y un fotograma de la hoja propia de Elara. Las partidas anteriores al selector fijo usan el atlas del arquetipo de su subclase normalizada. El texto se presenta y anuncia en el mismo párrafo. Se comprueba la secuencia desde un guardado previo a J01, la recuperación durante C02 y el acceso con partidas que ya tenían el camino abierto.
- **B01 y J04** · Los puntos de B01 publican su identificador para que la interfaz pueda ejecutar cada paso. J04 tiene un punto alcanzable en el sendero y controles manuales para los dos focos. La resolución guarda el cierre provisional, la recompensa y el fin del combate juntos. Las pruebas de interfaz cargan un punto de partida por tramo y verifican la progresión y la recompensa a partir de acciones del jugador. J04 usa tiradas reproducibles para comparar las rutas por focos y daño.

## C03 pendiente

El candidato de la intervención 14 apuntaba a `explanada` y `exterior`, dos destinos ausentes del mapa público. La adaptación propuesta debe guardar `place: 'bosque'` y la posición segura del héroe al cerrar J04, junto al punto alcanzable del Nudo `{x: 900, y: 635}`. Recuperar una escena pendiente requiere volver a esa posición. Reproducir u omitir debe cerrar el mismo estado y devolver el control allí, también al recargar después del cierre. El jugador sigue por el mirador de `bosque` `{x: 1400, y: 435}` y cruza explícitamente al patio `monasterio` `{x: 800, y: 930}`. Quien omite J04 puede seguir esa ruta sin activar C03. Quedan pendientes la aprobación del destino de C03, la puesta en escena y el arte definitivo de J04.

## Ejecuciones

- Se usaron Node 22.14.0, pnpm 11.25.0, Chromium 156.0.8078.79 y FluidSynth 2.4.4. La instalación de Chromium 159 de Playwright recibió HTTP 403 del CDN. Las pruebas locales utilizan el Chromium del entorno.
- `pnpm install --frozen-lockfile` completado. El render de `combat-new` con FluidR3 GM, FluidSynth y FFmpeg generó 152,471 s a 44,1 kHz, −13,7 LUFS y pico verdadero de −1,5 dBFS. Los resultados del render se guardaron en el área de trabajo temporal.
- `node scripts/release-preflight.cjs` aprobó la revisión de identidades y las 125 pruebas. La ejecución independiente de `node --test tests/*.cjs` también aprobó las 125.
- Pasaron `pnpm test:static`, `pnpm lint`, `pnpm format:check`, `pnpm build:info` y `git diff --check`.
- `pnpm test:e2e` aprobó **88/88** en 8,5 minutos con Chromium del sistema y el render Canvas de Phaser, forzado localmente con `--disable-webgl`. Los tamaños 1280×720, 844×390, 667×375 y 390×844 aprobaron 22 pruebas cada uno. Se conservan las pruebas de los seis protagonistas.
- En GitHub, el [preflight](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48559865991) aprobó con el SHA de código y pruebas `edb6fd42130421b7b5f360c27f1bae79ca6061af`. La [validación reproducible del mismo SHA](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48559866268) incluye el render de CI, el Chromium fijado por Playwright y la vista previa aislada.
