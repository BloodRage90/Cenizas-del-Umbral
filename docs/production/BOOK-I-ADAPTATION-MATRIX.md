# Libro I · Matriz de adaptación jugable

Esta matriz separa canon, implementación y presupuesto. El presupuesto de
cinco horas (300 minutos) es una previsión de diseño, no una duración medida.
Los estados `runtime` describen el recorrido que existe hoy; `roadmap` y
`brief` no se presentan como contenido producido.

## Entrega A · llegada a Valdara (85 min de diseño)

| ID | Episodio | Acción jugable | Inicio → cierre | Persistencia | Estado verificable |
|---|---|---|---|---|---|
| C01 | La cera y el silencio | Ver carta, sello, río, puente y llegada a Valdara | Juego nuevo → creador | `flags.intro` y skip sin recompensa duplicada | Runtime, 75 s objetivo |
| P-01 | Una carta sin remitente | Conservar carta y diario durante C01 | C01 → creador | `flags.intro` y `book1.p01`, objeto narrativo en la secuencia | Runtime representado por C01; no se inventa una segunda escena |
| P-02 | El camino de las señales | Leer señales y escoger el sendero seguro | Creador → puente de Valdara | `flags.pathReached` en el catálogo; `book1.p02` en el puente | Runtime: la señal táctil actualiza el diario y el objetivo |
| P-03 | La guardia del puente | Mostrar la carta y conversar con Elara | Puente → plaza | `flags.intro`/`flags.elara` y `book1.p03`, etapa del puente | Runtime en `game.js`, diálogo con dos respuestas |
| V-01 | La plaza de los nombres | Hablar con Maela, registrar el primer testimonio y abrir las rutas | Plaza → taller/depósito | `flags.maelaMet`, `branch`, `flags.branchDone` | Runtime en `chapter.js`, cierre comprobable |

P-02 queda resuelto dentro del puente existente: la señal visible del camino es
la interacción jugable y persistente. No se inventa un mapa nuevo ni se cambia
la ruta física; al leerla, el diario pasa a P-03 y el objetivo prioriza a Elara.

## Entrega B · investigación y descenso (125 min de diseño)

| ID | Episodio | Acción principal | Estado |
|---|---|---|---|
| V-02 | El peso de un testimonio | Elegir proteger testigos o seguir documentos | Runtime parcial: `branch` conserva la elección; QA de rutas pendiente |
| V-03 | El taller del silencio | Investigar a Ordan y aislar el eco | Runtime: taller/eco, `flags.workshop` |
| V-04 | Las cuerdas que bajan | Leer el registro y cerrar ruedas | Runtime: criptas/compuerta, `flags.custodian` |
| V-05 | Debajo del río | Volver a la plaza y resolver la reunión con Elara | Runtime: `c02Pending` → reunión explícita |

## Entrega C · custodio y partida (90 min de diseño)

| ID | Episodio | Acción principal | Estado |
|---|---|---|---|
| V-06 | Los que vigilan el agua | Dejar copia con Maela y abrir la salida visible | Catálogo y flags preparados; QA de ruta pendiente |
| V-07 | El custodio de la compuerta | Presentar y resolver J01 | Runtime aislable; parámetros contractuales en `combat.js` |
| V-08 | La guardia elige | Aceptar el registro y decidir la partida | Runtime posterior al encuentro; cierre de C02 requiere reunión |
| C-J01 | La rueda que se detiene | Presentar ruedas, conducto y amenaza | Roadmap: no se declara producido sin storyboard/arte aprobado |
| C02 | La carta conserva una copia | Pruebas, familias, decisión de Elara y salida | Runtime con `c02Pending`, no automático; 110 s objetivo |

## Decisiones y dependencias

- V-02A/V-02B son opcionales y excluyentes. Rechazarlas no bloquea el taller:
  `V-03` depende de `branchDone`, que se alcanza por cualquiera de las dos
  rutas o por el testimonio mínimo conservado por Maela.
- V-07 se mantiene como nombre narrativo del episodio y `J01` como ID de
  encuentro persistido; no se cambia ninguna clave histórica.
- J04–J07 permanecen en catálogo/roadmap. No se activan por tener una fila.
- Las capturas, tiempos reales y cobertura de teclado/táctil están en el
  manifiesto de evidencia de esta intervención.
