# Intervención 17.1 · Estándar pixel de Valdara

**Estado.** Prototipo aislado en la sala Web DEV, prioridad P0 de coherencia
artística. Base `cad916dedc4adce31bbaf7bc1d802e4083766e06`. La aprobación
del propietario en los cinco personajes precede a cualquier ampliación al
resto del elenco o incorporación a la campaña.

En la sala DEV, abrir **Estándar pixel**. La escena compara los atlas actuales
y el prototipo en el fondo existente de la plaza con la fórmula de zoom de la
campaña. El encuadre fijo permite comparar un mismo punto del recorrido al
cambiar arte o filtrado. El recorrido desplaza al grupo para mostrar las
cuatro direcciones. Maela y Ordan conservan la pose estática en la comparación
de los atlas actuales, Nilo conserva su ciclo horizontal. Los personajes
siguen el mismo camino como muestra de locomoción, sin colisiones de campaña.

## Dibujo y escala

- Dibujar sprites en una cuadrícula común de **48 × 56 texeles**, a dos
  unidades de mundo por texel. Las alturas visibles del reposo frontal son
  47, 46, 43, 43 y 43 texeles para Cael, Elara, Maela, Ordan y Nilo,
  respectivamente. La cabeza ocupa aproximadamente un tercio de la
  silueta. Variar la anchura de hombros, edad, ropa y postura antes de variar
  la escala. Mantener el mismo paso de píxel para cabello, tela y equipo.
- Perspectiva superior en tres cuartos. Dibujar sur, oeste, este y norte,
  con solapas, perfil, equipo y espalda legibles. La vista posterior conserva
  pelo y capas, y oculta el rostro. Reusar tres valores por material sobre
  una tinta oscura común, luz superior izquierda y sombras cálidas.
  Reservar el valor más claro para focos materiales. Conservar el alfa
  binario y los grupos de píxeles sobre la cuadrícula. Las hojas de la
  muestra contienen 17–25 colores opacos cada una.
- Cael conserva armadura de acero, capa azul, espada y escudo con ribete
  dorado. Elara mantiene coleta cobriza, verdes, correas de cuero y espada.
  Maela conserva chal granate, vestido verde, delantal claro y hierbas.
  Ordan mantiene pelo y barba grises, camisa cruda, mandil de cuero y
  herramienta. Nilo mantiene pelo rubio, chaleco rojo, mangas claras y
  bolsa de mensajero. La referencia visual son los atlas propios vigentes
  de combate y exploración. Los nuevos dibujos y poses son originales.
- Hojas PNG de 384 × 224. Filas sur, oeste, este y norte. Cada fila lleva
  dos reposos (mirada y parpadeo con respiración) y seis dibujos de marcha
  (contacto, descenso, paso y secuencia de la pierna contraria).
  La marcha avanza cada ocho unidades de desplazamiento real. El reposo
  se cuenta por tiempo y conserva el rumbo. Cada celda comparte el ancla
  `(24, 52)`. La sombra elíptica parte de ese punto y queda inmediatamente
  por debajo del actor. La profundidad se calcula con la Y del pie lógico.
- Fuente versionada en [draw.py](../../art/pixel-standard/draw.py).
  Ejecutar `python3 art/pixel-standard/draw.py` con Pillow para regenerar las
  cinco hojas. Phaser, el empaquetado y CI consumen el PNG ya versionado.

## Filtrado y aceptación

En las capturas, **lineal** suaviza rasgos pequeños como el broche y los ojos.
**Vecino próximo** mantiene los contornos definidos, aunque a zoom fraccional
la posición de los bordes puede cambiar entre cuadros. **Vecino próximo con
ancla alineada** es el valor inicial del prototipo. Alinea la posición
renderizada de cada pie al píxel de pantalla y conserva las coordenadas de
movimiento y profundidad. El fondo mantiene filtro lineal. A la escala real
de la campaña quedan texeles de anchura desigual por el zoom fraccional.
La muestra conserva esa escala para evaluar el aspecto en situación.

En las capturas en escritorio y móvil emulado, los cinco miembros se leen
como un conjunto y siguen distinguiéndose por silueta y equipo. El fondo
pictórico conserva una densidad de detalle mayor. En una futura revisión de
arte conviene validar la legibilidad con niebla, contraluz y oclusión, tras
aprobar esta comparación de la plaza.

- [Comparación de escritorio](../../art/pixel-standard/evidence/escritorio.jpg)
- [Comparación móvil y de filtrado](../../art/pixel-standard/evidence/movil-y-filtrado.jpg)
- [Movimiento de escritorio, atlas actuales](../../art/pixel-standard/evidence/desktop-before.webm)
- [Movimiento de escritorio, prototipo](../../art/pixel-standard/evidence/desktop-after.webm)
- [Movimiento móvil, prototipo](../../art/pixel-standard/evidence/mobile-after.webm)

La prueba dirigida cubre las cuatro direcciones, cambio de modo, pausa, reinicio,
contacto táctil y cancelación en Chromium a 1280 × 720, 844 × 390, 667 × 375
y 390 × 844. Los clips se capturaron del lienzo del laboratorio, duran
7,6 s cada uno y FFmpeg pudo decodificarlos. Quedan pendientes la revisión en
un móvil físico, la verificación de un mando físico y la aprobación artística.
El workflow de Web DEV comprueba acceso anónimo a la página y al atlas del
prototipo antes de que el job autorizado de Cloudflare pueda ejecutarse.
