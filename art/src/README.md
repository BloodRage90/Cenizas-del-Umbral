# Fuentes de arte de protagonistas

Esta carpeta contiene las fuentes canónicas del pipeline de atlas para Cael,
Eiren, Soren, Kaira, Vesper y Nimra. Todas las hojas actuales son PNG RGBA de
1536×1024 px, con cuadrícula de 6 columnas × 4 filas y celdas nominales de
256×256 px.

- `combat.png`: 24 poses de combate por personaje (sin ciclo de carrera).
- `walk.png`: exploración, 4 filas (frente, izquierda, derecha, espalda) × 6 pasos.
- `walk-v2.png`: segunda versión de caminar, solo para Cael y Eiren; la hoja
  elegida debe quedar documentada por un criterio medible.

La ingesta debe recortar por componentes conectados, alinear el pivote de los
pies y generar celdas de salida de 256×256. No se deben retocar ni redibujar
estas fuentes: toda limpieza se reproduce mediante scripts y mantiene los
archivos originales intactos.

Mientras la hoja de aprobación no esté aceptada, no se añaden fuentes
inventadas ni se sobrescribe `dist/`; las hojas funcionales existentes viven en
`dist/combat-heroes/` y el manifiesto conserva el marcador
`PLACEHOLDER_ART_PENDING_APPROVAL`.
