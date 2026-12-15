# Bloque 17.C · Consolidación de la jugabilidad

Base `9b06fd670ec426ea737a8e9a729e3d15516bb8b1`. Rama
`feature/bloque-17-c-gameplay-consolidation`. Prioridad P0/P1.

En la sala DEV, **Abrir campaña consolidada 17.C** abre el prólogo y
**Juego nuevo** con guardado separado. **Abrir campaña DEV** conserva
el recorrido publicado y su propia partida. Los escenarios y laboratorios
mantienen sus espacios de guardado y sus selectores.
 El selector del Bosque también permite comprobar las reglas 17.C en una
 sesión de escenario aislada.

El catálogo `dist/scene-encounters.js` admite 23 definiciones del recorrido.
Son cuatro encuentros con anclaje propio (Eco del taller, Custodio, Nudo y
Guardián de ceniza), 17 encuentros del catálogo de campo hasta la Capilla,
el Centinela del cofre y el eco de la Enfermería. El Guardián invocado por
la escena de Sereth y su reintento comparten definición jugable. Montaña,
Antesala, Umbral y Coro quedan fuera del bloque.

Cada perfil reutiliza las fórmulas, los cierres narrativos y el guardado
de campaña. Si no hay una formación transitable, se abre la arena anterior.
Los jefes conservan ruedas, focos, soportes y palanca. El Nudo y el sauce
conservan su IA de 17.B. Los demás combinan los patrones existentes con
objetivos anunciados y seleccionados según salud o guardia. El contacto de
campaña cierra las reacciones y aplica el recibo a los 660 ms. Las
modalidades anteriores conservan su ventana anterior.

La presentación incluye indicadores de vida y turno, diferencia visual entre
proyectil y golpe, y permite usar los botones, el teclado o un mando con mapeo
estándar en combate. En mando, izquierda y derecha recorren las acciones,
A selecciona o reacciona, X debilita e Y interrumpe. La marcha sigue usando
los controles existentes.

El catálogo indica elegibilidad para montaje y conserva la arena de
respaldo. La aceptación de cada entrada exige comprobar formación, victoria,
derrota, recuperación y cierre narrativo desde la interfaz. El arte 17.1 se
puede comparar en su laboratorio. Quedan por integrar su uso reversible en
la campaña y un sistema de saltos y desniveles con colisiones. La producción
del Libro II todavía necesita el cierre del tramo jugable, la revisión
definitiva de J04 y C03 y la aceptación del recorrido continuo con guardados
históricos y en móvil físico.

[Grabación de J04 en el escenario 17.C](../../art/campaign-consolidation-evidence/j04-17c.webm)
· [Regreso a la exploración](../../art/campaign-consolidation-evidence/retorno.jpg).
La grabación con audio usa la sala de escenarios y documenta una técnica con
Elara, ambos focos y la salida. La prueba desde Juego nuevo es independiente.

La prueba continua recorrida en escritorio llegó al cruce B01 desde Juego
nuevo en 102 s, tras ganar el Eco por daño, recargar el encuentro, cerrar las
ruedas del Custodio y ver C02. El ensayo móvil emulado previo al cruce llegó
al Lindero en 68 s. La comparación dirigida de J04 verificó focos,
recuperación y Resonancia en cuatro tamaños. Ninguna de esas pruebas
sustituye el recorrido continuo de todo el Libro II.

El Worker local autenticado confirmó el recorrido hasta B01 en escritorio
(179 s) y móvil emulado (115 s). Un ensayo posterior de escritorio recorrió la
senda alta, entró al Bosque a los 211 s, resolvió J04 por focos, omitió C03 y
llegó al patio del Monasterio a los 352 s. La prueba permanente conserva ese
tramo de escritorio y el cruce B01 en móvil. Quedan la continuación del
Monasterio y el recorrido equivalente completo en móvil.

El Worker local confirmó el recorrido continuo hasta el patio y la recarga
final de J04/C03 en 392 s. Una sesión independiente confirmó en la Capilla
los dos soportes, la palanca, la victoria y el diálogo de salida de J02.

El mismo recorrido hasta el patio pasó en el Worker local con móvil emulado
en 194 s, incluida la recarga. La prueba permanente lo ejecuta en escritorio
y móvil vertical. El catálogo de 23 encuentros también tuvo una comprobación
dirigida con las colisiones de los mapas y estados controlados: cada uno
admitió una formación transitable y resolvió victoria y derrota tras
restaurar el reloj, sin aplicar dos veces el recibo.

En la Enfermería, el objetivo de interacción pasa de Darien a la campana al
terminar su conversación. La regresión de escenario recorre el conducto,
derrota su eco y verifica que la evacuación devuelve el grupo al patio. El
reintento de J02 usa el anclaje visible de Sereth.

El recorrido de escritorio desde Juego nuevo continuó por el archivo y la
enfermería, derrotó a J02 y alcanzó el diálogo de Ordan que abre la ruta de
la montaña en 624 s. Se hizo con decisiones y tiradas normales. La prueba
permanente incorpora ese cierre en escritorio. El tramo móvil comprobado
termina en el patio del Monasterio.
