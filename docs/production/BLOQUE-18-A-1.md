# 18.A.1 · Libros I y II

Candidato de revisión en `feature/bloque-18-a-1-functional-closure`. La [CI de la base](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50041637935) terminó correctamente en `f9d0abdf2a44bed12f5cdd7df2056b09f9074067`. El [juego empaquetado](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/325c5f93638cfc6abd61648310818d39b44aa205) incluye el último cambio funcional de `5cb1447`. Las revisiones posteriores afectan a pruebas y documentación.

## P0 · Matriz narrativa

Se conservan las referencias de [18.A](BLOQUE-18-A.md), el cotejo con las fuentes literarias v3.1 y la [revisión musical](BLOQUE-18-A-MUSICA.md). Las interacciones son adaptaciones jugables sujetas a revisión editorial. La columna de evidencia distingue la [campaña desde Juego nuevo](../../tests/web-dev/campaign-consolidation.spec.cjs), la [interfaz con estado preparado](../../tests/web-dev/exterior18.spec.cjs) y las pruebas de lógica de [Valdara](../../tests/valdara-paths.cjs) y [la ribera](../../tests/book2-river.cjs).

| Tramo | Acción y consecuencia comprobable | Cobertura |
|---|---|---|
| P01–P03, C01 | Carta, puente, creación y entrada en la plaza | Campaña con Cael. Otras respuestas iniciales sin barrido exhaustivo |
| V01–V02, 1A | Ir al portal, acompañar a la vecina a la botica y volver a Maela. El acompañamiento no implica consentimiento. El testimonio puede ser oral, privado o parcial | Campaña con recarga durante la escolta. Tres resultados de lógica con recibo |
| 1B | Acceso por Engañar o Esconderse. Original, copia o pista. El original alerta a la oficina. Tablón y salida de servicio en el patio del depósito | Tres resultados de lógica. Interfaz desde el depósito con original y recarga. La vía directa al taller conserva su alternativa breve |
| V03–V05 | Croquis de Ordan, conversación sobre la aldaba, válvula y eco. Embate respeta el requisito del taller | Campaña por el croquis con recarga en combate. Sin recorrido independiente de cada réplica |
| V06–V07, J01 | Guardia, Buscar, vidrio del registro, presentación del Custodio y ruedas | Campaña con avance de escena en escritorio y omisión móvil. Dos ruedas, victoria y nivel 2 |
| V08, C02, B01 | Reunión, depósito de copia y paso al Lindero | Campaña con comprobación de continuidad hasta el cruce |
| B02–B03 | Pregunta de Elara, broche, paño o combate del fresno y orden de entrega | Campaña de escritorio por combate con recarga y móvil por paño. El fresno tiene identidad propia, fuera de QA-23 |
| 2A | Señal o Escuchar, Fuerza o palanca. Fijar la cuerda al poste, regresar al arriero y levantar la viga. Retirada, guía o fragmento sellado | Lógica de las tres salidas y de habilidades. Campaña con guía. Interfaz del muelle con recarga tras el amarre y comprobación de un solo fragmento |
| 2B | Dar paso al animal, calzar la rueda y encajar el eje desde el otro costado. Artesanía opcional. Se pueden salvar las medicinas sin carro | Campaña por montaje y reserva para cautivos. Interfaz con recarga y entrega alternativa a viajeros. Lógica de éxito y fallo |
| B04 | Desagüe o grava. La crecida impide cruzar por la parte baja | Recorrido por losas. Geometría de ida y vuelta de la ruta alta en prueba aislada |
| B05, J04 | Decisión de combatir al Nudo y control de Elara | Rutas y límites en la tabla de validación |
| B06, C03 | Pausa y recuperación, reproducción desde diario, salto de ida y vuelta, peldaño y marca de tres líneas | Interfaz controlada en cuatro tamaños. En campaña se omite C03, se guarda y se comprueba la orden única y el cierre exterior a nivel 2 |

## P0 · QA-23

