# 18.A.3 · La copia y el camino

**Dictamen técnico · Apto para la prueba del propietario hasta B06.** No se ha reproducido ningún defecto abierto que impida llegar al exterior del monasterio ni un bloqueo técnico conocido para una futura integración del Libro III. La decisión de avanzar queda en Dirección Técnica. Quedan abiertas la aceptación creativa, la escucha y la prueba física. No se ha iniciado otro libro.

## Identidad de la entrega

| Hito | Identificador |
|---|---|
| Origen | feature/bloque-18-a-2-5-audiovisual-polish · `26d88e00a2d54d46ff64c514fd16e99ea4e133de` |
| A · referencia | `e006e67b4059465e5ee5928b76eb7203fd4ee313`. Hasta la base solo cambiaron tres documentos |
| B · juego | `e72b554fab459bb89961ba6332fa7b5306bc2774` en feature/bloque-18-a-3-books-1-2-acceptance |
| Control intermedio | `80b6be41be27934b3a26aa629fce82fa6f5ee07a`. Dos pruebas corregidas sobre a2b1f81 |
| Revisión | [Matriz de aceptación](MATRIZ-18-A-3.md) · [Guía del propietario](GUIA-18-A-3.md) · [Diferencias de producción](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/26d88e00a2d54d46ff64c514fd16e99ea4e133de...e72b554fab459bb89961ba6332fa7b5306bc2774) |

## Correcciones y canon

Se cotejaron los dos manuscritos v3.1, el guion adaptado y el bestiario de las [fuentes de los Libros I y II](BLOQUE-18-BOOKS-1-2.md), junto a la [matriz previa](BLOQUE-18-A-1.md). Referencias de lectura por párrafo desde cero en la extracción consultada, sin reproducir los manuscritos.

- **I · 265–297 y 302–307.** Carta y puerta dan el motivo personal. La plaza une a las familias con los traslados. Maela guarda pruebas, Ordan conoce el mecanismo y la búsqueda de Darien liga a Elara con la investigación. El vínculo de Sereth con Mara explica el conflicto. Se conserva la entrada condensada y la señal del puente. La escolta previa de la vecina en esta modalidad es común. Declarar y consentir siguen siendo decisiones separadas.
- **V08 y C02.** La escena de A daba por hecha una entrega que aún debía jugarse. B pide acudir a Maela después de reunirse con Elara, deposita una vez y permite ver u omitir la plaza. Ahora se distingue el duplicado de la lista de firmantes y se evita destacar una pista futura. Elara devuelve su broche. Una partida antigua con la escena vista y la entrega pendiente puede terminar la gestión sin repetir la escena. Una pendiente conserva su punto de elección.
- **II · 6–11, 90–95, 151–164, 236–243, 275–280, 325–330 y 393–399.** Del cruce y la duda ante la voz se pasa a la orden, el agua y la tapia. El broche pone a prueba la respuesta que Elara conoce. El diálogo y el diario distinguen la horqueta del camino del arco con tres rayas del documento. B06 recupera la decisión del grupo y coteja la marca en el exterior.
- **B03–B05.** Se reprodujo una indicación prematura del Nudo al recargar sin haber elegido el paso. El objetivo vuelve al carro mientras falta la decisión y distingue las losas de la grava. La continuación apunta al mirador. La defensa de la compuerta en J01 se resuelve dentro del encuentro por mecanismos o daño. No consta una salida pacífica separada. El Nudo de J04 sí se puede dejar atrás sin combatir.
- **Límites.** Se mantienen la adaptación breve de C01 y el trayecto jugable del prólogo, las respuestas de clase y el cierre a nivel 2. El tramo no mide la duración de una campaña humana de seis libros. No se han extendido escenas por tiempo ni se han alterado manuscritos.

Los commits 4ca4125 y 85d1953 enlazan capítulo, río y cinemática mediante la edición revisada. Se reutilizan las banderas de copia, C02 y el estado de Libro II sin cambiar claves, formato ni contratos públicos. Los cambios b583a41 y a965efd añaden medición y ensayos. El commit a2b1f81 proporciona empaquetado, cifrado y lanzador. Se mantienen modalidades anteriores, autenticación, guardados y separación de laboratorios. Sin publicación de sitios, despliegue, APK ni cambios en main.

## Campañas por interfaz

