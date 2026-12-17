# Cenizas del Umbral · Revisión 18.A

Candidato parcial en `feature/bloque-18-a-professional-quality`, base `7438ef01d7c0cf217781b9f227c5336d4a5fe426`. El juego probado en los dos recorridos finales es `a79f2cacdc67924023003cee74b613f5c60148e7`. El corte `500d850` ajusta los nombres de la galería. Los cambios posteriores son pruebas y documentación.

Para probar una copia aislada, ejecutar desde la raíz sobre una carpeta nueva.

```sh
node scripts/build-web-dev.cjs /tmp/cenizas-revision
WEB_DEV_DIR=/tmp/cenizas-revision node scripts/serve-web-dev.cjs
```

Abrir http://127.0.0.1:4173/ y elegir uno de los dos accesos de Libros I y II. Comparten progreso y mantienen separado el de la modalidad consolidada. La sala incluye una [galería](../../web-dev/pixel/index.html) y un [comparador de música](../../dist/river.html). La [revisión musical](BLOQUE-18-A-MUSICA.md) contiene las 25 pistas de partida, las siete nuevas y las mediciones audiovisuales.

## P0 · Cobertura narrativa

Se consultaron las fuentes v3.1, el guion, el bestiario y el catálogo de cinemáticas. El [registro anterior](BLOQUE-18-BOOKS-1-2.md) conserva las referencias. No se incluyen los manuscritos. Las escenas nuevas son adaptaciones sujetas a revisión editorial.

| Tramo | Resultado jugable | Evidencia y límites |
|---|---|---|
| P01–P03, C01 | Carta, elección de personaje y paso del puente | Recorrido continuo con Guardia. Falta revisar todas las respuestas iniciales. |
| V01–V02 | Maela permite proteger testigos, seguir los avisos o pasar los recibos al taller | Elección persistente. La variante directa es breve. |
| 1A | Recibo con +2 a Diplomacia. El segundo testigo puede declarar oralmente o firmar en privado. Un fallo conserva la primera prueba. | Tres resultados probados con recarga de estado. La escolta a la botica se narra. |
| 1B | Engañar o Esconderse. Original, copia o pista parcial. Llevarse el documento alerta a la oficina. | Tres resultados probados. El guardia distingue la evidencia y Maela la recuerda. El patio aún no tiene recorrido propio. |
| V03–V05 | Ordan, válvula, eco y descenso a las criptas | Recarga con la válvula cerrada en ambos dispositivos. Quedan variantes de diálogo y habilidades. |
| V06–V07, J01 | Registro y Custodio por dos ruedas. Nivel 2, folio y registro. | Ruta por mecanismos en interfaz. Falta revisión de la puesta en escena. |
| V08, C02 | Reunión con Elara y depósito de copia con Maela | Los dos recorridos exigen el duplicado antes del Lindero. |
| B01 | Mojón, cabo y cruce del Lindero | Continuidad y pruebas de recuperación. |
| B02 | Ayudar a Elara o señalar la crecida, comprobar la bisagra desde la senda o con la vara, pregunta inédita y tres respuestas | El eco repite la promesa. El broche auténtico se conserva. La prueba no requiere combate. |
| B03 | Paño o combate contra el foco del fresno. Orden de entrega, raciones y dibujo del arco | Paño en la ruta continua. Falta un recorrido integral por la variante de combate. |
| 2A | Elegir la parada, cruzar, investigar el cargamento en el embarcadero y resolver la salida con cuerda, guía o fragmento sellado | Prueba de interfaz desde el muelle y recarga del fragmento. La liberación del arriero se narra. |
| 2B | Recuperar el eje o solo las medicinas y llevar la decisión a Iria. Reservar las vendas o atender a los viajeros | Interfaz desde el claro, carro y destino persistentes. El montaje del eje se narra. |
| B04 | Desagüe con losas bajas o paso alto de grava y bloqueo del cauce | Prueba geométrica de ida y vuelta. Los recorridos largos usan el desagüe. |
| B05, J04 | Nudo opcional. Cerámica y pizarra en escritorio. Paso sin combate en móvil | Se distingue el cierre por focos del cierre por daño. No se exige derrotarlo para continuar. |
| B06, C03 | Escena con y sin victoria, pausa, recarga, repetición y omisión. Salto de canal y peldaños con aterrizaje en otra superficie. Marca de tres líneas en la tapia | Ambos recorridos conservan orden y nivel 2 tras recarga. Termina en el exterior. M01 queda fuera de Libros I y II. |

