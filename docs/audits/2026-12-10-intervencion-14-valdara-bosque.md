# Intervención 14 · consolidación de Valdara y Bosque

Fecha: 2026-12-10  
Rama: `feature/snes-book-i-ii-production`  
Base: `feature/snes-gameplay-consolidation` · `d9834d45803307b4cff91bafb0c8b3abbd7b45f7`  
Estado: candidato jugable, no fusionado a `main` y no publicado en el Site.

## Recuperación comprobada

Los objetos de `.recovery-c120/` ya estaban disponibles y no se volvieron a
descargar. El respaldo original `a472cf3` conserva seis commits; la cadena
privada llega a 158 commits hasta `a0e6219`. Se verificaron previamente los
hashes de los ZIP: `24e92d0fff6c16b9c3efa5e972e9aa33acdd96e520c66a51e67a1917841cb197`
(181.313 bytes) y
`e26fb43f22dd06b8c60edecbb7eb1654696df6ea99c76bce0ddb8be89bfe4e12`
(1.168.004 bytes). No se importó el historial privado en bloque ni se tocaron
`main` o el Site.

| Área | Resultado | Clasificación |
|---|---|---|
| Valdara/J01/C02 | Evidencias únicas normalizadas, práctica aislada, J01 acreditado por ruedas y daño para seis protagonistas | funcional |
| B01 Lindero | Cruce, eco local, repliegue y senda alta opcional sobre el mapa público | funcional |
| J04 Bosque | Ruta opcional por focos o daño, telegráficos, guardado en `book2`, recompensa única | funcional provisional |
| C03 | El prototipo privado apunta a `explanada`/`exterior`, ausentes en `places` públicos; la posición móvil no se reproduce sin ese candidato | pendiente incompatible con el mapa actual |
| Arte final J04 | Se reutiliza `willow-spirit` únicamente como marcador de arte provisional | pendiente de aprobación |

## Cambios verificables

- `dist/combat.js`: migra `book2`, sanea focos J04 al reanudar, registra
  `j04`, telegráfica el barrido de raíces y admite la resolución por mecanismo
  o daño.
- `dist/chapter.js`: integra B01 y un encuentro J04 opcional en Bosque, con
  objetivo, marcador, diálogo, recompensa única y control Elara manual/auto;
  el recorrido principal hacia el Monasterio no queda bloqueado.
- `dist/book2-b01.js`, `dist/book2-b01-echo.js`,
  `dist/book2-b01-trail.js`: módulos recuperados selectivamente del respaldo.
- `tests/j01-protagonists.cjs`, `tests/book2-recovery-contract.cjs`,
  `tests/book2-b01*.cjs`, `tests/j04-combat.cjs`: contratos de regresión para
  persistencia, evidencias, práctica, seis protagonistas y dos rutas J04.
- Se conservaron sin staging los ocho artefactos `artifacts/ux/after/*` y el
  respaldo `.recovery-c120/` preexistentes.

## Validación

- Node: **125/125** (`node --test tests/*.cjs`).
- Playwright: **64/64** en 1280×720, 844×390, 667×375 y 390×844
  (`pnpm.cmd test:e2e`, 3,9 min). No aparecieron errores de consola en las
  pruebas de entrada, creador, combate o sprites.
- `node --check dist/combat.js`, `node --check dist/chapter.js` y
  `git diff --check`: correctos.
- El E2E existente cubre el tramo continuo hasta C02/Bosque; J04 se valida a
  nivel de motor para los seis protagonistas. No se usaron guardados preparados
  para alterar la campaña durante estas pruebas.

## Último episodio jugable

`Juego nuevo → C01 → creador → puente → Valdara → Maela → Ordan → criptas → J01 → Elara → C02 → Bosque → B01/Lindero (opcional) → J04/Bosque (opcional) → mirador → Monasterio`.

C03 y la continuación posterior al Monasterio quedan fuera de esta entrega.
El J04 es candidato jugable, no canon definitivo, hasta aprobar su arte y
encuentro final.