Se conservan como referencia las tres llegadas de [18.A.2.5](BLOQUE-18-A-2-5.md). Se repitieron las tres rutas afectadas por la entrega de Maela y se añadieron depósito y vía directa. En los recorridos de 18.A.3 se usaron controles de Chromium sobre el paquete identificado, sin inyectar estados, modificar dados ni fijar el reloj de campaña. El ensayo lee la partida para comprobar consecuencias y utiliza las coordenadas de pies para dirigir el joystick. Las elecciones no representan un jugador a ciegas.

| Protagonista y versión | Trayecto y decisión | J04 y Elara | Final · pociones y brasas |
|---|---|---|---|
| Cael · a2b1f81 · escritorio | Testimonio parcial, fresno en combate, eje y medicinas para cautivos | Focos, manual | B06 · 3 y 76 |
| Cael · e72b554 · móvil | Testimonio parcial, paño y losas | Sin combate | B06 · 3 y 59 |
| Cael · e72b554 · móvil | Firma privada, paño, muelle y liberación del arriero | Daño, automática | B06 · 3 y 71 |
| Vesper · e72b554 · móvil | Depósito, copia parcial, patio, carril alto y viajeros | Sin combate | B06 · 3 y 59 |
| Nimra · e72b554 · móvil | Directa al taller, herraje, croquis, paño y losas | Sin combate | B06 · 3 y 59 |

La [diferencia desde el primer candidato](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/a2b1f818fa4111c016298f50cf47f9af6dfc848f...e72b554fab459bb89961ba6332fa7b5306bc2774) comprende cambios en pruebas, la distinción de Llama Arcana cuando se puede canalizar y la distribución del panel largo en vertical. Se conserva la campaña de escritorio de Cael, que no usa canalización ni la disposición móvil. Se repitieron las cuatro rutas verticales en el candidato final. En la tabla, «sin combate» se refiere exclusivamente a J04.

Las cinco comprobaciones de cierre exigen al recargar la explanada, nivel 2, una sola orden, marcador arch-three-lines, resultado de ruta y ausencia de entrada al monasterio. En la rama alta se reprodujo C01 con pausa, se omitió C02 y se completó C03. En las otras se omitió C01, se avanzó C02 con pausa y se saltó C03. Se comprobó el retorno tras recargar durante la escolta y el combate del taller. El montaje y la liberación se hacen en el mapa. Se cuentan las rutas distintas y se excluyen del recuento las repeticiones por versión.

**Cobertura adicional.** Pasaron 20 pruebas dirigidas de lógica de adaptación, migración, agua, ramas y prólogo. En a2b1f81, con estados preparados, pasaron 16 casos de interfaz en 1280 × 720, 844 × 390, 667 × 375 y 390 × 844. Se recuperó C03 tras pausa, se repitió desde el diario y se verificó la omisión. Se probaron dos estados anteriores de C02 y la elección del agua. El último falló antes de la corrección y pasó después. La matriz distingue las comprobaciones heredadas, los ensayos preparados y las victorias naturales. Quedan combinaciones de habilidades, consentimiento, decisiones del muelle y enemigos opcionales sin recorrido individual completo.

## Dificultad y recursos

[Simulación reproducible](../../scripts/acceptance/balance183.cjs) con 128 semillas emparejadas, 6 fichas simples, 8 combinaciones de política y existencias, y 3 regímenes de defensa. Son **18 432 encuentros independientes** con PG completos, sin equipo comprado ni tablero. Eco y J01 a nivel 1. J04 a nivel 2 con Elara, mecanismos manuales o daño con respuesta automática. Se usa la válvula, se bebe con 5 PG o menos y se ataca con proyectil cuando procede. Sin reacción, bloqueo a 610 ms cada dos reacciones o en todas. Los resultados no estiman tasas de victoria humanas.

En cada columna de combate se muestran victorias sobre 128 y pociones gastadas en total, con dos al inicio y sin bloquear. Los PG y la CA se toman de la ficha simple de 18.A.1. La acción identifica al perfil, no implica su uso en cada simulación.