La evidencia se reparte entre [Valdara](../../tests/valdara-paths.cjs), [ribera](../../tests/book2-river.cjs), [campaña](../../tests/web-dev/campaign-consolidation.spec.cjs) y [exterior](../../tests/web-dev/exterior18.spec.cjs). No se da por validada cada combinación de elecciones. Las consecuencias futuras no se han producido.

## P0 · QA-23

Resultados acumulados de pruebas dirigidas en Chromium de escritorio, modalidad consolidada 17.C. Los 98 casos de [field-coverage.spec.cjs](../../tests/web-dev/field-coverage.spec.cjs) se ejecutaron por grupos y se repitieron los fallos. No se ejecutaron los 98 de nuevo juntos tras las correcciones. El libro indica la zona correspondiente del recorrido, sin afirmar que todos los enemigos heredados sean canónicos. La polilla de las raíces pertenece al recorrido anterior. B02 y el fresno de B03 tienen su propio tratamiento. Los seis casos posteriores se conservan como regresión.

- **Inicio y ataque** comprende entrada por interfaz, formación guardada y acción ofensiva. La disposición del Nudo se comprueba en el reloj de la escena. El paso de la rueda del molino admite ahora colocación diagonal sin duplicar el motor.
- **Débil / resiste** indica los dos tipos ensayados. Se comprobó la etiqueta, se atacó y se exigieron la disminución de PG y el mensaje del motor sobre aumento o reducción. El ensayo no recalcula el multiplicador de cada tirada.
- **Bloqueo** verifica que se registre Espacio en la ventana de reacción. No certifica un bloqueo perfecto. **Interrupción** exige cancelación total mediante I. N/A corresponde a repertorios sin descarga, golpe pesado, barrido o enredadera. La reducción parcial con U queda fuera de esta comprobación.
- **Dúo** exige Juramento gemelo con Elara. No hay compañera en los dos encuentros en solitario. **Resonancia** incluye activación y recarga durante el combate. Se parte de 5 PI en los ensayos aislados.
- **Victoria** incluye salida, marca de progreso y estabilidad del botín al reabrir. **Caída** comprueba regreso al punto seguro, recarga sin combate ni victoria y penalización de 3 sobre 12 brasas. La última columna recoge la ganancia al vencer. En J02 se verifican por separado combate y nicho.
- Se emplearon guardados de prueba, 1 PG para derrota y una semilla de iniciativa para afinidades, interrupciones y derrotas de los dos jefes que pueden atacar antes de la primera orden. Estas condiciones se limitan al archivo de pruebas aisladas. El recorrido permanente empieza en Juego nuevo.

| Encuentro | Tramo | Inicio y ataque | Débil / resiste | Bloqueo | Interrupción | Dúo | Resonancia | Victoria | Caída | Brasas |
|---|---|---|---|---|---|---|---|---|---|---:|
| echo | I | Sí | corte / arcano | Sí | N/A | N/A | Sí | Sí | Sí | 7 |
| custodian | I | Sí | fuego / corte | Sí | Sí | N/A | Sí | Sí | Sí | 15 |
| taller-fungal-brute | I | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| taller-clockwork-raven | I | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| criptas-glass-serpent | I | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| lindero-raices | II | Sí | corte / fuego | Sí | Sí | Sí | Sí | Sí | Sí | 5 |
| lindero-campana | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| chest-guardian | II | Sí | arcano / corte | Sí | Sí | Sí | Sí | Sí | Sí | 10 |
| mill-river | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| mill-wheel | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| molino-ember-wolf | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| molino-redcap-miner | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| bosque-marsh-hag | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| bosque-willow-spirit | II | Sí | arcano / perforación | Sí | Sí | Sí | Sí | Sí | Sí | 5 |
| embarcadero-drowned-knight | II | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| j04 | II | Sí | fuego / corte | Sí | Sí | Sí | Sí | Sí | Sí | 12 |
| roots | 17.C | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| monasterio-frost-revenant | Posterior | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| archivo-rune-beetle | Posterior | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| enfermeria-ash-drake | Posterior | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| capilla-iron-boar | Posterior | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| enfermeria-campana | Posterior | Sí | corte / fuego | Sí | N/A | Sí | Sí | Sí | Sí | 5 |
| ash | Posterior | Sí | fuego / corte | Sí | Sí | Sí | Sí | Sí | Sí | 20 + 20 |

