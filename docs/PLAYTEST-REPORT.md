# Informe de playtest · quinta intervención

Fecha: 2 de diciembre de 2026  
Rama: `fix/locomotion-gameplay-orchestral`  
Base verificada: `59da08e`

## Validación artística y preparación de integración

La quinta intervención corrige el mapa físico de orientación y añade evidencia tomada del
juego real. La cuarta intervención añade una audición A/B/C y no cambia la música de producción.
El panel del juego conserva «Producción actual» por defecto; «Demo orquestal calibrada» es
un opt-in local con fallback a producción. La auditoría de locomoción conserva 28 capturas,
siete clips técnicos y siete clips del juego real (seis protagonistas y Elara visible),
además de una matriz por personaje y dirección; los estados de carrera, esquiva,
retroceso, objeto y celebración siguen pendientes de arte físico aprobado.

Este informe separa evidencia funcional reproducible de observaciones
subjetivas. No se declara una prueba de teléfono físico ni una aprobación
artística por haber ejecutado Chromium headless.

## Evidencia ejecutada

| Escenario | Método | Resultado | Evidencia |
| --- | --- | --- | --- |
| Inicio, creador y llegada a plaza | Playwright UI | 48/48 en 1280×720, 844×390, 667×375 y 390×844 | `playwright-report/`, `tests/e2e/campaign.spec.cjs` |
| Seis arquetipos en combate | matriz determinista del motor | Los seis vencen con ataques básicos en ≤6 rondas | `tests/archetype-combat-matrix.cjs`, `tests/active-combat.cjs` |
| Controles y verbos de clase | Node + contrato de UI | Guardia, Explorador, Tejedor, Berserker, Sombra y Arcanista exponen su verbo | `tests/class-action-contract.cjs` |
| Retrato/hoja de combate | Playwright | Seis hojas de combate distintas y no transparentes | `tests/e2e/combat-hero-sprites.spec.cjs` |
| Marcha | herramienta de revisión | 28 combinaciones capturadas sin errores de consola | `artifacts/locomotion-review/summary.json` |
| Locomoción real | `chapter.html` + Chromium con vídeo | 7 clips, 23,64–24,28 s, 10 pasos por clip, 0 errores de consola | `artifacts/locomotion-gameplay/manifest.json` |
| Orientación física | Node + comparación RGBA | 7 perfiles, filas y `flipX` explícitos; 0 doble espejado | `tests/hero-orientation.cjs`, `dist/hero-atlas.json` |
| Transparencia de Nimra | Chromium + cuatro fondos | RGBA, efectos legítimos conservados, sin rectángulo opaco | `artifacts/nimra-transparency-review.png` |
| Audio A/B/C | Playwright + FFmpeg | Nueve archivos reales, tres demos nuevas de 2–3 minutos, tres mezclas calibradas y sin reproducción simultánea | `artifacts/audio-review.png`, `artifacts/audio-demos/source/*-metrics.json`, `artifacts/audio-demos/alternatives/*-metrics.json` |
| Rendimiento | Chromium headless, 5 s por vista | Cinco viewports, memoria observada y 0 errores de consola | `docs/PERFORMANCE-BASELINE.md` |

## Exploración

### Funcional

- Teclado, joystick, diagonales normalizadas, colisiones, cámara, seguimiento
  de Elara, NPC errantes y prioridad de misión tienen regresiones verdes.
- El atlas corregido usa seis celdas físicas por dirección; el índice se deriva
  de la distancia recorrida y los pasos se emiten solo en contactos declarados.
- La transición exploración → combate y el retorno a historia tienen cobertura
  E2E; no se modificaron claves de guardado.

### Calidad percibida pendiente

La captura cuadro a cuadro permite inspeccionar anatomía, pivote y apoyos, pero
la aprobación de “se siente como caminar” sigue siendo una decisión artística.
La herramienta muestra claro, oscuro y plaza; los clips WebM recorren las cuatro
direcciones. No se ha probado todavía en un teléfono físico ni con un jugador
externo.

## Combate

### Funcional

- La matriz del motor confirma que los seis arquetipos pueden completar el
  encuentro inicial; la prueba UI confirma objetivo visible, dados, defensa y
  retorno al capítulo.
- El combate sigue siendo lateral, por turnos y sin tablero. Las acciones de
  clase quedan cubiertas por el contrato de nombres y costes.

### Mediciones que faltan antes de aprobar ritmo

No se inventan cifras de rondas, modales por acción, daño recibido o tiempo de
victoria para seis sesiones manuales. La suite actual comprueba estados y
resultados, pero no registra esas métricas por arquetipo. El siguiente pase debe
capturarlas con un jugador o una sesión visible y anexar el registro, sin
alterar el balance solo para mejorar la tabla.

## Progresión y navegación

Las regresiones cubren bosque, monasterio, Umbral, guardado/recarga, colisiones,
umbrales y continuidad. No se ejecutó una partida narrativa manual completa
hasta el epílogo en un dispositivo físico; la cobertura automatizada no se
presenta como evaluación subjetiva de diversión ni sustituye una lectura de
ritmo por una persona.

## Rendimiento y entorno

- `pnpm test:e2e`: 48/48; el `EPERM` histórico no se reprodujo. Ver
  `docs/EPERM-REPORT.md`.
- `node --test tests/*.cjs`: 85/85 tras añadir las pruebas de orientación y transparencia.
- La medición de 5 s es Chromium headless en este equipo. No equivale a
  emulación móvil ni a un teléfono de gama media; la memoria se obtuvo de
  `performance.memory` cuando estuvo disponible.

## Hallazgos y estado

| Hallazgo | Impacto | Severidad | Recomendación | Estado |
| --- | --- | --- | --- | --- |
| Carrera, retroceso, esquiva, objeto y celebración no tienen hojas físicas | variedad visual limitada | media | producir las hojas según `docs/LOCOMOTION-ART-PROMPTS.md` y aprobarlas | pendiente de arte |
| El renderizador SFZ/build C++ sigue bloqueado | no impide comparar las demos FluidSynth actuales, pero limita articulaciones avanzadas | baja | conservar la ruta SFZ como mejora futura | técnico pendiente |
| No hay medición en teléfono físico | no permite prometer FPS móvil | media | repetir la misma matriz en un dispositivo real | pendiente de validación |
| No existe un registro visible por arquetipo de modales/daño/tiempo | dificulta aprobar el ritmo de combate | media | añadir captura de sesión visible antes del balance | pendiente de instrumentación |

Las evaluaciones subjetivas —diversión, naturalidad final de la marcha y calidad
musical— permanecen separadas y requieren aprobación humana.