La [matriz de origen](BLOQUE-18-A.md#p0--qa-23) documenta 98 casos acumulados por grupos en 17.C. Se mantiene esa evidencia del motor sin modificarlo. En cada fila, **base** cubre formación guardada, entrada, elección, ataque, reacción, Resonancia con recarga, victoria, salida y estabilidad del botín tras reabrir, además de caída, vuelta al punto seguro y recarga sin victoria ni combate. La caída parte de 1 PG y pierde 3 de 12 brasas. La afinidad se verificó por mensaje y pérdida de PG. El dúo corresponde a Juramento gemelo. N/A identifica acciones que no ofrece ese encuentro.

En [pruebas de defensa](../../tests/web-dev/field-coverage.spec.cjs) se pulsa el botón visible según el progreso de la reacción y se exige el resultado en el historial del motor. Se usan reloj virtual, iniciativa controlada y 5 PI. En 17.C se añaden 23 bloqueos perfectos y seis interrupciones parciales a la interrupción total previa. Los 21 casos de Libros pasaron por la entrada de pixel art con su propio guardado. Se verificaron 16 bloqueos perfectos y cinco interrupciones parciales. P significa bloqueo perfecto y U interrupción parcial. Son casos aislados. La coincidencia de un enemigo con un mapa no certifica su presencia en todas las rutas ni su aprobación literaria.

| ID | Zona | Base 17.C | Débil / resiste | Perfecto 17.C | Interrupción 17.C | Dúo 17.C | Brasas | Libros aislado |
|---|---|---|---|---|---|---|---:|---|
| echo | I | Sí | corte / arcano | Sí | N/A | N/A | 7 | P |
| custodian | I | Sí | fuego / corte | Sí | Total y parcial | N/A | 15 | P + U |
| taller-fungal-brute | I | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| taller-clockwork-raven | I | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| criptas-glass-serpent | I | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| lindero-raices | II | Sí | corte / fuego | Sí | Total y parcial | Sí | 5 | P + U |
| lindero-campana | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| chest-guardian | II | Sí | arcano / corte | Sí | Total y parcial | Sí | 10 | P + U |
| mill-river | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| mill-wheel | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| molino-ember-wolf | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| molino-redcap-miner | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| bosque-marsh-hag | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| bosque-willow-spirit | II | Sí | arcano / perforación | Sí | Total y parcial | Sí | 5 | P + U |
| embarcadero-drowned-knight | II | Sí | corte / fuego | Sí | N/A | Sí | 5 | P |
| j04 | II | Sí | fuego / corte | Sí | Total y parcial | Sí | 12 | P + U |
| roots | 17.C | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| monasterio-frost-revenant | Posterior | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| archivo-rune-beetle | Posterior | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| enfermeria-ash-drake | Posterior | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| capilla-iron-boar | Posterior | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| enfermeria-campana | Posterior | Sí | corte / fuego | Sí | N/A | Sí | 5 | Fuera |
| ash | Posterior | Sí | fuego / corte | Sí | Total y parcial | Sí | 20 + 20 | Fuera |

Los dos primeros encuentros son en solitario. En las pruebas aisladas de campo se habilita a Elara, también en zonas del Libro I. En J02 las dos ganancias corresponden al combate y al nicho. Los seis encuentros posteriores se comprueban exclusivamente en la modalidad histórica. La fila `roots` corresponde a la polilla de 17.C. No se ha convertido esa fila en evidencia del fresno. Quedan por medir la precisión humana de las ventanas y la continuidad de cada enemigo opcional en una partida natural.

## P3 · Equilibrio preliminar

[Simulación](../../tests/balance181.cjs) con las identidades y dotes del creador simple, seis perfiles, 64 semillas por combinación, dos encuentros a nivel 1 y dos políticas defensivas. Cada combate empieza con PG completos y dos pociones. Se usan mecanismos, poción con 5 PG o menos, proyectil de mago cuando está disponible y ataque. La defensa ideal responde a los avisos a 610 ms. Las 1.536 simulaciones se separan de la evidencia de interfaz.

| Perfil | PG 1 → 2 | CA 1 | Victorias ante eco sin bloqueo / perfecto | Pociones gastadas ante eco sin bloqueo / perfecto |
|---|---:|---:|---:|---:|
| Cael · Guardia | 15 → 23 | 19 | 64 / 64 | 0 / 0 |
| Eiren · Explorador | 10 → 15 | 17 | 64 / 64 | 3 / 0 |
| Soren · Tejedor | 14 → 20 | 12 | 64 / 64 | 1 / 0 |
| Kaira · Berserker | 15 → 23 | 15 | 64 / 64 | 0 / 0 |
| Vesper · Sombra | 11 → 17 | 17 | 64 / 64 | 12 / 0 |
| Nimra · Arcanista | 15 → 22 | 13 | 63 / 64 | 32 / 0 |

La ruta de ruedas del Custodio dio 64/64 victorias por política y perfil sin gastar pociones. Nimra acusó más la resistencia arcana del eco. Conviene observar su experiencia con jugadores antes de cambiar atributos. Se mantuvieron precios y estadísticas. Se reprodujo el cobro de ocho brasas con la mochila llena en Tovin. Ahora los tres vendedores desactivan la compra al llegar a nueve pociones y vuelven a comprobar el límite en la transacción. La prueba de lógica también cubre la compra única de tiza, la recompensa del molino (+20, poción y capa), su idempotencia y la CA al equipar y retirar la capa.

## Integración y conservación

- `e73f9c1` añade [puesta en escena](../../dist/book-props.js) y [Valdara](../../dist/valdara-paths.js). `f0b91b6` incorpora [ribera](../../dist/book2-river.js) y guarda la posición de la aproximación automática. El [capítulo](../../dist/chapter.js) integra objetivos de proximidad y conserva los campos previos. Las nuevas fases se guardan en `flags` y `book2` dentro de V2. El [HTML](../../dist/chapter.html) carga la capa visual. Las rutas resueltas no requieren repetir los pasos nuevos.
- `5cb1447` corrige las compras. `325c5f9` incorpora la matriz de defensa y el recorrido ampliado. Sin cambios de contratos del motor, atlas, pistas, versiones anteriores ni infraestructura. El comparador reprodujo las siete parejas en escritorio.
- Pruebas dirigidas de Valdara y encuentros 8/8 y ribera 11/11. Integración con Node 22.14.0 y pnpm 11.25.0. `node --test tests/*.cjs` dio 165 aprobadas. El acceso a la ruta predeterminada del almacén de pnpm falló al encadenar tareas. Informe estático, ESLint y formato pasaron invocando directamente los ejecutables de la instalación bloqueada.
- Chromium con Canvas. En `exterior18.spec.cjs` pasaron 9 pruebas y se omitieron 15 por perfil. C03, salto y recarga en 1280 × 720, 844 × 390, 667 × 375 y 390 × 844, sin desbordamiento horizontal. Las pruebas de rama aíslan encuentros de camino. El primer montaje quedó interrumpido por la Bruja del pantano. Los recorridos continuos mantienen los encuentros naturales.
- El Worker local necesita la versión de Node del flujo Web DEV. Wrangler rechazó 22.14.0 y pasó en 22.22.3. Se comprobaron 15 rutas con 401 anónimo, credenciales incorrectas, acceso válido, HEAD, rango de audio, SHA y caché privada. Playwright se ejecutó sobre el mismo paquete servido localmente. No se ejecutó toda la suite histórica con `--browser` bajo Wrangler.
- Paquete de juego de 262 archivos, lanzador local e instrucciones. Integridad ZIP, identificador y módulo visual servidos por el lanzador verificados. SHA-256 de `Cenizas-18A1.zip` igual a `6571f96e09f51a8049059e4d2cc0ab5acfffbcdc74e64ed1fa53378b25840682`. Se mantiene la introducción que reproduce el juego. No se adjuntan maestros WAV ni grabaciones anteriores.

### Rutas desde Juego nuevo

Sin escribir partidas ni alterar el azar. Los tiempos corresponden a automatización. Las primeras ejecuciones móviles expusieron dos lecturas prematuras en la prueba. El controlador espera ahora las coordenadas tras recargar y la confirmación del guardado al omitir la presentación del Custodio.

| Perfil | B03 y parada | J04 | Resultado |
|---|---|---|---|
| Escritorio | Combate, eje e Iria | Focos con Elara manual | B06 con recarga en 199 839 ms |
| Móvil emulado | Paño y salida directa | Paso sin combatir | B06 con recarga en 164 039 ms |
| Móvil emulado | Paño, amarre con recarga, liberación y guía | Daño con Elara automática | B06 con recarga en 185 892 ms |

[Preflight del paquete](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50044889827) aprobado. [CI integral del juego](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50044889846) y [ejecuciones por revisión](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fbloque-18-a-1-functional-closure) permiten comprobar el estado por SHA. La [continuidad](../CONTINUIDAD.md) identifica los cortes de juego y pruebas.

### Decisiones pendientes

Dirección creativa debe valorar las adaptaciones de diálogo, los personajes de escena y la legibilidad del recorrido. Quedan la revisión auditiva y visual final, las partidas de equilibrio con personas y las pruebas físicas de móvil, mando y Android. La emulación en Chromium no acredita esos dispositivos. No se promovió el candidato, no se creó APK ni se produjo material de Libro III.
