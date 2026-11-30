# Gaps de arte y próximos pases

Estado: `APPROVED_ART_INTEGRATED` · rama `art/integrate-sheets`

La hoja de aprobación fue aceptada. Esta lista ya no bloquea el arte base:
describe únicamente poses adicionales que todavía no existen en las fuentes.

La ingesta provisional conserva las fuentes originales y evita inventar poses.
La lista siguiente describe lo que aún no debe simularse con tintes, vectores,
rotaciones o el sprite del protagonista usado como NPC.

## Poses que faltan o requieren revisión

| Protagonista | Pendiente | Tratamiento provisional |
| --- | --- | --- |
| Cael | carrera propia, retroceso, objeto, esquiva, celebración | ciclo caminar 2–5 a mayor FPS; golpe/retroceso con el mismo ciclo invertido; técnica desde `pose-map/guardia.json` |
| Eiren | carrera propia, retroceso, objeto, esquiva, celebración, confirmar hoja `walk-v2` | se usa `walk-v2` por mejor dirección IoU/pivote; marcar objetivo y arco salen de poses existentes |
| Soren | carrera propia, retroceso, objeto, esquiva, celebración, guardia | preparar + sacudida de código; conservar brasas como `fx_baked` para no duplicarlas |
| Kaira | carrera propia, retroceso, objeto, esquiva, celebración, guardia | ciclo de caminar y preparar; no recolorear a Cael |
| Vesper | carrera propia, retroceso, objeto, esquiva, celebración | ciclo corto de caminar; técnica usa las dos dagas de su hoja |
| Nimra | caminar con más movimiento, direcciones faltantes, retroceso, objeto, esquiva, celebración | caminar provisional con `walk.png`; separar efectos mágicos en una pasada posterior |

## Efectos horneados

Las tiras de combate contienen estelas, orbes o destellos en varias celdas.
`art/provisional/hero-atlas.json` declara `fx_baked.combat: true` para los seis
protagonistas y `fx_baked.walk: false`. El motor no debe añadir otro efecto
equivalente hasta que se revise cada ancla.

## Decisiones aprobadas y registradas

1. Se acepta la elección de `walk.png`/`walk-v2.png` de Cael y Eiren. La
   selección usa IoU de dirección, varianza del pivote y cierre del ciclo; no
   cambia la identidad del personaje.
2. Se acepta la escala relativa: Vesper queda aproximadamente al 75 % de Cael;
   Kaira y Soren conservan una silueta más alta y robusta; Nimra queda pequeña.
3. Se acepta que Cael y Eiren compartan rasgos faciales y peinado castaño; se
   distinguen por capa y equipo.
4. Se acepta que los efectos mágicos de Soren y Nimra sigan horneados en estas
   hojas; una futura capa separada queda como mejora opcional.

## Plantillas de prompt para una futura ampliación

Si se aprueba generar las poses faltantes, cada prompt debe anclar la hoja del
propio personaje y conservar la celda de 256×256, pivote `(128,236)`, contorno
oscuro de 2 px y paleta existente:

> Usa `art/src/<id>/combat.png` y `art/src/<id>/walk.png` como ancla exacta de
> identidad. Añade únicamente la pose `<pose>` para `<nombre>`, con el mismo
> rostro, pelo, ropa, arma, proporción, escala y paleta. Fondo transparente,
> sin texto, sin UI, sin segundo personaje, sin tinte global y sin cambiar el
> pivote de pies `(128,236)`. Entrega una celda RGBA de 256×256 compatible con
> la hoja 6×4 existente.

Para Nimra y Soren añadir: “separa el efecto mágico en una capa compatible con
`fx_baked` y no lo dupliques en el cuerpo”. Para Eiren añadir: “arco y carcaj
siempre visibles”. Para Vesper: “dos dagas y capucha violeta, nunca arco”. Para
Kaira: “hacha doble y manto rojo, nunca escudo de Guardia”.
