# Revisión de transparencia · Nimra / Arcanista

Fecha: 2 de diciembre de 2026  
Fuente: `dist/hero-walk/arcanista.png` y `art/nimra-transparency-review.html`

## Resultado

- La hoja es PNG RGBA de 8 bits (canal alfa presente); no se convirtió a una imagen
  opaca ni se regeneró el arte.
- La misma celda de Nimra se inspeccionó sobre negro, blanco, magenta de diagnóstico y
  una captura de Valdara. No apareció rectángulo de fondo ni contaminación de color en
  el contorno del personaje.
- El cristal violeta, los orbes y las partículas pequeñas forman parte del efecto
  legítimo de Arcanista en la hoja. No se eliminaron ni se trataron como transparencia
  defectuosa.
- `dist/hero-atlas.json` mantiene `walk.fxBaked: false` y `combat.fxBaked: true`: el
  movimiento no duplica efectos de combate, mientras que el atlas de combate conserva
  el impacto autorizado.
- Los efectos dinámicos adicionales del motor (`spell-orb`, `impact-glow`) siguen en
  `dist/battle-visuals.js`; la auditoría no cambia su composición.

## Evidencia

La captura reproducible está en `artifacts/nimra-transparency-review.png`. Se genera con
`node scripts/capture-nimra-transparency.cjs` y el test `tests/nimra-transparency.cjs`
comprueba formato RGBA, las cuatro superficies de inspección y la documentación de los
efectos legítimos.

