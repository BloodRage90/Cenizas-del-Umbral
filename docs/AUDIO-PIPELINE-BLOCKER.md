# Pipeline orquestal reproducible y bloqueo SFZ

Fecha: 2 de diciembre de 2026  
Rama: `fix/locomotion-gameplay-orchestral`

## Estado

La ruta SFZ original continúa bloqueada, pero ya no impide producir demos: se
usó FluidSynth 2.6.3 precompilado para Windows x64 con FluidR3Mono_GM.sf3.
Las tres demos nuevas (Valdara, combate y monasterio) están renderizadas desde
MIDI original y se presentan en `art/audio-review.html`. Las pistas de
producción no se sustituyeron.

## Verificaciones realizadas

| Recurso             | Comprobación                                                                                                        | Resultado                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| VSCO 2 CE           | `git ls-remote https://github.com/sgossner/VSCO-2-CE.git HEAD`                                                      | HEAD accesible; licencia CC0 verificada en la fuente oficial                                                                             |
| sfizz-render        | `git ls-remote https://github.com/sfztools/sfizz-render.git HEAD`                                                   | HEAD accesible; BSD-2-Clause verificada; repositorio archivado                                                                           |
| sfizz-render        | `git clone --depth 1 https://github.com/sfztools/sfizz-render.git <tmp>`                                            | clonación temporal completada                                                                                                            |
| CMake               | `cmake -B <tmp>/build -S <tmp> -DSFIZZ_RENDER=ON`                                                                   | bloqueado: `cmake` no está instalado                                                                                                     |
| renderizador        | `sfizz-render --help`                                                                                               | bloqueado: comando no encontrado                                                                                                         |
| sampler alternativo | búsqueda de `fluidsynth`, `timidity` y bancos `.sf2`/`.sfz`                                                         | FluidSynth se descargó temporalmente fuera del repo; no se instaló globalmente ni se dejó como dependencia                               |
| FFmpeg              | `ffmpeg -version`                                                                                                   | disponible (8.0.1), pero no puede leer SFZ por sí solo; SFZ y SF2 no son formatos intercambiables                                        |
| FluidSynth          | `fluidsynth --version`                                                                                              | 2.6.3 Windows x64, renderizado WAV habilitado; SHA-256 del ZIP `5522023A247DE0E7D27C7678733D5ABE7A591EF3B5FA400A520B8B50E0AE3791`        |
| SoundFont           | [FluidR3Mono_GM.sf3 desde MuseScore](https://github.com/musescore/MuseScore/raw/2.1/share/sound/FluidR3Mono_GM.sf3) | descarga temporal verificada; SHA-256 `CFCD66D89E8386823400ECA64934B14FBEA7BF48BA1F00D21189AF1262794EC2`; no se incorpora al repositorio |
| Demos               | `node scripts/compose-orchestral-demos.cjs`                                                                         | tres masters WAV, seis copias comprimidas, quince stems WAV y quince MIDI de stems                                                       |

Node es `v24.22.3`, PNPM `11.25.0`, Windows (PowerShell). No se desactivaron
medidas de seguridad ni se instaló software de fuentes no oficiales. Virtual
Playing Orchestra no se descargó porque el paquete de WAV ronda 603 MB y no es
necesario para confirmar el bloqueo del renderizador.

## Pasos para desbloquearlo en una estación autorizada

1. Instalar CMake, un compilador C++ y `libsndfile` desde sus fuentes oficiales.
2. Clonar `sfizz` con submódulos o el repositorio vigente que contiene
   `sfizz-render`, configurar `SFIZZ_RENDER=ON` y compilar en modo Release.
3. Descargar VSCO 2 CE SFZ/WAV desde Versilian Studios y guardar su `LICENSE`
   junto con el hash de la descarga. Si se amplía con Virtual Playing Orchestra,
   guardar también sus licencias y atribuciones de origen.
4. Crear las tres composiciones MIDI y archivos de configuración SFZ; renderizar
   cada stem con el comando documentado por la versión instalada:

   ```text
   sfizz-render --wav stem.wav --sfz instrumento.sfz --midi demo.mid
   ```

5. Mezclar stems, medir LUFS/true-peak y exportar masters WAV y copias MP3/OGG.
   La ejecución actual deja métricas en `artifacts/audio-demos/source/*-metrics.json`.
   Solo después de una aprobación musical se reemplazarán los identificadores
   existentes en `dist/music/`.

## Reproducción local de las demos

En PowerShell, con el ejecutable y el SoundFont descargados desde sus fuentes
oficiales, ejecutar:

```powershell
$env:SOUNDFONT_PATH = 'C:\ruta\FluidR3Mono_GM.sf3'
$env:FLUIDSYNTH_BIN = 'C:\ruta\fluidsynth.exe'
node scripts/compose-orchestral-demos.cjs
```

La fuente, los MIDI, stems, masters, MP3, OGG y métricas quedan en
`artifacts/audio-demos/`. El banco de sonido no forma parte del juego ni del
commit.
