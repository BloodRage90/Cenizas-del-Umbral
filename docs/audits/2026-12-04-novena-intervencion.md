# Novena intervención · auditoría narrativa y plan de producción

Fecha: 2026-12-04  
Rama: `feature/narrative-production-roadmap`  
Alcance: auditoría documental, trazabilidad del canon y planificación de una campaña de 30 horas. No activa contenido narrativo nuevo.

## Fuentes consultadas

Se consultaron las versiones vigentes de las secciones 11 del guion y del bestiario mediante los documentos conectados:

- [Guion completo](https://docs.google.com/document/d/1vl3B80VaJUUHUJt-UmWVYrgq5Nrg7rbGvcPrMKE68lI/edit), revisado el 2026-12-04, revisión `AHj4eMTaeiQjsIDU52rdpr5V3v2yxJ43jbfKytP33UmW5F9wdY-08b90CtXNoeo8nEyTuS6W3l7uXoQdhkD4coAkdYhIRLOuBpCeUlJxXdQ`.
- [Bestiario](https://docs.google.com/document/d/1xeHq1GAqP45JTVcYzQp_SKiD9y42r6XfCCSm7vrle7Q/edit), revisado el 2026-12-04, revisión `AHj4eMSYbMPmsNj_TNJLXTyoGeCG_7coM2pSXn-w7vDoSnbEg4izT9eavgU3-aZ9x07HVDiCYaC6EjaJSjemVOtKRzXInJnbzMOP6xWc25A`.
- `AGENTS.md` (sin reglas adicionales) y `docs/CONTINUIDAD.md` (identidad de NPC, guardados y entradas visibles).

## Estado de implementación

| Área | Evidencia | Estado |
|---|---|---|
| Valdara, bosque, monasterio, montaña/Umbral y epílogo | `dist/chapter.js`: `rooms`, `objective`, `interact`, `startBattle`, `finishBattle`, `journeyEnding`, `epilogue` | IMPLEMENTADO, sujeto a prueba de continuidad |
| Tres jefes existentes | `dist/combat.js`: enemigos `custodian`, `ash`, `coro`; `dist/umbral-battle.js` | IMPLEMENTADO/PARCIAL: balance y arte final siguen en revisión |
| 20 variantes de enemigo | `dist/combat.js`: `variantData` | IMPLEMENTADO en catálogo técnico; no equivale a 20 jefes |
| Seis protagonistas | `dist/character-data.js` y atlas existentes | IMPLEMENTADO; revisión visual pendiente según la matriz de arte |
| 14 lugares | `dist/chapter.js` y pruebas de recorrido | IMPLEMENTADO en la versión auditada |
| J04 Nudo, J05 Coloso, J06 Escriba | sección 11 del bestiario; no hay IDs activos equivalentes en el motor | PROPUESTA PENDIENTE DE APROBACIÓN |
| J07 Elara | sección 11 del bestiario; no hay enemigo `elara-last-oath` activo | PROPUESTA PENDIENTE DE APROBACIÓN |
| Giro de Elara sin posesión | sección 11 del guion | PROPUESTA PENDIENTE DE APROBACIÓN; no se ha escrito en la campaña |
| C01–C10 | sección 11 del guion; la campaña actual conserva sus escenas propias | PARCIAL: catálogo y storyboards se documentan aquí, integración pendiente |
| Campaña de 30 horas | no hay medición humana completa ni contenido activado equivalente | PLANIFICADO, no afirmar como duración actual |

## Riesgos y controles

1. No introducir J04–J07 en `dist/` hasta que el propietario apruebe el giro y el orden.
2. No cambiar los diálogos existentes ni las claves `cenizas-character-v1`/`cenizas-campaign-v2` en esta intervención.
3. Cada jefe nuevo debe tener arte, mecánica, telemetría, música y pruebas antes de entrar en la rama de integración.
4. Las propuestas de muerte o ejecución de Elara permanecen bloqueadas; el cierre no letal es el valor predeterminado del diseño.
5. Si un recurso de audio no puede renderizarse reproduciblemente, registrar el bloqueo y no sustituir música de producción con un demo.

## Verificación técnica disponible

- Node: 95/95 pruebas verdes antes de esta documentación.
- E2E Playwright: 56/56 en 1280×720, 844×390, 667×375 y 390×844.
- ESLint: limpio en la base auditada.
- No se ejecutó una partida humana de 30 horas; las métricas de combate existentes son sesiones reales acotadas y simulaciones deterministas.
- El intento de generar demos orquestales de jefes se bloqueó porque el entorno no tiene `SOUNDFONT_PATH` ni `FLUIDSYNTH_BIN`; ver `docs/production/AUDIO-PRODUCTION-ROADMAP.md`.

## Decisiones que requieren aprobación

- Aceptar o rechazar el orden J01 → J04 → J02 → J05 → J06 → J03 → J07.
- Confirmar que Elara sea la jefa final humana y que no exista posesión sobrenatural.
- Aprobar el cierre no letal como ruta canónica y si se desea una ruta letal explícita.
- Aprobar el catálogo C01–C10 y las secuencias opcionales C11–C20.
- Aprobar presupuesto de 30 horas como objetivo de diseño, no como promesa de la build actual.
