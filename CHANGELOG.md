# Changelog

## Bloque 18 · Libros I y II

- Campaña DEV aislada con depósito de copia del registro, explanada navegable
  y cierre canónico del Libro II junto a las huertas.
- Comparación reversible de la marcha de Cael y Elara con los atlas 17.1.
- [Matriz narrativa y pendientes](docs/production/BLOQUE-18-BOOKS-1-2.md).

## Bloque 17.C · Campaña candidata

- Preparada la campaña DEV aislada con encuentros en escena configurables,
  contacto y resolución a 660 ms e indicadores de vida y turno.
- [Alcance y aceptación](docs/production/BLOQUE-17-C-GAMEPLAY.md).

## Bloque 17.B · Bosque avanzado

- Web DEV integra J04 y el Espíritu del sauce en un segmento comparativo
  con Resonancia, amenazas, interrupciones y técnicas con Elara.
- [Contrato y evidencia](docs/production/BLOQUE-17-B-GAMEPLAY.md).

## 2026-12-14 · Intervención 17.3 · J04 en el escenario

- Web DEV permite comparar J04 sobre el lienzo de exploración del Bosque de
  los Susurros y su arena anterior. El piloto reutiliza el reloj 17.2 y el
  cierre de botín de J04.
- C03 recoloca al actor y la cámara en el sendero. La prueba recorre a pie
  el tramo hasta el Monasterio.

## 2026-12-14 · Intervención 17.2 · Combate interactivo

- El laboratorio Web DEV permite comparar el combate actual con el candidato
  17.2. El candidato añade reloj lógico, reacción sincronizada, interrupciones
  y recuperación de la sesión sobre las reglas de Cenizas.
- [Contrato y evidencias](docs/production/COMBATE-INTERACTIVO-17-2.md).

## 2026-12-11 · Intervención 17.1 · Prototipo pixel de Valdara

- Web DEV incorpora una comparación interactiva de Cael, Elara, Maela, Ordan
  y Nilo con arte original, cuatro direcciones y tres modos de filtrado.
- El [estándar artístico](docs/production/ESTANDAR-PIXEL-VALDARA.md) registra los
  criterios de dibujo, las capturas y los clips para aprobación del propietario.

## 2026-12-10 · Intervención 16.3 · Web DEV sin medio de pago

- Web DEV se prepara para Cloudflare Workers Free. El Worker comprueba HTTP
  Basic antes de servir Static Assets, con credenciales en secretos de
  Cloudflare y vistas previas desactivadas.
- GitHub Actions verifica las rutas protegidas y la sala en Chromium. El
  despliegue requiere activar el Worker desde el panel. Consultar la
  [guía de Web DEV](docs/production/WEB-DEV.md).

## 2026-12-10 · Intervención 16 · C03 y continuidad del Bosque

- Tras resolver J04 se puede reproducir u omitir «Las voces no saben responder». La recarga recupera el plano pendiente desde el sendero seguro y el diario permite volver a ver la escena.
- El mirador sigue comunicando con el patio del Monasterio. La ruta está disponible aunque se omita J04.
- Añadida una revisión directa de C03 con los seis protagonistas y registrados los criterios de distribución Web y Android.

## 2026-12-10 · Intervención 15 · Conciliación de Valdara y Bosque

- Mara es hermana de Sereth. Su registro acredita la muerte antes de la revelación y los guardados históricos conservan la prueba y la bitácora.
- C02 muestra un fotograma de cada atlas aprobado y ofrece una narración accesible. La ruta al Bosque se habilita al reproducir u omitir la escena después de la reunión con Elara.
- B01 publica sus puntos de interacción en el Lindero. J04 permite aislar los focos desde la interfaz y guarda el cierre junto al botín. J04 sigue provisional y C03 queda pendiente.
- Añadidas pruebas de interfaz para recarga, avisos visibles sin audio, recompensa única y acceso al Monasterio.

## 2026-12-10 · Intervención 14 · Valdara y Bosque

- Se abrió `feature/snes-book-i-ii-production` desde la consolidación SNES y
  se documentó la recuperación selectiva sin importar los 158 commits privados.
- Se integró B01 (cruce del Lindero, eco local, repliegue y senda alta) sobre
  el mapa público, conservando guardados y la ruta principal.
- Se añadió J04 como encuentro opcional provisional: dos focos aislables,
  barrido telegráfico, resolución por focos o daño, control de Elara y
  recompensa única. El arte final y el canon siguen pendientes de aprobación.
- La suite queda en 125/125 pruebas Node y 64/64 Playwright en cuatro viewports.
- C03 no se integra todavía: el candidato privado depende de `explanada`/
  `exterior`, ausentes en el mapa público, y su incidencia móvil no es
  reproducible sin ese contrato. No se relajaron sus expectativas.

## 2026-12-10 · Intervención 13 · consolidación selectiva SNES

- Se recuperó de forma aislada la cadena `a472cf3` → C120 y se integró solo el
  comportamiento verificable de J01/C02, sin importar el historial privado.
- J01 ahora resuelve al cerrar ambas ruedas, es idempotente y repara snapshots
  antiguos; se añadió regresión unitaria y E2E para C02 y guardados previos.
- La transición de Valdara normaliza evidencias sin duplicarlas y conserva las
  claves `cenizas-character-v1` y `cenizas-campaign-v2`.
- CI conserva sus validaciones y usa caché/reintentos para la instalación de
  medios, con margen adicional para la primera descarga del SoundFont.
- La rama de consolidación quedó validada por GitHub Actions (`48532558022`):
  Playwright de cuatro viewports y los pasos de empaquetado finalizaron en
  verde; CI dejó un preview aislado, sin publicar el Site.
- Pendientes: C03 móvil y cualquier contenido privado de Libros II–VI; `main` y
  el Site no se modificaron.

## 2026-12-09 · Auditoría de recuperación y consolidación

- Se verificó el estado de `main`, la línea base SNES, `feature/dot-recovery-c120`
  y los respaldos privados sin fusionarlos.
- Se reconstruyó en aislamiento el bundle `a472cf3`: hashes válidos, seis
  commits alcanzables y ocho archivos fuente recuperables.
- Se documentó que la validación CI de `1dadd04` fue cancelada durante la descarga
  de `fluid-soundfont-gm` por el límite de 30 minutos; no se presentó como verde.
- Se mantuvo el fallo móvil de C03 como bloqueo de aceptación sin relajar sus
  expectativas y se dejó pendiente la recuperación del candidato que lo ejecuta.
- Se añadió el informe completo en `docs/audits/2026-12-09-recuperacion-integral.md`.

## 2026-12-09 · Recuperación Dot C120

- Se comparó la producción privada registrada en el panel maestro con
  `feature/narrative-v31-production-baseline` sin sobrescribir la rama estable.
- Se recuperó únicamente el parche C120, porque aplica limpio sobre `a947eb9`:
  los diálogos con varias opciones respetan el botón enfocado o pulsado y el
  fondo ya no decide por accidente.
- Se añadió una regresión ejecutable para las decisiones múltiples y únicas.
- El E2E de llegada ahora espera explícitamente a que cada opción quede habilitada;
  esto evita falsos negativos durante la transición de la cinemática al diálogo sin
  relajar la comprobación de visibilidad ni modificar la campaña.
- El bundle privado declara 158 commits sobre `a472cf3`, ausente en el repositorio
  actual; el historial y los cambios de Libro II–VI quedan pendientes, no se
  presentan como integrados.
- El respaldo de Dot tiene un fallo móvil de posición en C03 según su propio
  log; se conserva como bloqueo de aceptación.
