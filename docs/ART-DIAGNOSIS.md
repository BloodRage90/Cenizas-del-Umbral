# Diagnóstico histórico de arte y animación

Estado: `APPROVED_ART_INTEGRATED` · 30 de noviembre de 2026

Este diagnóstico conserva la evidencia de la auditoría previa. Las seis tiras
de combate y los atlas direccionales de `dist/` ya están integrados como canon
de solo lectura; las limitaciones que siguen son oportunidades de arte futuro.

## Flujo actual

| Módulo | Comportamiento actual | Qué debe desaparecer en la integración final |
| --- | --- | --- |
| `dist/hero-visuals.js` | `paintWalkCanvas()` copia la hoja compartida `hero-vigilia.webp` a un atlas 5×4 y añade `drawWalkIdentity()`/`drawWalkEquipment()` con polígonos, líneas y capas de color. | Toda la generación procedural de identidad y sus capas vectoriales. El módulo debe leer el manifiesto de atlas aprobados; solo puede conservar utilidades de escala/pivote sin dibujar identidad. |
| `dist/chapter.js` | `ensureHeroWalkVariant()` genera en tiempo de ejecución el atlas direccional desde `hero-vigilia.webp`; `walkDirectional` marca ese recurso. | La rama `paintWalkCanvas(...)` y el fallback de `ensureHeroVariant()` para protagonistas fijos. El mapa debe cargar el WebP 4×6 aprobado de cada protagonista. |
| `dist/game.js` | La escena legado repite el mismo camino procedural 5×4 para el puente inicial. | Sustituirlo por el atlas aprobado conservando la clave de guardado y el punto de apoyo. |
| `dist/locomotion.js` | Selecciona filas por dirección y avanza un ciclo seguro; el ritmo/pivote son reutilizables. | Mantener la selección de dirección y el reloj, pero tomar `columns`, `rows`, `pivot`, `fps` y el ciclo desde `hero-atlas.json`. |
| `dist/battle-visuals.js` | Usa las tiras canónicas 4×1. `critical` apunta temporalmente a la celda `hurt` y el halo vive en CSS. | Conectar celdas físicas propias para `hurt`, `critical` y `down`; el halo queda como efecto complementario. |
| `dist/combat-polish.css` | `low-health` añade respiración, desplazamiento, sombra y contorno. | Conservar como efecto de estado, nunca como sustituto de una pose física. |

## Evidencia de la incoherencia

- `hero-vigilia.webp` es una base compartida de cuatro orientaciones. La capa
  procedural cambia color, capa y arma, pero no conserva cara, peinado ni silueta
  del personaje de combate.
- Cael, Eiren, Soren, Kaira, Vesper y Nimra sí tienen hojas laterales distintas
  en combate; por eso esas hojas son la fuente de verdad para paleta, pelo,
  ropa, arma, escala y postura.
- El atlas actual declara cinco pasos, pero el ciclo es `0,1,2,3,2`: el quinto
  paso es una repetición segura y no una celda de arte nueva. Esto se mantiene
  como marcador técnico hasta aprobar hojas 4×6 definitivas.

## Contrato histórico previo a la aprobación

Cada protagonista necesita un atlas propio WebP RGBA de 320×320 por celda:

- caminar: 4 direcciones × 6 cuadros;
- reposo: 4 direcciones × 4 cuadros;
- combate: `idle`, `windup`, `strike`, `hurt` (3 cuadros), `critical`
  (4 cuadros), `down` (2 cuadros);
- pivote común en `(160,292)`, contorno oscuro de 2 px y máximo 32 colores;
- mismo pelo, rostro, ropa, paleta, arma y silueta que su hoja de combate.

El bloque anterior describe el contrato previo a la aprobación y se conserva
como historial. Tras la aprobación, el manifiesto runtime usa
`APPROVED_ART_INTEGRATED`; no se reutiliza el marcador antiguo.

## Fase 1 ejecutada fuera de `dist`

Con `node scripts/build-hero-atlases.cjs --provisional` se generaron doce
hojas de revisión en `art/provisional/`: seis de combate y seis de caminar.
El script decodifica RGBA sin dependencias, agrupa componentes conectados que
cruzan una celda aproximada, añade margen de 4 px, usa remuestreo lineal cuando
la fuente no es una cuadrícula de píxel estricta y alinea el pie al pivote
`(128,236)`. Las fuentes bajo `art/src/` permanecen intactas.

`docs/ART-REPORT.md` registra para cada hoja los componentes, colores, celdas
que tocaban borde, vacíos, selección entre `walk`/`walk-v2`, modo de
remuestreo, pivote antes y después y `fx_baked`. En la salida provisional las
24 celdas de cada hoja quedan sin tocar borde y el pie queda en 236 px.

La selección automática de Cael y Eiren es medible: compara IoU directo frente
a IoU espejado, varianza del pivote y cierre del ciclo cuadro 5→2. El resultado
queda en `art/provisional/hero-atlas.json` y se promueve a `dist/hero-atlas.json`
al integrar la hoja aprobada.
