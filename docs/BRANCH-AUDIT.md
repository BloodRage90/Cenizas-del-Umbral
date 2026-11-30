# Auditoría de ramas — arte y locomoción

Fecha de la auditoría: 2026-11-30  
Repositorio: `BloodRage90/Cenizas-del-Umbral`  
Base de trabajo: `fix/locomotion`

## Estado reproducido

Se leyó `AGENTS.md` y `docs/CONTINUIDAD.md` antes de revisar el árbol. Se
ejecutó `git fetch origin --prune` y se conservaron los cambios locales que ya
existían; no se descartó ni sobrescribió ningún archivo del usuario.

| Referencia | SHA | Observación |
| --- | --- | --- |
| `HEAD` / `origin/fix/locomotion` | `1622ec5a87d4822c789e0d98d63fe057e8064f4f` | Pipeline de atlas, locomoción fija, ATB opcional y hoja de aprobación provisional |
| `origin/main` | `679f20d801b771cb9c65dc2e474223b88a10bd69` | Fuentes originales `art/src/<id>/` |
| base común | `dcdcdbcd00cd5b3c37085dfbe42558207b9257a5` | Antes de la divergencia |

El árbol local no estaba limpio antes de la auditoría: los cuatro PNG de
`artifacts/ux/after/` estaban modificados y `artifacts/pose-review/` era
no rastreado. Se dejaron intactos y no forman parte de esta auditoría.

## Divergencia

### `main` después de la base

- `2136ce0 Add files via upload`: añadió las fuentes binarias bajo
  `art-src/art/src/`.
- `d919c96 Delete art-src/art/src directory`: eliminó esa ruta intermedia.
- `679f20d Add files via upload`: reincorporó las fuentes bajo la ruta canónica
  `art/src/`.

Resultado: `main` contiene `combat.png` y `walk.png` para los seis ids y
`walk-v2.png` para Cael y Eiren.

### `fix/locomotion` después de la base

1. `33ea3cb` contiene el contrato inicial de atlas y pruebas de contención.
2. `9202fe8` hace determinista el manifiesto.
3. `3889e99` fija las siluetas en exploración.
4. `9f76a36` añade locomoción fija y ATB opcional.
5. `d76b5ee` ajusta la espera de carga de capítulo en E2E.
6. `c0666e4` ejecuta Playwright en un puerto efímero.
7. `9f3bcdf` documenta la verificación multiviewport.
8. `52f3076` añade el estado de vida crítica.
9. `5726f9a` añade las hojas direccionales de cinco pasos.
10. `1622ec5` añade diagnóstico de arte, paletas y hoja de aprobación.

Resultado: `fix/locomotion` tiene el pipeline y las pruebas, pero no contiene
las fuentes binarias completas de `art/src`.

## Fuentes y correspondencia

En `origin/main` se verificaron 14 PNG: seis `combat.png`, seis `walk.png` y
dos `walk-v2.png`. Todos se leen como PNG RGBA de 8 bits, 1536×1024 px, con
cuadrícula nominal de 6×4 celdas de 256 px y alfa real (mínimo 0, máximo 254).
Los seis ids están presentes: `cael`, `eiren`, `soren`, `kaira`, `vesper` y
`nimra`. La correspondencia con los ids jugables queda documentada en
`docs/ART-BRIEF.md`; no se modificó el canon de `character-data.js`.

La hoja `dist/hero-atlas.json` de `fix/locomotion` todavía declara
`PLACEHOLDER_ART_PENDING_APPROVAL`. Esto es correcto para el punto de control
actual: no se ha integrado arte ni se han sobrescrito recursos de `dist`.

## Pruebas ejecutadas

### Suite Node

| Árbol | Comando | Resultado |
| --- | --- | --- |
| `origin/main` en worktree temporal | `node --test tests/*.cjs` | 68/68 pasaron |
| `origin/fix/locomotion` en worktree temporal | `node --test tests/*.cjs` | 76/76 pasaron |

### Playwright

Se ejecutaron los cuatro viewports configurados (1280×720, 844×390, 667×375
y 390×844), con Chromium del sistema y servidor estático local:

- `origin/main`: 40/40 pasaron.
- `origin/fix/locomotion`: 44/44 pasaron.

La diferencia de cuatro pruebas corresponde a la cobertura adicional de
locomoción y hojas direccionales presente únicamente en `fix/locomotion`.
No se hicieron pruebas destructivas sobre `localStorage`; las suites de
migración y guardado existentes pasaron en ambos árboles.

## Simulación de fusión

Se creó un worktree temporal desde `origin/main` y se ejecutó:

```text
git merge --no-commit --no-ff origin/fix/locomotion
```

La simulación produjo un único conflicto `add/add` en
`art/src/README.md`. No hubo conflictos en `dist`, scripts, pruebas ni
documentación de arte. La fusión fue abortada después de registrar el estado;
`main` y las ramas remotas permanecen intactas.

El conflicto es documental: `main` describe las hojas fuente ya presentes y
`fix/locomotion` describe el pipeline pendiente de aprobación. Se puede
resolver conservando ambos bloques en un README combinado; no requiere
decisiones sobre guardado, combate o progresión.

## Riesgos y pendientes

- El pipeline actual aún valida las tiras heredadas de `dist/combat-heroes/` y
  no ingiere automáticamente `art/src/<id>/combat.png` ni `walk.png`.
- `hero-atlas.json` mantiene el marcador de aprobación pendiente.
- La limpieza reproducible por componentes conectados, alineación de pies,
  selección medible entre `walk` y `walk-v2`, `pose-map` y estados físicos
  `HERIDO`/`CRÍTICO`/`CAÍDO` todavía no se ha ejecutado.
- Cael y Eiren requieren documentar la elección de hoja; la diferencia facial
  entre ambos queda como decisión visual pendiente, sin rediseñarla.
- La integración de arte debe mantenerse separada de cualquier cambio del
  motor de combate o ATB.

## Fusión autorizada y verificación posterior

El propietario autorizó la fusión después de revisar este informe. Se
actualizó la rama local `main` a `origin/main` (`679f20d`) y se fusionó
`fix/locomotion` con un único commit de merge:

```text
765a2cc merge: integrate locomotion pipeline into main
```

El conflicto documental de `art/src/README.md` se resolvió combinando la
descripción de las fuentes existentes con las reglas del pipeline. No se
modificaron las fuentes PNG, los guardados ni el motor de combate durante la
resolución.

La suite Node del `main` fusionado pasó 76/76. La primera corrida E2E completa
obtuvo 42/44 por dos fallos transitorios del navegador (`ERR_NETWORK_IO_SUSPENDED`
en 844×390 y un timeout del botón del creador en 667×375); ambos casos se
repitieron de forma aislada y pasaron 2/2. No hay una regresión reproducible.

El siguiente paso autorizado es crear `art/integrate-sheets` desde este `main`
fusionado. La integración de arte seguirá bloqueada hasta el punto de control
visual B; no se sobrescribirá `dist` antes de esa aprobación.
