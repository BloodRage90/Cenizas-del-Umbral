# Bloque 18 · Prólogo y Libros I–II

Base `c17a85bdcb6c5b4a3cde0e38e993c8b640f41092`. La sala DEV ofrece dos enlaces para el mismo progreso aislado de campaña, con arte vigente o con el candidato 17.1. La modalidad 17.C mantiene su recorrido anterior.

## Cobertura del canon

| Tramo | Implementación en la campaña | Estado |
|---|---|---|
| P01–P03 / C01 | Carta, elección de protagonista, señal del camino y guardia del puente | Implementación heredada; falta revisar todas las respuestas |
| V01 | Testimonio de Maela y desaparecidos | Implementación heredada |
| V02 / alternativas | Protección de testigos o investigación de documentos | Parcial; falta validación de ambas ramas |
| V03–V05 | Taller de Ordan, descenso, compuerta y regreso | Implementación heredada; falta cotejo escena por escena |
| V06–V07 / J01 | Registro, Custodio y pruebas personales | Implementación heredada; queda pendiente la presentación particular de J01 |
| V08 / C02 | Reunión con Elara, cinemática y depósito de una copia con Maela antes de partir | Nuevo requisito persistente en la modalidad del bloque |
| B01 | Marca y cruce jugable del Lindero | Implementación heredada |
| B02 | Voz entre raíces y eco de Darien | Parcial. Tras despejar las raíces, investigar la réplica con la vara o desde la senda antes de abrir el carro. Falta la puesta en escena completa. |
| B03 | Carro y orden de entrega | Orden requerida para continuar al exterior; falta cotejar variantes |
| B04 | Puente y ruta hacia el mirador | Parcial; falta geometría alternativa por nivel de agua |
| B05 / J04 | Nudo de Susurros, opcional | Encuentro provisional heredado |
| B06 / C03 | Las voces no saben responder. Subida a la losa y confirmación de las tres líneas en la tapia de las huertas | Nuevo cierre persistente del Libro II, a nivel 2 |
| M01 y Capilla | Patio, huertas interiores y actos posteriores | Libro III según manuscrito; la modalidad del bloque termina en el exterior |

Fuentes de cotejo: [Libro I v3.1](https://docs.google.com/document/d/1tyB0tFIK4mXB-UZCrIYjm4AGMO-aRcFzHe8Bj9qMwdU/edit), [Libro II v3.1](https://docs.google.com/document/d/1KK7WcWgAahZkBGpYBwQVhX2a2q_qFHKhY2tZe_by5fk/edit), [guion](https://docs.google.com/document/d/1vl3B80VaJUUHUJt-UmWVYrgq5Nrg7rbGvcPrMKE68lI/edit), [bestiario](https://docs.google.com/document/d/1xeHq1GAqP45JTVcYzQp_SKiD9y42r6XfCCSm7vrle7Q/edit) y [catálogo de cinemáticas](CINEMATIC-CATALOG.md).

## Producción y aceptación

- Mapa nuevo: Explanada de las huertas con fondo original. Dos superficies de colisión separadas, ascenso y descenso en los peldaños, y persistencia del aterrizaje. Pendientes saltos libres, agua variable, sombras por altura y extensión a otros mapas.
- La modalidad pixel art reutiliza las marchas dibujadas de Cael y Elara del prototipo 17.1. Falta extender el estilo a otros protagonistas, NPC, enemigos, jefes y poses de combate. Su calidad visual queda pendiente de aprobación.
- El exterior reutiliza música orquestal del Bosque y un sonido de paso. Quedan pendientes el rediseño general de interfaz, la revisión audiovisual por escena y el ajuste de balance/economía.
- Los 23 encuentros conservan el motor de 17.C. Su cobertura previa en estados controlados y el recorrido de campaña son evidencias distintas de la aceptación individual completa por encuentro.
- Android requiere validación física de tacto y mando, audio y reanudación, orientación y pantalla completa, rendimiento y transferencia de partidas antes de preparar una APK privada.

## Evidencia del candidato

- [Captura de B06](../../art/books-1-2-evidence/b06.webp) y [clip de los peldaños y la marcha](../../art/books-1-2-evidence/explanada.webm). Capturados en Chromium con la modalidad pixel y un punto de partida controlado. El clip carece de pista de audio.
- En la sesión grabada se subió a la losa, se caminó con teclado, se cotejó la orden y se comprobó el cierre tras recargar.
- El diálogo de B06 cierra el Libro II. La cinemática C03 previa permanece asociada a J04 en esta versión. Su adaptación audiovisual a la tapia, incluida la entrada sin J04, queda pendiente.

## 18.A · Cómo probar el recorrido

En Libros I y II, el extremo dorado de la brújula indica el siguiente tramo transitable. Abre el objetivo para leer la dirección. Tras la voz entre raíces, elige «Explorar la orilla con Elara» o vuelve al foco antes de recoger la orden. Examina el destello y contrasta la respuesta. El diario conserva la prueba sin dar botín. La variante pixel usa el fondo aprobado a media resolución con color cuantizado y muestreo de vecino más próximo.

En combate en escena, la franja dorada marca la ventana de reacción y la línea clara marca el contacto. Usa R o Registro para detener el reloj y leer los sucesos recientes. Cierra y elige Reanudar encuentro.

[Captura local del desvío](../../art/books-1-2-evidence/brujula.webp). El paquete local se preparó antes de confirmar los cambios y la marca de versión muestra la base 7438ef0.
