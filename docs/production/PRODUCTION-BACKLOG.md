# Backlog maestro de producción

Cada entrada usa el contrato: ID, objetivo, dependencias, archivos, prioridad,
aceptación, pruebas, rama, evidencia, estado y bloqueo. Los catálogos no se
consideran implementación jugable.

| Fase | IDs y objetivo                              | Prioridad | Aceptación verificable                                                           | Estado             |
| ---- | ------------------------------------------- | --------- | -------------------------------------------------------------------------------- | ------------------ |
| 0    | INF-01 entorno; INF-02 CI; INF-03 guardados | P0        | reconstrucción desde clone limpio, Node/Playwright/media y migración sin pérdida | En curso           |
| 1    | B1-01 Valdara; B1-02 J01; B1-03 C01/C02     | P0        | recorrido completo, combate y retorno a plaza en cuatro viewports                | Parcial            |
| 2    | B2-01 Bosque; J04; C03                      | P1        | ruta principal y alternativa, jefe, audio y save/resume                          | Diseñado           |
| 3    | B3-01 Monasterio; J02; C04                  | P1        | encuentro balanceado y cinematica verificable                                    | Diseñado           |
| 4    | B4-01 Montaña; J05; C05                     | P1        | mecánica de escenario, acceso visible y retorno                                  | Diseñado           |
| 5    | B5-01 Umbral; J06; C06                      | P1        | lectura de nombres, accesibilidad y combate                                      | Diseñado           |
| 6    | B6-01 J03; B6-02 J07/Elara; C07–C10         | P0        | Coro derrotado antes de Elara, giro aprobado y epílogo                           | Pendiente de canon |
| 7    | QA-01 alfa integral                         | P1        | seis libros jugables, save/resume y telemetría local                             | Pendiente          |
| 8    | QA-02 beta y optimización                   | P1        | balance, rendimiento móvil, audio y accesibilidad                                | Pendiente          |
| 9    | REL-01 candidato                            | P0        | checklist de lanzamiento, artefacto versionado y rollback                        | Pendiente          |

## Próxima cola autorizada

1. INF-01/02: observar Actions del commit de esta rama y conservar el artifact.
2. B1-01: cerrar la evidencia manual de Valdara→J01 sin inventar escenas.
3. AUDIO-01: renderizar una demo con SoundFont licenciado dentro de CI.
4. NARR-01: recibir el paquete editorial final y completar la matriz de 45
   episodios; hasta entonces no crear nombres ni diálogos nuevos.

La coordinación de tareas, ramas y handoff está en
docs/production/AGENT-COORDINATION.md.
