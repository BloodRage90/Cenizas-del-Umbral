# Auditoría de enemigos e IA

## Catálogo

El motor declara cinco encuentros base (`ash`, `sentinel`, `echo`, `custodian`, `whisper`) y 19 variantes visuales/estadísticas (`river-wisp`, `candle-imp`, `thorn-goblin`, `mirror-shade`, `bell-moth`, `ember-wolf`, `marsh-hag`, `fungal-brute`, `drowned-knight`, `redcap-miner`, `willow-spirit`, `clockwork-raven`, `glass-serpent`, `frost-revenant`, `rune-beetle`, `ash-drake`, `iron-boar`, `ash-warden`, `rootbound-sentinel`, `umbral-spider`). Sus sprites se resuelven en `battle-visuals.js` sin reutilizar el sprite del protagonista.

| Rol | Ejemplos | Señal actual | Respuesta esperada |
|---|---|---|---|
| Ofensivo | Lobo de brasa, Jabalí de hierro | Ataque anunciado / carga declarada en `pattern` | Bloquear o explotar debilidad |
| Defensivo | Centinela, Caballero ahogado | `guard`, CA alta o constructo | Abrir defensa con técnica/mecanismo |
| Control | Bruja del pantano, Araña umbría | Maldición/raíces declaradas en datos | Priorizar objetivo y defensa |
| Hostigamiento | Polilla campana, Cuervo de engranajes | Iniciativa y patrones rápidos | Marcar, usar alcance o timing |
| Jefe | Guardián de ceniza, Custodio, Coro | Fases, locks, soporte/ruedas | Resolver el mecanismo y luego atacar |

## Comportamiento realmente ejecutado

`enemyPatternTurn()` elige un patrón con el RNG inyectado y lo anuncia un turno antes. `enemyTurn()` materializa `strike`, `heavy`, `guard`, `curse`, `pulse` y las secuencias especiales de `ash`, `custodian` y `sentinel`. La defensa activa se prepara solo cuando la capa de campaña reconoce una amenaza.

### Hallazgo P1: `behavior` no llega a la IA

Cada variante guarda un identificador de comportamiento, pero el motor no lo consume después de `setVariant()`. Por ejemplo, `fungal-brute` queda con `behavior:'spore'`, aunque `enemyTurn()` sigue entrando en la rama genérica de `whisper` y no genera una nube o estado de esporas. El resultado actual es una diferenciación de estadísticas y arte, no de patrón.

### Hallazgo P2: movimiento inactivo en el flujo publicado

`moveToward()` retorna inmediatamente cuando `s.noBoard` es verdadero. La IA no se reposiciona y el jugador tampoco puede usar su movimiento; cualquier rol “de alcance” es descriptivo, no una decisión de combate.

## Recomendación controlada

No crear enemigos nuevos todavía. Primero seleccionar 3–5 comportamientos canónicos, conectar cada uno a una sola rama de `enemyTurn()`, añadir una prueba por comportamiento y verificar que el anuncio sea legible en escritorio y móvil. La implementación necesita aprobación porque cambia dificultad y lectura de los encuentros.
