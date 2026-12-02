# Auditoría de locomoción

Fecha: 2026-12-02
Rama: `fix/locomotion-gameplay-orchestral`

## Hallazgos reproducidos

La causa del recorte y de la sensación de deslizamiento no era un único bug de
velocidad: el runtime dividía seis columnas físicas en cinco columnas virtuales.
La corrección de la fase anterior hace que `dist/hero-atlas.json` sea la fuente
de verdad y que los seis atlas de exploración se recorten como 6×4, con celdas
enteras de 256×256.

Las hojas verificadas tienen cuatro filas direccionales en este orden: frente,
izquierda, derecha y espalda. Cada fila conserva seis poses de paso y el pivote
`(128,236)`. El motor nunca usa una pose de combate (`strike`, `hurt` o `down`)
para caminar.

## Ritmo medido

- Velocidad de exploración usada por las escenas: 118 px/s.
- Distancia de avance por pose: 14 px.
- Cadencia resultante: aproximadamente 8,4 cambios de pose por segundo, dentro
  del objetivo de 8–12 fps para una caminata legible.
- El índice se deriva de la distancia realmente recorrida, no del número de
  frames del navegador. Un frame largo se limita a 32 ms y no produce
  teletransporte ni ráfaga de pasos.
- Al detenerse, el personaje vuelve a la celda de reposo y conserva su último
  sentido horizontal. Las diagonales se normalizan a la misma distancia que un
  movimiento cardinal.

## Controles y cámara

Teclado, joystick y acercamientos programados pasan por `CenizasLocomotion` y
por la colisión de la escena. La cámara sigue al protagonista y el marcador de
destino se oculta al iniciar el desplazamiento. El acercamiento automático se
mantiene acotado; no cambia reglas de combate ni la identidad de los NPC.

## Verificación

- `tests/hero-atlas-integrity.cjs`: dimensiones divisibles, celdas no vacías y
  canal alfa RGBA para combate y exploración de los seis protagonistas.
- `tests/locomotion-cadence.cjs`: cadencia estable, límites de frame, diagonales,
  recuperación de pestaña, alternancia de poses aprobadas y contactos de pie sin
  pasos falsos al volver a reposo.
- `tests/locomotion-pose-sheet.cjs`: cuatro direcciones, reposo y espejo sin
  filtrar poses de ataque.
- Playwright directo: 48/48 en 1280×720, 844×390, 667×375 y 390×844.

Los pasos de piedra, hierba y madera se disparan desde `walkContact`, una señal
que solo se activa cuando la pose cambia durante movimiento y alcanza un cuadro
de apoyo. El reposo puede cambiar de celda sin emitir sonido.

## Pendiente de arte

La corrección no inventa carrera, esquiva, retroceso ni celebración. Esas poses
se mantienen como huecos explícitos en `docs/LOCOMOTION-ART-GAPS.md` y no se
simulan con triángulos, tintes, rotación de la hoja o el sprite de un NPC.
