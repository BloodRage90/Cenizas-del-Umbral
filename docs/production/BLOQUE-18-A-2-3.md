# 18.A.2.3 · Reparto de los libros I y II

[Base 458619e](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/458619ec5341757f571e30d9356ba08b2ea98519) · A `4790d5b4d1a1188edfd342337a0bc4c9c427a0d8` · [B jugable acc0684](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/acc068402766ed100888f1e7a9b2263ae6e8351a). El HEAD de entrega añade pruebas, comparador y documentación. En el menú elegir **18.A.2.3 · Reparto ilustrado**. Comparte la ranura de Libros. Las entradas anteriores siguen disponibles.

## Cobertura técnica y alcance de la aceptación

36 identidades con representación en el campo, en combate o en el intercambio de testimonios hasta B06. Las 36 tienen integración en la variante nueva. Son seis protagonistas, Elara, doce habitantes (incluidos los otros dos compañeros) y diecisiete adversarios. Dieciséis encuentros pertenecen a QA-23 y el decimoséptimo es el combate opcional del fresno. Quedan cero identidades de esta lista sin recurso enlazado. La aprobación artística, la continuidad perceptual de todas las poses y la prueba física siguen abiertas. Los nombres mencionados sin presencia escénica, el personal anónimo referido en el diálogo y los retratos del creador no se cuentan como figuras en el mapa. No se añaden misiones ni actores al combate.

Se recuperó REFERENCIA.png de 18.A.2.2 como guía de ImageGen. Las imágenes de comparación están tomadas del juego y la hoja de diseño muestra celdas de los atlas, sin fotomontajes sobre mapas. Para rol y acción se contrastaron ART-BRIEF, CHARACTER-BIBLE, los perfiles de combat.js, residents, villagers, las rutas de Valdara y el guion del río. La apariencia visual no amplía el canon.

### Matriz de figuras

En las dos matrices, los nombres de salida son archivos .webp de dist/roster salvo indicación expresa. «Marcha» comprende reposo y cuatro orientaciones con pasos por distancia. «Combate» incluye guardia, preparación, extensión, contacto, recuperación, técnica, daño y caída. Las columnas de revisión indican dónde inspeccionar el resultado, no una aprobación humana. Los perfiles de héroe en A usaban pixel/ID y su tira de poses salvo Cael y Elara en atelier. Las acciones de combate en B usan el sufijo Fight.

| ID y nombre | Función y lugar | Rasgo visual | A → B | Acciones y revisión |
|---|---|---|---|---|
| guardia · Cael | Guerrero, I–II | Escudo, acero, azul y oro | atelier/cael → cael | Marcha y combate, C02–03, puente y vídeos |
| explorador · Eiren | Explorador, I–II | Elfo, arco y aljaba | pixel/eiren → eiren | Marcha y combate, tres fases en J04 |
| tejedor · Soren | Mago, I–II | Orco, cayado y brasas | pixel/soren → soren | Marcha y combate, tres fases en J04 |
| berserker · Kaira | Guerrera, I–II | Orca, dos hachas | pixel/kaira → kaira | Marcha y combate, tres fases en J04 |
| sombra · Vesper | Pícara, I–II | Mediana, capucha y dagas | pixel/vesper → vesper | Marcha y combate, tres fases en J04 |
| arcanista · Nimra | Maga, I–II | Gnoma, cristal y runas | pixel/nimra → nimra | Marcha y combate, tres fases en J04 |
| elara · Elara | Guardia y compañera, I–II | Coleta cobriza y manto verde | atelier/elara → elara, se conserva atelier/letter | Marcha, combate, técnicas, C01–03 y diálogo |
| maela · Maela | Comerciante y custodia de pruebas, plaza | Mujer mayor, chal y vestido | atelier/town 0–9 conservado | Espera, recibir y guardar, profundidad near/far y C02 |
| courier · Nilo | Mensajero, plaza | Joven de cuero y bolsa | atelier/town 10–19 conservado | Carrera por ruta, Valdara |
| depot · Depósito | Atención del depósito y diálogo del escriba, plaza | Azul, libro | residents → depot | Puesto fijo, depot |
| ordan · Ordan | Campanero, comercio y grupo, taller | Enano canoso con martillo | pixel/ordan y residents → ordan | Puesto y combate, forge y fresno |
| guard · Vigilia | Guardia, criptas | Casco y lanza | guard de Elara → guard | Puesto fijo, watch |
| ranger · Iria | Exploradora y grupo, bosque | Elfa arquera con capa parda | residents y npc-atlas → ranger | Puesto, combate y C03 si acompaña, ranger y fresno |
| boatman · Tovin | Barquero y mercader, embarcadero | Remo y cuerda | residents → boatman | Puesto fijo, tovin |
| apprentice · Tessa | Aprendiz, taller | Trenza y delantal | npc-citizens → apprentice | Ruta, forge |
| pilgrim · Bren | Peregrino, bosque | Mochila y capucha | npc-citizens → pilgrim | Ruta, bren |
| witness · Vecina | Testigo, portal y botica | Pañuelo y cesto | book-props geométrico → witness | Espera y escolta, witness |
| neighbor · Testigo | Segundo testimonio, plaza | Ropa de trabajo | Solo diálogo → neighbor | Gesto al decidir la firma, man |
| driver · Arriero | Rescate del muelle | Sombrero y camisa azul | book-props geométrico → driver | Bajo la viga y liberación, driver y ruta de daño |

