# Audio y defensa activa experimentales

## Audio

`artifacts/audio-demos/combat-tactical/` contiene dos composiciones originales
generadas por `scripts/compose-combat-previews.cjs`: `boss-preview` (2:30) y
`victory-preview` (0:11). Se entregan en MP3/OGG con manifiesto y métricas. No se
añaden a `dist/music/sources.json`, no se reproducen desde el capítulo y no
reemplazan ninguna pista de producción.

## Defensa

La ventana existente sigue siendo la opción normal. El laboratorio puede solicitar
`profile: 'perfect'`, que conserva la misma ventana táctil/teclado, reduce un 60 %
el daño y devuelve una bonificación moderada de +1 al siguiente ataque. La
resolución continúa siendo de una sola pulsación; el guardado y la arena publicada
usan el perfil normal.

La ruta tradicional de turno sigue siendo válida: no es obligatorio acertar una
ventana para completar un encuentro.
