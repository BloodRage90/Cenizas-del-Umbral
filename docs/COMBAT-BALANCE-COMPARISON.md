# Comparación de balance: arena publicada frente a prototipo táctico

El informe se genera con `node scripts/compare-combat-modes.cjs` y usa el motor de
`dist/combat.js`, no un simulador paralelo. Cada combinación usa 100 semillas y
los mismos protagonistas, encuentros y estrategia. Los resultados completos están
en `artifacts/combat-audit/tactical-comparison.{json,csv}`.

## Lectura

- `published` mantiene la arena lateral existente y `experimental` habilita zonas,
  alcance y los tres comportamientos conectados.
- `basic` y `class` sirven como controles; `position` es la estrategia que puede
  aprovechar el movimiento solo cuando la arena experimental está activa.
- Se informan victorias, derrotas, timeouts, rondas, p90 de rondas, daño recibido y
  acciones rechazadas. Un timeout no se cuenta como derrota.

## Muestra reproducible: Bruto micelial, estrategia de posicionamiento

| Protagonista | Publicada: victoria / rondas | Experimental: victoria / rondas | Acciones rechazadas exp. |
| --- | ---: | ---: | ---: |
| Cael · Guardia | 100 % · 3,60 | 100 % · 7,37 | 4,06 |
| Eiren · Explorador | 100 % · 5,48 | 100 % · 9,86 | 4,25 |
| Soren · Tejedor | 90 % · 13,88 | 90 % · 14,66 | 1,00 |
| Kaira · Berserker | 100 % · 2,26 | 100 % · 6,28 | 4,06 |
| Vesper · Sombra | 96 % · 10,73 | 97 % · 14,73 | 4,25 |
| Nimra · Arcanista | 100 % · 8,94 | 100 % · 9,61 | 1,00 |

El aumento de rondas es el coste observable de elegir zonas y responder a
telegráficos; no se acompañó de un aumento artificial de vida o daño. Las acciones
rechazadas se conservan como señal de UX pendiente para la interfaz del laboratorio.

## Decisión

Esta tabla es evidencia de prototipo, no un ajuste definitivo de estadísticas. Si
la utilidad del posicionamiento no compensa sus decisiones adicionales, se conserva
la arena publicada. Cualquier cambio de daño, vida, coste o dificultad necesita
aprobación antes de entrar al capítulo.
