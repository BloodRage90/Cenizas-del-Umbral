# Línea base de jugabilidad, locomoción y audio

Fecha de auditoría: 2026-12-02
Rama: `fix/locomotion-gameplay-orchestral`  
Base: `main` en `2573a2ab93d613b5a0c04a6820ac0cec9f1b03ea`

## Alcance y publicación

- Repositorio: `BloodRage90/Cenizas-del-Umbral`.
- La rama de auditoría parte del último `main` estable y no publica ni fusiona cambios.
- Site público observado: <https://cenizas-del-umbral.bloodrage.chatgpt.site> (versión 94).
- GitHub y Sites son historiales independientes; este trabajo se verificará localmente antes de solicitar una nueva publicación.
- Los artefactos `artifacts/ux/after/*` pertenecen a trabajo UX del usuario y se dejaron fuera de la rama.

## Verificación previa

| Comprobación | Resultado | Nota |
| --- | --- | --- |
| `node --test tests/*.cjs` | 78/78 | Verde después de corregir la cadencia y los contactos de pie. |
| `pnpm test:e2e` | 48/48 | El `EPERM` histórico no se reprodujo en esta sesión; el diagnóstico queda en `docs/EPERM-REPORT.md`. |
| Playwright directo | 48/48 | Verificado tras las correcciones en 1280×720, 844×390, 667×375 y 390×844. |
| Guardados | Preservados | No se cambian claves ni se elimina `localStorage`. |

El fallo de PNPM es ambiental, no una aserción del juego. Se conservará como bloqueo de infraestructura y se usará el runner directo disponible para las comprobaciones de navegador.

## Problema reproducido: atlas de caminar

El manifiesto `dist/hero-atlas.json` declara `walk.grid = [5, 4]` para los seis protagonistas. Los seis PNG reales de `dist/hero-walk/` miden `1536×1024`; sus celdas enteras son `256×256`, por lo que el atlas contiene seis columnas y cuatro filas. Con cinco columnas, el divisor virtual es `307.2px` y el recorte atraviesa celdas, mezcla vecinos y no puede representar los pasos aprobados de forma estable.

| Protagonista | PNG | Manifiesto actual | Celdas físicas observadas |
| --- | --- | --- | --- |
| Guardia | `hero-walk/guardia.png` | 5×4 | 6×4 |
| Explorador | `hero-walk/explorador.png` | 5×4 | 6×4 |
| Tejedor | `hero-walk/tejedor.png` | 5×4 | 6×4 |
| Berserker | `hero-walk/berserker.png` | 5×4 | 6×4 |
| Sombra | `hero-walk/sombra.png` | 5×4 | 6×4 |
| Arcanista | `hero-walk/arcanista.png` | 5×4 | 6×4 |

La corrección prevista es hacer que el manifiesto sea la única fuente de verdad y declarar 6×4 (sin adivinar por el nombre de la textura). Antes de modificar el runtime se añadirá una validación que falle si las dimensiones no son divisibles por la cuadrícula.

## Observaciones aún no resueltas

- La marcha aprobada y el evento de contacto ya están corregidos; carrera, esquiva,
  retroceso, objeto y celebración siguen siendo huecos de arte explícitos.
- La banda sonora actual sigue siendo síntesis original. `docs/AUDIO-DIRECTION.md`
  y `docs/SOUNDTRACK-LICENSES.md` documentan el bloqueo para producir demos
  orquestales con instrumentos y licencias verificables; no se sustituyó la música.
- La cinemática, la IA, las colisiones y las reglas de combate no se modifican en esta fase de línea base.

## Criterios de conservación

- Los seis personajes fijos, la identidad visual de NPC y las entradas visibles se mantienen.
- Los guardados existentes deben migrarse si se amplía el esquema; nunca se reinician silenciosamente.
- Cada corrección posterior tendrá una prueba y un commit independiente.