| Personaje y acción | PG 1 → 2 · CA inicial | Eco | J01 daño | J04 daño |
|---|---|---|---|---|
| Cael · Provocar | 15 → 23 · 19 | 128 / 0 | 125 / 50 | 128 / 27 |
| Eiren · Marcar objetivo | 10 → 15 · 17 | 128 / 9 | 113 / 159 | 125 / 62 |
| Soren · Proyectil de ceniza | 14 → 20 · 12 | 128 / 1 | 128 / 5 | 128 / 2 |
| Kaira · Furia de ceniza | 15 → 23 · 15 | 128 / 0 | 127 / 11 | 128 / 12 |
| Vesper · Finta de sombra | 11 → 17 · 17 | 128 / 25 | 84 / 220 | 122 / 87 |
| Nimra · Llama Arcana | 15 → 22 · 13 | 127 / 63 | 118 / 78 | 128 / 19 |

**Reserva de equilibrio.** El eco resiste arcano. Nimra tarda 27,10 rondas de media y Vesper 14,80 en esa política. Sin pociones ni reacción quedan en 113 y 126 victorias. Con bloqueo ideal ante el eco ambas llegan a 128 sin beber. Vesper agota las dos pociones en 100 de 128 pruebas de J01 por daño sin bloqueo. Ruedas y focos dan 128 victorias para cada perfil y régimen sin pociones. La alternativa mecánica es accesible aun sin reservas. Conviene observar si se descubre a tiempo. No hay base humana para cambiar cifras.

**Reglas conservadas.** Ventana base de 1 200 ms, bloqueo entre 38 y 70 %, perfecto entre 48 y 62 %, mitigación del 50 y 60 % respectivamente. Sin cambios de PI, afinidad, equipo o coste. Se conservan las 12 brasas iniciales, precios de poción de Maela, Ordan y Tovin de 9, 7 y 8, límite de nueve, descanso gratuito y penalización del 25 % redondeada hacia arriba al caer. La regresión de economía incluye compra con bolsa llena, tiza única, capa del molino, recompensa sin duplicación y CA al equipar. No se ha ensayado cada compra con cada perfil en campaña.

**Combate.** La matriz separa los 23 históricos de 17.C, los 16 compartidos y el fresno de los Libros. Se conservan los registros de 16 bloqueos perfectos, cinco interrupciones parciales y formaciones en cuatro tamaños. Las interrupciones totales, afinidades, Juramento gemelo, Resonancia, botín, caída y recuperación se atribuyen al ensayo que las cubre. La modalidad histórica no acredita completar cada enemigo en la campaña actual.

## Dos acciones con el mismo nombre

En el primer candidato, Nimra llegó al sauce con dos botones «Llama Arcana». Uno canaliza a cambio de 1 PI y el otro ejecuta una técnica de 3 PI. La selección por nombre falló y la captura confirmó la ambigüedad. El ajuste de 29094ee reserva la etiqueta «Llama Arcana · Dúo · 3 PI» para la técnica cuando coincide con la acción de canalizar en la edición revisada. Los costes y la resolución no cambian.

En la campaña de 29094ee se distinguieron las acciones en el Lindero. El ensayo aislado del sauce requirió corregir el directorio de arranque y después marcar la visita al taller, condición real para conocer la técnica. Los cuatro casos iniciales sin ese aprendizaje no ofrecieron la técnica. Con el aprendizaje, iniciativa preparada y 5 PI, ambas acciones quedaron visibles y tras pulsar el dúo quedaron 2 PI en cada una de las cuatro vistas. Tres pruebas dirigidas de combate pasaron. La imagen del sauce tras la corrección usa esa preparación. La captura anterior procede de campaña. En la preparación aislada se utilizó el personaje con recursos de prueba.

## Panel de combate vertical

En el Lindero, con Nimra, Elara y las técnicas del taller, el panel cubría a los tres combatientes. Se reprodujo en 390 × 844 con la cámara ya quieta. El borde superior estaba en y = 397 y los pies de Nimra en y = 473. En e72b554, cuando hay al menos ocho acciones y la pantalla vertical mide hasta 480 px de ancho, se distribuyen en tres columnas. Se conserva el orden, la altura mínima de 44 px y la cámara. El panel queda en y = 552 y los pies en y = 475 en la captura repetida.

En la batería vertical del paquete definitivo pasaron cinco comprobaciones. Con Nimra y las técnicas aprendidas quedaron 79, 214 y 30 px entre pies y panel en Lindero, sauce y molino respectivamente. Los tres casos verificaron la selección de dúo y el gasto de 3 PI. En la formación anterior de control quedaron 262 px en sauce y solo 3 px en molino. Se mantienen la reserva de holgura y la necesidad de probar con dedos reales. Las posiciones difieren unos píxeles entre fotogramas.

