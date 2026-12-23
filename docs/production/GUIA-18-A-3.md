# Prueba del propietario · 18.A.3

**Libros I y II · Agua y bronce** · Juego `e72b554` · Reserva unos 25–35 minutos. Puedes parar en el taller. Anota hasta dónde llegas.

## Abrir en Windows

1. Extrae el kit privado en una carpeta nueva. Conserva la clave fuera de la carpeta de juego. Con Node 22 disponible, abre PowerShell en el kit. Si conservas 18.A.2.5 extraído, adapta la ruta real y ejecuta `node .\Respaldo\Reconstruir.cjs "C:\Cenizas\18.A.2.5\Juego"`. También puedes indicar la raíz del código de esta entrega. El archivo LEEME ofrece otra vía con el artefacto cifrado de GitHub.
2. Compara `Get-FileHash .\Juego-18.A.3.zip -Algorithm SHA256` con Juego.sha256. Si difiere, detente. Extrae ese ZIP en otra carpeta vacía. Desde ella ejecuta `node Iniciar.cjs`. Mantén abierta la consola.
3. En un perfil de prueba local, abre [el juego en este PC](http://127.0.0.1:4183/). Elige **18.A.3 · Libros I y II · Agua y bronce**. Usa Juego nuevo solo en una ranura vacía. Las modalidades de Libros comparten partida dentro del mismo origen. Mantén dirección, puerto y perfil al volver. No borres los datos del navegador.

## Probar en Android · Galaxy S23 si está disponible

Usa solo una Wi-Fi privada de confianza, con ambos dispositivos en la misma subred. **El tráfico local HTTP viaja sin cifrar**. La restricción por IP limita el acceso y no autentica al usuario. No uses redes públicas, túneles ni reenvío de puertos. Si hay un bloqueo de seguridad, conserva las protecciones y deja la prueba pendiente.

1. Cierra el servidor con Ctrl+C. Consulta la IPv4 Wi-Fi del PC con `ipconfig` y la del móvil en los detalles de la Wi-Fi. En la carpeta del juego ejecuta `node Iniciar.cjs 192.168.1.14 192.168.1.18` sustituyendo primero la IP del PC y después la del teléfono.
2. Desde el teléfono abre la dirección del PC, en el ejemplo `http://192.168.1.14:4183/`. El móvil mantiene su propio guardado. La sesión de red caduca a la hora. Si cambias la IP del PC, el navegador verá otro origen.
3. Al terminar pulsa Ctrl+C. No se necesita APK, cuenta ni instalación en el teléfono.

## Controles

- **Táctil** · Arrastra el joystick y suéltalo para parar. Toca la acción que lleva el nombre del objetivo. Gira el móvil en la plaza y durante un turno propio. Revisa el borde inferior, las esquinas y la legibilidad del texto.
- **Teclado** · Flechas o WASD para moverte, E para interactuar, flechas y Entrar en diálogo. En reacción usa Espacio.
- **Mando opcional** · En PC, conecta un mando estándar, enfoca el juego y pulsa un botón. Palanca izquierda o cruceta para moverte, A para interactuar o confirmar, X para mochila, Y para diario y Start para sonido durante la exploración. En combate de campo cambia de acción con izquierda y derecha, confirma o bloquea con A y usa X o Y para interrupción parcial o total cuando estén disponibles. En menús sin soporte usa ratón o toque. Un navegador móvil puede restringir el mando por HTTP.

## Qué comprobar

1. **Inicio** · Elige Nimra o Vesper. Pausa y reanuda la introducción. Comprueba que vuelven imagen y sonido y que al terminar puedes actuar. Prueba omitir en otra partida de prueba, si dispones de ella.
2. **Plaza** · Camina en diagonal, rodea la fuente y cambia de sentido. Mira si los pies patinan, si la cámara salta o si un personaje tapa el objetivo. Habla con Maela y acompaña a la vecina. Al volver a la botica recarga una vez fuera del diálogo y comprueba que puedes seguir sin repetir la entrega.
3. **Sonido** · A volumen cómodo, apaga música y efectos y deja solo ambiente. Luego apaga ambiente y activa música y efectos. Prueba silencio general y restáuralo. Anota cortes, bucles molestos, falta de claridad o fatiga.
4. **Taller** · Lee el croquis. Prueba la válvula, una acción y la defensa al ver la señal. Apunta qué entendiste, cuántas pociones gastaste y si distingues arma, contacto y respuesta. Con Nimra y Elara, comprueba que puedes distinguir Llama Arcana para canalizar de la opción de dúo de 3 PI. Si caes, revisa si sabes cómo recuperarte.
5. **Al terminar** · Compara la fluidez con el inicio, temperatura al tacto y respuesta tras cambiar de aplicación. Prueba el perfil reducido si notas tirones. Para si el dispositivo se calienta en exceso.
6. **Si continúas** · Tras las criptas comprueba quién custodia la copia. En el Lindero suelta el joystick junto a la orilla y revisa qué acción queda seleccionada. Tras el carro recarga antes de resolver el agua. Comprueba si puedes encontrar el mirador sin ayuda. En las huertas coteja la orden y vuelve a cargar.

## Ficha de incidencia

Copia una ficha por hallazgo. **P0** impide avanzar, compromete el guardado o la seguridad. **P1** dificulta jugar pero permite continuar. **P2** es un detalle de acabado.

- Dispositivo, navegador, orientación y mando si lo usaste —
- Personaje, escena y última acción —
- Qué esperabas y qué sucedió —
- Frecuencia, posibilidad de continuar y severidad —
- Perfil, mezcla, tiempo aproximado, calor y pociones —
- Captura opcional sin información privada —
- Veredicto personal y momento que más dudas generó —
