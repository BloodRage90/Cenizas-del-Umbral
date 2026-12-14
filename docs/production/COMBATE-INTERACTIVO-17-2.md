# Intervención 17.2 · Combate interactivo

**Estado.** Candidato P0 de laboratorio para aprobación. Base
`a489c836ea5987be2e921c74efe6e1412d420084`. Rama de trabajo
`feature/intervencion-17-2-combate-interactivo`. El despliegue usa la rama
Web DEV autorizada y su autenticación existente.

## Comparación jugable

En Web DEV, abrir **Combate** y elegir **Actual** o **Candidato 17.2**.
Conservar protagonista, enemigo, nivel, equipo, semilla, arena, recursos y
control de Elara al alternar. **Orden de turnos** permite usar el orden fijo
histórico del laboratorio o la tirada de iniciativa de campaña en ambos modos.
La resolución inmediata de referencia conserva su interfaz. El candidato
muestra cada acción en el lienzo de Phaser con los atlas propios vigentes.

En el candidato, **Atacar** abre una ventana visual para pulsar **Espacio**
o tocar **Precisar**. Durante un golpe enemigo, la misma entrada activa
**Bloquear**. Las cargas ejecutables admiten **I** o **Interrumpir** a cambio
de 1 PI. **Pausar** permite revisar el punto de la secuencia. Una recarga o
suspensión devuelve la sesión pausada. **Reanudar** continúa su reloj.
Las teclas se manejan fuera de los campos de configuración. El control
manual de Elara usa las acciones de grupo y el automático invoca la táctica
`protect` existente. El laboratorio aplica un único recibo de victoria por
encuentro. Las recompensas narrativas siguen en su recorrido de campaña.

## Contrato del candidato

```text
selección → anticipación/carga → reacción → impacto → resolución → recuperación
                                  ↳ interrupción ↗
```

- `dist/combat-timeline.js` define la secuencia y el adaptador sobre
  `Rules.Battle`. Las marcas usan milisegundos activos, con reacción
  inclusiva 456–840, contacto a 660, precisión 576–744 y resolución en 841.
  La interrupción admite hasta 659. El render de Phaser recibe un estado
  derivado y conserva su propio ritmo. Un intervalo del navegador superior a
  120 ms se limita para que un bloqueo de la interfaz no consuma toda la
  ventana de reacción.
- El identificador combina UUID de encuentro y secuencia. La resolución
  aplica el resolver síncrono una vez por ID. Un intento inválido restaura el
  estado de reglas y del generador de dados antes de emitir su resultado.
  Una carga interrumpida consume PI y cierra el turno sin aplicar el ataque.
- Se reutilizan las fórmulas, dados, defensas, perfiles, iniciativa, selección
  táctica y acciones de clase. La reacción ofensiva en la ventana central usa
  la opción de precisión que ya ofrece `Battle.act`.
- Por pestaña, `cenizas-combat-lab-timeline-v1` conserva en una escritura
  el reloj, la entrada aceptada, el recibo, el estado de combate y la semilla
  en curso. Se guarda en cambios de fase, al resolver y al suspender.
  El reloj puede retroceder hasta el último punto guardado tras un cierre
  abrupto entre cuadros. Las claves históricas siguen bajo sus flujos de
  campaña. El piloto conserva el flujo de turnos del laboratorio.
- `art/combat-timeline-view.js` anima aproximación, ataque, reacción y retorno.
  El modo de movimiento reducido mantiene las señales y las ventanas.
  Las referencias comunitarias de la intervención 17.0.3 informaron la
  separación de selección, impacto y recepción. Esta implementación usa
  código y recursos propios.

## Pruebas y evidencias

- `tests/combat-timeline.cjs` compara semilla y acciones entre render simulado
  a 30 y 60 FPS. Cubre límites, bloqueo y reducción, duplicados, recursos,
  último instante de interrupción, derrota de Elara durante una técnica,
  restauración y paridad con el resolver actual sin reacción.
- `tests/web-dev/combat-timeline.spec.cjs` verifica la comparación, el
  control de Elara, teclado, toque emulado y suspensión/recarga sin cambiar
  el guardado normal. Chromium se ejecuta en los cuatro tamaños de Web DEV.
  El Worker comprueba acceso anónimo a la página y al script del candidato.
- Capturas de [Actual](../../art/combat-timeline-evidence/actual.jpg),
  [Candidato en escritorio](../../art/combat-timeline-evidence/candidato.jpg)
  y [Candidato en móvil emulado](../../art/combat-timeline-evidence/movil.jpg).

La validación física de latencia táctil y los umbrales de reacción queda
para la revisión del propietario. La incorporación a campaña queda pendiente
de aprobación.