- La rama de integración quedó respaldada en GitHub con CI verde: preflight
  [48338406226](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48338406226),
  validación [48338406101](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48338406101)
  y artefacto aislado [cenizas-preview-c7fbfc7](https://api.github.com/repos/BloodRage90/Cenizas-del-Umbral/actions/artifacts/16301859844).

## 2026-12-07 · Intervención 12 — línea base V3.1 y producción reproducible

- Se creó feature/narrative-v31-production-baseline desde
  fc017225fc30da1f1fb64b09ab9968be34a2fe2c, sin tocar main ni el Site.
- Se fijaron Node 22/pnpm 11.25.0 y se añadieron Dev Container y GitHub Actions
  con FFmpeg, FFprobe, FluidSynth, SoundFont GM, ZIP y Chromium de Playwright.
- Los empaquetadores ahora producen ZIP válido en Windows y Linux; la prueba
  inspecciona el directorio central ZIP sin interpretar el archivo como TAR.
- El preview de CI incorpora una insignia visible de rama/commit y se documenta
  como entorno de pruebas separado, sin publicación oficial.
- Se añadió trazabilidad V3.1, backlog por fases 0–9, coordinación de agentes y
  pipeline musical reproducible. La narración no inventada queda separada de los
  paquetes editoriales aún bloqueados.
- Los campos book1.p01/p02/p03 enlazan la Entrega A de Libro I sin romper las
  claves históricas cenizas-character-v1 y cenizas-campaign-v2.
- La validación remota final [47833712921](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/47833712921)
  quedó en verde (104/104 Node, 56/56 E2E y artifact aislado
  [cenizas-preview-0caeec3](https://api.github.com/repos/BloodRage90/Cenizas-del-Umbral/actions/artifacts/16065328140));
  el preflight de identidad [47833712879](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/47833712879)
  también pasó. Se corrigió la carrera de la prueba de llegada a la plaza sin
  ocultar fallos reales. CI ya renderiza `combat-new` de forma reproducible sin
  reemplazar la música de producción. Quedan pendientes la aprobación artística
  del render temporal y autorizar cualquier preview online o publicación del Site.

## 2026-12-04 · Undécima intervención — adaptación del Libro I

- Se reconcilió el catálogo de 57 criaturas con los nombres canónicos del
  bestiario y se mantuvieron separados los estados implementado/propuesta/
  placeholder.
- Se formalizaron P-01–P-03, V-01–V-08, C01, C-J01 y C02 en una matriz de
  adaptación con prerrequisitos, persistencia, entregas A/B/C y presupuesto de
  diseño. P-02 queda explícitamente preparado, pero pendiente de una escena de
  camino real; no se declara como contenido producido.
- C01 no muestra al protagonista antes de elegir identidad. J01 ahora inicia
  con 16/31 PG, CA 13, iniciativa −1, puño +2 y daño 1d4+1, con contrato QA
  exportado. C02 queda pendiente hasta volver a la plaza y aceptar la reunión
  con Elara; no se dispara automáticamente al ganar.
- Se añadió telemetría local con consentimiento, borrado y tiempos; nunca se
  envía información personal ni se confunde presupuesto con duración efectiva.
- Se entregaron briefs de arte de la posta, camino, mirador, puente, plaza,
  botica y NPC menores, además de un manifiesto de evidencia honesto.
- Node: 104/104. Playwright: 56/56 en desktop, 844×390, 667×375 y 390×844.
- La Entrega A conserva P-01/P-02/P-03 en `cenizas-valdara-v1`: la señal del camino y la conversación con Elara actualizan el diario y el objetivo sin romper partidas antiguas.
- La telemetría local añade intervalos `beginTiming`/`endTiming` no solapados, con consentimiento y origen (`human`, `automated` o `design`).
  La rama de trabajo no modifica `main` ni publica el Site. El render final de
  audio y el arte nuevo permanecen pendientes de producción/aprobación.

## 2026-12-04 · Décima intervención — prólogo y slice de Valdara

- Se conectó C01 «La cera y el silencio» al botón «Juego nuevo». Usa el vídeo
  existente, fondos pixel aprobados, subtítulos WebVTT, pausa, continuar,
  saltar, teclado/táctil y reducción de movimiento antes de abrir el creador.
- La victoria de J01 presenta C02 «Al otro lado de la puerta», guarda su estado
  y abre la ruta al bosque sin activar J04.
- Se añadieron catálogos ejecutables de 46 registros de misión y 57 fichas de
  bestiario, con estados activos/propuesta/placeholder y dependencias estables.
- La arena usa una fuente única: los encuentros nuevos leen
  state.experimentalArena y los guardados conservan su modo serializado.
- Se añadió telemetría local sin red ni datos personales y documentación de
  duración principal exacta de 30 horas, audio bloqueado y decisiones pendientes.
- Node: 101/101 pruebas verdes. Playwright: 56/56 en las cuatro resoluciones
  configuradas, incluido el flujo Juego nuevo → plaza; no se toca main ni el Site.

## 2026-12-04 · Novena intervención — auditoría narrativa y hoja de producción

- Se consultaron las secciones 11 vigentes del guion y el bestiario y se separó
  el canon implementado de las propuestas pendientes.
- Se documentaron J01, J04, J02, J05, J06, J03 y J07, incluyendo el giro humano
  de Elara sin posesión, sus gates de aprobación y la regla de desarrollo
  progresivo por capítulo.
- Se añadieron el catálogo C01–C20, storyboards C01–C10, presupuesto de campaña
  de 30 horas, misiones, progresión, arte, animación y audio.
- No se activaron nuevos jefes, diálogos, recompensas, guardados ni cinemáticas
  en `dist/`. La propuesta permanece pendiente de aprobación definitiva.
- El render de demos orquestales sigue bloqueado por la ausencia de
  `SOUNDFONT_PATH` y `FLUIDSYNTH_BIN`; no se sustituyó la música de producción.
- Se añadió una prueba documental para impedir que el roadmap pierda los siete
  jefes, C01–C10 o el control de no posesión.
- Esta rama no modifica `main`, no publica el Site y conserva la compatibilidad
  de guardados.

## 2026-12-03 · Octava intervención — integración de combate experimental

- Se consolidó la geometría `rear/middle/front`, el alcance, la ocupación y el
  movimiento contiguo en una única fuente de verdad; la campaña puede activar
  la arena táctica real mediante un modo opt-in.
- La iniciativa usa el orden del motor, Elara puede actuar manual o
  automáticamente y la defensa mide una ventana monotónica con resultados
  fallido/normal/perfecto y bonificación ofensiva de un solo uso.
- Esporas, telaraña y embestida tienen amenazas posicionales, contramedidas y
  enfriamiento en la configuración experimental.
- El simulador pasó a metodología v3 con factorial y ablación de cinco factores,
  encuentros de campaña y métricas de rechazos, daño, rondas y recursos.
- Se dejó documentado el pipeline FluidSynth/SoundFont sin sustituir la música
  de producción; se añadió evidencia acción por acción del capítulo real con
  seis protagonistas, viewport móvil, vídeos, capturas y hashes.
- Node queda en 95/95. El detalle, las decisiones pendientes y la matriz de
  evidencia están en `docs/audits/2026-12-03-octava-combat.md`.
- Esta rama no modifica `main`, no publica el Site y no altera guardados existentes.

## 2026-12-03 · Séptima intervención (experimental)

- Añadida la metodología v2 del simulador de combate: iniciativa real, once
  estrategias separadas, niveles de defensa activa y métricas de rechazos,
  recursos, percentiles y timeouts.
- Registrado el prompt de la intervención y la validación en
  `docs/COMBAT-SIMULATION-VALIDATION.md`.
- Sin cambios de producción, canon, guardados ni Site.
- Prototipo opt-in de arena lateral por zonas en `dist/combat-tactical.js`, con
  alcance y movimiento validados por el motor; la arena publicada sigue intacta.
- Los combos ahora validan participantes concretos vivos (incluida Elara) antes de
  consumir PI; se añadieron `Cacería sincronizada` y `Convergencia de ceniza` como
  técnicas experimentales ejecutables. Las otras tres técnicas de Elara quedan
  documentadas como prototipos pendientes, sin activar el canon.
- La configuración experimental consume ahora tres comportamientos por `behavior`:
  `spore` anuncia una nube de área, `web` aplica ralentización/atadura y `charge`
  acerca al enemigo antes de golpear. Cada aviso se resuelve una sola vez y deja
  enfriamiento; la arena publicada conserva sus patrones actuales.
- La defensa experimental admite perfil normal/perfecto con reducción configurable y
  bonificación moderada al siguiente ataque, sin cambiar la ventana ni obligarla.
- Se añadieron las demos originales `boss-preview` y `victory-preview` con MP3/OGG,
  manifiesto y métricas bajo `artifacts/audio-demos/combat-tactical/`; no se tocó
  `dist/music/`. Los briefs de poses faltantes quedaron en
  `docs/ANIMATION-TACTICAL-PROMPTS.md` sin incorporar arte definitivo.
- Se generó una comparación publicada/experimental con 7.200 combates (100 semillas
  por combinación) y una muestra de seis protagonistas en
  `docs/COMBAT-BALANCE-COMPARISON.md`.
- Se capturaron seis sesiones reales del laboratorio (los seis protagonistas, Elara
  manual/automática, telegráficos, victoria y derrota) con WebM, PNG y manifiesto en
  `artifacts/combat-audit/tactical-lab/`.

## 2026-12-03 · Sexta intervención — auditoría integral del combate

- Se documentó el estado real del combate por turnos en `docs/COMBAT-SYSTEM-AUDIT.md`,
  incluyendo alcance, defensa activa, técnicas, IA, Elara, guardados y audio.
- Se ejecutó una matriz determinista de 14.400 combates (6 protagonistas × 3 encuentros ×
  8 estrategias × 100 semillas) usando `dist/combat.js`, con resultados resumidos en
  `artifacts/combat-audit/balance-summary.{json,csv}` y trazas completas separadas.
- Se grabaron ocho sesiones reales de Chromium (seis protagonistas, Elara automática y
  defensa activa contra el Guardián) con capturas PNG y vídeos WebM reproducibles.
- Se registraron las diferencias de identidad de clase, los patrones de enemigos aún no
  consumidos por la IA, los huecos de animación y la dirección de sonido, sin alterar
  historia, reglas ni guardados.
- Se añadió una propuesta de rediseño controlado con decisiones pendientes de aprobación;
  esta rama no publica el Site ni modifica `main`.
- Se ajustaron las pruebas de audio y del paquete histórico para reconocer la exclusión
  intencional de masters/MIDI y exigir el paquete nuevo; la suite limpia queda en 87/87.

## 2026-12-02 · Quinta intervención — corrección de orientación y evidencia jugable

- Se centralizó la orientación física de las hojas en `dist/hero-atlas.json`: cada
  personaje declara fila, lado físico, `flipX`, pasos activos y contactos de pie. El
  runtime, el revisor y el capturador usan el mismo mapa y no aplican doble espejado.
- Se corrigieron Explorador, Tejedor, Berserker y Arcanista, cuyas filas laterales
  requerían invertir únicamente la dirección izquierda; Guardia, Sombra y Elara conservan
  sus filas izquierda/derecha físicas.
- Se grabaron siete clips de 20–30 s desde `chapter.html` real en Valdara: seis jugables
  y Elara como acompañante visible, con diez acciones de locomoción y cero errores de consola.
- Se añadió la revisión de transparencia de Nimra sobre cuatro fondos y su prueba RGBA;
  cristales, orbes y partículas legítimos se conservaron.
- Se añadió un diagnóstico táctico sin cambios de balance. La música de producción y los
  guardados existentes no se tocaron; la audición musical sigue siendo opt-in.
- Evidencia de Node: 85/85. La publicación, el merge y el push quedan fuera de esta rama.

## 2026-12-02 · Cuarta intervención — validación artística y preparación de integración

- Se añadió un selector de audición dentro del juego. «Producción actual» permanece
  seleccionado por defecto; «Demo orquestal calibrada» usa solo las alternativas locales
  y vuelve a producción si un Site no publica esos archivos.
- Se generaron tres mezclas calibradas no destructivas (Valdara −18,5 LUFS, combate
  −15,5 LUFS y monasterio −20 LUFS) con métricas y documentación separadas.
- La audición externa pasó de A/B a A/B/C con nueve reproductores reales y carga diferida;
  `artifacts/audio-review.png` se regeneró para la aprobación visual.
- Se añadió una matriz explícita por personaje y dirección en
  `docs/LOCOMOTION-QUALITY-MATRIX.md`, sin presentar como final las poses aún pendientes.
- Se creó `artifacts/cenizas-audit-2026-12-02.zip` con clips, capturas, audio comparativo,
  métricas, documentos, estado de rama y resultados de pruebas, excluyendo bancos, stems,
  masters y temporales.
- `node --test tests/*.cjs` queda en 83/83 y `pnpm test:e2e` en 48/48; no se hizo merge,
  push ni publicación.

## 2026-12-02 · Tercera intervención — demos musicales reproducibles

- Se produjeron tres composiciones nuevas originales (Valdara, combate y
  monasterio) desde MIDI, con cuatro secciones, variaciones de dinámica,
  contramelodías y articulaciones diferenciadas.
- Se entregan MIDI completos y por stem, 15 stems WAV, tres masters WAV 44,1
  kHz/24-bit, MP3/OGG de evaluación y métricas de duración/LUFS/true peak en
  `artifacts/audio-demos/`.
- Se actualizó `art/audio-review.html` para reproducir seis archivos reales A/B,
  con niveles documentados, controles accesibles y pausa cruzada. Las pistas de
  `dist/music/` siguen intactas hasta aprobación artística.
- FluidSynth 2.6.3 y FluidR3Mono GM SF3 se usaron de forma temporal desde fuentes
  oficiales; el banco no se incorpora al repositorio. El bloqueo SFZ queda
  documentado como mejora técnica futura.
- Se empaquetó la revisión de locomoción en `artifacts/locomotion-review.zip`.

## 2026-12-02 · Segunda intervención — evidencia de locomoción y audio

- Se añadió `art/locomotion-review.html`, una herramienta aislada para elegir
  personaje y dirección, reproducir/pausar, avanzar paso a paso, ajustar
  velocidad, mostrar pivote/contactos y comparar el recorte 6×4 aprobado con el
  recorte histórico 5×4. No se inyectan diagnósticos en la partida.
- Se generaron 28 capturas (seis protagonistas y Elara en cuatro direcciones)
  y siete clips WebM desde las hojas reales en `artifacts/`.
- Se documentó la matriz de arte y se añadieron prompts individuales en
  `docs/LOCOMOTION-ART-PROMPTS.md`; carrera, retroceso, esquiva, objeto y
  celebración siguen pendientes de arte físico aprobado.
- Se añadió `art/audio-review.html` con tres reproductores actuales A/B y tres
  propuestas nuevas marcadas como bloqueadas. No se reemplazó ninguna pista.
- Se verificaron las fuentes oficiales de VSCO 2 CE, Virtual Playing Orchestra
  y sfizz-render; `docs/AUDIO-PIPELINE-BLOCKER.md` conserva el intento de build,
  las versiones, el error de CMake y los pasos reproducibles.
- La medición de rendimiento ahora registra una muestra continua de 5 s, heap
  observado y `deviceMemory` cuando el navegador lo expone. `pnpm test:e2e`
  pasó 48/48 y el inventario de pruebas Node quedó en 81/81.
- No se fusionó, publicó ni hizo push. Los artefactos UX del propietario se
  mantuvieron fuera del staging.

## 2026-12-02 · Auditoría de locomoción y dirección de audio

- Se corrigió la cadencia de pasos para usar contactos de pie reales de las hojas
  aprobadas; detenerse ya no dispara un paso falso y la marcha no depende de la
  paridad del índice de frame.
- Se documentaron el QA reproducible (`docs/GAMEPLAY-QA.md`), la dirección
  musical (`docs/AUDIO-DIRECTION.md`) y el inventario de licencias
  (`docs/SOUNDTRACK-LICENSES.md`).
- Se confirmó que la edición musical actual es síntesis original fuera del
  navegador y que todavía no hay instrumentos/muestras orquestales con licencia
  verificable para producir las tres demos solicitadas. No se reemplazó la
  banda sonora ni se fusionó/publicó esta rama.
- Se añadió `scripts/measure-performance.cjs` y una línea base de Chromium en
  `docs/PERFORMANCE-BASELINE.md`; no se encontró lectura de píxeles por frame en
  el código propio y los picos medidos quedan identificados como carga inicial.

## 2026-11-30 · Fase 4 — arte aprobado conectado al runtime

- Se promovieron los seis atlas aprobados a `dist/combat-heroes/` (6×4) y
  `dist/hero-walk/` (6×4); `dist/hero-atlas.json` ahora declara
  `APPROVED_ART_INTEGRATED`.
- Combate usa las celdas físicas de idle, preparar, golpe, herido, crítico,
  caído y técnica; exploración avanza por distancia recorrida con el ciclo
  aprobado de seis columnas
  y espejado horizontal declarado por el manifiesto.
- Creador, exploración y combate comparten los mismos archivos por protagonista;
  el arte avanzado sin `playableId` conserva su fallback documentado.
- Se actualizó la hoja de revisión para inspeccionar los archivos que realmente
  carga el runtime.

## 2026-11-30 · Fase 1–3 provisional — integración de hojas fuente

- Se fusionó `fix/locomotion` con `main` en `765a2cc` y se documentó la
  verificación posterior en `docs/BRANCH-AUDIT.md`.
- Se creó la rama `art/integrate-sheets` desde el `main` fusionado.
- `scripts/build-hero-atlases.cjs --provisional` ahora agrupa componentes
  conectados, recorta con margen, alinea pies a `(128,236)`, selecciona
  `walk`/`walk-v2` con métricas y genera resultados fuera de `dist/`.
- Se añadieron `art/provisional/`, `art/pose-map/`, `art/labels.html`, la hoja
  de aprobación animada y `docs/ART-REPORT.md`/`docs/ART-GAPS.md`.
- La hoja provisional permanece explícitamente en
  `PROVISIONAL_PENDING_VISUAL_APPROVAL`; el runtime y sus guardados no fueron
  modificados.
- `tests/hero-art-provisional.cjs` comprueba transparencia, pivote, bordes,
  estados físicos sin solapamiento y hashes de fuente distintos.

## 2026-11-27 · Fase 0 — contrato de arte y sprites contenidos

- Se documentó `docs/ART-DIAGNOSIS.md` con el flujo procedural que debe retirarse
  antes de integrar atlas definitivos; las tiras de combate siguen siendo canon de
  solo lectura.
- Se añadió `scripts/extract-palette.cjs` y seis paletas diagnósticas derivadas del
  cuadro `IDLE` de combate. El manifiesto continúa en estado
  `PLACEHOLDER_ART_PENDING_APPROVAL` hasta que se apruebe la nueva hoja.
- Se añadió `art/approval.html` con la matriz por protagonista: 4 direcciones × 6
  pasos y estados de combate, marcando explícitamente las celdas que aún no tienen
  arte físico definitivo.

- El contrato visual ahora declara cinco poses lógicas (`idle`, `windup`,
  `strike`, `hurt`, `critical`) para los seis protagonistas. `critical` usa
  temporalmente la celda `hurt` hasta aprobar el arte final.
- La exploración ya no repite una tira de combate en todas las filas: genera un
  atlas 5×4 con cinco pasos seguros para `down`, `left`, `right` y `up`, usando
  la silueta direccional y el equipo propio de cada arquetipo. El combate sigue
  usando las tiras laterales de cada personaje.

- Se añadió una pose persistente de **vida crítica** para protagonistas y
  enemigos: al llegar a 25 % de PG o menos, la unidad adopta una respiración
  encorvada, contorno de peligro y estado `low-health` hasta recuperarse o caer.
  Las tiras actuales reutilizan temporalmente la celda `hurt`; la quinta celda
  `critical` de arte final sigue marcada como pendiente en `docs/ART-BRIEF.md`.
- Regresión nueva: `tests/combat-low-health.cjs` valida el umbral, la clase
  visual, el fallback de celda y el respeto por movimiento reducido.

- Se corrigió el layout de la arena: las tiras de combate ya no se dibujan al
  200%/150% ni se salen del marco; el canvas queda contenido y conserva la
  proporción con `object-fit: contain`.
- Se añadió `docs/ART-BRIEF.md` con el contrato de las seis hojas, poses,
  siluetas y estado **PLACEHOLDER**. No se inventó arte final ni se tocaron los
  NPC.
- Se añadió `scripts/build-hero-atlases.cjs` y `dist/hero-atlas.json` para
  validar las hojas actuales y preparar el reemplazo aprobado sin romper las
  claves de guardado.
- Regresiones nuevas: `tests/combat-art-layout.cjs`, `tests/hero-art.cjs` y
  `tests/locomotion-fixed-sheets.cjs`.
- Los seis protagonistas fijos reutilizan su tira aprobada también en
  exploración mediante un atlas temporal que repite solo la pose neutral en
  cuatro direcciones; la cadencia añade espejo y balanceo sin mostrar ataques,
  de modo que el diseño de combate ya no se sustituye por el cuerpo genérico de
  `hero-vigilia.webp`. El modo avanzado conserva su fallback procedural hasta
  que se aprueben las hojas 6×4 definitivas.
- El motor incorpora un estado ATB opcional y migrable (`atbMode`/`atb`): el
  modo Turnos sigue siendo el predeterminado, Activo llena una barra por
  velocidad y respeta estados `haste`, `slow` y `stun`, sin registrar objetos
  mecánicos como combatientes.
- Regresión nueva: `tests/campaign-atb.cjs` cubre llenado, compromiso de acción,
  estados y restauración de guardados.

## 2026-11-27 · E2E — carga DOM lista antes de auditar errores

- La prueba de páginas de entrada usa `domcontentloaded` para `chapter.html` y
  deja que Phaser continúe su carga asíncrona; así el smoke test no confunde la
  precarga de escenas con un bloqueo de navegación.
- `pnpm test:e2e` ahora elige un puerto libre, inicia `scripts/serve.cjs` y
  libera el proceso al terminar, evitando el error EADDRINUSE de sesiones
  anteriores.
- Verificación de esta fase: `node --test tests/*.cjs` → 73/73; `pnpm
test:e2e` → 40/40 en los cuatro viewports configurados.

## 2026-11-27 · Sprites visibles en el creador

- Las seis tarjetas del modo simple ahora muestran las mismas tiras de combate
  aprobadas que se usan en la arena, con una animación breve de cuatro poses.
- La vista previa grande usa una sola pose del personaje seleccionado, sin capas
  geométricas de raza/género que oculten la silueta.
- Se añadió una prueba E2E para las tarjetas y la vista previa en escritorio,
  horizontal y móvil.

## 2026-11-26 · Sprites de combate de los seis protagonistas

- La hoja de poses aprobada se incorporó como seis tiras PNG transparentes en
  `dist/combat-heroes/`, con cuatro poses por personaje: Guardia, Explorador,
  Tejedor, Berserker, Sombra y Arcanista.
- La arena selecciona la tira por subclase fija; ya no usa una única hoja de
  espadachín para todos ni dibuja marcadores geométricos sobre el cuerpo.
- Se añadió una prueba E2E que pinta los seis sprites y captura una referencia
  visual. Se invalidó la caché de `battle-visuals.js` (`combat-heroes-1`).

## 2026-11-26 · Atlas de marcha, cerrojos y atmósfera

- La plaza y la exploración ya no reutilizan la hoja 2×2 de combate: cada protagonista obtiene
  una hoja 6×4 generada desde `hero-vigilia.webp`, con frente, laterales y espalda,
  ciclo de seis pasos y reposo animado. El equipo de subclase y los rasgos de raza
  quedan anclados a cada frame, sin triángulos ni cuadros de depuración.
- Se invalidó la caché del renderer visual (`playable-variants-1`) para que la versión
  publicada cargue el atlas nuevo en index, capítulo y creador.
- Los enemigos muestran cerrojos visibles (foco, soportes, ruedas y conducto) que
  desaparecen al resolver el mecanismo. Se añadió `Juramento gemelo`, el combo de
  Elara, con coste de PI y efecto real en el motor.
- La exploración incorpora un lavado de luz por zona, halos de faroles y partículas
  discretas actualizadas a intervalos acotados; se detienen con `prefers-reduced-motion`
  o cuando la pestaña no está visible.
- Se añadieron regresiones para la hoja de caminar, los cerrojos, el combo y la
  atmósfera. Verificación: 68 pruebas Node y 32 escenarios Playwright en verde.

## 2026-11-26 · Combate legible y primera decisión

- El primer encuentro ya no se resuelve con un clic: Eco incipiente, Centinela,
  Custodio y Guardián tienen más resistencia, sus mecanismos exponen o debilitan
  al enemigo y la victoria siempre requiere reducir sus PG a cero.
- El aviso de combate explica de forma persistente qué mecanismo debe resolverse
  contra el Guardián y el Eco; el texto técnico de variantes ya no aparece en los
  encuentros del bosque.
- La arena en horizontal conserva el escenario visible y convierte las acciones en
  una columna táctil desplazable, con botones de al menos 48 px y sin capas que
  intercepten los clics. También respeta `prefers-reduced-motion`.
- Las tiradas de combate con cierre automático se resuelven en 900 ms para reducir
  la espera sin ocultar el registro; se añadió una regresión de flujo para los seis
  protagonistas y sus controles.
- El renderer compartido usa equipo limpio anclado a la silueta (escudo, hacha,
  dagas, arco, bastón y brasas), sin trazos geométricos desprendidos que parecían
  cuadrados o triángulos durante el desplazamiento.
- Capturas responsive actualizadas en `artifacts/ux/after/` para 1280×720,
  844×390, 667×375 y 390×844.
- Verificación: 67 pruebas Node y 32 escenarios Playwright en verde.

## 2026-11-25 · Siluetas reforzadas y paso visible

- Guardia y Berserker ahora se leen como escudo frente a hacha; Sombra y Explorador como dagas frente a arco y carcaj. El equipo queda anclado al cuerpo y acompañado por un tratamiento de color de apoyo.
- La locomoción alterna solo las poses neutrales 0/3 de las hojas 2×2, con bob e inclinación suaves; nunca muestra preparación ni golpe al caminar.
- Se añadieron regresiones para filtros de subclase y el ciclo seguro de paso.

## 2026-11-25 · Siluetas jugables y música de Valdara

- Se retiraron los gráficos de depuración que dibujaban cuadros, runas y marcas separados del personaje; la variante del sprite es ahora la única fuente visual del protagonista.
- Guardia, Berserker, Sombra, Explorador, Arcanista y Tejedor conservan equipo físico distinto (escudo, hacha, dagas, arco, orbe rúnico y bastón de brasas) integrado al cuerpo y compartido entre creador, mapa y combate.
- El movimiento alterna inclinación, escala y bob de paso sobre la pose neutral, por lo que el personaje ya no se desliza rígido ni reutiliza cuadros de ataque.
- El puente selecciona la pista nueva de Valdara; se regeneraron plaza y exploración, se actualizó el manifiesto a `Resonancias II · pulso y ceniza` revisión 2 y se renovó el token de caché.
- Añadidas regresiones visuales para equipo de subclase, ausencia de paneles rectangulares, cadencia de paso y ruta musical del puente.

## 2026-11-25 · Pose neutral al caminar

- Las hojas 2×2 de combate quedan fijadas en el cuadro neutral durante la exploración; los cuadros de preparación, golpe y recuperación solo se usan dentro del combate.
- El paso conserva una oscilación mínima de transformación y el espejo izquierda/derecha, sin mostrar efectos de ataque ni marcas desprendidas.
- Al cambiar de variante se restablecen el cuadro, la distancia y el tiempo de reposo para evitar que una pose de combate quede arrastrada a la plaza.
- Añadidas regresiones para las cuatro direcciones, cuadros obsoletos y las cuatro resoluciones E2E.

## 2026-11-25 · Movimiento natural y siluetas limpias

- La exploración usa un delta de tiempo acotado y una única conversión de milisegundos a distancia; se eliminó el multiplicador que aceleraba el desplazamiento y el paso base quedó en 112 px/s (118 px/s en el puente).
- El acercamiento automático y los recorridos de escena conservan una cadencia suave, sin teletransportes cuando el navegador recupera una pestaña.
- Se desactivaron las capas antiguas de gráficos flotantes (triángulos, marcas y emblemas) en exploración; las diferencias de raza, clase y arquetipo permanecen en la variante de sprite anclada al personaje.
- Añadidas regresiones de delta, velocidad y ausencia de decoraciones desprendidas en `tests/locomotion-cadence.cjs` y `tests/exploration-locomotion.cjs`.

## 2026-11-25 · Protagonistas fijos del modo rápido

- El modo simple presenta seis protagonistas establecidos: Cael (Guardia), Eiren (Explorador), Soren (Tejedor), Kaira (Berserker), Vesper (Sombra) y Nimra (Arcanista).
- Cada elección conserva nombre, raza y presentación visual propios: Guardia, Explorador y Tejedor son masculinos; Berserker, Sombra y Arcanista son femeninos.
- Se retiraron los selectores de raza, género y nombre del modo simple para que la identidad elegida no pueda cambiarse durante la partida. La hoja avanzada sigue disponible para partidas antiguas y personalización D&D.
- El catálogo fijo se centralizó en `dist/character-data.js`; se añadió `tests/fixed-playables.cjs` y se actualizaron las pruebas E2E del creador.

## 2026-11-25 · Etiqueta de recursos del creador

- La tarjeta del modo simple solo muestra espacios de conjuro para personajes Mago; Guerrero y Pícaro ya no presentan un `0 espacios` engañoso.
- La comprobación E2E cubre el estado inicial y el caso Tejedor + Orco.

## 2026-11-25 · Recurso del Tejedor

- El Tejedor de ceniza conserva ahora un espacio de conjuro base, incluido cuando se elige la raza Orco; su Proyectil de ceniza y Armadura mágica no quedan bloqueados por una build recomendada que mostraba `0 espacios`.
- `character-rules.cjs` comprueba el recurso en todas las razas compatibles del Tejedor para evitar que el creador marque como válida una combinación sin su recurso principal.
- La regresión E2E del creador selecciona Tejedor + Orco y confirma que la tarjeta no vuelve a mostrar `0 espacios`.

## 2026-11-25 · Objetivos claros y siluetas de arquetipo

- Todos los combates muestran un selector táctil de objetivo; el enemigo elegido y sus PG actuales permanecen visibles, sin depender de acertar al sprite en la arena.
- Las seis subclases declaran equipo físico propio en el renderer compartido: escudo-capa, hacha de furia, capucha con dagas, arco de rastreo, bastón rúnico y manto de ceniza. La misma variante se usa en creador, exploración y combate; no se cambian los sprites de NPC.
- Maela, Ordan, Iria, Darien, Sereth, Tovin y Elara reconocen una vez la raza y clase elegidas; la marca se migra dentro de `flags` sin invalidar partidas antiguas.
- El creador ya no superpone el pie antiguo del retrato dinámico, mantiene dos columnas legibles para sus seis tarjetas, no corta las etiquetas del preview y evita repetir el verbo de cada técnica.
- Nuevas regresiones: `combat-target-picker.cjs`, `npc-identity-lines.cjs` y cobertura ampliada de `hero-visuals.cjs`, `simple-creator.cjs` y `static-report.cjs`.
- La verificación E2E comprueba también que `index.html`, `character.html` y `chapter.html` no emitan errores de consola en las cuatro resoluciones.
- «Juego nuevo» conserva una copia de las claves activas (`cenizas-new-game-backup`) antes de limpiar la sesión, por lo que iniciar otra campaña no destruye la anterior.
- `archetype-combat-matrix.cjs` resuelve el primer encuentro con Guardia, Berserker, Sombra, Explorador, Arcanista y Tejedor.

### Publicación

- La rama local `fix/locomotion` contiene el código y los commits de esta iteración. El push a GitHub requiere una sesión autenticada; el Site publicado es independiente y, después de subir cambios, hay que volver a publicar desde Sites sin crear otro Site.

## 2026-11-25 · Ritmo inicial y contrato de combate

- La llegada a la plaza se compactó en tres escenas, con «Saltar», avance por Enter/Espacio/toque y autoacercamiento con un límite de 5 s; la cinemática solo se ejecuta en la plaza y queda protegida por `try/catch`.
- Interactuar prioriza el NPC de misión cuando está cerca, los toques en NPCs activan acercamiento suave y las charlas de Nilo, Tessa y Bren terminan tras una segunda vuelta con texto distinto.
- El movimiento de exploración y el autoacercamiento son más ágiles; el marcador de misión y el destino visible se conservan.
- El creador simple mantiene su acción principal visible en las cuatro resoluciones, sin texto cortado ni desbordamiento, y el botón «Empezar la aventura» queda fijado en horizontal.
- Los seis arquetipos comparten ahora un contrato de nombre entre creador y combate: Provocar, Furia de ceniza, Finta de sombra, Marcar objetivo, Llama Arcana y Proyectil de ceniza. Las acciones deshabilitadas muestran el motivo (turno, PI, alcance o espacios).
- Se añadió Furia de ceniza al motor; la acción deja su rastro en el registro y el próximo golpe recibe el bono anunciado. La vida de creador, exploración y combate mantiene una única fórmula.
- «Resolver rápido» y «Cierre automático» evitan confirmaciones innecesarias; el tutorial inicial explica «¡BLOQUEA!», «Aislar foco» y PI, y el objetivo/PG restante permanece en la franja de combate.
- Se eliminaron nombres técnicos de variantes del registro y se añadieron pruebas de contrato de arquetipos, prioridad de interacción y E2E responsive/primer clic.
- La charla inicial de Elara ya no presenta respuestas únicas disfrazadas: puedes reservarte la carta o compartirla, y la confianza y el diálogo de la siguiente línea quedan guardados.

### Evidencia visual

- Capturas antes/después del creador: `artifacts/ux/before/` y `artifacts/ux/after/` en 1280×720, 844×390, 667×375 y 390×844.

## 2026-11-24 · Resonancias II — pulso y ceniza

- Se reemplazaron las 25 pistas de la edición anterior por una nueva mezcla original: cuerdas sostenidas, arpegios, ganchos de sintetizador, bajo y percusión con variaciones por sección.
- Los siete temas de combate (`battle`, `forest-battle`, `vigilia-battle`, `custodian`, `ash`, `finale` y `training-battle`) ahora tienen riffs, fills de tom y crashes de cierre para que cada encuentro tenga una identidad propia.
- El prólogo, la exploración, los espacios de vínculo y el epílogo recibieron la misma revisión de capas, sin muestras ni melodías de terceros.
- Se actualizó el manifiesto de procedencia a `Resonancias II · pulso y ceniza` y el token global de caché a `2026-11-music-refresh-1`, evitando que el navegador conserve la edición anterior.

### Validación musical

- `node tests/music.cjs`: 25 pistas estéreo decodificadas, con duración, headroom y crossfade válidos.
- `pnpm.cmd test`: todas las suites en verde.
- `pnpm.cmd lint`: limpio.

## 2026-11-24 · PR3 — locomoción diagonal y recuperación de pestaña

- Se centralizó la normalización de vectores para que teclado, joystick y movimiento guionado mantengan la misma velocidad cardinal; las diagonales ya no recorren `√2` veces más distancia.
- Se añadió `VisibilityGuard`: al ocultar o desenfocar la pestaña se detienen controles, animaciones y seguimiento; se descartan `game.loop.delta`/`elapsed` acumulados y se ignora exactamente el primer frame al volver.
- Se cubrieron cadencia diagonal/cardinal a 30/60/144 FPS, pausa de cinco segundos, recuperación sin desplazamiento fantasma, sin ráfaga de poses y con un único cambio de pose útil.
- Se reemplazó el fallback plano de d6/d8 por siluetas facetadas con volumen, pips y sombreado; el d20 conserva sus caras numeradas y la animación de caída.
- El carril de cinco dados de ataque queda en una sola fila acotada en horizontal; ya no intercepta `Tirar dados` en 667×375.
- Se aumentó el tamaño mínimo visible, se añadió brillo de material y easing de rebote; se evitó `backface-visibility` porque ocultaba las caras durante el giro.
- La matriz E2E completa pasó en las cuatro resoluciones (`20/20`) y el flujo de campaña aislado pasó (`8/8`) tras el ajuste.

### Antes → después

| Hallazgo               | Antes                                                                            | Después                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Movimiento diagonal    | Teclado y joystick podían recorrer más distancia que un movimiento cardinal.     | Ambos pasan por el mismo normalizador y conservan la velocidad cardinal.                        |
| Delta acumulado        | Una pestaña oculta podía entregar un delta grande al volver.                     | `VisibilityGuard` pone el delta/elapsed a cero y descarta el primer frame de recuperación.      |
| Animación al recuperar | El primer frame podía cambiar varias poses o pasos seguidos.                     | La transición no mueve ni cambia poses; el primer frame útil permite como máximo un cambio.     |
| Dados de combate       | d6/d8 se dibujaban como una figura plana y cinco dados podían envolver el botón. | Cada poliedro tiene una silueta 3D legible; el carril conserva una fila y el botón queda libre. |
| Giro de las caras      | El acabado 3D podía dejar las caras ocultas durante la rotación.                 | Las caras permanecen visibles, con brillo y rebote, respetando `prefers-reduced-motion`.        |

### Riesgos conocidos

- El runner HTTP de Playwright no puede abrir `127.0.0.1` en este entorno (`ERR_NETWORK_ACCESS_DENIED`/`ERR_CONNECTION_TIMED_OUT`); la cobertura determinista de locomoción sí corre en Node y la suite completa queda verde.
- La navegación desde una pestaña oculta depende de los eventos nativos `blur`, `focus` y `visibilitychange`; si un WebView no los emite, el límite de `Math.min(delta, 40)` sigue evitando saltos grandes, pero no puede detectar la suspensión anticipadamente.

### Validación PR3

- Regresión de `main` (`pnpm.cmd test`) ejecutada antes de cerrar la rama: todas las suites en verde; no se observan regresiones frente a la línea base.
- `pnpm.cmd test`: todas las suites en verde.
- `pnpm.cmd lint`: limpio.
- `node --check dist/locomotion.js dist/game.js dist/chapter.js`: limpio.
- `tests/locomotion-cadence.cjs`: diagonales dentro de 2% y recuperación de pestaña verificada.

## 2026-11-22 · Auditoría: estabilización y arreglos de identidad interinos

- **Elara en combate ya no es un clon del protagonista.** `combat.js` declara `look` para su unidad y `battle-visuals.js` la dibuja como `ally` con su propia hoja de poses. La hoja se restauró del historial (`dist/combat-elara.png`, eliminada en `7aefb3e` por no tener referencias) como `dist/elara-combat.webp`; los combates ya guardados sin `look` también se resuelven por `id`. Pruebas: `tests/battle-look.cjs`.
- **Locomoción de hojas de pose.** Las hojas de héroe 2×2 son poses de combate orientadas a la derecha; `locomotion.js` ya no cicla poses de tajo al caminar, voltea el sprite al ir a la izquierda y descansa en el fotograma neutro. Las hojas 4×4 (Elara) no cambian. Pruebas: `tests/locomotion-pose-sheet.cjs`.
- La etiqueta del turno automático de Elara muestra `ALIADA (IA)` en lugar de `TU TURNO`.
- Se retiró de `chapter.html` un texto de desarrollo visible al jugador.
- `tests/e2e/campaign.spec.cjs` usa el creador en modo simple (`#simple-*`, `data-simple-archetype`) y se añadió un test del modo avanzado.
- Pendiente (requiere arte): hojas de caminata de cuatro direcciones, capas por raza y subclase, y unificar las tres rutas de render del héroe.

## 2026-11-19 · Poda final de estilos y sprites no usados

- Se eliminaron `hero-sprites.png`, `hero-walk-v2.webp`, `combat-elara.png` y `enemy-sprite-sheet.png`: no tenían una ruta de ejecución activa.
- Se retiraron las reglas CSS heredadas de tablero, duelo y movimiento (`#board`, `.cell`, `.unit`, `#duel` y controles asociados) de las superficies de juego actuales; el laboratorio `training.html` conserva su tablero aislado.
- Las previsualizaciones y marcadores del mapa usan la identidad vigente o `traveler-portrait.png`; se conserva `hero-vigilia.webp` porque todavía alimenta la previsualización de la capa equipada.
- `tests/legacy-assets.cjs` ahora bloquea el regreso de esos archivos y selectores legacy.

## 2026-11-19 · Limpieza de recursos legacy

- Se retiró `battle-renders.html`, un prototipo visual que ya no participa en ninguna ruta del juego.
- Se eliminaron duplicados PNG/WebP y retratos de raza sin género que no tienen referencias en el runtime; las versiones comprimidas y los sprites de enemigos conectados se conservan.
- Se añadió `tests/legacy-assets.cjs` para impedir que vuelvan a entrar prototipos o recursos huérfanos.
- Se conserva `training.html` porque sigue siendo la ruta de práctica independiente enlazada desde la música y el fallback del creador.

## 2026-11-19 · RSI — correcciones de motor, narrativa y pruebas de regresión

- FIX-1: `enemyTurn()` ya no duplica golpes ni daña durante la apertura; se cubren Ash, Eco y Custodio con turnos anunciados.
- FIX-2/FIX-3: el archivo se resuelve con sus tres fuentes obligatorias, el registro de Mara es opcional y la relación queda como «hija de Sereth».
- FIX-4/FIX-5: el Guardián de ceniza exige soportes para recomponerse, pero gana al cerrar ambos; las reducciones temporales de CA se restauran al ciclo siguiente.
- FIX-6/FIX-7/FIX-8: datos defensivos sin `character-data.js`, ocho verbos raciales únicos y secreto racial del monasterio separado de la inscripción.
- TAREA 2/3/5/11/12: técnicas con efectos diferidos verificables, verbos de clase explorables, promesa racial en el creador, combate de prueba sin consecuencias, campanas y pared de nombres, y veinte variantes enemigas conectadas.
- Se añadieron diez suites RSI focalizadas y `scripts/rsi-audit.cjs`; la suite completa queda en 49/49 y la auditoría estática no detecta `TODO`, `FIXME`, `catch` vacío ni duplicados conocidos.

### Validación RSI

- `node --test tests/*.cjs`: 49/49 pasados.
- `node --check dist/*.js`: sin errores.
- `node scripts/rsi-audit.cjs`: limpio.
- Playwright/E2E no se ejecutó en este entorno porque no están disponibles `npm` ni `node_modules`; queda documentado en `REPORT.md`.

## 2026-11-19 · Fase 5 — identidad fijada y silueta jugable limpia

- Tras guardar un personaje válido, la partida fija raza, clase, subclase, género/presentación y nombre. La hoja que se abre desde la exploración usa `mode=view`, desactiva los controles y explica que es solo de consulta; «Juego nuevo» sigue creando una identidad nueva explícitamente.
- Los guardados antiguos incompletos no se bloquean: se abren en el creador para completar/migrar la identidad, sin sobrescribirlos en silencio.
- Exploración y vista de combate dejan de pintar los cuadrados, cruces y triángulos de depuración sobre el héroe. Se conserva el sprite de clase y las variantes generadas de raza, género y subclase (orejas, barba, escala, paleta y arma física).
- Las marcas de subclase en el sprite generado se redujeron a equipo legible (escudo, hacha, daga, brújula, bastón y foco), manteniendo la diferenciación sin overlays flotantes.

### Validación

- `node --test tests/*.cjs`: 39/39 pasados.
- `node --check dist/app.js dist/game.js dist/chapter.js dist/hero-visuals.js`: sin errores.
- `tests/character-lock.cjs` cubre bloqueo de identidad, modo consulta y reparación de guardados antiguos incompletos.

## 2026-11-19 · Fase 4 — creador simple y modo avanzado

- El creador abre ahora en modo simple con seis arquetipos jugables, tarjetas con retrato y sprite de combate, nombre obligatorio, tres sugerencias opcionales, género/presentación, raza compatible y una vista previa compartida con exploración y combate.
- `Personalizar (avanzado)` conserva las cuatro pestañas D&D 3.5. El cambio entre modos no pierde nombre ni elecciones; los guardados antiguos se abren en avanzado y los nuevos persisten `creatorMode`.
- Las builds recomendadas asignan automáticamente atributos, habilidades, dotes y equipo de nivel 1. El modo avanzado avisa de INT insuficiente para conjuros, atributo clave bajo, puntos sin gastar y ranuras de dote vacías, con corrección automática o continuación explícita.
- El modo simple limita la raza a las opciones compatibles de cada arquetipo y tiene una composición compacta específica para móvil horizontal. La matriz de arte y los marcadores pendientes están en `ART_ASSET_MATRIX.md`.
- El texto del creador mantiene el alcance actual: 4 actos y 14 zonas.

### Validación

- `node --test tests/*.cjs`: 38/38 pasados.
- `node --check dist/app.js`: sin errores.
- Playwright está declarado en `package.json`, pero no está instalado en este entorno; las pruebas E2E quedaron actualizadas y pendientes de ejecución con `npm install` y los navegadores de Playwright.

## 2026-11-19 · Fase 3 — timing, telegráficos y sonido de combate

- La animación de ataque tiene una ventana opcional de timing (corta, estándar o amplia), resolución única y bloqueo mientras la escena está ocupada.
- Los ataques enemigos muestran un telegráfico sobre el actor; se mantienen los números flotantes, la pausa de impacto y el temblor de cámara.
- Se añadió `combat-sfx.js` con señales procedurales para golpe, crítico, fallo, bloqueo, timing y telegráfico, además de un volumen de efectos independiente.
- La preferencia de cierre automático de tiradas parte activada y puede cambiarse desde el panel de combate.

### Validación

- `node --test tests/*.cjs`: 38/38 pasados.
- `node --check` sobre los módulos de combate modificados: sin errores.

## 2026-11-19 · Fase 1 — combate accesible y recursos ligeros

- Elara declara sus tres disciplinas de apoyo, así que Guerrero, Pícaro y Mago conservan técnicas combinadas alcanzables; se añadió `Provocar` (1 PI, −2 CA) como verbo propio del Guerrero.
- La arena anuncia `TU TURNO`, `ENEMIGO` o fin de encuentro; las previsualizaciones del mapa usan la etiqueta legible `ENEMIGO VISIBLE` en lugar del marcador geométrico de depuración.
- El carril de acciones en horizontal móvil tiene cabecera compacta, controles táctiles de 46 px, scroll real y una indicación visible para descubrir todas las acciones sin tapar la arena.
- Los retratos raciales y las escenas de producción se sirven como WebP; se retiraron los PNG duplicados y `scenes/plaza.png`. El tamaño de `dist/` baja a aproximadamente 112 MiB.
- El texto del creador describe la campaña real (4 actos y 14 zonas), y las pruebas cubren las técnicas disponibles con aliados reales, el nuevo verbo y la migración de assets.

### Validación

- `node --test tests/*.cjs`: 37/37 pasados.
- `node --check` sobre los módulos modificados: sin errores.

## 2026-11-19 · Fase 2 — grupo y técnicas con progreso

- El combate lateral admite hasta dos aliados además del protagonista. Elara, Ordan, Iria y Darien tienen perfiles de clase propios; el menú de grupo limita la selección y conserva sus PG.
- Los aliados usan el sprite de su clase en la arena, no el sprite genérico del enemigo. La tira de técnicas muestra coste, requisitos implícitos y descripción legible.
- `Provocar` está disponible desde el inicio; Filo Umbrío, Llama Arcana y Sombra Doble se desbloquean por vínculos narrativos antes de aparecer en el menú.
- Se añadió el selector de ritmo Turnos/Activo a las preferencias de combate y se guardó la elección sin alterar el modo D&D por defecto.

### Validación

- La suite de Node sigue en 37/37; cubre selección de dos aliados, técnicas bloqueadas por aprendizaje y técnicas habilitadas por las clases reales del grupo.

## 2026-11-18 · Fase 5 — combate activo y continuidad narrativa

- Se añadió defensa activa: cada descarga enemiga abre una ventana temporal bloqueable, con resolución única, reducción de daño y PI persistente (máximo 5).
- Se añadieron Filo Umbrío, Llama Arcana y Sombra Doble; requieren clases presentes en el grupo, consumen PI y dejan registro en el guardado.
- Se añadieron verbos de clase/raza en la creación y secretos raciales con ocho lecturas distintas, además del registro de defunción de Mara.
- Se incorporaron veinte variantes de enemigos con sprites existentes conectados a estadísticas y comportamiento visual propios.
- Se amplió el prólogo de la campaña: pregunta recurrente, motivación del Coro, motivo de la campana, entrada al Umbral y epílogos según la respuesta del jugador.
- La arena del Umbral muestra los nombres que el Coro intenta borrar; el combate sigue siendo lateral, por turnos y sin tablero.
- Se añadió `STORY_AUDIT.md`, y `REFERENCES.md`/`CREDITS.md` documentan las referencias externas sin vendorizar código.

### Validación de esta fase

- `node --test tests/*.cjs`: 37 archivos, 37 pasados.
- `node --check` sobre los módulos JavaScript modificados: sin errores.
- `npm test` y `npm run lint` no se pudieron ejecutar en este entorno porque no hay `npm`/`node_modules`; el equivalente directo con Node sí pasó.

## 2026-11-18 · Variantes jugables visibles

- Se corrigió el flujo que siempre mostraba el `traveler` humano: mapa y capítulo cargan las cuatro hojas de sprites de clase, incluida la variante Tejedor de ceniza.
- La selección guardada se resuelve con un perfil visual único en `dist/hero-visuals.js`; raza, género y subclase cambian escala, rasgos de silueta, accesorio y emblema.
- El renderer lateral usa la misma clase canónica que el creador, por lo que una maga elfa ya no aparece como un guerrero humano al entrar en combate.
- Se añadió una prueba automática de las 144 combinaciones de raza, subclase y género y se conservaron los 36 tests existentes en verde.

## 2026-11-18 · Fase 4

- Se añadió una tira de orden de turnos accesible en la cabecera de la arena lateral, con estado actual y unidades derrotadas.
- El orden se desplaza horizontalmente en pantallas estrechas sin recuperar el tablero ni sus controles.
- Las comprobaciones opcionales cubren diez habilidades en doce rutas (cerraduras, sigilo, arcano, trepar, información, intención, escritura, concentración, intimidación y mecanismos) sin alterar las rutas principales.

## 2026-11-18 · Fase 3

- Escenas y mapas convertidos a WebP sin retirar los originales que todavía usa el compositor del prólogo.
- `chapter.js` precarga únicamente la zona actual y el siguiente destino; las demás escenas se solicitan al viajar.
- Se centralizó la versión de caché en `dist/assets.js` y se aplicó a música y fuentes de la banda sonora.
- Los sprites de exploración, NPC y encuentros tienen variantes WebP para que la carga estimada del capítulo quede por debajo de 15 MiB.
- Se añadió `dist/favicon.ico` y el servidor de pruebas reconoce WebP, MP4, MP3 e ICO.
- Se retiraron ocho assets huérfanos verificados: siete retratos raciales genéricos y `scenes/plaza.png`.
- El panel lateral de combate en horizontal mantiene todas las acciones visibles con objetivos táctiles de 48 px; la arena sigue siendo lateral y sin tablero.
- Se capturaron smoke tests de Playwright en 1280×720, 844×390, 667×375 y 390×844 sin errores de consola ni desbordamiento horizontal.

### Pendiente

- La conversión de audio a formatos comprimidos adicionales y una barra de progreso por escena requieren una decisión sobre el presupuesto de calidad/latencia.
- Las variantes visuales de clase/subclase siguen usando las capas y paletas existentes; el arte original de cada variante queda marcado en la auditoría de identidad.
- La migración completa a tilemaps de Tiled, iluminación dinámica de Phaser y un sistema de partículas/parallax por zona queda fuera de esta iteración; las 14 rutas actuales se conservan sin cambiar el lore.
- La música adaptativa por capas y el ajuste estadístico basado en telemetría necesitan una sesión de balance aprobada; la ruta de ataques y la ruta de mecanismos ya son jugables y están cubiertas por regresión.
- La especificación E2E de Playwright quedó incluida en `tests/e2e/campaign.spec.cjs`; su ejecución requiere instalar las dependencias de `package.json` y el navegador de Playwright en el equipo que publique.

## 2026-11-18 · Fase 2

- Razas, clases, subclases, géneros y modificadores se centralizaron en `dist/character-data.js`.
- Se añadieron efectos mecánicos de Guardia, Berserker, Sombra, Explorador, Arcanista y Tejedor.
- Exploración y combate seleccionan el sprite base según clase y Tejedor; raza, tamaño y género aplican escala/paleta de presentación.
- La matriz automática cubre 144 combinaciones jugables.
- Los modificadores de habilidad se leen desde el mismo módulo que usa la hoja y el combate; se retiraron de las descripciones los rasgos raciales sin implementación efectiva.

## 2026-11-18 · Fase 1

- Se estabilizó la migración de guardados, la cinematica de plaza y el combate lateral por turnos.
- Se actualizaron las pruebas de `battle-scene.js`, incluida la garantía de resolución única y el bloqueo durante una animación.
- Se exigió nombre de personaje y se corrigieron etiquetas accesibles del creador y del mapa.

## 2026-11-18 · Variantes de sprites jugables

- Generación determinista de un sprite por combinación de clase, raza, género y subclase (144 variantes), reutilizando las hojas pixel existentes.
- Las variantes se generan como texturas Phaser en tiempo de ejecución para exploración y como accesorios/siluetas visibles en la identidad y combate.
- Razas con silueta reconocible (orejas élficas, barba enana, gorro gnomo, colmillos orcos, escala Pequeña) y equipo de subclase distinguible.
- La prueba visual ahora exige 144 claves de sprite únicas.
