# Dirección de audio · Cenizas del Umbral

Estado: auditoría reproducible, sin reemplazo definitivo de la banda sonora.
Fecha: 2026-12-02  
Rama: `fix/locomotion-gameplay-orchestral`

## Hallazgo confirmado

`dist/music.js` ya mantiene dos canales, `preload="none"`, fundido de 900 ms,
token de reproducción para descartar promesas antiguas, pausa al ocultar la
pestaña y preferencias en `localStorage` (`cenizas-music-enabled` y
`cenizas-music-volume`). El cambio rápido de zona no abre un tercer canal.

Las pistas actuales se renderizan fuera del navegador con
`scripts/compose-soundtrack.cjs`: osciladores y envolventes matemáticas,
render temporal a 24 kHz y conversión a MP3 estéreo 44,1 kHz/160 kbps. La
conversión de frecuencia no convierte por sí sola esos timbres sintéticos en
instrumentos acústicos. Por eso esta auditoría no presenta la edición actual
como una banda orquestal profesional ni sustituye las pistas sin aprobación.

## Dirección aprobada para la siguiente iteración

La identidad debe ser fantasía medieval oscura, con melodías originales y
motivos que puedan reaparecer sin copiar ningún juego de referencia:

| Contexto | Paleta de producción | Motivo a conservar |
| --- | --- | --- |
| Menú / prólogo | cuerdas, metales suaves, coro sobrio | llamado del Umbral |
| Valdara | laúd, arpa, flautas y cuerdas cálidas | nombres al sol |
| Bosque | maderas, cuerdas sul ponticello y ambiente orgánico | memoria que escucha |
| Monasterio | cello, campanas y coro contenido | vigilia |
| Umbral | graves, disonancia controlada y percusión profunda | peligro sin revelar lore |
| Combate | cuerdas rítmicas, timbales y motivo heroico | voluntad compartida |
| Epílogo | reorquestación íntima del motivo central | volver a nombrar |

## Qué falta para producir las tres demos exigidas

La máquina tiene FFmpeg y Node, pero no tiene FluidSynth, Timidity, un
renderizador SFZ, un SoundFont orquestal ni una biblioteca de muestras con
licencia verificable. Tampoco hay MIDI/SFZ/SF2 en el repositorio. En estas
condiciones generar otra capa de osciladores sería el mismo problema con otro
nombre; no se incorpora como “demo orquestal”.

Las demos pendientes son, en este orden:

1. Exploración de Valdara.
2. Combate normal.
3. Escena oscura del monasterio.

Cada una deberá incluir el archivo de composición, la configuración de
instrumentos, el master sin pérdida fuera de `dist/` y un MP3 de distribución.
La sustitución total queda bloqueada hasta escuchar y aprobar esas tres piezas.

## Métricas de la edición actual

`dist/music/sources.json` conserva BPM, duración, instrumentos declarados,
pico y RMS por pista. La mayoría de los masters actuales está alrededor de
−18,8 dB RMS y entre −3,5 y −6,7 dB de pico sample; todavía no se mide LUFS
integrado ni true-peak. Esos valores son una referencia de diagnóstico, no una
certificación de sonoridad final.

## Seguridad del motor

No se modificaron las claves de guardado ni el contrato de `CenizasMusic`. El
motor sigue respetando autoplay, `visibilitychange`, `pagehide`, volumen y
fundidos; las pruebas de música cubren 25 pistas, preferencias, transición,
pausa y promesas obsoletas. El siguiente bloque de audio debe añadir muestras
de ambiente verificadas sin precargarlas todas.
