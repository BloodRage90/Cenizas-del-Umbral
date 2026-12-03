# Validación de simulación de combate

## Estado

**Implementado en esta rama:** metodología v2 del simulador y sus métricas.
**Ámbito:** laboratorio controlado; la campaña real se expone como escenario
separado para ejecuciones de validación. No modifica partidas ni la arena
publicada.

## Correcciones metodológicas

- La iniciativa se genera con `Battle` y el bucle consume `battle.actor`; ya no
  se fuerza `hero → elara → enemy`.
- `basic` solo usa ataques básicos. No lanza proyectiles mágicos ni técnicas.
- `class`, `smart`, `weakness` y `precision` son estrategias independientes.
- `defense` registra intentos únicamente cuando el motor tiene una amenaza
  anunciada válida. Se puede ejecutar con 0, 25, 50, 75 y 100 % de habilidad.
- `combo`, `position`, `consumables`, `elara-manual` y `elara-auto` son filas
  separadas. `position` activa únicamente la arena experimental.
- Los recursos de laboratorio son controlados; el escenario `campaign` usa
  nivel 1, técnicas y PI disponibles en el momento inicial.
- Cada acción rechazada queda en `rejectedActions`; no se cuenta como ejecución.
- Se diferencian `victory`, `defeat` y `timeout`. La duración humana se reporta
  como rondas, mediana y percentil 90; `durationMs` es solo tiempo de CPU.

## Salida

`scripts/combat-balance-sim.cjs` mantiene la salida histórica y añade:

- `balance-runs.json`: filas por semilla con acciones, rechazos, PI, hechizos,
  pociones, defensa, participación y resultado.
- `balance-summary.json`: agrupaciones con victorias, derrotas, timeouts,
  mediana/p90 de rondas y duración, daño y consumo de PI.
- `balance-summary.csv`: tabla plana para comparación.

La ejecución por defecto usa 100 semillas por combinación. La evidencia histórica
de la auditoría anterior permanece intacta en `feature/combat-depth-audit` y no
se presenta como comparable hasta repetirla con esta metodología.

## Verificación de esta fase

- `node tests/combat-audit-sim.cjs` — verde.
- `node --test tests/*.cjs` — se ejecutará al cerrar la fase junto con E2E.

## Pendiente

La comparación estadística antes/después debe repetirse cuando la arena, los
comportamientos y las técnicas experimentales estén conectados al motor. No se
aplican ajustes definitivos de balance en esta rama.