## P1 · Arte y terreno

Los [generadores](../../art/pixel-standard) producen atlas de marcha y acción para seis protagonistas, Elara, Maela, Ordan y Nilo. La [galería](../../web-dev/pixel) muestra los ciclos con pausa y avance manual, y 18 hojas de adversarios de 64 × 64 píxeles por celda. Las acciones de los personajes incluyen ataque físico y mágico, bloqueo, daño, derrota y combinación. Los adversarios tienen seis filas y comparten poses en algunas acciones. Falta revisar siluetas, transiciones, escala de los jefes y el resto del reparto. Se conserva la alternativa anterior.

[Capas del río](../../dist/river-layers.js) añade vegetación, sombra y reflejos en los tres escenarios prioritarios. El [paso alto](../../dist/book2-river.js) altera la geometría. En las huertas se salta por el canal y se sube por los peldaños. La prueba verifica el cambio de superficie y el regreso. No se ha extendido el salto al resto de mapas.

## P2 · Interfaz, equilibrio y pruebas

Se modificaron el menú, la selección, la lectura del HUD, el foco, los controles de diálogo y el diario de decisiones. Se añadió [entrada de mando](../../dist/chapter-pad.js). Quedan por revisar inventario, equipo, cámara, accesibilidad y controles en dispositivos reales. La muestra económica cubre los importes de la tabla y la penalización. Falta equilibrar compras, progresión y duración humana por protagonista.

| Entorno | Resultado |
|---|---|
| Node 24.22.3 | 162/162 tras corregir dos contextos simulados. Auditoría RSI, análisis estático, ESLint y formato dirigido correctos. |
| Chromium, suite general | 96/96 en cuatro perfiles. Es la suite general del juego, separada de las pruebas dirigidas de Web DEV. |
| [Juego nuevo hasta B06](../../tests/web-dev/campaign-consolidation.spec.cjs) | Ambos recorridos completos sin inyectar partidas ni forzar tiradas. Escritorio con J04 en 195,033 s y móvil emulado sin J04 en 196,698 s. Recarga con orden, cierre y nivel 2. Duración automatizada. |
| C03, desniveles y A/B | Cuatro pruebas de escena, salto y regreso. Una comprobación de las siete parejas de audio en escritorio, omitida deliberadamente en los otros tres perfiles. |
| Paradas y arte | Dos paradas y una recuperación de C03 en escritorio tras el cambio del mapa. Dos pruebas de galería. |
| Regresiones dirigidas | Seis casos de escritorio para J02, campana, cambio de arte, modo avanzado, derrota y controles de J04. |
| Worker local, 500d850 | 261 archivos. Respuesta 401 sin contenido en 15 rutas. Pasaron autenticación, configuración incompleta, HTML, SHA, HEAD, audio y caché. |
| GitHub, a79f2ca | [Validación](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49933010898) y [preflight](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49933010886) correctos. |

Muestreo en Chromium con Canvas, sin WebGL, sobre la explanada del corte 517c0e5. Carga hasta el evento de documento y 60 intervalos de requestAnimationFrame en cada perfil. Ningún desbordamiento horizontal. Los picos de escritorio y móvil requieren seguimiento. No se ha medido el tiempo hasta la primera acción en todos los mapas ni se ha probado Android físico.

| Perfil | Carga (ms) | Mediana (ms) | p95 (ms) |
|---|---:|---:|---:|
| 1280 × 720 | 200 | 16,6 | 38,6 |
| 844 × 390 | 224 | 16,5 | 22,8 |
| 667 × 375 | 213 | 16,7 | 19,9 |
| 390 × 844 | 680 | 15,5 | 44,1 |

## DEV · Sin promoción

[La ejecución 49776758774](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758774) terminó el empaquetado y omitió el despliegue. La rama de este candidato recibe CI general. No se ha validado el flujo integral del Worker para este corte ni se han cerrado los pendientes de campaña. La rama de Web DEV permanece en c17a85b. No se modificaron main ni el Site oficial. No se generó APK.
