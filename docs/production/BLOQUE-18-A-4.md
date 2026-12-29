# 18.A.4 · El puente y el primer Eco

La prueba física de 18.A.3 en el S23 suspendió la aceptación creativa. El alcance de esta rama termina en el taller tras resolver el Eco. El Libro III sigue suspendido. Revisión privada sin despliegue.

## Contratos y matriz de revisión

| Prioridad | Área y archivos | Criterio y evidencia |
|---|---|---|
| P0 | Turno en chapter.js y j04-scene.js | Una pérdida de foco visible podía dejar el bucle fuera de update hasta otro evento de foco. La muestra guarda la pausa, ofrece reanudar y recupera el foco con entrada visible. La resolución pertenece al reloj y la presentación consume una copia de los dados. La animación no confirma órdenes. No hay reinicio automático. |
| P0 | Exploración en game.js, world.js y chapter.js | Antes, la prioridad de misión omitía la distancia. Saltar la llegada también podía dejar a Maela separada de su anclaje. La muestra sincroniza los residentes al salir, comprueba distancia de 72 unidades y camino libre en la ciudad, y exige llegar al umbral. La vecina, la botica y el testimonio se conservan. La entrada al taller ahora está al pie de la escalera. |
| P0 | Primera batalla en j04-scene.js y bridge04.js | Separación de combatientes en suelo accesible, carrera, impulso, arco de arma, proyectil, parada, retroceso y retorno. El reloj mantiene contacto a 660 ms y reacción de 456 a 659 ms. El turno cierra al consumir la acción. La válvula y los PG pasan por las reglas anteriores. La cámara reserva altura para el salto en horizontal. |
| P0 | Diplomacia y combate en dice.js y bridge04.js | Orientación de una malla convexa a la cara resuelta. Prueba de la cifra dibujada en el centro para cada cara de seis sólidos. Ningún consumo de azar en el dibujo. Se respeta movimiento reducido. |
| P0 | Mezcla en music.js | 18.A.3 pidió las pistas históricas exploration y taller al recorrer la muestra. Faltaba la asociación orquestal de esas escenas y había fundidos entre dos canales. El kit usa solo symphony, pausa el anterior antes de arrancar otro y no sustituye un fallo por audio histórico. Intro al inicio, tema de Elara en el taller, Valdara en la plaza y Combate ante el Eco. Se conservan ambiente, efectos y los siete maestros. El timbre percibido requiere escucha física. |
| P1 | Puente y móvil en bridge04.js y bridge04.css | Atlas ilustrados del reparto ya aprobado en ambos mapas. Escalera y camino alto, pretiles por profundidad, sombra de apoyo, agua, contacto por distancia recorrida y diálogos inferiores. No se generaron sustitutos de los atlas. Las poses y los ciclos siguen limitados a los cuadros disponibles. |
| P0 | Kit en scripts/build-vertical.cjs y scripts/acceptance/update184.cjs | El selector solo aparece en la distribución privada. Puerto local 4184 y prefijo bridge04. La instalación verifica cada archivo, copia a una ubicación nueva y rechaza sobrescribir. Las claves internas de campaña se conservan. La partida de 18.A.3 sigue accesible en el origen anterior. |

## Comprobaciones

- Node 22.14 y Chromium automatizado. Las pruebas dirigidas de combate, navegación, dados y entrada dieron 20/20 y la de música pasó. La primera CI de 3367cf7 detectó 1 fallo de 169 en forest-encounters. El selector aislado dependía de una variable de la pantalla. Se trasladó la condición a la llamada de exploración. Las tres comprobaciones de encuentros y geometría pasaron tras la corrección. El guion de aceptación vertical (390 × 844) pasó en la instalación actualizada, con las dos recargas y la pausa por pérdida de foco.
- En el candidato de integración se recorrió Juego nuevo, creador, Elara, plaza, vecina, botica, Maela, Diplomacia, escalera, Ordan, válvula, defensa, ataques, victoria y regreso. Otra partida de escritorio agotó los PG cediendo turnos y volvió al punto seguro sin marcar el taller como resuelto. La pérdida de foco se simuló. La causa exacta observada en el S23 sigue sin traza del dispositivo.
- Con el kit en marcha se puede repetir el recorrido mediante `node scripts/acceptance/passage04.cjs`. Usar `PORTRAIT=1` para 390 × 844. El guion utiliza controles de juego, observa el guardado y envía blur como perturbación de navegador. No sustituye dados ni construye partidas. Los resultados de las tiradas varían.
- Para regenerar el delta en Node 22 desde la revisión de la rama, construir con `node scripts/build-vertical.cjs /ruta/nueva` y ejecutar `node scripts/acceptance/update184.cjs --pack /ruta/anterior/Juego /ruta/nueva /ruta/kit`. Usar el Juego extraído de la entrega original 18.A.3. Guardar el paquete fuera del repositorio. En Termux ejecutar el Actualizar.cjs del kit con la ruta anterior y después `node Cenizas-18.A.4/Iniciar.cjs`. Abrir http://127.0.0.1:4184/ y seleccionar 18.A.4.
- Las dos verificaciones de GitHub se consultan en [Actions de la rama](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fbloque-18-a-4-gameplay-reconstruction). Vídeo, comparador, huellas y acta final se entregan en privado.

## Incidencias de integración

- En 18.A.3 se reprodujo una detención durante la resolución al emitir una pérdida de foco visible justo después del ataque enemigo. El reloj seguía en 4300 ms tras esperar 1,75 s, tocar la pantalla y esperar otros 0,95 s. Recuperó la selección al recibir focus. Es una reproducción dirigida en navegador.
- En 1a2c7d5 pasaron las 169 comprobaciones de Node. El lint de GitHub señaló identificadores de navegador y de CommonJS sin declarar en los dos scripts nuevos. Se declararon en su ámbito y se repitieron localmente ESLint, auditoría estática y formato sin errores.
- El crítico observado con cuatro dados en horizontal cortaba parte de la primera cara. Tras distribuir el grupo en filas, la comprobación aislada de presentación validó de uno a seis dados en siete tamaños de 320 × 568 a 1366 × 768. Los 42 casos de geometría son independientes del recorrido de campaña.

## Decisión reservada

Dirección Técnica y Dirección Creativa deben comprobar en el S23 la continuidad después del ataque enemigo, la escucha, el contacto, la lectura táctil y el recorrido. La muestra no acredita el resto de la campaña, una sesión física, el tiempo de juego humano ni aprobación artística. Sin ampliación automática.
