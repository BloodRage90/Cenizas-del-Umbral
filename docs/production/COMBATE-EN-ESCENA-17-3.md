# Intervención 17.3 · J04 en el Bosque de los Susurros

**Estado.** Piloto opcional para revisión del propietario. Base
`49184e7bb59d9ef606828271dea04ca7710800b8`. Rama de trabajo
`feature/intervencion-17-3-combate-escenario`. Prioridad P0 para validar
continuidad, colisiones y recuperación.

## Comparación jugable

En la sala Web DEV, elegir un protagonista y **Bosque de los Susurros**.
En **J04 · modo para comparar**, seleccionar **Piloto 17.3 en el mapa**
o **Arena actual** y pulsar **Entrar al escenario**. Los dos modos preparan
una sesión de pestaña en el mismo punto, con nivel 2, Elara, 3 PI y la
ruta del sauce despejada para esta prueba. **Recorrido del Bosque** conserva
el acceso habitual del escenario. J04 sigue siendo opcional.

En el piloto, el Nudo se ve antes del encuentro. Al elegir **Enfrentar al
Nudo** y el control de Elara, la exploración cede el control al panel de
combate. Los personajes se desplazan a posiciones validadas sobre el
sendero. La cámara encuadra la formación y ajusta el foco durante las
acciones. El mismo lienzo de Phaser conserva el fondo y los actores.
**Espacio** o el botón visible ejecutan la reacción. **I** o **Interrumpir**
corta el barrido antes del contacto y consume 1 PI. Los focos y la victoria
por daño siguen usando las reglas de J04. **Continuar** restaura la cámara
de exploración y abre C03 con su opción de omisión.

## Contrato

- El piloto reutiliza el reloj de `dist/combat-timeline.js` y el resolver de
  combate existente. A los 660 ms de la acción se emite la señal de contacto
  y se dibuja el efecto sobre el objetivo. La resolución espera hasta 841 ms
  para admitir la parte tardía de la ventana. Se conservan las reglas y
  los recursos de J04 y el orden de iniciativa por turnos.
- El desplazamiento escénico exige una línea navegable dentro del mapa.
  Cuando el punto preferido no es accesible desde el actor, mantiene una
  posición válida de partida. La cámara recupera seguimiento y zoom
  tras el cierre. El mezclador original cruza **Bosque** y **Combate del
  bosque** en 900 ms, según la preferencia de audio.
- El guardado de batalla suma `combat.j04Scene` al mismo registro de
  campaña. Guarda la formación, la semilla en curso y el identificador y
  recibo de acción. La recarga vuelve al punto de fase guardado y exige
  reanudar. La suspensión detiene el reloj. El cierre existente usa
  `book2.j04Closure` para conceder 12 Brasas y un Amuleto del foco una sola
  vez. El escenario rápido usa las claves aisladas de Web DEV.
- C03 recoloca al actor y la cámara en el sendero firme además de registrar
  la posición. El ensayo prueba los mismos nueve puntos a pie con el mismo
  radio de 8 px y el mismo tiempo máximo por tramo. Lee el pie del actor en
  el lienzo sin emitir un falso evento de abandono en cada consulta. Luego
  verifica el Mirador, el patio del Monasterio, la recarga y la repetición
  desde el diario.

## Evidencia y aceptación

- [Transición capturada con audio](../../art/j04-scene-evidence/j04-en-el-bosque.webm)
- [Retorno al sendero](../../art/j04-scene-evidence/retorno.jpg)
- `tests/web-dev/j04-scene.spec.cjs` cubre el lienzo persistente, la
  formación válida, la pausa y recarga, victoria por focos, identidad única
  del botín, teclado, toque y ruta alternativa. La prueba de C03 corre por
  separado en CI. El desarrollo de campaña amplia queda sujeto a aprobación.

Quedan pendientes la aceptación visual en un teléfono físico y el ajuste
de ritmo si la lectura del contacto o el encuadre resultan incómodos.
