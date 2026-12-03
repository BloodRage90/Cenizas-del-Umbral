# Base reproducida — sexta intervención de combate

## Commit y ramas

- Rama evaluada: `integration/locomotion-audio-clean`.
- Commit base: `544e6d12b0de6a5cf4e1ee240d4091c064cda2f7` (`544e6d1`).
- Rama de trabajo creada desde esa base: `feature/combat-depth-audit`.
- Rama protegida sin cambios: `fix/locomotion-gameplay-orchestral`.
- Artefactos UX del propietario: ocho archivos `artifacts/ux/after/*` preservados y no staged.
- Guardados: no se modifican claves ni datos de `localStorage`.

## Verificación de la base

La candidata se mantiene deliberadamente ligera. En un checkout limpio, `node --test tests/*.cjs` da **83/85** porque faltan dos artefactos que la política de integración excluye del historial: los masters/stems/MIDI usados por `tests/audio-pipeline.cjs` y el ZIP previo de auditoría exigido por `tests/package-audit.cjs`. No es una falla del runtime.

Para reproducir la suite completa se utilizaron copias temporales locales, fuera del commit, de esos recursos. Con esas copias:

- `node --test tests/*.cjs`: **85/85**.
- `pnpm lint`: **0 errores, 0 advertencias**.
- `pnpm test:e2e`: **48/48** en 1280×720, 844×390, 667×375 y 390×844.

Las copias temporales no son parte del respaldo de la rama y deben eliminarse antes de cerrar el paquete final.

## Cierre de la auditoría

Tras retirar esas copias, las pruebas heredadas de audio y del paquete histórico se
adaptaron para validar la política de exclusión en lugar de exigir binarios fuera del
historial. El checkout limpio queda en **87/87 pruebas Node**, **ESLint 0 errores y 0
advertencias** y **Playwright 48/48** (12 de escritorio + 36 en los tres viewports
móviles). El paquete vigente es `artifacts/cenizas-combat-audit-2026-12-03.zip`.

## Alcance de esta fase

Esta primera fase solo establece la base, archiva el prompt y crea la estructura documental. No cambia reglas de combate, balance, historia ni arte. Las siguientes fases deben comprometer únicamente evidencia y correcciones funcionales reproducidas.

## Riesgos iniciales observados

1. `dist/combat.js` conserva un motor con coordenadas internas, aunque `chapter.js` activa `s.noBoard=true` para la arena lateral. La auditoría debe separar el modo legado de la experiencia publicada.
2. `partyClasses()` considera las clases declaradas por Elara (`Guerrero`, `Pícaro`, `Mago`) para habilitar técnicas. `useTech()` luego busca participantes concretos por `unit.class`; esto puede habilitar una combinación sin disponer del segundo actor esperado. Se documentará como riesgo, sin corregirlo sin aprobación.
3. Las seis tiras de combate están conectadas por `playableId`, pero los estados críticos/caído y las poses especiales siguen dependiendo de los atlas aprobados y de los marcadores documentados.
