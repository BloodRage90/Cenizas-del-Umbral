# Evidencia jugable del prototipo táctico

La captura reproducible se ejecuta con `PORT=43173 node
scripts/capture-combat-lab.cjs`. Usa `art/combat-lab.html`, el motor real y una
sesión aislada; no inyecta ni sobrescribe los guardados de campaña.

## Sesiones capturadas

`artifacts/combat-audit/tactical-lab/manifest.json` registra seis sesiones a
1280×720, cinco con Elara manual y una con Elara automática. Cada sesión incluye
un WebM, una captura inicial, una captura de resultado, el resultado y la cola del
registro. Todas terminaron sin error de consola.

Se cubrieron, además, dos enemigos con telegráfico (`spore` y `web`), ataques de
clase, tiradas, victoria y derrota. El botón `Resolver rápido` usa las mismas
acciones del motor y solo acelera la reproducción del laboratorio.

## Límites de esta evidencia

- La grabación es del laboratorio experimental, no una sustitución de la arena de
  producción.
- Las sesiones de Soren y Vesper muestran derrota para conservar evidencia de la
  ruta de fallo; no se maquilló el resultado.
- La revisión visual en móviles queda cubierta por la suite E2E del laboratorio;
  las capturas grabadas se mantienen en el viewport de escritorio para facilitar la
  lectura del registro.
