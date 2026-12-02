# Evidencia de locomoción

Los siete clips WebM se generan desde las hojas que usa el runtime:

```text
node scripts/render-locomotion-videos.cjs
```

Cada clip recorre frente, izquierda, derecha y espalda, cuatro pasos por
dirección, sin capas de diagnóstico ni poses de combate. Son evidencia de la
caminata aprobada; no sustituyen las poses de carrera, esquiva, retroceso,
objeto o celebración que siguen pendientes en `docs/LOCOMOTION-ART-GAPS.md`.
