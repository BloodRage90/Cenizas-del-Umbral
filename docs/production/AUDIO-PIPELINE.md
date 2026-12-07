# Pipeline musical reproducible

## Capas

1. Composición: scripts y archivos MIDI editables.
2. Instrumentos: FluidSynth y un SoundFont con licencia documentada.
3. Render: WAV temporal mediante FluidSynth.
4. Mezcla/master: FFmpeg con normalización conservadora y comprobación de
   clipping.
5. Juego: OGG/MP3 comprimido en dist/music, nunca MIDI ni WAV maestro.

## Procedimiento

Configurar SOUNDFONT_PATH y FLUIDSYNTH_BIN en el entorno, ejecutar el compositor
correspondiente y convertir el resultado con FFmpeg. tests/music.cjs y
tests/combat-audio-previews.cjs comprueban duración, integridad y metadatos; la
aprobación artística exige además escucha humana en escritorio y móvil.

Las tres demostraciones históricas son Los nombres al sol, Acero y voluntad y
La memoria de la ceniza. Su existencia o reconstrucción se debe comprobar en
cada entorno; no se presentan como pistas finales hasta tener render y licencia.
No se suben bancos, stems ni masters pesados al historial.

## Estado de esta intervención

El entorno CI instala FluidSynth, un SoundFont GM del paquete del runner,
FFmpeg y FFprobe. Antes de la suite se ejecuta `node
scripts/compose-orchestral-demos.cjs combat-new` con esas rutas, por lo que cada
ejecución remota produce y mide un render real temporal (MIDI → WAV → master →
MP3/OGG). El render no sustituye `dist/music/`: la aprobación artística y la
selección de una biblioteca orquestal final siguen requiriendo escucha humana.