### Encuentros

El original de cada variante de campo es pixel/enemy-ID.png. B usa la tira identificada abajo también para la aparición cuando procede. Cada fila tiene una prueba aislada y una toma identificada por el ID de encuentro. P indica bloqueo perfecto y R reacción parcial adicional. Las pruebas de campo no acreditan haber recorrido toda una partida con cada enemigo o protagonista.

| Encuentro | Adversario y función | Sitio | Atlas A → B | Acciones y comprobación |
|---|---|---|---|---|
| echo | Eco de ceniza, válvula | Taller | echo → echo | Combate, P |
| custodian | J01 Custodio, ruedas y conducto | Criptas | vertical/custodian → custodian | Entrada, carga, exposición, derrota, P y R, vídeo |
| taller-fungal-brute | Bruto de hongos | Taller | fungal-brute → fungal-brute | Combate, P |
| taller-clockwork-raven | Cuervo de engranajes | Taller | clockwork-raven → clockwork-raven | Vuelo y combate, P |
| criptas-glass-serpent | Serpiente de vidrio | Criptas | glass-serpent → glass-serpent | Combate, P |
| lindero-raices | Trasgo de espinas | Lindero | thorn-goblin → thorn-goblin | Combate, P y R |
| lindero-campana | Sombra de espejo | Lindero | mirror-shade → mirror-shade | Combate, P |
| chest-guardian | Centinela del cofre | Lindero | sentinel → sentinel | Combate, P y R |
| mill-river | Náyade de la compuerta | Molino | river-wisp → river-wisp | Combate, P |
| mill-wheel | Diablillo de la rueda | Molino | candle-imp → candle-imp | Combate, P |
| molino-ember-wolf | Lobo de brasas | Molino | ember-wolf → ember-wolf | Combate, P |
| molino-redcap-miner | Minero capirrojo | Molino | redcap-miner → redcap-miner | Combate, P |
| bosque-marsh-hag | Bruja del pantano | Bosque | marsh-hag → marsh-hag | Combate, P |
| bosque-willow-spirit | Espíritu del sauce | Bosque | willow-spirit → willow-spirit | Combate, P y R |
| embarcadero-drowned-knight | Caballero ahogado | Muelle | drowned-knight → drowned-knight | Combate, P |
| j04 | Nudo, dos focos | Puente | atelier/nudo conservado | Carga, aislamiento, derrota, P y R, vídeo |
| fresno | B03 Eco del murmullo | Carro | whisper → whisper | Combate, seis composiciones del grupo |

Quedan fuera del recuento de Libros los siete casos de la [matriz histórica](BLOQUE-18-A-1.md) correspondientes a roots (polilla de 17.C) y a monasterio-frost-revenant, archivo-rune-beetle, enfermeria-ash-drake, capilla-iron-boar, enfermeria-campana y ash (posteriores). Darien como aliado y los demás habitantes posteriores quedan fuera. La prueba del patio de Valdara se conserva.

## Inventario y reproducción

