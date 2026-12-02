# Propuesta de integración · `fix/locomotion-gameplay-orchestral`

## Estado

- Rama: `fix/locomotion-gameplay-orchestral`
- Punto de revisión: `59da08e` (`feat: prepare artistic validation audit package`)
- Base: `main` sin commits exclusivos al comparar con `git rev-list --left-right --count main...HEAD`;
  la rama contiene 12 commits que no están en `main` antes de esta intervención.
- No se hizo merge, push ni publicación en esta intervención.

## Commits de la rama frente a `main`

```text
59da08e feat: prepare artistic validation audit package
00db1a3 docs: correct demo artifact counts
1de0529 feat: produce reproducible orchestral demos
331627a docs: add audio review and second intervention evidence
34311b2 feat: add locomotion review and hero clips
c7d3edc test: add reproducible performance baseline
f60c76c docs: remove trailing whitespace
f471d8f docs: record gameplay QA and audio constraints
ca71fde fix: sync footsteps with walk contacts
8ef5dc9 fix: pace approved hero locomotion
a13e19c fix: honor approved walk atlas dimensions
78d4787 docs: record locomotion and audio baseline
```

La comparación contiene 128 rutas modificadas (incluyendo binarios de evidencia). `main` no
tiene commits exclusivos frente a esta rama en el momento de la revisión.

## Qué contiene la rama

1. Revisión reproducible de locomoción: 28 capturas, siete clips y documentación de huecos.
2. Siete clips adicionales grabados desde `chapter.html` real (seis jugables y Elara visible),
   con diez pasos de locomoción y cero errores de consola.
3. Mapa físico de orientación por personaje/dirección, contactos de pie y protección contra
   doble espejado compartido por runtime, revisor y capturador.
4. Audición musical A/B/C con seis archivos de producción/demos y tres mezclas calibradas.
3. Modo de previsualización musical opt-in, apagado por defecto, con fallback a producción si
   una demo no está disponible.
5. Inspección de transparencia de Nimra en cuatro fondos y prueba automatizada.
6. Métricas, licencias, pipeline reproducible y pruebas de audio.
7. Cambios previos de gameplay, rendimiento y arte ya cubiertos por la suite existente.

## Impacto y riesgos

- **Guardados:** sin cambios de claves ni de esquemas de `localStorage`; el modo musical usa solo
  `cenizas-music-preview-v1` y no modifica campañas o personajes.
- **Runtime:** las demos se cargan únicamente tras activar música y seleccionar el modo orquestal;
  no se descargan durante la carga inicial. Si el archivo no existe en un Site que publique solo
  `dist/`, el reproductor vuelve a la pista de producción y avisa.
- **Tamaño:** los MP3 de evaluación y el ZIP de auditoría son deliberados. Los WAV, stems y
  bancos de sonido no deben entrar en una futura integración. Ya existen masters/stems en el
  historial de esta rama por la intervención anterior; retirarlos exigiría una decisión explícita
  de reescritura de historial y no se hace aquí.
- **Conflictos probables:** `dist/music.js`, `dist/music.css`, `art/audio-review.html`,
  `tests/music.cjs` y `tests/audio-review.cjs` pueden haber cambiado en `main`; resolver por
  comportamiento y conservar las claves actuales.
- **Orientación:** conservar `directions`, `activeFrames` y `contacts` de `dist/hero-atlas.json`;
  no recuperar un `mirroredDirections` global porque vuelve a invertir explorador, tejedor,
  berserker o arcanista.
- **Arte:** Nimra queda documentada como RGBA con efectos legítimos; no se debe “limpiar” el
  cristal/orbes sin aprobación artística.

## Orden recomendado

1. Revisar el ZIP de auditoría y aprobar la mezcla calibrada.
2. Integrar los cambios de documentación, pruebas y el modo opt-in.
3. Ejecutar `node --test tests/*.cjs`, `pnpm test:e2e` y `pnpm lint` en la rama integrada.
4. Publicar desde el Site existente solo después de validar que los artefactos de `artifacts/`
   estén disponibles o que el fallback de producción sea el esperado.

## Rama candidata local

La rama `integration/locomotion-audio-clean` se debe crear desde `main` actualizado. Debe
incluir runtime, pruebas y documentos; puede excluir masters, stems, MIDI, `node_modules`,
reportes temporales y capturas duplicadas. La exclusión se registra con tamaños y hashes en
`AUDIT-MANIFEST.md`; no se reescribe el historial de la rama de trabajo ni se publica.
