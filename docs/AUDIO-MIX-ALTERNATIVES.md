# Alternativas de mezcla para aprobación

Las tres mezclas de esta carpeta son copias calibradas derivadas de los masters de las demos
orquestales. No cambian `dist/music/` ni los masters, y el juego solo las usa cuando el jugador
activa explícitamente «Demo orquestal calibrada» en el panel de música.

| Escenario | Archivo | Objetivo integrado | Motivo |
| --- | --- | ---: | --- |
| Valdara / exploración | `valdara-mix.mp3` | −18,5 LUFS | Dejar espacio para ambiente, pasos y diálogo. |
| Combate | `combat-mix.mp3` | −15,5 LUFS | Mantener pegada sin superar −1 dBTP. |
| Monasterio / narrativa | `monastery-mix.mp3` | −20 LUFS | Favorecer lectura y contraste con los efectos. |

Los valores medidos y la ruta de origen están en los tres archivos `*-mix-metrics.json`.
La comparación A/B/C está disponible en `art/audio-review.html`; los reproductores cargan bajo
demanda y no inician audio por sí solos.
