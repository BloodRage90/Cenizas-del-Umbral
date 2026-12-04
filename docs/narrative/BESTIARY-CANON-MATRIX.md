# Matriz de bestiario: canon frente a propuesta

| ID | Nombre | Zona | Mecánica | Estado en motor |
|---|---|---|---|---|
| J01 | Custodio de la compuerta | Valdara | compuerta, foco y defensa | `custodian`, implementado |
| J04 | El Nudo de los Susurros | Bosque | dos nodos de foco, raíces y señales falsas | propuesta; sin ID activo |
| J02 | Guardián de ceniza | Monasterio | ceniza, armadura y presión por rondas | `ash`, implementado |
| J05 | Coloso de la Campana Hendida | Montaña | frenos, núcleo y resonancia | propuesta; sin ID activo |
| J06 | El Escriba sin Nombre | Umbral | atriles, tachones y orden de nombres | propuesta; sin ID activo |
| J03 | El Coro Vacío | final | coro, ancla y voces | `coro`, implementado |
| J07 | Elara, el Último Juramento | cámara posterior al Coro | guardia, juramento y decisión | propuesta; sin ID activo |

Las cifras provisionales de HP/CA de la sección 11 se guardan en `docs/production/BOSS-PRODUCTION-ROADMAP.md`; no son balance final.

## Matriz completa de producción

El catálogo ejecutable dist/bestiary-catalog.js mantiene 57 IDs sin activar
propuestas por accidente:

| Categoría | IDs | Cantidad | Estado |
|---|---|---:|---|
| Enemigos habituales y variantes | E01–E40 | 40 | E01–E10 activos; resto propuesta/placeholder |
| Jefes principales | J01–J07 | 7 | J01–J03 activos; J04–J07 propuesta |
| Minijefes | MB01–MB09 | 9 | MB01–MB04 activos; resto propuesta |
| Antagonista independiente | A01 Sereth | 1 | narrativa, no encuentro activo |

El catálogo expone canActivate(id) para que QA pueda verificar que una ficha
provisional no entra en una partida antigua. No se reutiliza el sprite del
protagonista para NPC o jefe.
