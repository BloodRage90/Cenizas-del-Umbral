# 18.A.2.1 · Informe de aceptación de la muestra

**Para decisión de Dirección Técnica y Creativa.** La propuesta se limita a cinco figuras, C01–C03 y tres interpretaciones completas. No se extiende el estándar ni se da por aprobado el resultado artístico.

| Versión | Identidad recuperable |
|---|---|
| A · 18.A.2 | [af2ec9712934d6e873b5e454a455c3c49ea6e878](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/af2ec9712934d6e873b5e454a455c3c49ea6e878). El ejecutable entregado, 76f78b4, solo difiere en tres documentos. |
| B · 18.A.2.1 | [ae8bd92873d1c09d90e14b9a2a666bab7e30ca9a](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/ae8bd92873d1c09d90e14b9a2a666bab7e30ca9a). Mismo ejecutable en las tomas B y en el ZIP. |
| Rama | [feature/bloque-18-a-2-1-artistic-coherence](https://github.com/BloodRage90/Cenizas-del-Umbral/tree/feature/bloque-18-a-2-1-artistic-coherence) · [Inventario por archivo](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/af2ec97...feature/bloque-18-a-2-1-artistic-coherence) · [CI](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fbloque-18-a-2-1-artistic-coherence) |

## Cambios técnicos y reproducción

- **Juego.** Con Node 22.14.0 y el árbol de dependencias fijado, ejecutar `node scripts/build-vertical.cjs SALIDA` en una ruta nueva. El adaptador añade una entrada local, «18.A.2.1 · Muestra de Cael y Elara». Las tres modalidades de Libros comparten guardado. El equipo especial conserva su aspecto propio. Sin cambios en mapas, navegación, daño, defensa, reglas de decisión, claves ni publicación de Web DEV.
- **Dibujo.** `art/pixel-standard/vertical.cjs` utiliza Canvas y Playwright. Siete PNG en `dist/vertical` con 312 celdas, incluidas poses de reposo y retorno. Cael y Elara usan dos atlas cada uno, Maela uno y los jefes uno por figura. El generador valida bordes. `chapter.js` y `j04-scene.js` preservan anclas y temporización. La fase del paso se calcula por distancia. 2 697 570 bytes comprimidos y 24,14 MiB RGBA frente a 3,47 MiB en los siete originales. La diferencia de 20,67 MiB es teórica y excluye copias de texturas y recursos auxiliares.
- **Acción.** `prologue-cinema.js` reutiliza el reloj de escena, los efectos existentes, pausa, salto y movimiento reducido. Se conservan diálogos, decisiones y vídeo de apertura. Las correcciones de revisión incluyen encuadre de la fuente, sello dibujado, recogida de la orden y ocultación temprana del botón heredado del prólogo.
- **Música.** `scripts/chamber.py` toma los MIDI fuente. `dist/music/symphony/{elara,battle,j04}.mp3` reemplaza los tres másteres previos. `music.js`, `river.html` y `river-player.js` actualizan selección y créditos. Se conservan intro, Valdara, bosque y Custodio byte por byte. Los tres másteres anteriores se recuperan en A. Sin bancos, stems ni herramientas de render en el juego.
- **Revisión.** `tests/web-dev/{av18,campaign-consolidation,field-coverage,exterior18}.spec.cjs` permiten seleccionar la muestra con `AV21=B` y `WEB_DEV_DIR` apuntando al paquete. `art/revision-18-a-2-1.html` reúne cinco hojas, nueve pares de capturas y vídeos, y tres pares musicales. Las tomas usan estados de inspección y tiempos reales de Chromium a 960 × 540. C01 empieza tras el vídeo común. El avance por botón a los 3,3 s por plano abrevia la lectura. Las tiradas pueden diferir.

## Observación artística por figura y escena

| Objeto | Lectura de hojas y fotogramas | Reserva de aprobación |
|---|---|---|
| Cael | Escudo con estrella, placas y apoyo adelantado al extender la espada. La mano vuelve hacia el cuerpo. | La hoja de la espada se oculta parcialmente detrás de la cabeza en la carga. |
| Elara | El pelo cobrizo, el verde y la caída de la capa se leen al girar. El antebrazo interviene en la entrega. | Revisar la diferencia de silueta con Cael en filas estrechas. |
| Maela | Pelo cano recogido, delantal y hierbas. Recibe la copia en C02. | Comprobar el contacto de ambas manos en vertical. No se añadieron acciones de combate. |
| Custodio | El giro de la rueda y el alzado del puño preceden a la descarga. Las placas descienden al caer. | Valorar la sensación de peso a velocidad normal. |
| Nudo | Dos centros de color entre raíces ancladas, con apertura de ramas y repliegue. | Confirmar la distinción de focos con el fondo del puente. |
| C01 | Entrada, vuelta hacia el espectador, carta y giro de Elara. | La apertura de la reja sigue sugerida por pose y texto. |
| C02 | Aproximación, entrega a Maela, lectura de la segunda copia y partida. | Revisar la lectura del papel durante el relevo. |
| C03 | Elara se vuelve desde el río, el grupo avanza y recoge la orden en las huertas. | Comprobar ritmo, profundidad y relación con la música en reproducción continua. |

Solo se revisaron visualmente poses y fotogramas muestreados de las tomas. No se dispone de una evaluación audiovisual continua equivalente a la humana ni de confirmación de un modelo Astra específico. Se mantienen oclusiones breves al cruzarse con Nilo y diferencias con el reparto anterior. La muestra necesita una decisión sobre proporciones, color, lectura de los ataques y actuación antes de ampliarse.

## Producción y escucha

El acceso al sitio oficial de Virtual Playing Orchestra devolvió HTTP 403 en el proxy. Se usó [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e), CC0 1.0, grabada por Sam Gossner y Simon Dalzell, edición de Elan Hickler. Se verificaron 96 WAV contra los identificadores Git. [sfizz 1.2.3](https://github.com/sfztools/sfizz/releases/tag/1.2.3), BSD-2-Clause, se compiló con CMake sin JACK y con el objetivo `sfizz_render`. La advertencia sobre prioridad del hilo se produjo en render fuera de línea.

Con Python 3, Mido, NumPy, SciPy, sfizz_render y FFmpeg disponibles, ejecutar `python3 scripts/chamber.py CACHE fetch` y sustituir `fetch` por `test`. La prueba de combate de 34 s precedió a los másteres. Se corrigieron el fin prematuro de las colas y el exceso de metal. Se reforzó el enlace de frase con madera y timbal. Tras comparar 33 s nivelados se renderizó una vez cada pieza completa con `elara`, `battle` y `j04`. Se emplearon articulaciones SFZ, arcos de dinámica, ataques desplazados con semilla fija, posiciones estéreo, reverberación por convolución y retorno de colas al comienzo. MP3 estéreo a 44,1 kHz y 160 kb/s.

| Pieza | Duración · LUFS-I · dBTP | A/B de 33 s en LUFS-I | Escucha parcial a sonoridad igualada |
|---|---|---|---|
| Elara | 103,78 s · −14,1 · −2,6 | −18,2 / −18,2 | El arco del violonchelo adquiere grano y respiración. El cambio de ataque entre notas largas aún se percibe. |
| Combate | 93,33 s · −14,6 · −2,8 | −18,3 / −18,3 | El pulso de la cuerda corta se separa de las entradas de trompa. Revisar acumulación de graves con efectos de golpe. |
| Nudo | 95,24 s · −14,7 · −2,8 | −18,3 / −18,2 | El bajo marca el cinco mejor en el arranque. La madera se funde más con las cuerdas y pierde presencia solista. |

Se escucharon directamente fragmentos de cada par y uniones del final con el inicio de los nuevos másteres. La continuidad del pulso de combate se aprecia en esa unión. Falta escucha integral en altavoces y auriculares. El enlace de notas usa solapamiento de muestras sostenidas. No hay transiciones de legato grabadas para cada intervalo.

## Integridad y criterios de aceptación

Las pruebas dirigidas utilizaron Chromium 156 con Canvas y WebGL deshabilitado. Playwright operó la interfaz con teclado y controles táctiles emulados. Se distinguen los tres tipos de evidencia.

- **Recorrido natural.** Desde Juego nuevo, sin inyectar guardados ni forzar tiradas. En escritorio se comprobó el combate del fresno, el carro, J01 y la resolución de J04 por focos con Elara manual. En móvil de 390 × 844, la ruta base evitó J04. Un segundo recorrido móvil venció al Nudo por daño con Elara automática y completó el rescate en el muelle. Los tres cerraron el Libro II en B06. Tras la recarga se verificaron nivel 2, marca del arco, una sola orden y ausencia de entrada al monasterio. El avance automático de prueba omite C03 por interfaz.
- **Casos preparados.** 10/10 en el puente y defensa. Seis protagonistas, tres combinaciones con Elara, bloqueo perfecto e interrupción parcial contra el Custodio y el Nudo. Reloj de prueba controlado. Las nueve tomas B se grabaron por separado. Marcha continua en Valdara de 16,6–16,9 s, peleas de 17,3–17,8 s, diálogo, un detalle del bosque y tres secuencias. Audio de los vídeos ajustado con ganancia constante alrededor de −23 LUFS. La imagen mantiene el tiempo registrado. El muestreo puede perder fotogramas, sobre todo en cinemáticas.
- **Regresión.** La entrada al creador falló en el primer ensayo por una carrera con el botón heredado. Se corrigió antes de los recorridos válidos. La primera suite Node pasó 165/166 al quedar una aserción sobre un comentario obsoleto. Se sustituyó por comprobaciones de animación, pausa y tamaño de atlas. Resultado local final de 166/166, auditoría estática, ESLint y formato correctos en Node 22.14.0.

El anexo de validación registra el SHA de traspaso, pruebas complementarias, mediciones, huellas y resultados de GitHub Actions. Los tiempos son automáticos. Quedan fuera de la evidencia el dispositivo físico, su GPU, la aceptación humana de movimiento continuo, el tacto y la mezcla final. Ninguna ampliación está autorizada.