- [26 láminas de ImageGen y tabla de cortes](../../art/roster/layout.json) → 42 atlas nuevos, 360 celdas distribuidas en 112 de marcha, 40 de habitantes, 72 de combate de grupo y 136 de enemigos. Los índices nulos descartan filas reemplazadas. Se reutilizan town, letter y nudo de atelier. Solo se distribuyen las tiras de juego. Para recompilar, ejecutar `node art/roster/pack.cjs` con Chromium de Playwright. La extracción por componentes conserva filos que atraviesan el límite rectangular. Se descartaron dos láminas con fondos residuales.
- El héroe y Elara disponen de perfiles laterales independientes. El contacto de pie usa distancia y perspectiva. Se conserva el espejo en perfiles secundarios y en las acciones laterales hacia la izquierda. Las poses no son una simulación esquelética. Revisar manos, pequeñas variaciones de silueta y posibles deslizamientos, especialmente al invertir el sentido. La capa equipada conserva el efecto mecánico y la identidad del atlas, sin superponer un segundo vestuario. No se cambia el reloj ni el balance.
- La línea de suelo del Nudo se amplía a 216 × 162 en coordenadas del mapa. La parte opaca mide aproximadamente 1,5 alturas de Cael en el puente. Se conservan los focos, el área de interacción y el orden de profundidad. En C02 la salida sigue la calzada suroeste compensando el recorte del fondo. La entrega tiene un plano más cercano y mayor tiempo de contacto. C03 usa poses de recogida y mirada a la tapia. C01 conserva un único texto. Revisar también el panel superior a 390 × 844.
- Las siete pistas symphony coinciden por SHA-256 con A. MIDI, licencias y bancos sin cambios. No se han generado WAV. Ninguna afirmación de escucha o valoración a velocidad real.
- Node 22.14.0 y pnpm 11.25.0. Tras instalar dependencias con el archivo de bloqueo, Chrome con AVC, FFmpeg y zip, ejecutar `PLAYWRIGHT_EXECUTABLE_PATH=/usr/bin/google-chrome bash scripts/package23.sh /tmp/revision23` con destino nuevo y ambos commits disponibles. El trabajo de Actions se limita a esta rama. El ZIP de juego y el comparador usan el mismo B. Las marcas de tiempo y el render de navegador varían entre ejecuciones. Verificar el SHA256SUMS de cada entrega.
- Para jugar, extraer el ZIP de juego y ejecutar `node Iniciar.cjs`. Para comparar, extraer el otro ZIP y abrir Comparar.html. Todas las tomas del comparador son preparadas. Las pruebas de defensa y poses usan reloj virtual y semilla. Las películas usan controles del juego y avanzan los diálogos. El prólogo común se graba íntegro en B. El control de alineación salta ese tramo para comparar con A.
- Para medir, servir A y B localmente en 4156 y 4157 con scripts/serve-web-dev.cjs y WEB_DEV_DIR apuntando a sus compilaciones. Ejecutar scripts/measure23.cjs desde una carpeta de evidencias. Se suma el área RGBA de las fuentes de textura únicas. Es una estimación previa a mipmaps y búferes, no una lectura del controlador gráfico. PSS usa los procesos de Chromium accesibles en Linux. La latencia incluye la espera automatizada del botón de C03 y el p95 usa 90 intervalos de animación.

## Evidencia antes de publicar la rama

- Node 22.14.0, 166 de 166 pruebas, informe estático, ESLint y control de formato conformes. El primer lint señaló una declaración de document en el grabador y se corrigió.
- Chromium local con Canvas. Piloto de plaza, Elara y J04 en escritorio y vertical, seis de seis. Profundidad y diálogos en 1280 × 720, 844 × 390, 667 × 375 y 390 × 844. Los 33 casos de defensa, poses y grupos pasaron sobre B. En A se ejecutaron en dos tandas de 27 y seis. Para evitar fotografiar el paneo de entrada, las capturas definitivas de formación se separan de la prueba de reacción.
- Juego nuevo hasta B06 en escritorio por combate en el fresno y dos focos con Elara manual, y en móvil por paño y paso sin combatir contra el Nudo. Las pruebas naturales usan controles del juego, sin inyectar partida ni fijar tiradas. Se salta C03 en esas rutas y se contrasta en sus propias pruebas. El informe adjunto a la entrega agrega los resultados posteriores, la ruta por daño, las mediciones y los enlaces privados. El tiempo automatizado no representa duración de juego humano.

## Control de encuadre posterior

En c593446 las tres rutas naturales llegaron a B06, incluida la victoria por daño y el rescate en el muelle. Las pruebas de exteriores y modalidades sumaron 14 pases y 18 omisiones por perfil. La primera captura local de C01 agotó el espacio temporal. El reintento grabó los tres capítulos y las tres tomas móviles. Actions completó sus tres trabajos en [90cde5b](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/90cde5bedbe89c52821724907eae592cf4c4f78e).

Al cotejar C02 con las medidas de pantalla se detectó que la calzada salía de plano en horizontal. La primera corrección pasó tres vistas y falló en vertical por 3,16 píxeles de margen exterior. El candidato acc0684 centra el recorte de ambos ejes y ajusta la marcha al espacio visible. La nueva prueba mide las dos cajas completas al inicio y al final del desplazamiento. Entre los dos paquetes jugables solo difieren prologue-cinema.js y los dos sellos de compilación. El informe de entrega separa las comprobaciones heredadas y las del último candidato. El lanzador y los textos de recuperación usan 4173. El empaquetador reutiliza A si están disponibles las tomas verificadas de 4790d5b y vuelve a capturarla cuando caducan.

En acc0684 pasaron las cuatro vistas con el control de encuadre, 166 pruebas Node, tres rutas naturales desde Juego nuevo hasta B06 y 28 casos de formación estable, compañeros y poses. La cuarta combinación de ruta y vista se omite porque el caso de daño está definido solo en móvil. Se conservaron los registros de reintentos. La producción queda limitada a la evaluación de este candidato.
