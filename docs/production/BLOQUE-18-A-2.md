# 18.A.2 · Revisión audiovisual de los Libros I y II

**Candidato de revisión creativa.** Rama [feature/bloque-18-a-2-audiovisual-quality](https://github.com/BloodRage90/Cenizas-del-Umbral/tree/feature/bloque-18-a-2-audiovisual-quality). Base de 18.A.1 `210b75152eda4375e8abdd9e7369a7a171841c74`, con [CI](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50046099181) y [preflight](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50046099144) aprobados. El juego empaquetado corresponde a `76f78b4f5851d87f91d861aee9ce247fe695ee52`. [Inventario exacto y diferencias](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/210b751...76f78b4) · [CI de la rama por SHA](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fbloque-18-a-2-audiovisual-quality).

## Inventario y criterios de aceptación

| Prioridad y revisión | Dependencia y archivos | Cambio observado y criterio |
|---|---|---|
| MUS P0 · a81020b | Siete MIDI de 18.A, scripts/score182.py, dist/music/symphony, music.js y river.html con river-player.js | Siete MP3 nuevos, 160 kb/s. Se puede alternar entre producción, orquesta 18.A y 18.A.2 con posición relativa y volumen compartido. La audición nueva es opcional. |
| SFX P0 · 5cff643 | combat-sfx.js, chapter.js, book-props.js, j04-scene.js y prologue-cinema.js | Se corrige el silencio por preferencia ausente. Cero explícito sigue silenciado. Ruido filtrado y transitorios por superficie, página, agua, ataque, magia, defensa, foco y rueda. Empieza el tema de Elara en su diálogo y vuelve al mapa. |
| MOV P0 · dfeb878 | Atlas existentes, locomotion.js, chapter.js y j04-scene.js | Reposo de dos poses, contacto por distancia, escalones con zancada y sombra anclada al suelo durante el salto. Preparación, golpe, pausa breve, reacción y recuperación usan el mismo reloj de combate. Caída progresiva limitada antes del recorte del atlas enemigo. |
| ART y UX P0 · 7788773 | chapter.js, river-layers.js, environment-fx.js, book-props.js, prologue-cinema.js y music.js | Sombras de contacto, luz de taller y criptas, reflejos, vegetación agrupada en los bordes y profundidad por raíz. Gestos de la testigo, arriero, carro, acceso al patio del depósito y aparición de J01. Se separa la ayuda de clase del parlamento. El deslizador de cine refleja y modifica el nivel real. |
| Revisión P0 · acd28ab | Primera captura de mezcla y vídeo | Había actores sobre fondo vacío al abrir C03, un marcador de misión en el puente y pisadas dominantes. Se decodifica el primer fondo, se prepara el siguiente, se limpia el marcador y se atenúan los pasos. Se añade agua por proximidad y con intervalo mínimo. |
| QA P0 · 2891da9 y 76f78b4 | art/revision-18-a-2.html, scripts/review182.sh, tests de audio, diálogo, campaña, exterior, campo y av18 | Comparador de diez pares de vídeo y siete extractos por versión. Una entrada por el este dejaba a Elara delante del Nudo. Ahora recorre dos segmentos transitables por el recodo. Se comprueban las seis formaciones. |

Se mantienen los dos estilos y los retratos, los seis personajes, control de Elara, opciones de movimiento reducido, guardados, geometría, cronología de impactos, estadísticas y reglas. Sin cambios en el motor de combate ni en el contenido literario. Se reutilizan fondos, atlas y vídeo de prólogo. Sin ediciones de main, Site o Web DEV publicado, APK ni material del Libro III.

## Evaluación de imagen y actuación

La revisión compara secuencias de fotogramas de partidas reales a intervalos cortos y audio decodificado. El entorno permitió examinar imágenes y escuchar muestras WAV. No expuso una identidad verificable de GPT-6.3 Astra ni una reproducción audiovisual continua a velocidad real para esta evaluación. El muestreo puede ocultar saltos entre fotogramas. No hubo escucha humana, calibración de altavoces, medición de latencia física ni prueba en dispositivos o mandos reales.

| Muestra A → B | Lectura y límites |
|---|---|
| Valdara, bosque y B06 | En A se compartía punto de aparición y se veían hileras de triángulos en la explanada. En B se distinguen ambos apoyos al subir, con acentos vegetales en los bordes. El giro diagonal mantiene la cadencia por distancia. El seguimiento puede cruzarse al invertir la marcha en un paso estrecho. |
| Elara y secundarias | El consejo de habilidad pegado a la última frase pasa a una línea diferenciada. La ropa tiene sombra lateral, la escolta alterna piernas y la carga proyecta sombra. Botica, patio, poste, cuerda y eje se prueban por interfaz. No se han redibujado los retratos ni los paneles de inventario. |
| Normal, J01 y J04 | El enemigo flotante conserva su sombra en el suelo. Frente a los 124 px comunes, J01 ocupa 166 y J04 150, con escala estable al entrar. La carga de piedra demora el avance. El Nudo permanece arraigado, anticipa el latigazo y deja más espacio de lectura. Las partículas acompañan el contacto. |
| Reparto en el puente | Cael, Eiren y Nimra ejecutan Juramento gemelo, Cacería sincronizada y Convergencia de ceniza. Soren lanza proyectil, Kaira y Vesper atacan. La inspección de carga, contacto y retorno confirmó la corrección del recodo. Falta aceptación visual de todas las derrotas, equipos y anatomías en cada ruta. |
| C01, C02 y C03 | En C01 se mantiene a Elara sin anticipar al protagonista. Se despejan carta y subtítulos. C02 y C03 sustituyen la frontalidad por miradas enfrentadas y orientación de salida. El último encuadre de C03 hace visible la puerta. Se conserva la duración de los planos y el control del jugador. |

## Escucha de las siete piezas

Comparación con la [orquesta original](BLOQUE-18-A-MUSICA.md). Muestras desde 0:09 y desde 1:14 en el tema principal, más las entradas y transiciones capturadas durante el juego. Los 18 segundos de cada extracto no cubren la pieza completa.

| Pieza | Escucha y cambio de arreglo | LUFS-I / dBTP |
|---|---|---|
| Tema principal | El oboe queda más claro cuando cede la respuesta aguda. Trompa y cuerdas graves amplían el regreso del motivo sin cambiar su contorno. | −15,6 / −2,4 |
| Valdara | El arpa anterior marcaba casi todas las subdivisiones. El pizzicato y las respuestas de flauta alternan con el clarinete. Persiste cierta regularidad en el vals. | −14,3 / −2,6 |
| Elara | El violonchelo queda expuesto al retirar parte del colchón y espaciar el arpa. La entrada funciona al hablar con ella. El vibrato de la muestra aún es uniforme. | −15,8 / −2,6 |
| Bosque | La flauta pasa a primer plano sobre cuerdas más oscuras. Los huecos dejan oír el paso de hierba y el agua. | −14,8 / −2,5 |
| Combate | La cuerda pulsada desplaza el acento del arpa y el timbal anticipa cierres. Se distinguen mejor las entradas de la trompa y los impactos. | −14,6 / −2,6 |
| Custodio | El trombón anterior resultaba ligero. Una octava inferior, ataques sostenidos y redobles dan peso al compás ternario. El metal conserva un ataque de banco GM. | −15,0 / −2,6 |
| Nudo | El corno inglés conserva el color nasal. Los apoyos irregulares del bajo y el pizzicato en cinco tiempos separan este combate del Custodio. | −14,3 / −2,6 |

Se mantienen melodías, compases y tempos. Variación determinista de ataques y duraciones, CC11 por arco y frase, panorámica, reverberación y retorno de la cola al comienzo del ciclo. Fundido de potencia constante en la nueva opción. El banco TimGM6mb de Tim Brechbill y David Bolton (GPL v2) se usa instalado externamente mediante FluidSynth. Sin compras, redistribución del banco, nuevos maestros WAV ni copias de partituras. Para reproducir el render con las dependencias de score18.py se usa `python3 scripts/score182.py` con nombres opcionales y `python3 scripts/audit-score18.py symphony`. Queda por validar la fatiga tras varios bucles y la naturalidad instrumental en escucha humana.

## Evidencias y validación

- Node 22.14.0, pnpm 11.25.0, Chromium sin WebGL, FFmpeg y FFprobe. En 76f78b4 pasaron 166/166 pruebas Node, auditoría estática, ESLint y formato. El primer pase falló en el entorno aislado de diálogo por faltar booksEdition. Se amplió la simulación para probar también la ayuda de clase.
- En acd28ab, exterior18 y pixel sumaron 14 aprobadas y 18 omisiones por perfil. Incluyen C03, pausa, recarga, repetición, omisión, salto de ida y vuelta, cuatro secundarias, 21 fuentes musicales y galerías. Sin desbordamiento horizontal detectado. De 60 intervalos de requestAnimationFrame en B06 se obtuvieron los siguientes valores. No acreditan rendimiento sostenido en hardware móvil.

| Perfil | Mediana ms | P95 ms |
|---|---:|---:|
| 1280 × 720 | 16,5 | 22,8 |
| 844 × 390 | 16,6 | 19,5 |
| 667 × 375 | 16,7 | 18,2 |
| 390 × 844 emulado | 16,7 | 18,6 |

- Juego nuevo → B06 en acd28ab con guardado y recarga por interfaz, sin semilla ni estado preparado. Escritorio 207 228 ms y móvil emulado 168 001 ms. Una tercera partida en móvil con arte pixel, rescate en el muelle y J04 por daño llegó a B06 en 216 327 ms. Duraciones de automatización. El único cambio de juego posterior afecta a Elara en el recodo de J04 pixel.
- En 76f78b4 se verificaron 8/8 casos aislados en el puente, seis acciones de reparto más bloqueo perfecto e interrupción parcial. En J01 pasaron las dos defensas en acd28ab. Se corrigieron dos supuestos del ensayo, el guardado conserva el último impacto comprometido y puede haber dos botones de combinación. Se comprueban ahora el identificador del recibo, el retorno a selección y el nombre específico. Los casos usan reloj controlado y semilla. No amplían las aceptaciones naturales de [QA-23](BLOQUE-18-A-1.md).
- El paquete A de capturas usa el ejecutable 325c5f9 entregado en 18.A.1, idéntico en dist y web-dev a la base autorizada. El B usa acd28ab. Diez tomas por lado a 960 × 540, H.264 y AAC, con estados locales preparados. Se repitió Elara porque la cercanía de Bren desviaba la interacción. C01 y C02 invocan directamente el reproductor del juego. El vídeo inicial queda fuera. Las hojas de contacto cast.jpg y reparto.jpg documentan la corrección posterior de J04.
- La grabación combina la salida de los elementos de música y las conexiones finales de Web Audio cuando hay efectos. No se añadieron sonidos en posproducción. C01 y C02 tienen solo música en esos planos. En A tampoco hubo efectos de diálogo de Elara ni de C03. En las diez mezclas B el pico de muestra máximo fue −13,8 dBFS. La cadencia de captura, las tiradas y la carga pueden diferir entre lados. No se presupone sincronía exacta entre dos ejecuciones.
- Para reproducir la comparación se usa av18.spec.cjs con AV18_DIR por lado, AV18_MIX river o symphony y WEB_DEV_DIR local del paquete correspondiente. El script `bash scripts/review182.sh DIRECTORIO` comprueba los códecs y reúne los veinte vídeos y catorce extractos en el comparador. AV18_CAST permite guardar los fotogramas de field-coverage. Los dos ZIP superaron la comprobación de integridad, arranque local y acceso a medios. El navegador gestionado bloquea file://. Se verificaron las 17 parejas por HTTP local a 390 px.
- La Dirección Creativa decide la adopción de arte y orquesta tras jugar y escuchar. El candidato queda detenido sin promoción ni continuación automática.
