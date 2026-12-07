# Preview remoto aislado

## Flujo soportado

Cada push a una rama de trabajo ejecuta GitHub Actions. El workflow empaqueta
dist/ como cenizas-preview-SHA durante 14 días. Al abrirlo localmente, build-info
renderiza una insignia con la rama y el commit para no confundirlo con
producción.

El artifact es una prueba aislada, no un despliegue público permanente. Requiere
que el propietario descargue el artifact desde Actions o autorice un host
gratuito independiente. No se crea otro Site ni se toca el Site existente.

## Checklist de playtest

- Windows, macOS, Android, iPhone y tablet con HTTPS del host autorizado.
- 1280×720, 844×390, 667×375 y 390×844.
- Teclado, toque, orientación vertical y horizontal.
- Limpiar o prefijar el localStorage de prueba; nunca usar una partida oficial.
- Registrar rama, commit, navegador, viewport, pasos, resultado y captura.
- Probar rollback descargando el artifact de un commit anterior.

## Bloqueo actual

No existe todavía una URL online autorizada para esta rama. La configuración de
Actions está lista y separada; falta que el propietario decida si quiere
habilitar Pages, un artifact manual o un host externo. El Site oficial no se
publicará automáticamente.
