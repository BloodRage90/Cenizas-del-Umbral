# Rama candidata local · `integration/locomotion-audio-clean`

Fecha: 2 de diciembre de 2026

## Base y alcance

La rama se creó con `git worktree add -b integration/locomotion-audio-clean ... main`,
partiendo de `main` en `2573a2a`. Integra el runtime, los perfiles de orientación, las
pruebas, la revisión Nimra, la audición A/B/C y la evidencia de locomoción de la rama
`fix/locomotion-gameplay-orchestral`. No se fusiona ni se publica.

## Exclusiones deliberadas

La rama candidata limpia no versiona los bancos fuente de audio:

| Carpeta | Archivos | Tamaño local conservado | Motivo |
| --- | ---: | ---: | --- |
| `artifacts/audio-demos/masters` | 3 | 122,31 MiB | masters WAV solo para remezcla |
| `artifacts/audio-demos/stems` | 15 | 107,11 MiB | stems WAV solo para remezcla |
| `artifacts/audio-demos/midi` | 3 | 0,06 MiB | fuentes de composición |

Los masters, stems y MIDI permanecen en la rama de trabajo local original. La candidata
conserva MP3/OGG de escucha, métricas, clips WebM y capturas, que sí son necesarios para
revisar la experiencia. También se excluyen temporales, `node_modules`, credenciales y el
ZIP de auditoría pesado; este último se puede regenerar con `node scripts/package-audit.cjs`.

## Verificación

Para demostrar regresión completa se copió temporalmente el conjunto fuente de audio al
worktree candidato, se ejecutaron `node --test tests/*.cjs`, `pnpm lint` y `pnpm test:e2e`
(85/85, 0 errores; 48/48 Playwright; lint 0/0) y después se retiraron esos archivos sin
alterar commits. Por eso la rama limpia requiere los masters/stems/MIDI locales únicamente
para repetir `tests/audio-pipeline.cjs`; el juego publicado no los descarga.

## Riesgo y decisión pendiente

Si se necesita una CI autónoma, hay que decidir entre mantener esos 229,48 MiB en un
almacén de artefactos/LFS o separar `audio-pipeline.cjs` como prueba de composición que se
ejecuta en un job con fuentes privadas. No se elige una de las dos opciones en esta
intervención.

