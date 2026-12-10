# Intervención 13 · recuperación selectiva

- **Objetivo:** consolidar solo cambios jugables verificables de Dot sobre el modelo SNES.
- **Base:** `feature/dot-recovery-c120` en `c5f8d786e4fd5d6cd74832fad1de41c76fc732df`.
- **Rama:** `feature/snes-gameplay-consolidation`.
- **Dependencias:** bundle C120 `e26fb43f…e12`; respaldo `a472cf3` con base `a947eb9`.
- **Alcance:** reparar la resolución persistida de J01, conservar evidencias y hacer reanudable el gate C02; optimizar la instalación multimedia de CI.
- **Fuera de alcance:** importar masivamente Libro II–VI, ejecutar scripts recibidos, tocar `main`/Site, generar arte o audio, o modificar la expectativa C03 sin candidato reproducible.
- **Aceptación:** pruebas unitarias de J01/guardado, E2E C02, suite Node, E2E completa, lint, formato y `git diff --check`.