## Imagen, sonido y entradas

Las diferencias de juego se limitan a chapter.js, book2-river.js, prologue-cinema.js, j04-scene.js y chapter.css, con selección en build-vertical.cjs. Permanecen los 36 personajes o identidades visuales, 42 atlas, seis protagonistas, ocho escenarios vivos, tres cinemáticas y los 17 encuentros aplicables. Sin cambios en pesos, máscaras, animación, cámara, estilos, audio, fuentes editables ni banco VSCO 2 CE con sfizz. Las siete sumas de los MP3 concuerdan con A. Se hereda la prueba de mezcla de cuatro resoluciones, con tres bucles de plaza en ambiente aislado y ninguno tras silencio o desactivación. No se volvió a producir material audiovisual.

La referencia conserva 68 formaciones, seis poses de puente y seis grupos del fresno. Se revisaron las reservas de separación y apoyo contra esos datos y los ensayos de contacto. En a2b1f81, cuatro escenas preparadas dieron márgenes de pies respecto al panel de **5 y 28 px** en sauce y molino a 667 × 375, y **119 y 4 px** en 390 × 844. Los botones habilitados quedaron dentro de pantalla y su centro admitió la interacción en la comprobación de geometría. Esta medida no acredita toda la silueta ni cada transición de arma. Sin recorte o control oculto reproducible que justifique mover la cámara. Revisar en marcha el apoyo, la separación y la selección de objetivo junto a Elara.

Sobre el lanzador recuperado de a2b1f81, en plaza preparada a 844 × 390 se movió el protagonista con flecha, eje estándar sintético y eventos táctiles del navegador. Se abrió y cerró mochila, diario y sonido con botones de mando simulados. Se comprobó la parada al soltar. La asignación en batalla se revisó por código. No hubo prueba física de mando, panel táctil, Windows, teléfono o temperatura.

## Rendimiento dirigido

Medición sobre 29094ee. El cambio posterior solo altera el panel de combate largo en vertical. No afecta a la exploración horizontal usada aquí. Chromium 156.0.8078.79 con Canvas a 844 × 390 emulado, un navegador a la vez. Se preparó la partida, se instrumentaron la transición y el conteo de bucles y se midieron 61 s por zona con teclado. Se transitó por el Lindero entre ambas. El p95 anterior corresponde al primer tramo de ese mapa en la serie B de 18.A.2.5. El resto de columnas de tiempo corresponde a intervalos entre fotogramas en milisegundos de 18.A.3. PSS es memoria proporcional de Chromium en MiB, muestreada cada cinco segundos.

| Perfil y mapa | p95 anterior | p50 | p95 | p99 | Pico | PSS máx. | Texturas · regionales |
|---|---|---|---|---|---|---|---|
| Normal · plaza | 18,1 | 16,7 | 18,6 | 20,7 | 48,1 | 453,5 | 107 · 28 |
| Normal · bosque | 17,5 | 16,7 | 17,7 | 19,5 | 48,1 | 459,7 | 113 · 28 |
| Reducido · plaza | 17,1 | 16,7 | 17,1 | 18,7 | 30,6 | 447,2 | 79 · 0 |
| Reducido · bosque | 17,1 | 16,7 | 17,1 | 18 | 76,4 | 461,6 | 85 · 0 |

La referencia sostenida de unos 610 s por perfil tuvo p50 de 16,7 ms en ambos, p95 de 17,55 y 17,1 ms, y máximos de 492,5 y 480,7 MiB en normal y reducido. La nueva muestra es más corta y usa una sesión distinta. Sus máximos no prueban estabilidad térmica, ausencia de pérdida de memoria ni rendimiento en un móvil.

La diferencia de p95 en normal fue de +0,5 ms en plaza y +0,2 ms en bosque. El p95 de ambas zonas se mantuvo en el perfil reducido. Se observó un intervalo aislado de 76,4 ms en bosque, pendiente de contraste en hardware real. Se conservan estos resultados como observación. La muestra no permite atribuir las diferencias de latencia a la revisión.

## Registro de incidencias y validación

