# 18.A.2.5 · Agua y bronce

**Candidato para revisión de Dirección Creativa · Libros I y II**

| Referencia | Revisión |
|---|---|
| Base autorizada de 18.A.2.4 | `d70c178c7a286725dc75b5d44f15b1a4a63a79e1` |
| A jugable · Escenarios vivos | `6f0c2881f8aacb02dfbd92cd3841305b4aa7549a` |
| B jugable · Agua y bronce | `e006e67b4059465e5ee5928b76eb7203fd4ee313` |
| [Rama autorizada](https://github.com/BloodRage90/Cenizas-del-Umbral/tree/feature/bloque-18-a-2-5-audiovisual-polish) | [Cambios de producción por archivo y commit](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/d70c178...e006e67) |

La entrada «18.A.2.5 · Agua y bronce» comparte la partida de Libros en el mismo origen. Conserva los selectores anteriores, los seis protagonistas, las 36 identidades, los 42 atlas y las siete partituras VSCO 2 CE + sfizz. El cambio se concentra en presentación, mezcla y gestión de recursos. No cambia reglas, economía, canon, controles de Elara, geometría ni ventanas de reacción. Los SHA-256 de las siete pistas coinciden. Sin contenido posterior a B06 ni despliegue.

## Qué comparar en pantalla

| Problema | Cambio en B | Prueba y reserva |
|---|---|---|
| Fuente y telas de la plaza casi inmóviles | Chorros en perspectiva, dos paños con máscara propia y restitución de la zona descubierta | Comparar con cámara quieta y durante la marcha. El resto de la arquitectura queda fijo. |
| Agua y vegetación del bosque | Dos muestras de la pintura fluyen dentro de una máscara fija. El viento varía según la planta | Revisar corriente, caída y bordes en desplazamiento. Sigue habiendo vegetación pintada. |
| Taller | Giro del interior de la rueda en su plano inclinado, fuego localizado y parada de maquinaria según estado | Contrastar eje y llama sin arrastrar la estructura. Revisar timbre a volumen moderado. |
| Casco del embarcadero | Recorte independiente y reconstrucción estrecha de agua y madera | Observar la quilla y el borde superior en el balanceo. No se ha repintado todo el fondo. |
| Espíritu del sauce | Marcas sobre el sendero, ajuste de escala y centro del combate | La senda conserva su posición a la derecha. Comparar cuerpos y margen táctil. |
| Cuervo y farol | Separación del farol sobre el pavimento del taller | Revisar vuelo y barandilla en las cuatro vistas. |
| Fresno y Ordan | Nuevas posiciones y atenuación local del detalle de fondo | Comparar la formación con Elara y Ordan y la distancia al título. |
| Nudo de J04 | Aliados en el puente y separación del follaje, ancla del Nudo conservada | Ver ataque y defensa. Se conservan ambos focos y el diseño orgánico. |
| Cofre del lindero | Se oculta si coincide con una figura al combatir. Recupera su tratamiento de exploración al salir | El panel y el cuerpo de Cael son prioritarios. La atenuación del atrezo durante la lucha se mantiene. |

Los apoyos nuevos pasan por la comprobación de terreno transitable. Se respeta la formación ya guardada. Se recortan las zonas de las pinturas existentes y se recomponen en Canvas, sin un segundo fondo completo. El motor crea capas al entrar en vista, retira las inactivas con una tolerancia de 1,1 s y omite animación ornamental en reducción. Puede conservar oclusiones de contacto. No se han generado ilustraciones nuevas ni alterado los atlas. La revisión de armas, zancada y efectos es muestral. Se mantienen poses y tiempos originales.

## Sonido

El panel separa música, ambiente y efectos y añade silencio general. La síntesis propia combina ruido filtrado, transitorios irregulares y solape de 300 ms. La ganancia ambiental baja al 59 % durante diálogo y al 38 % en combate. Se desconectan las fuentes al terminar y se limpia la caché al cambiar de mapa. No hay muestras externas nuevas, otro banco ni otro reproductor musical de producción.

En las cuatro vistas, con música y efectos apagados siguieron tres bucles de plaza. Con ambiente apagado o silencio general quedaron cero tras la transición y al reactivar volvieron tres. Los saltos de unión medidos fueron menores que el máximo de muestras contiguas del mismo búfer. Es una comprobación técnica limitada. Quedan pendientes naturalidad, fatiga, inteligibilidad, altavoces, auriculares y navegadores en teléfonos físicos.

Se instrumentó también la salida ambiental en Chromium táctil 390 × 844. Con la señal de pausa de combate preparada el pico de la ventana de observación pasó de 0,01167 a 0, y al reanudar a 0,01955. La posición cero del deslizador y el silencio general dieron 0. Al recargar persistieron ambiente 100, efectos 0, música 100 y el silencio marcado. Un primer ensayo llamó a la función de pausa de forma aislada durante la exploración. El siguiente fotograma repuso la señal de exploración y el ensayo falló. La repetición mantuvo la señal que consulta la escena cada fotograma. El control de pausa de C03 se ensayó aparte.

## Encuadres y alcance de las tomas

La comparación preparada comprende 68 capturas por lado tras asentarse la cámara. Se midió el borde superior del panel menos la coordenada vertical proyectada del apoyo más bajo. Valores negativos indican solapamiento vertical con la franja del panel. Este indicador no mide cada píxel de arma, sombra o aviso temporal.

| Resolución | Margen mínimo A | Margen mínimo B | Caso más ajustado de B |
|---|---:|---:|---|
| 1280 × 720 | 58 px | 147 px | Sauce |
| 844 × 390 | 39 px | 14 px | Sauce |
| 667 × 375 | 30 px | 5 px | Sauce |
| 390 × 844 | −75 px | 4 px | Molino, río |

En vertical los cinco solapamientos de A fueron la bruja, el fresno, J04, las raíces y el río del molino. B registró cero en las cuatro vistas. Hay menos holgura en los dos formatos apaisados pequeños y siguen apareciendo avisos fugaces junto al panel. Revisar en movimiento especialmente el sauce, donde Elara queda a 5 px de la franja táctil en 667 × 375. El comparador incluye las vistas completas y detalles de igual tamaño de los cinco casos prioritarios. Las hojas de contacto y Formaciones.csv cubren el resto.

En la toma de acción de J04 se pulsó atacar, terminar turno y bloquear en la interfaz del juego con un reloj de prueba a 20 fotogramas por segundo, sin pista sonora añadida. El historial registró «Bloqueo perfecto» en ambos lados. La tirada del Nudo falló, por lo que ese vídeo no demuestra mitigación de daño. Los estados preparados y estas tomas quedan separados de los recorridos naturales.

El comparador se ejecuta tras extraer el ZIP con `node Revisar.cjs` en el directorio extraído. Abrir [el visor local](http://127.0.0.1:4185/). Alternar A, B o ambas y elegir qué lado escuchar. La pestaña Combate ofrece ampliaciones calculadas sobre la misma captura. Las tomas de escenario son el lienzo del juego de 960 × 540 y la mezcla capturada en origen. Se comprobaron posición y cámara al inicio y a los 8,8 s. Después se caminó con teclado más de 60 unidades y se invirtió la marcha. La muestra de reducción es estática.

| Sonido en el visor | A | B | Lectura |
|---|---:|---:|---|
| Ambiente de plaza | 22,502 s · −49,5 dBFS | 22,481 s · −46,1 dBFS | Salida Web Audio aislada. A requiere música activa aunque se excluye del registro. En B se apagaron música y efectos por interfaz. |
| Mezcla del taller | 22,233 s · −30,5 dBFS | 22,171 s · −30,5 dBFS | Audio de la marcha extraído sin recodificación ni sustitución de música. |

Niveles medios de FFmpeg, sin normalización individual. B tiene 3,4 dB más de ambiente en esta muestra. Para juzgar solo el timbre conviene compensar esa diferencia. El visor cargó 56 medios sin errores en la prueba de las cuatro resoluciones. Se verificaron reproducción y selector de audio en escritorio, integridad del ZIP y decodificación de las diez pistas de vídeo. Las comprobaciones fueron automatizadas y por fotogramas, sin escucha humana ni visionado continuo a tiempo real.


### Movimiento observado con cámara fija

Se tomaron cuatro muestras por segundo en los primeros ocho segundos de vídeo. A partir de 0,5 s se compararon pares separados por medio segundo dentro de recuadros iguales en ambas versiones. La tabla da la mediana del porcentaje de píxeles que cambiaron más de 12 niveles de gris sobre 255. Incluye ruido de compresión y elementos próximos. Mide actividad, sin puntuar naturalidad.

| Región | A | B |
|---|---:|---:|
| Fuente | 2,49 % | 12,03 % |
| Paño izquierdo | 1,31 % | 6,48 % |
| Paño derecho | 8,81 % | 15,60 % |
| Cascada | 27,82 % | 27,98 % |
| Agua bajo el puente | 18,30 % | 19,15 % |
| Horno | 18,41 % | 11,05 % |
| Rueda | 18,52 % | 16,12 % |
| Casco | 32,35 % | 25,62 % |

La diferencia de actividad es especialmente clara en la fuente y las telas. En el bosque es pequeña y en taller y barca la superficie que cambia se reduce. Conviene evaluar el sentido de la corriente, el giro y los bordes con el visor. Movimiento.csv incluye los recuadros y los resultados sin redondear a dos decimales.

## Rendimiento en la misma máquina

Chromium 156.0.8078.79, Node 22.14.0, Canvas, 844 × 390 emulado. Un navegador por recorrido en la comparación principal. Cada lado recorrió plaza, taller, plaza, lindero, bosque, embarcadero, bosque, lindero, plaza y taller con un tramo de 61 s en cada visita. Movimiento horizontal con teclado, cámara normal y entrada a cada escena mediante la función del juego expuesta al banco de pruebas. Se excluyen las transiciones de los tiempos por fotograma. La duración corresponde al muestreo, sin equivalencia con tiempo de juego humano.

Por fila se muestra la mediana de los diez percentiles de tramo de requestAnimationFrame, el peor intervalo y la memoria proporcional de los procesos visibles de Chromium cada cinco segundos. PSS central es la mediana de medianas de tramo y PSS máxima la mayor muestra. Las mediciones normales se hicieron en sesiones distintas de la misma máquina.

| Edición y perfil | Tiempo (s) | p50 (ms) | p95 (ms) | p99 (ms) | Pico (ms) | PSS central (MiB) | PSS máxima (MiB) |
|---|---:|---:|---:|---:|---:|---:|---:|
| A normal | 609,963 | 16,7 | 17,4 | 18,9 | 69,5 | 481,8 | 502,8 |
| B normal | 609,975 | 16,7 | 17,55 | 18,8 | 60 | 466,95 | 492,5 |
| A reducido | 609,977 | 16,7 | 17,1 | 18,9 | 88,9 | 471,8 | 494 |
| B reducido | 609,957 | 16,7 | 17,1 | 18,35 | 56,8 | 455,35 | 480,7 |

| Edición y perfil | Texturas / regionales | Bucles | Carga / recarga (ms) | Entrada (ms) | PSS inicial → final (MiB) |
|---|---:|---:|---:|---:|---:|
| A normal | 127 / 41 | 3 | 791 / 719 | 110,5 | 457,9 → 485,8 |
| B normal | 120 / 34 | 3 | 787 / 670 | 89 | 446,1 → 475,2 |
| A reducido | 127 / 41 | 3 | 664 / 556 | 107 | 457,7 → 476,6 |
| B reducido | 87 / 1 | 3 | 824 / 685 | 31 | 441,4 → 460 |

Los recuentos son máximos observados después de estabilizarse la escena. La entrada es la mediana de tiempo hasta reconocer la textura de mapa. La estimación RGBA del CSV suma superficies distintas por dimensiones y no equivale a memoria residente. Las cargas y recargas son observaciones individuales.

En normal el p50 se mantiene en 16,7 ms y el p95 sube 0,15 ms. El máximo PSS baja 10,3 MiB y hay siete texturas regionales menos en el peor caso. Las medianas de memoria de inicio a fin aún suben 27,9 MiB en A y 29,1 MiB en B. El recorrido comienza y termina en mapas diferentes. Estas cifras no demuestran ni descartan una fuga.

El primer par reducido coincidió con otras cargas de navegador desiguales. Sus p95 de 18,25 / 45,55 ms y picos de 178,8 / 260,3 ms se conservan en Concurrente.csv como observaciones bajo carga. Se repitió la ruta completa por turnos para la comparación principal. Se conserva por separado el intento reducido interrumpido antes de concluir los diez tramos.

En la plaza a 1280 × 720, A registró p50/p95/p99 de 16,7 / 17,3 / 19,8 ms y un pico de 63,6 ms durante 60,999 s de perfil normal.

En la plaza a 1280 × 720, B registró p50/p95/p99 de 16,7 / 18,3 / 19,8 ms y un pico de 116,1 ms durante 60,993 s de perfil normal.

En el perfil reducido aislado el p95 vuelve a 17,1 ms en ambos lados. El pico de PSS de B baja 13,3 MiB. Las capas regionales pasan de un máximo de 41 a 1. La carga inicial y la recarga de B tardaron 160 y 129 ms más que en A. En escritorio la mediana mantiene el objetivo de 16,7 ms, con p95 un milisegundo mayor y un pico aislado de 116,1 ms. La prueba de escritorio es una sola visita a la plaza. Esos resultados y las diferencias bajo carga impiden garantizar fluidez constante en equipos limitados.

## Validación y límites

| Alcance | Resultado comprobado |
|---|---|
| Node dirigido | 16 correctas. Reloj, contacto, defensa, navegación, música y prólogo. |
| Juego nuevo → B06 | 3 recorridos completos. Escritorio con focos, móvil sin cerrar J04 y móvil por daño con rescate en el muelle. Una combinación de escritorio omitida por diseño. Se utilizaron los controles de la campaña, sin preparar la partida ni forzar tiradas. |
| Defensa y animación en estados preparados | 33 correctas en escritorio. 16 bloqueos perfectos, 5 parciales, 6 poses en el puente y 6 grupos del fresno. |
| Formaciones | 68 de A y 68 de B. Diecisiete encuentros por cuatro tamaños. Capturas de examen, sin equipararlas a victorias. |
| Exteriores y reparto | 13 correctas y 15 combinaciones omitidas por diseño. C03 pausada, recuperada y repetida, reparto y profundidad, siete parejas de audio, muelle, medicinas, patio y montaje del eje. |
| Mezcla | Seis estados por resolución en las cuatro vistas, más la comprobación de pausa y persistencia en vertical. |
| Playwright general local | 95/96 en la primera pasada. Espera de 8 s agotada en forest-path.cjs al mover al personaje hacia el Monasterio en la prueba de C03 de escritorio. El mismo caso pasó al repetirlo en el mismo Chromium y SHA sin modificar el límite. |
| [Revisión previa de GitHub](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51039649386) | Correcta, 166 pruebas Node sin fallos ni omisiones. |
| [Empaquetado de GitHub](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51039649513) | Correcto. El ZIP anterior al cifrado coincide por SHA-256 con el reconstruido localmente. |
| [CI general de GitHub](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51039649402) | Primer trabajo cancelado a los 45 min durante la instalación de paquetes multimedia de Ubuntu. [Segundo intento](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/51039649402/job/157614355166) correcto con el mismo SHA. Node 166/166, Playwright 96/96, comprobaciones estáticas, lint, formato y artefacto de prueba aislado. |

Los ensayos de trabajo detectaron un conflicto de nombre al abrir la carpeta piloto y la ausencia de un archivo nuevo en el inventario Git del primer montaje. Se corrigieron antes de medir B. La inspección de las primeras formaciones mostró poco margen en vertical y un cruce de Ordan con el título. Se corrigieron las marcas de apoyo y se repitió la matriz. El lint de desarrollo detectó un acceso global a fetch que se hizo explícito. Los ensayos intermedios no son tomas finales.

## Integridad y recuperación

- Seleccionar el commit jugable B en una copia limpia para reproducir el paquete con `bash scripts/package25.sh DIRECTORIO_NUEVO`. El script normaliza fechas y permisos en Linux. El último commit de documentación se identifica con `git log -1 --format=%H -- docs/production/BLOQUE-18-A-2-5.md`.
- El ZIP jugable contiene 154 160 807 bytes. SHA-256 `05577e6c7fabcb625dfcfd92f36e24bc133b25eac628a69f432764c7a4e42ef8`. El archivo CMS de Actions utiliza AES-256-GCM y caduca el 5 de enero de 2027 a las 10:56 UTC. SHA-256 del CMS `e49907e676d292890343336c561039f43c646aa0cd5ab7ddf0a1a8d5f7e92067`.
- La integración de GitHub recuperó el artefacto cifrado. La descarga mediante la CLI recibió HTTP 403. No se pudo comprobar aquí el descifrado directo del binario remoto. Sí se probó el ciclo CMS local y se contrastó el SHA del ZIP con el publicado por el trabajo remoto.
- El kit privado incluye clave, instrucciones y una recuperación sin conexión con Node 22. Se verificó el mismo ZIP a partir de los juegos extraídos 18.A.2.3 y 18.A.2.4 y del árbol B, reutilizando 193 archivos sin modificaciones. Guardar el kit fuera del repositorio y conservar uno de estos orígenes. La recuperación local no depende de la retención de Actions.
- Extraer el juego, ejecutar `node Iniciar.cjs` y abrir [la dirección local](http://127.0.0.1:4173/). Usar el mismo origen y perfil de navegador para acceder a las partidas existentes. No se publicó una nueva web.

El comparador incluye SHA256SUMS. Los registros privados adjuntos enlazan tomas con los SHA de compilación, pruebas, tiempos, huellas y resultados por tramo. Las capturas B proceden de la compilación de e006e67 y los vídeos de su ZIP reproducible. Las escenas de ensayo usan instrumentación externa al juego distribuido.

**Decisión pendiente de Dirección Creativa.** Valorar en movimiento las capas, el margen del panel, los ataques, la escucha prolongada y el rendimiento térmico y táctil en dispositivos físicos. Las resoluciones móviles son emuladas. No hay certificación de Android, iOS, GPU física ni aceptación artística o auditiva. Producción detenida en este bloque.
