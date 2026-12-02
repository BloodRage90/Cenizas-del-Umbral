# Informe de resolución de EPERM de PNPM

Fecha: 2 de diciembre de 2026  
Sistema: Windows PowerShell · Node `v24.22.3` · PNPM `11.25.0`

## Reproducción y estado actual

La documentación de la intervención anterior registraba un `EPERM` al crear
enlaces simbólicos durante `pnpm test:e2e`, antes de que Playwright empezara.
En esta sesión se repitió el comando después de comprobar el estado de la
rama:

```text
pnpm test:e2e
```

El problema **no se reprodujo**. PNPM pudo preparar los devDependencies y la
suite terminó con 48/48 pruebas en 3,4 minutos. Una corrida más corta sin
permisos especiales (`--grep="entry pages stay free"`) terminó 4/4 en 40 s.

## Evidencia histórica conservada

- Directorio afectado: `node_modules/.pnpm` y el enlace de `node_modules` que
  PNPM crea para ejecutar Playwright.
- Síntoma registrado: `EPERM` al crear el enlace, por lo que el runner no
  llegaba a abrir el servidor ni a ejecutar aserciones.
- No se borraron carpetas globales, no se desactivó Windows Defender y no se
  aplicaron permisos amplios como solución.

## Solución reproducible aplicada en esta máquina

1. Ejecutar `pnpm test:e2e` desde la raíz del repositorio, con el directorio de
   trabajo correcto y sin una instancia antigua del servidor ocupando el puerto.
2. Mantener el `pnpm-lock.yaml` sincronizado; PNPM ahora instala las mismas
   versiones verificadas antes de iniciar el runner.
3. Si vuelve a aparecer el error, usar el runner directo como diagnóstico sin
   borrar guardados ni archivos del proyecto:

   ```text
   NODE_PATH=..\site\node_modules node scripts/run-e2e.cjs
   ```

El runner directo también pasó 48/48. Si el fallo reaparece, registrar la
traza completa, la ruta exacta del enlace y el proceso que mantiene abierto el
archivo antes de pedir una intervención del sistema.
