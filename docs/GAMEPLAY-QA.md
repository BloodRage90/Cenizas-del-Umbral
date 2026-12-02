# QA de jugabilidad · locomoción, exploración y audio

Fecha: 2026-12-02  
Rama: `fix/locomotion-gameplay-orchestral`

## Automatización

| Suite | Resultado | Observación |
| --- | --- | --- |
| `node --test tests/*.cjs` | **78/78** | Incluye integridad de atlas, cadencia, contacto de pies, guardados y música. |
| `pnpm test:e2e` | **48/48** | El `EPERM` histórico no se reprodujo; `docs/EPERM-REPORT.md` conserva la traza y el fallback directo. |
| `NODE_PATH=..\\site\\node_modules node scripts/run-e2e.cjs` | **48/48** | Playwright directo, 1280×720, 844×390, 667×375 y 390×844; sin fallos de consola en las pruebas de entrada. |

El runner directo se usa como verificación de navegador mientras el bloqueo de
PNPM siga presente. No se confunde el error de infraestructura con un fallo del
juego.

## Cobertura confirmada

- Los seis protagonistas cargan sus hojas de combate y exploración aprobadas.
- El atlas 1536×1024 se divide como 6×4 con celdas de 256×256.
- La marcha deriva la pose de la distancia recorrida y queda en torno a 8,4
  cambios por segundo a 118 px/s.
- El cambio a reposo no produce un evento de contacto; los pasos se emiten en
  contactos de pie declarados por la locomoción, no por la paridad del índice.
- Diagonales, delta largo, retorno de pestaña, colisiones, seguimiento de Elara,
  entrada/salida de combate y compatibilidad de guardados tienen regresiones.
- La música mantiene preferencias, autoplay, fundidos, pausa de pestaña y
  exclusión de promesas obsoletas.

## Inspección manual pendiente

Las pruebas automáticas no sustituyen la aprobación visual cuadro a cuadro ni la
audición de las tres demos orquestales. Siguen marcados como huecos de arte la
carrera, esquiva, retroceso, objeto y celebración de los seis protagonistas;
están documentados en `docs/LOCOMOTION-ART-GAPS.md` y no se simulan mediante
deformaciones o polígonos.

## Estado de publicación

Este bloque vive únicamente en la rama de auditoría. No se fusionó con `main`
ni se publicó en Sites; el repositorio y el Site siguen siendo historiales
independientes.
