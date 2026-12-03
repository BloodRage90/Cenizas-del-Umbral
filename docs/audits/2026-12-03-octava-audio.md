# Octava intervención · auditoría de audio

Fecha: 3 de diciembre de 2026  
Rama: `feature/combat-gameplay-integration`

## Resultado

La rama conserva la banda sonora de producción y sus identificadores. Las
previsualizaciones de combate que usan síntesis matemática siguen aisladas en
`artifacts/audio-demos/combat-tactical/`; no se presentan como instrumentos
muestreados ni se cargan desde `dist/music/`.

El pipeline reproducible para las demos orquestales está en
`scripts/compose-orchestral-demos.cjs`. Genera MIDI original, stems y masters
mediante FluidSynth y un SoundFont indicado por el entorno:

```powershell
$env:SOUNDFONT_PATH = 'C:\ruta\FluidR3Mono_GM.sf3'
$env:FLUIDSYNTH_BIN = 'C:\ruta\fluidsynth.exe'
node scripts/compose-orchestral-demos.cjs
```

El banco y el ejecutable no se incluyen en GitHub. La procedencia, licencias y
hashes están documentados en `docs/AUDIO-PIPELINE-BLOCKER.md` y
`docs/SOUNDTRACK-LICENSES.md`.

## Decisión de producción

No se reemplazan todavía `dist/music/*.mp3`: falta una aprobación musical del
propietario y no se debe convertir una demo temporal en canon. La página
`art/audio-review.html` continúa ofreciendo la comparación A/B/C con las
mezclas opt-in. Esta decisión evita que un fallback sintético vuelva a
introducirse como banda sonora final.

## Verificación

- `tests/audio-pipeline.cjs`: licencias, métricas, MIDI, stems, masters y
  presencia del pipeline FluidSynth.
- `tests/combat-audio-previews.cjs`: las demos de jefe y victoria se decodifican
  y permanecen fuera de producción.
- `node --test tests/*.cjs`: 95/95.

Pendiente de aprobación: seleccionar el render instrumental definitivo y
autorizar su sustitución en la rama de integración final.
