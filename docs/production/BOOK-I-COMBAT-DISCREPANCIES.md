# Libro I · contrato de combate y discrepancias

## J01 · Custodio de la compuerta

La ficha de la sección 12 del guion exige el siguiente contrato, ahora
exportado como `CenizasRules.book1Reference.J01` y comprobado por
`tests/book1-combat-contract.cjs`:

| Parámetro | Ficha | Motor tras esta intervención |
|---|---:|---:|
| PG iniciales | 16 | 16 |
| PG máximos | 31 | 31 |
| CA | 13 | 13 |
| Iniciativa | −1 | −1 |
| Puño | +2 | +2 |
| Daño | 1d4+1 | 1d4+1 |
| Descarga | 1d4 electricidad | 1d4; Reflejos CD12 reduce a la mitad |
| Conducto | CA10, 3 PG | CA10, 3 PG |
| Interrupción | reduce 4 PG una vez | se registra una única vez por conducto |
| Ruedas | 2, una acción estándar cada una | 2 acciones `mechanism` |
| Victoria | desactivación o derrota | exposición/desactivación del mecanismo o PG 0 |

El combate publicado conserva la arena de tablero y el modo lateral sin tablero
ya existente; esta corrección no sustituye ninguna arena aprobada. Ordan solo
ayuda a las ruedas y no recibe ataques gratuitos. Elara no se añade a J01.

## E01 y E03

El contrato mantiene los nombres canónicos y la relación con el motor:

- `E01` «Eco de ceniza incipiente» → variante `echo`.
- `E03` «Guardia de la Última Vigilia» → encuentro `sentinel`.

No se activan E09/E10 ni criaturas de capítulos posteriores en esta entrega.
Las fichas no tienen una línea de producción final de arte aquí: deben usar el
catálogo de NPC/enemigos propio y no el sprite del protagonista.

## QA aislado

La matriz existente de los seis protagonistas resuelve el encuentro con el
motor real. La prueba contractual cubre valores de ficha; las pruebas E2E
cubren la arena, el creador y los cuatro viewports. La ruta continua desde
Juego nuevo no se declara como si hubiera jugado J01: J01 y C02 tienen QA
aislado, como exige la intervención.
