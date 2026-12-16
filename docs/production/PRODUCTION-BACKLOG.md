# Backlog maestro de producción

## Pendientes priorizados desde 18.A

Consultar [estado y SHA](../CONTINUIDAD.md), [módulos y pruebas](AGENT-COORDINATION.md) y [cobertura narrativa](BLOQUE-18-BOOKS-1-2.md). Cada fila orienta el próximo encargo dentro del alcance autorizado.

| ID | Prioridad | Dependencia y criterio de cierre |
|---|---|---|
| B1/B2 | P0 | Cotejar ramas y secundarias con el canon. Completar B02 (broche), B03 (variantes), B04 (agua), C03 con y sin J04, y comprobar reproducción, omisión, recarga y cierre B06. |
| QA-23 | P0 | Para cada encuentro de 17.C, registrar formación, inicio, elección, ataque, bloqueo, debilidad, resistencia, interrupción, combinación, Resonancia, victoria, derrota, recuperación, recompensa única, salida y continuidad por interfaz. Documentar cada condición y evidencia. |
| DEV | P0 | Tras aprobar las pruebas correspondientes, actualizar la rama protegida solo por avance rápido autorizado. Verificar SHA, Actions, autenticación y rechazo anónimo en vivo. |
| EXP/ART | P1 | Extender el desnivel a saltos y rutas reales de ambos libros. Validar accesos, regresos, oclusión, sombras y locomoción. Comparar el arte reversible en seis protagonistas, Elara, NPC y enemigos antes de aprobación. |
| UX/AV | P2 | Revisar legibilidad móvil y horizontal, inventario, cámara, poses, mezcla y sincronía en escenas y combate. |
| BAL | P3 | Medir defensa activa, economía, progresión y ritmo por protagonista. Separar duración de pruebas y tiempo de juego humano. |

## Plan global de referencia

Las fases históricas orientan el alcance de los seis libros. Para I–II prevalecen el manuscrito vigente y la matriz del bloque. El plan no autoriza producción adicional.

| Fase | IDs y objetivo                              | Prioridad | Aceptación verificable                                                           | Estado             |
| ---- | ------------------------------------------- | --------- | -------------------------------------------------------------------------------- | ------------------ |
| 0    | INF-01 entorno; INF-02 CI; INF-03 guardados | P0        | reconstrucción desde clone limpio, Node/Playwright/media y migración sin pérdida | En curso           |
| 1    | B1-01 Valdara; B1-02 J01; B1-03 C01/C02     | P0        | recorrido completo, combate y retorno a plaza en cuatro viewports                | Parcial            |
| 2    | B2-01 Bosque; J04; C03                      | P0        | ruta principal y alternativa, jefe, audio y save/resume                          | Parcial           |
| 3    | B3-01 Monasterio; J02; C04                  | P1        | encuentro balanceado y cinematica verificable                                    | Diseñado           |
| 4    | B4-01 Montaña; J05; C05                     | P1        | mecánica de escenario, acceso visible y retorno                                  | Diseñado           |
| 5    | B5-01 Umbral; J06; C06                      | P1        | lectura de nombres, accesibilidad y combate                                      | Diseñado           |
| 6    | B6-01 J03; B6-02 J07/Elara; C07–C10         | P0        | Coro derrotado antes de Elara, giro aprobado y epílogo                           | Pendiente de canon |
| 7    | QA-01 alfa integral                         | P1        | seis libros jugables, save/resume y telemetría local                             | Pendiente          |
| 8    | QA-02 beta y optimización                   | P1        | balance, rendimiento móvil, audio y accesibilidad                                | Pendiente          |
| 9    | REL-01 candidato                            | P0        | checklist de lanzamiento, artefacto versionado y rollback                        | Pendiente          |
