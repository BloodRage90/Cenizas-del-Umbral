# Línea base de rendimiento

Fecha: 2026-12-02
Método: `scripts/measure-performance.cjs`, Chromium headless con la instalación
de Chrome del entorno, 2 s de `requestAnimationFrame` después de que el canvas
de exploración quedó visible.

## Resultado observado

| Vista | Carga hasta canvas | FPS medio observado | Frame máximo | Errores de consola |
| --- | ---: | ---: | ---: | ---: |
| 1280×720 | 5,19 s | 47,5 | 317 ms | 0 |
| 1920×1080 | 3,97 s | 35,0 | 233 ms | 0 |
| 844×390 | 4,65 s | 54,8 | 117 ms | 0 |
| 667×375 | 3,68 s | 50,8 | 150 ms | 0 |
| 390×844 | 4,29 s | 57,6 | 67 ms | 0 |

Estos números son una medición de Chromium headless en este equipo, no una
promesa de rendimiento en un teléfono concreto. No se declara alcanzado el
objetivo de 60 FPS de escritorio ni el de 30 FPS sostenidos en móviles hasta
medir dispositivos reales.

## Diagnóstico

La auditoría no encontró llamadas `getImageData`, `readPixels`, `toDataURL` ni
`toBlob` en el código propio de `dist/` o `scripts/`; las coincidencias del
vendor Phaser están fuera del alcance del juego. Los picos ocurren durante la
carga/creación inicial de escena, no como una lectura de píxeles añadida por la
locomoción.

El siguiente trabajo de rendimiento debe perfilar una sesión de varios minutos
en un móvil de gama media y revisar la creación de partículas, escenas y audio.
No se cambió el arte ni se deshabilitaron efectos para maquillar esta medición.

## Segunda medición · muestra continua de 5 s

Se repitió `PERF_DURATION_MS=5000 node scripts/measure-performance.cjs` en
Chromium headless, sin emulación de dispositivo físico. La columna de memoria
es `performance.memory` del proceso del navegador y no equivale a la memoria
total del teléfono.

| Vista | Carga hasta canvas | FPS medio | Frame máximo | Heap antes → pico → después | Errores |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280×720 | 8,84 s | 55,2 | 383 ms | 22,2 → 24,3 → 23,8 MiB | 0 |
| 1920×1080 | 7,46 s | 46,3 | 117 ms | 21,1 → 23,6 → 22,1 MiB | 0 |
| 844×390 | 6,53 s | 59,8 | 33 ms | 20,7 → 22,1 → 21,6 MiB | 0 |
| 667×375 | 6,34 s | 49,1 | 217 ms | 13,4 → 23,4 → 21,4 MiB | 0 |
| 390×844 | 7,06 s | 59,2 | 50 ms | 19,8 → 22,1 → 20,6 MiB | 0 |

Esta es una muestra corta de estabilidad, no una sesión de larga duración ni
una medición de teléfono físico. Los picos siguen concentrados en la carga y
creación de escena; queda pendiente medir un móvil de gama media y una sesión
de varios minutos antes de prometer una cifra de FPS de producción.
