# Cenizas del Umbral · Modelo SNES · Intervención 14

Fecha: 2026-12-10  
Objetivo: consolidar Valdara y producir de forma jugable el primer tramo del
Bosque recuperando selectivamente funcionalidades compatibles de la producción
privada de Dot.

## Base y límites

- Repositorio: `BloodRage90/Cenizas-del-Umbral`.
- Base: `feature/snes-gameplay-consolidation` en
  `d9834d45803307b4cff91bafb0c8b3abbd7b45f7`.
- Rama de trabajo: `feature/snes-book-i-ii-production`.
- Usar `.recovery-c120/` y no repetir descargas ni integrar masivamente los
  158 commits privados.
- Conservar `cenizas-character-v1`, `cenizas-campaign-v2`, los ocho artefactos
  UX preexistentes, la estética SNES, la locomoción, el combate, los controles
  táctiles, la música y los NPC con identidad propia.
- No tocar `main` ni el Site, no hacer force-push, no generar APK ni recursos
  artísticos/musicales nuevos, no reactivar Dot y detenerse al cerrar esta
  intervención.

## Recuperación selectiva

Inspeccionar B01–B06, J04, C03, navegación, inventario narrativo,
transiciones, guardados y recursos solo cuando exista código compatible,
verificable y autorizado. Clasificar lo recuperado y no reemplazar el modelo
SNES por versiones anteriores.

## Libro I y recorrido continuo

Corregir duplicados de evidencias narrativas sin borrar objetos acumulables,
aislar la práctica de C02 del progreso real y acreditar J01 por daño y por
ruedas para los seis protagonistas y modalidades disponibles. El recorrido
reproducible es:

`Juego nuevo → C01 → creador → puente → Valdara → Maela → Ordan → criptas → J01 → Elara → C02 → Bosque`.

Verificar alternativas opcionales, rechazo de misiones, recompensas únicas,
inventario, Elara, omisión/reproducción de C02, guardado/reanudación y acceso al
Bosque sin guardados preparados.

## Libro II y J04

Implementar progresivamente exploración del Bosque, objetivos comprensibles,
rutas alternativas, descubrimientos, interacciones con Elara, encuentros,
eventos de resonancia, inventario y transición al Monasterio, sin inventar canon
si el manuscrito definitivo no está accesible. Recuperar J04 si encaja:

- dos focos diferenciados y acciones comprensibles de aislamiento;
- ataques anticipables y avisos visibles sin sonido;
- alternativa de resolución por mecanismos o daño;
- seis protagonistas, Elara manual/automática, derrota, reintento y guardado;
- recompensa única y estadísticas sujetas a balance.

El arte no aprobado debe quedar marcado como provisional.

## C03

Recuperar y conectar C03 solo si su destino, transición y contrato de posición
son compatibles con el Bosque público. Investigar el caso móvil de posición
`{x:778,y:896}` frente a `null`; no cambiar expectativas para forzar verde.
Verificar reproducción, omisión, recarga y reanudación.

## Validación y entrega

Conservar al menos 106 pruebas Node y 64 pruebas Playwright, ampliándolas donde
corresponda, y validar 1280×720, 844×390, 667×375 y 390×844. Ejecutar también
migración, persistencia, matriz visual, preflight, lint y formato. Entregar un
informe compacto con capturas/evidencias, recorrido, J04/C03, comparación antes
y después, pruebas, rama/SHA, enlace candidato y pendientes. Si C03 no es
compatible, detenerse en un candidato estable e indicar el último episodio
jugable.
