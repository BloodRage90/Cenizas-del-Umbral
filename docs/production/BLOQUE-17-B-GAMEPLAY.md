# Bloque 17.B · Bosque avanzado

Base `ba0886663000c150a747e6144bc8390edd3cbf0a`. Rama
`feature/bloque-17-b-gameplay`. Candidato para revisión en Web DEV.

## Comparación

En la sala Web DEV, seleccionar **Bosque de los Susurros** y luego
**Bloque 17.B · Bosque avanzado**. **Piloto 17.3 en el mapa** y **Arena actual**
quedan en el mismo selector. La sesión rápida comienza cerca de J04, con
Elara y 3 PI. Tras J04 y C03, seguir por el puente y el sendero alto hasta
el **Espíritu del sauce** y el Mirador. J04 sigue siendo opcional.

El menú **Estándar pixel** conserva la comparación 17.1 con los atlas
vigentes. En el segmento se usan los recursos originales vigentes de
Cenizas, con poses de combate, acompañamiento de Elara en técnicas,
profundidad por el pie y efectos diferenciados. La prueba conserva el
sendero y los desniveles visuales del fondo, con sus colisiones existentes.

## Contratos del candidato

- **Tácticas.** El Nudo alterna latigazo y barrido. Con un foco aislado
  puede entrar en guardia al cambiar de ciclo. El sauce alterna enredadera
  y latigazo y puede protegerse con poca vida. La enredadera modifica
  temporalmente la defensa. Los objetivos se eligen según amenaza,
  salud, guardia y estados. Se conservan los PG y dados existentes.
- **Reacción.** El contacto se marca a 660 ms y el resolver aplica los
  efectos a 841 ms, tras la cola de reacción. **Espacio** o el botón envía
  el ataque preciso o bloqueo. **U** reduce el golpe y evita su estado
  por 1 PI. **I** cancela una amenaza interrumpible por 2 PI. Las dos
  interrupciones deben llegar antes del contacto.
- **Resonancia.** Consume una acción y 2 PI. Prepara precisión para el
  próximo ataque básico, poderoso o proyectil del grupo. Las técnicas con
  Elara usan sus costes y requisitos de clase existentes. En automático,
  Elara evalúa sus PG, pociones y el foco pendiente antes de atacar.
- **Presentación.** Las señales visuales distinguen carga, contacto,
  bloqueo, curación y técnica. El panel muestra afinidades, estados y
  resultado. Cámara, combate, mezcla de música y exploración emplean un
  solo escenario. Las raíces del puente son una interacción opcional.
- **Recuperación.** El estado avanzado, el RNG, la formación y el recibo
  van en la partida de batalla. Una recarga permite reanudar y la victoria
  usa los mecanismos existentes de cierre. Los guardados históricos y la
  sesión aislada de Web DEV conservan sus claves.

## Verificación y próximos pasos

Las pruebas dirigidas cubren el reloj, las dos interrupciones, afinidades,
Resonancia, derrota, el recorrido y la comparación de versiones. El ensayo
de C03 y el recorrido avanzado comparten los puntos reales del sendero.
La suite de campaña sigue siendo independiente.

[Captura con audio de J04](../../art/forest-gameplay-evidence/bosque-17b.webm) ·
[Regreso a la exploración](../../art/forest-gameplay-evidence/retorno.jpg)

Pendiente de aprobación, validar en un móvil físico la lectura de las
amenazas y la comodidad del panel. Para extender el sistema, incorporar
un encuentro por vez, con su formación navegable y prueba de salida.
El piloto no incorpora saltos ni un sistema nuevo de altura. Los atlas
17.1 siguen siendo una comparación en su laboratorio.
