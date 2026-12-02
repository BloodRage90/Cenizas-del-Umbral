# Notas de las demos orquestales

## Auditoría de la banda sonora existente

`scripts/compose-soundtrack.cjs` conserva la distribución de producción y sus
identificadores. Sus arreglos son intencionalmente breves, sintéticos y
repetibles: cada pista usa un motivo de ocho compases, capas de cuerda/pad y
percusión determinista. No se reescribió porque las demos nuevas deben poder
compararse con la edición publicada sin alterar el juego.

## Decisiones nuevas

Las tres demos de `artifacts/audio-demos/` usan MIDI original y cuatro secciones
con dinámica distinta, articulaciones cortas/largas, contramelodías, cambios de
registro y variación temporal reproducible. El arreglo no es una transposición
de los temas existentes.

| Demo                                 | Desarrollo                                                                                    | Paleta principal                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Valdara · Los nombres al sol         | introducción contenida, melodía de flauta, respuesta de violín, reprise y coda                | flauta, violines, arpa, cuerdas, cello y percusión ligera        |
| Combate · Acero y voluntad           | ostinato grave, llamada de trompa, respuesta de violín, sección de riesgo y resolución        | contrabajo, cuerdas, trompa, violín, timbal y percusión profunda |
| Monasterio · La memoria de la ceniza | silencios iniciales, frase de cello, eco de arpa/piano, sección de ceniza y salida suspendida | cello, cuerdas sostenidas, arpa, piano y campanas                |

Las velocidades y expresiones se escriben en los eventos MIDI; no se cuantiza
todo a una rejilla idéntica. El master se limita a −1,5 dBTP y se normaliza
para que las tres demos sean comparables en la audición A/B. Las copias calibradas
para comparar niveles objetivo se generan separadamente con
`scripts/build-audio-mix-alternatives.cjs` y no reescriben esos masters.

## Artefactos

- MIDI completo: `artifacts/audio-demos/midi/`.
- MIDI por stem y fuentes JSON: `artifacts/audio-demos/source/`.
- Stems WAV mono: `artifacts/audio-demos/stems/`.
- Masters WAV 44,1 kHz/24-bit: `artifacts/audio-demos/masters/`.
- MP3 192 kbps y OGG Vorbis: `artifacts/audio-demos/compressed/`.
- Mezclas calibradas para A/B/C: `artifacts/audio-demos/alternatives/`.

El modo de previsualización del juego está apagado por defecto. Solo tras elegir
«Demo orquestal calibrada» se usan las tres copias calibradas en Valdara, combate y
monasterio; cualquier otra zona conserva su pista de producción. Si el Site no publica
los artefactos de evaluación, el reproductor vuelve a producción y lo indica en el
estado de música. La aprobación musical sigue siendo del propietario y las referencias
de producción en `dist/music/` permanecen sin cambios.
