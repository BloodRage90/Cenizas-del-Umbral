# Hoja de ruta de audio

## Bloqueo reproducible

Se ejecutó `node scripts/compose-orchestral-demos.cjs`. El proceso crea las carpetas de salida y termina con:

```text
Error: Faltan SOUNDFONT_PATH y FLUIDSYNTH_BIN apuntando a un SoundFont y FluidSynth existentes.
```

En el entorno auditado: `FLUIDSYNTH_NOT_FOUND`, `SOUNDFONT_PATH_UNSET`, `FLUIDSYNTH_BIN_UNSET`. Por tanto no se declara un MP3 nuevo de jefe ni de victoria.

## Secuencia de producción

1. Proveer un SoundFont autorizado y una instalación reproducible de FluidSynth fuera del repositorio.
2. Ejecutar la composición de un jefe aislado y guardar manifiesto/hash.
3. Revisar mezcla, duración y loop en navegador.
4. Integrar una pista por capítulo; no reemplazar `dist/music/` con previews.
5. Verificar créditos y licencias antes del Site.
