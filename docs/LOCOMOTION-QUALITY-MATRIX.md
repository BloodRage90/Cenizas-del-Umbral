# Matriz de calidad de locomoción

Revisión técnica de la hoja que usa el runtime, realizada el 2 de diciembre de 2026.
La evidencia visual completa está en `artifacts/locomotion-review/`, los clips técnicos
en `artifacts/locomotion-videos/` y los clips tomados del juego real en
`artifacts/locomotion-gameplay/`. «OK técnico» significa que la hoja carga, conserva su
pivote, recorre los pasos activos y no presenta capas de diagnóstico; no equivale todavía
a aprobación artística de nuevas poses.

| Personaje | Frente | Izquierda | Derecha | Espalda | Pivote / capas | Observación artística pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| Cael · Guardia del puente | OK técnico | OK técnico | OK técnico | OK técnico | OK | Carrera, retroceso, esquiva, objeto y celebración requieren arte propio. |
| Eiren · Explorador | OK técnico | OK técnico | OK técnico | OK técnico | OK | Arco y capa se mantienen; faltan carrera, retroceso, esquiva, objeto y celebración. |
| Soren · Tejedor de ceniza | OK técnico | OK técnico | OK técnico | OK técnico | OK | Brasas integradas en la hoja; faltan estados mágicos y de guardia definitivos. |
| Kaira · Berserker de ceniza | OK técnico | OK técnico | OK técnico | OK técnico | OK | Hacha y manto propios; faltan carrera, retroceso, esquiva, objeto, celebración y guardia. |
| Vesper · Sombra | OK técnico | OK técnico | OK técnico | OK técnico | OK | Capucha y dos dagas propios; faltan carrera, retroceso, esquiva, objeto y celebración. |
| Nimra · Arcanista | OK técnico | OK técnico | OK técnico | OK técnico | OK | Bastón y orbes propios; falta movimiento mágico, carrera, retroceso, esquiva, objeto y celebración. |
| Elara · NPC | OK técnico | OK técnico | OK técnico | OK técnico | OK | Hoja propia 4×4; no se reutiliza el sprite del protagonista. |

## Mapa físico de orientación

La orientación ya no se infiere por el nombre de la fila ni por un espejado global.
`dist/hero-atlas.json` es la fuente compartida por el runtime, el revisor y el capturador.
Los cuatro personajes cuyas hojas tienen dos filas laterales derechas usan un único
`flipX` explícito para la dirección izquierda; guardia, sombra y Elara tienen filas
físicas izquierda/derecha y no se espejan.

| Personaje | Frente | Izquierda | Derecha | Espalda | Espejo permitido |
| --- | --- | --- | --- | --- | --- |
| Cael · Guardia | fila 0 | fila 1 física izquierda | fila 2 física derecha | fila 3 | ninguno |
| Eiren · Explorador | fila 0 | fila 1 física derecha + `flipX` | fila 2 física derecha | fila 3 | izquierda |
| Soren · Tejedor | fila 0 | fila 1 física derecha + `flipX` | fila 2 física derecha | fila 3 | izquierda |
| Kaira · Berserker | fila 0 | fila 1 física derecha + `flipX` | fila 2 física derecha | fila 3 | izquierda |
| Vesper · Sombra | fila 0 | fila 1 física izquierda | fila 2 física derecha | fila 3 | ninguno |
| Nimra · Arcanista | fila 0 | fila 1 física derecha + `flipX` | fila 2 física derecha | fila 3 | izquierda |
| Elara · NPC | fila 0 | fila 1 física izquierda | fila 2 física derecha | fila 3 | ninguno |

Cada dirección declara `activeFrames: [1,2,3,4]` y contactos de pie `[1,3]`. El
capturador aplica el espejo una sola vez y el test `tests/hero-orientation.cjs` comprueba
que no vuelva a aparecer el patrón de doble inversión.

## Clips del juego real

`scripts/capture-locomotion-gameplay.cjs` grabó `chapter.html` en Valdara (1280×720),
con cámara y HUD reales, no el visor de hojas. Los siete clips duran entre 23,64 y
24,28 segundos, registran cero errores de consola y recorren: reposo, izquierda,
derecha, frente, espalda, diagonal, giro, obstáculo, parada y reanudación.

| Clip | Rol | Duración (s) | Viewport | Consola |
| --- | --- | ---: | --- | --- |
| `guardia-gameplay.webm` | jugable | 24,04 | 1280×720 | 0 |
| `explorador-gameplay.webm` | jugable | 23,88 | 1280×720 | 0 |
| `tejedor-gameplay.webm` | jugable | 23,64 | 1280×720 | 0 |
| `berserker-gameplay.webm` | jugable | 23,76 | 1280×720 | 0 |
| `sombra-gameplay.webm` | jugable | 23,80 | 1280×720 | 0 |
| `arcanista-gameplay.webm` | jugable | 23,64 | 1280×720 | 0 |
| `elara-gameplay.webm` | acompañante visible | 24,28 | 1280×720 | 0 |

La captura usa el mismo paso de movimiento de `chapter.html`; no se alteró la velocidad
solo para fabricar el vídeo. La validación de FPS en un teléfono físico sigue pendiente.

## Reglas de aprobación

- Las cuatro direcciones deben conservar el anclaje `(128,236)` y transparencia RGBA.
- El protagonista mantiene su silueta y equipo entre exploración, revisión y transición a combate.
- Ningún NPC se sustituye por el protagonista ni por una recolorización del protagonista.
- Las poses nuevas se incorporan solo cuando exista una hoja física aprobada y una prueba que
  la registre en el manifiesto.