- La primera pasada local de campañas dio dos llegadas móviles, una omisión intencionada de daño en escritorio y un fallo al soltar el joystick junto a la orilla. La acción cambió a hablar con Elara. La repetición de escritorio incluye un nuevo acercamiento por joystick si cambia la etiqueta. Pasó sin alterar colisiones.
- En la ruta directa un punto del ensayo quedaba fuera del polígono de la plaza. Se ajustó el trayecto por suelo transitable. Se interrumpieron dos intentos con la estrategia que seleccionaba Llama Arcana repetidamente por estar visible. La traza confirmó la repetición. Ahora se requiere 1 PI y ausencia de espacios antes de canalizar en esa ruta. No se forzaron turnos, recursos, vida ni azar.
- En el paquete final, Vesper llegó con el sello válido. El guardia la dejó pasar directamente, pero el ensayo esperaba la réplica de Darien. Se corrigió únicamente el ensayo para reconocer tanto la entrada autorizada como la petición sin sello. La repetición desde Juego nuevo obtuvo copia parcial y llegó a B06. La variante con sello se observó hasta el guardia, sin acreditar su cierre natural. No se requirió cambiar el juego ni forzar una tirada.
- La preparación inicial de la medición se detuvo por diferencia de huella. Había empaquetado el identificador del commit de pruebas. Se descartó esa compilación. En el ZIP de 29094ee, la primera medición agotó la espera por intentar ir directamente de la plaza al bosque. El motor conduce primero al Lindero. El ensayo corregido transita por ese mapa sin medirlo. La toma final del Lindero necesitó otro puerto local porque el anterior lo ocupaba la campaña de Cael.
- En GitHub el [preflight inicial](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51104140998) y la [CI inicial](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51104140500) dieron 166/167. El contexto aislado de monastery.cjs omitía reviewBooks al extraer la función de cierre. Se reprodujo localmente y se corrigió en la prueba, que ahora contrasta el diálogo de ambas ediciones.
- La [CI intermedia](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51105537113) pasó en 80b6be4. En 29094ee también pasaron las suites. En **e72b554** pasaron [preflight](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51312296181), [CI general](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51312296124) y empaquetado. Node 167/167, controles estáticos, lint y formato correctos y Playwright 96/96 en cuatro vistas. El preflight verifica de nuevo las mismas 167 pruebas. Después de esa CI solo se modifican el ensayo de Vesper y la documentación.

## Recuperación y custodia

El [flujo de empaquetado](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51312296120) de B creó el [artefacto cifrado](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51312296120/artifacts/17654031491). Caduca el **6 de enero de 2027 a las 10:43 UTC**. El de 18.A.2.5 caduca el 5 de enero de 2027. No se publican claves ni copias jugables sin cifrar.

| Archivo | SHA-256 |
|---|---|
| Juego-18.A.3.zip · 154 175 868 bytes | `79e44e0d66c403ba8c83fd972c72ce5a5267d26f97d835ba748ccab0a0e5a776` |
| CMS remoto | `c4b8ab5bf01b0e9a32e5c1d91cece2c57ade03b15b4db3966d5d9c2cc390135d` |
| Contenedor de Actions | `db27fc745275e654c3d8facc90c43a17af373ca01b1f4eca12263ee8d9deed6f` |

El kit privado reutiliza la clave de revisión de 18.A.2.5. La receta conserva las diferencias y usa 192 archivos comprobados de la entrega anterior extraída o del repositorio de B. Al preparar 18.A.2.5, su receta rechazó correctamente la hoja de estilos cambiada. Se recuperó la versión de referencia de Git y se verificó primero el ZIP original. Se reconstruyó el ZIP actual desde ambas fuentes, se extrajo el kit para volver a validar la receta y se comprobó su correspondencia con el certificado. El ZIP coincide con la huella previa al cifrado de Actions. Se validaron CMS local, integridad ZIP, 330 archivos del servidor local y tres rechazos, además de restricciones de subred, cliente y cabecera en pruebas aisladas. La consola devolvió 403 al intentar acceder al artefacto intermedio. Para el definitivo se comprobaron el inventario, las huellas y el estado de GitHub. No se certifica el descifrado de esa copia remota.

Conservar fuera del juego el kit y una de sus fuentes, o el ZIP recuperado. Las huellas del kit y las evidencias se entregan por separado. La guía permite probar sin cuentas, publicación ni APK. Se requiere decisión del propietario tras observar escucha, cámara, defensa, calor, tacto y dificultad. Producción detenida en 18.A.3.
