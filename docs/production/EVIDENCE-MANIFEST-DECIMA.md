# Evidencia de la décima intervención

| Evidencia | Ubicación | Estado |
|---|---|---|
| Prompt exacto | docs/prompts/2026-12-04-intervencion-10.md | guardado |
| C01 | dist/prologue-cinema.js + prologue-captions.vtt | integrado |
| C02 | dist/chapter.js + prologue-cinema.js | integrado tras J01 |
| Matriz 57 | dist/bestiary-catalog.js | cubierta |
| Misiones | dist/mission-data.js | cubierta |
| Telemetría | dist/telemetry.js | cubierta |
| Duración 30 h | docs/production/CAMPAIGN-30H-DESIGN.md | reconciliada |
| Pruebas Node | tests/mission-data.cjs, bestiary-catalog.cjs, telemetry.cjs, prologue-cinema.cjs, arena-source-of-truth.cjs | 101/101 verde |
| Playwright | 56 casos en 1280×720, 844×390, 667×375, 390×844 | 56/56 verde |
| Audio final | docs/production/AUDIO-RECOVERY-REPORT.md | bloqueado por entorno |

Las capturas de las cuatro resoluciones se generan en la pasada Playwright y se
revisan como salida de QA local. El video completo queda opt-in mediante
PLAYWRIGHT_VIDEO=on para no inflar el repositorio con binarios por defecto.
