# Línea base cuantitativa del combate

## Método reproducible

- Motor utilizado: `dist/combat.js` real, no una reimplementación.
- Semilla: PRNG inyectado por combate; semillas `1..100` por combinación.
- Matriz: 6 protagonistas × 3 encuentros × 8 estrategias × 100 semillas = **14.400 combates lógicos**.
- Encuentros: `tutorial-echo` (inicial), `fungal-brute` (intermedio) y `ash-guardian` (avanzado).
- Estrategias: ataques básicos, habilidad individual, defensa activa, técnica combinada, debilidad/resistencia, Elara manual, Elara automática y posicionamiento.
- El modo publicado fija `s.noBoard=true`. Por ello la estrategia de posicionamiento es un control negativo: no puede modificar el resultado hasta que exista una decisión de diseño sobre movimiento.
- Las estrategias A/B/C/E/H usan solo al protagonista. Las estrategias D/F/G incluyen a Elara, porque necesitan un segundo actor.

Los datos completos están en [`balance-summary.csv`](../artifacts/combat-audit/balance-summary.csv), [`balance-summary.json`](../artifacts/combat-audit/balance-summary.json) y las 14.400 filas en [`balance-runs.json`](../artifacts/combat-audit/balance-runs.json).

## Resultados seleccionados

Porcentaje de victoria y rondas medias (`victorias / rondas`):

| Protagonista | Eco · básicos | Eco · debilidad | Bruto micelial · básicos | Guardián · básicos | Guardián · defensa | Guardián · debilidad |
|---|---:|---:|---:|---:|---:|---:|
| Cael · Guardia | 100 % / 5,75 | 100 % / 4,45 | 98 % / 3,96 | 0 % / 4,49 | 5 % / 10,99 | 0 % / 5,99 |
| Eiren · Explorador | 81 % / 11,09 | 97 % / 8,21 | 43 % / 5,15 | 0 % / 2,66 | 9 % / 7,05 | 0 % / 3,87 |
| Soren · Tejedor | 92 % / 12,14 | 97 % / 8,53 | 8 % / 8,80 | 0 % / 3,19 | 55 % / 7,57 | 9 % / 4,59 |
| Kaira · Berserker | 100 % / 3,00 | 100 % / 2,46 | 100 % / 2,49 | 0 % / 3,77 | 29 % / 9,13 | 3 % / 5,27 |
| Vesper · Sombra | 45 % / 18,21 | 76 % / 15,68 | 14 % / 7,22 | 0 % / 2,86 | 0 % / 7,34 | 0 % / 4,07 |
| Nimra · Arcanista | 5 % / 27,59 | 22 % / 26,10 | 35 % / 8,10 | 0 % / 3,39 | 1 % / 9,04 | 0 % / 4,94 |

## Lectura correcta

1. El tutorial no es homogéneo cuando se elimina a Elara: Guerrero/Berserker sobreviven, mientras que Sombra y Arcanista dependen mucho más de la tirada. Esto contradice la lectura optimista de la prueba determinista anterior, que usaba el máximo del dado (`rng(n) => n`) y no una distribución de 100 semillas.
2. La ruta de debilidad mejora de forma visible a Explorador, Tejedor, Sombra y Arcanista, pero no rescata por sí sola al Guardián de ceniza: ese encuentro exige la secuencia de mecanismos (`ash` conserva 1 PG hasta estar expuesto).
3. La defensa activa reduce daño en los encuentros que anuncian amenaza, pero no transforma por sí sola una build frágil en una victoria estable. No se recomienda subir el daño enemigo ni cerrar la ruta de puzzle sin una decisión de diseño.
4. `Elara automática` suele tardar más porque su plan prioriza movimiento/mecanismos y, en la arena sin tablero, sus criterios de distancia no siempre coinciden con la resolución de alcance. Es un problema de coherencia de IA que merece una corrección específica.

## Límites

`simulationMs` es tiempo de CPU, no duración de una partida humana. La duración real y la cantidad de modales se verifican en las sesiones Chromium y no se mezclan con estos promedios. Las simulaciones tampoco prueban la narrativa, las recompensas o la continuidad de guardados.
