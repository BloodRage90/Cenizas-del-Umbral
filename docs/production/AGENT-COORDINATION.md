# Índice de módulos y matriz de pruebas

Partir del [registro de continuidad](../CONTINUIDAD.md). Elegir por contrato afectado y añadir las filas dependientes. La tabla identifica pruebas disponibles. Los resultados se registran por SHA.

| Subsistema | Puntos de entrada | Prueba dirigida | Comprobación |
|---|---|---|---|
| Prólogo y personajes | `dist/menu.js`, `dist/game.js`, `dist/character-data.js` | `tests/prologue-flow.cjs`, `tests/fixed-playables.cjs` | Carta, seis identidades, puente y partida |
| Campaña y cinemáticas | `dist/chapter.js`, `dist/prologue-cinema.js` | `tests/e2e/c02-recovery.spec.cjs`, `tests/e2e/book2.spec.cjs`, `tests/monastery.cjs` | Orden, omisión, reanudación y límites entre libros |
| Navegación | `dist/navigation.js`, `dist/book2-b01.js` | `tests/navigation.cjs`, `tests/forest-navigation.cjs`, `tests/book2-b01.cjs` | Colisiones, llegada, retorno y cruce |
| Combate | `dist/combat.js`, `dist/combat-timeline.js`, `dist/scene-encounters.js` | `tests/combat-timeline.cjs`, `tests/scene-encounters.cjs`, `tests/archetype-combat-matrix.cjs` | Reloj, recibos, formación y seis protagonistas |
| Bosque y J04 | `dist/forest-gameplay.js`, `dist/j04-scene.js` | `tests/web-dev/forest-gameplay.spec.cjs`, `tests/web-dev/j04-scene.spec.cjs` | Elara manual y automática, focos, daño y salida |
| Persistencia y equipo | `dist/combat.js`, `dist/equipment.js`, `web-dev/storage.js` | `tests/migration-integrity.cjs`, `tests/equipment.cjs`, `tests/web-dev/room.spec.cjs` | Partidas antiguas, inventario, aislamiento y recarga |
| Arte y movimiento | `dist/locomotion.js`, `dist/npc-visuals.js`, `dist/hero-visuals.js` | `tests/locomotion-cadence.cjs`, `tests/web-dev/pixel.spec.cjs` | Identidad, poses, anclajes y contacto |
| Audio | `dist/music.js`, `dist/combat-sfx.js` | `tests/music.cjs`, `tests/combat-audio-previews.cjs` | Mezcla, transiciones y revisión auditiva en escena |
| Interfaz | `dist/chapter.html`, `dist/chapter.js` | `tests/e2e/responsive-layout.spec.cjs`, `tests/e2e/ux-acceptance.spec.cjs` | Cuatro tamaños, foco, teclado y tacto |
| Recorrido DEV | `web-dev/room.js`, `web-dev/storage.js` | `tests/web-dev/campaign-consolidation.spec.cjs` | Juego nuevo → B06 en escritorio y móvil. Caso controlado separado de desniveles en cuatro tamaños |
| Despliegue DEV | `scripts/build-web-dev.cjs`, `infra/web-dev/worker.mjs` | `infra/web-dev/test-worker.mjs`, `.github/workflows/web-dev.yml` | Rama, SHA, acceso directo, secretos y caché |

## Ejecución

- Node admite `node --test tests/navigation.cjs`. Para interfaz usar `pnpm exec playwright test tests/e2e/book2.spec.cjs --project=desktop`. Sustituir ruta y perfil según el cambio.
- Para DEV preparar un directorio nuevo con `node scripts/build-web-dev.cjs <directorio>`. Definir `WEB_DEV_DIR` con su ruta absoluta y usar `pnpm exec playwright test --config playwright.web-dev.config.cjs campaign-consolidation`. Comprobar el Worker según [WEB-DEV](WEB-DEV.md).
- Integración y cierre siguen `.github/workflows/ci.yml` y `.github/workflows/identity-review.yml`. Distinguir pruebas de lógica, interfaz con estado controlado, recorrido continuo y hardware físico. Registrar fallos, omisiones y condiciones no cubiertas.
- En campaña continua usar controles normales desde Juego nuevo, sin inyectar guardados, alterar PG, forzar tiradas, desbloquear eventos ni saltar combates obligatorios. Para QA-23 aplicar el [criterio individual](PRODUCTION-BACKLOG.md).
