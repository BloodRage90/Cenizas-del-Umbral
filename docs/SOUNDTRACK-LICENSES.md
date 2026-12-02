# Licencias de la banda sonora

Estado: las pistas de producción no incorporan recursos de terceros; las demos
de revisión usan temporalmente FluidSynth y FluidR3Mono_GM.sf3, que no se
incluyen en el juego.
Fecha: 2026-12-02

## Recursos que sí están en el repositorio

| Recurso                          | Uso                                               | Procedencia / permiso                                                                   |
| -------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `scripts/compose-soundtrack.cjs` | render reproducible de las 25 pistas              | código del proyecto; no incorpora grabaciones externas                                  |
| `dist/music/*.mp3`               | distribución web                                  | salidas del compositor del proyecto                                                     |
| `dist/music/sources.json`        | BPM, duración, mezcla e instrumentación declarada | metadatos generados por el proyecto                                                     |
| `dist/music/CREDITS.txt`         | atribución                                        | declara melodías y síntesis originales; no contiene Mega Man X3 ni muestras de terceros |

## Comprobación del entorno

En esta auditoría se encontró FFmpeg 8.0.1 y Node. No se encontró FluidSynth,
Timidity, un banco `.sf2`/`.sfz`, MIDI ni una biblioteca de muestras dentro del
repositorio o de las rutas del entorno. Por ello no se inventa una atribución ni
se distribuye una biblioteca que no haya sido verificada.

## Condición para incorporar un recurso nuevo

Antes de importar un SoundFont, instrumento SFZ, grabación o biblioteca se debe
registrar:

- URL y versión exacta del recurso.
- Autor o titular.
- Licencia que permite el uso en un videojuego distribuido públicamente.
- Si la licencia cubre también los renders derivados (MP3/OGG).
- Avisos y atribuciones que deben aparecer en `CREDITS.txt` y `README`.
- Huella o archivo de configuración usado para reproducir la demo.

La licencia del renderizador no sustituye la licencia de las muestras. Hasta
completar este registro, la música sintética actual permanece intacta y la
aprobación de las tres demos queda pendiente.

## Verificación de fuentes oficiales · segunda intervención

Se verificaron las referencias oficiales el 2 de diciembre de 2026:

- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) declara
  **CC0 1.0 Universal** en su `LICENSE` (HEAD consultado:
  `440300901dfe9275fd84e0b7763af1f8443ae62e`). La página del editor confirma
  que la edición SFZ y los WAV se distribuyen bajo CC0 y advierte que SFZ y SF2
  no son formatos compatibles directamente.
- [Virtual Playing Orchestra](https://virtualplaying.com/virtual-playing-orchestra/)
  3.3 permite crear música incluso comercialmente, pero pide revisar las
  licencias de las bibliotecas de origen y acreditar al redistribuir la
  biblioteca o derivados. No se descargaron sus 603 MB de WAV en esta máquina.
- [sfizz-render](https://github.com/sfztools/sfizz-render) está archivado y
  documenta licencia BSD-2-Clause (HEAD consultado:
  `923c0e2ebe8831d1cde71e460f16ec9b4c3ecd2a`). Su README indica que hoy está
  integrado en sfizz y que el render básico requiere MIDI, SFZ, libsndfile y
  el binario `sfizz-render`.

La licencia del renderizador no cubre las muestras. Antes de distribuir una
demo deben conservarse la licencia, versión, hashes, configuración SFZ/MIDI y
atribuciones de cada biblioteca que realmente se use.

## Demos de la tercera intervención

| Recurso            | Versión / procedencia                                                                                         | Licencia                       | Alcance                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| FluidSynth         | 2.6.3, binario oficial Windows x64                                                                            | LGPL (proyecto oficial)        | herramienta temporal; ZIP SHA-256 `5522023A247DE0E7D27C7678733D5ABE7A591EF3B5FA400A520B8B50E0AE3791`         |
| FluidR3Mono_GM.sf3 | [MuseScore 2.1, `share/sound`](https://github.com/musescore/MuseScore/raw/2.1/share/sound/FluidR3Mono_GM.sf3) | MIT; requiere conservar avisos | solo evaluación; SHA-256 `CFCD66D89E8386823400ECA64934B14FBEA7BF48BA1F00D21189AF1262794EC2`; no se incorpora |

La documentación de MuseScore confirma la compatibilidad del SoundFont con
FluidSynth y la licencia MIT de la familia FluidR3/MuseScore. Los MIDI, stems,
WAV, MP3 y OGG de `artifacts/audio-demos/` son composiciones originales del
proyecto; el SoundFont solo aporta la interpretación instrumental.
