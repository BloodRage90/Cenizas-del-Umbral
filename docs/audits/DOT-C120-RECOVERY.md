# Auditoría de recuperación Dot C120

Fecha: 2026-12-09  
Rama de integración: `feature/dot-recovery-c120`  
Base Codex: `a947eb9`  
Fuente privada: `fix/story-choices-keyboard` · `a0e621937be1eecf0f61781b0f096c3f73986fe6`

## Evidencia recibida

El panel de producción privado registra el último respaldo Dot como
`Cenizas-C120-a0e6219-opciones.zip` (1.168.004 bytes). Se verificó el SHA-256
del archivo contra el panel:

`e26fb43f22dd06b8c60edecbb7eb1654696df6ea99c76bce0ddb8be89bfe4e12`

El bundle declara 158 commits sobre `a472cf30a39ffb77f766019570f2812fc744942f`.
Ese commit base no existe en el repositorio Codex actual; por ello no se
importó el historial privado completo ni se fingió una fusión de ramas.

## Cambio integrado

C120 corrige el avance de diálogos en `dist/chapter.js`:

- con varias opciones, Enter/Espacio ya no activa el primer botón a la fuerza;
- el foco y el clic explícito siguen siendo la autoridad;
- el clic en el fondo solo avanza decisiones únicas;
- se conserva el atajo contextual de una sola opción.

Se añadió `tests/dialogue-choice-focus.cjs`, que ejecuta las dos rutas en un
DOM simulado: selección explícita con varias opciones y avance contextual con
una opción.

## Evidencia que no se acepta como verde

El log privado de Dot informa 22 pruebas aprobadas, una omitida en móvil y un
fallo reproducible en C03 móvil: la posición persistida seguía siendo
`{x:778,y:896}` cuando la prueba esperaba `null`. La discrepancia se conserva
como pendiente; no se incorpora el ajuste de prueba como si fuera una solución
de campaña.

## Verificación Codex

- Node: 105/105.
- Playwright: 56/56 en 1280×720, 844×390, 667×375 y 390×844.
- Preflight de release: 105/105 y matriz visual 144/144.
- CI remoto: preflight [48338406226](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48338406226)
  y validación reproducible [48338406101](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48338406101),
  ambos en verde. El artefacto aislado es
  [cenizas-preview-c7fbfc7](https://api.github.com/repos/BloodRage90/Cenizas-del-Umbral/actions/artifacts/16301859844).
- La ejecución posterior del commit documental `2eec974` expuso una carrera de espera
  en `tests/e2e/campaign.spec.cjs`: el diálogo de llegada podía seguir deshabilitado
  mientras terminaba la transición. La prueba ahora espera explícitamente a que el
  control esté habilitado (sin cambiar la lógica de campaña) y conserva el recorrido
  local completo como cobertura.
- Guardados: sin cambios de esquema ni eliminación de claves históricas.

## Pendientes de integración

1. Obtener un bundle privado completo cuyo requisito `a472cf3` sea recuperable,
   si se desea auditar los 158 commits y los cambios de Libro II–VI.
2. Reproducir y resolver el fallo de posición de C03 en móvil antes de aceptar
   esa parte de la producción privada.
3. Solicitar autorización explícita antes de fusionar o publicar; CI remoto ya
   está verificado y no sustituye la revisión del propietario.
