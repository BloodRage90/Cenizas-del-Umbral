# Matriz de canon e implementación

Leyenda: **CANON CONFIRMADO** = aparece en los documentos fuente o en la campaña existente; **IMPLEMENTADO** = verificable en `dist/`; **PROPUESTA** = no se activa sin aprobación.

| Elemento | Fuente | Implementación actual | Clasificación | Próximo control |
|---|---|---|---|---|
| Valdara y la plaza | Guion + `dist/chapter.js` | `rooms.plaza`, NPC y entradas | CANON CONFIRMADO / IMPLEMENTADO | prueba de continuidad |
| Bosque y sus ecos | Guion + `forestEncounters` | encuentros y rutas de habilidad | CANON CONFIRMADO / IMPLEMENTADO | verificar textos residuales |
| Monasterio | Guion + `rooms` | recorrido, NPC y combate | CANON CONFIRMADO / IMPLEMENTADO | revisión de bloqueo |
| Umbral y cierre | Guion + `journeyEnding`, `epilogue` | final y epílogo existentes | CANON CONFIRMADO / PARCIAL | no reescribir en esta rama |
| J01 Custodio de la compuerta | Bestiario §11.1 | enemigo `custodian` | CANON CONFIRMADO / IMPLEMENTADO | arte/música definitiva |
| J02 Guardián de ceniza | Bestiario §11.1 | enemigo `ash` | CANON CONFIRMADO / IMPLEMENTADO | balance y telemetría |
| J03 Coro Vacío | Bestiario §11.1 | enemigo `coro` | CANON CONFIRMADO / IMPLEMENTADO | secuencia final compatible |
| J04 Nudo de los Susurros | Bestiario §11.2 | sin ID activo | PROPUESTA PENDIENTE | aprobación + prototipo aislado |
| J05 Coloso de la Campana Hendida | Bestiario §11.3 | sin ID activo | PROPUESTA PENDIENTE | aprobación + prototipo aislado |
| J06 Escriba sin Nombre | Bestiario §11.4 | sin ID activo | PROPUESTA PENDIENTE | aprobación + prototipo aislado |
| J07 Elara, el Último Juramento | Guion/Bestiario §11.5 | sin ID activo | PROPUESTA PENDIENTE | aprobación narrativa y no letal |
| Traición gradual de Elara | Guion §11.2 | no activa | PROPUESTA PENDIENTE | revisar pistas C02/C03/C04/C06 |
| C01–C10 | Guion §11.1 | no sustituyen automáticamente escenas actuales | PROPUESTA/PARCIAL | storyboard + aceptación |
| 30 horas | Guion/Bestiario §11 | no verificado | OBJETIVO DE PLAN | medición con build integrada |

## Regla de integración

Una fila propuesta no puede convertirse en código de campaña, guardado, diálogo ni recompensa hasta que exista una decisión aprobada en `docs/decisions/` y una prueba de regresión. La rama principal y el Site no se modifican en esta intervención.
