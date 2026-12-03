# Auditoría del sistema de combate

**Commit evaluado:** `544e6d12b0de6a5cf4e1ee240d4091c064cda2f7` (base de `feature/combat-depth-audit`).  
**Método:** lectura estática de `dist/combat.js`, `combat-systems.js`, `umbral-battle.js`, `chapter.js`, `battle-scene.js`, `battle-visuals.js`, `dice.js`, `battle-preferences.js` y `combat-sfx.js`; ejecución del motor con semillas; sesiones reales en Chromium.

## Inventario funcional

| Área | Implementación comprobada | Estado en la arena publicada |
|---|---|---|
| Iniciativa | `d20 + init`, orden descendente; modo ATB opcional | Turnos por defecto; ATB se conserva como preferencia |
| Economía | Una acción por turno, `Terminar turno`, PI (0–5), pociones, espacios de conjuro | Visible en HUD y botones táctiles |
| Ataque | `d20` contra CA, 1 natural falla, 20 natural impacta, confirmación de crítico | Se resuelve dentro de la cinemática y el registro de tiradas |
| Daño | Dado del perfil, bonificador, crítico, debilidad/resistencia ×1,5/×0,5 | Aplicado por `typedDamage()` |
| Clases | Guerrero, Pícaro y Mago; seis subclases fijas con acción propia | Las seis acciones llegan al primer turno; ver matriz de identidad |
| Técnicas | `Filo Umbrío`, `Llama Arcana`, `Sombra Doble`, `Provocar`, `Juramento gemelo` | Requieren aprendizaje y PI; las combinadas dependen de la composición |
| Defensa activa | Ventana dorada de `prepareBlock()`/`resolveBlock()`; éxito reduce 50 % y gana 1 PI | El enemigo anuncia amenaza y el botón/kbd Espacio aparece |
| Movimiento | Coordenadas internas, alcance Manhattan y `moveToward()` | `chapter.js` fija `s.noBoard=true`: no se muestran casillas, el alcance no limita ataques y la IA no se desplaza |
| Objetivos | Selector y clic/tacto sobre actores enemigos | El objetivo y sus PG quedan en el panel inferior |
| Estados | Guardia, Furia, canalización, finta, marca, ralentización, maldición y advertencias | Algunos estados solo existen en el motor; no todos tienen lectura visual persistente |
| Guardado | `migrate()` por campo, copia `cenizas-campaign-v2-backup`, combate serializado | Compatible con campañas existentes; el combate se reanuda |
| Elara | Manual o automática; tácticas proteger/atacar/distancia; puede usar mecanismos | La IA toma decisiones y finaliza su turno, pero sus criterios dependen del tipo de encuentro |
| Audio | Música por zona/combate, SFX separados y preferencias | Entrada/salida y golpes están conectados; la dirección futura queda pendiente |

## Mecánicas implementadas pero poco utilizadas

1. **Movimiento y alcance:** el motor valida distancia cuando `noBoard` es falso, pero la experiencia de campaña lo desactiva. Las métricas de posicionamiento son, por tanto, idénticas a las de ataque básico.
2. **ATB:** existe `tick()`, normalización y persistencia, pero no es el flujo predeterminado ni forma parte de la campaña validada.
3. **Comportamiento de variantes:** `setVariant()` copia `behavior`, `pattern`, debilidad y resistencia, pero `enemyTurn()` decide por `s.kind` y no por `s.variantBehavior`. Las variantes tienen estadísticas distintas, no conductas distintas.
4. **Técnicas combinadas:** `partyClasses()` acepta la lista de clases declarada por Elara. `useTech()` después busca actores concretos con `unit.class`; así, una combinación puede aparecer habilitada sin disponer del segundo participante visual que la ejecuta.
5. **Reacción de defensa:** `incoming()` contempla `parry`/`dodge`, pero la interfaz de campaña usa la ventana de bloqueo y no ofrece un selector equivalente.

## Hallazgos priorizados

### P1 — Profundidad táctica incompleta en la arena lateral

`noBoard=true` elimina el impacto jugable de movimiento, alcance y aproximación. No es un fallo de render: está activado deliberadamente por `prepareSideBattle()`. La consecuencia es que “posicionamiento” y “rango” no pueden ser decisiones del jugador aunque sigan apareciendo en perfiles y en la IA.

### P1 — Variantes con identidad estadística, no conductual

El bestiario declara 19 variantes con `behavior` (`water`, `haste`, `bleed`, `mirror`, etc.), pero no hay una rama de `enemyTurn()` que consuma esos identificadores. El jugador ve nombres y números distintos, no patrones diferenciados de forma consistente.

### P1 — Combinaciones habilitadas por la declaración de Elara

Elara expone `classes: ['Guerrero','Pícaro','Mago']` para habilitar sinergias. La auditoría reproduce que `availableTechs()` puede ofrecer `Sombra Doble`, `Llama Arcana` o `Filo Umbrío` aun cuando la party solo contiene al protagonista y Elara; la resolución busca un `rogue`/`mage` real y puede terminar usando al protagonista como sustituto. Esto requiere una decisión de diseño, no un parche silencioso.

### P2 — La defensa activa es legible, pero no necesaria para encuentros iniciales

El telegraph y la ventana funcionan y están cubiertos por pruebas. En el Eco inicial no siempre hay amenaza que bloquear; por ello el resultado de acertar o fallar la ventana no cambia todas las sesiones. En el Guardián sí cambia supervivencia, pero el resultado depende también de la ruta de mecanismos.

### P2 — La acción de clase no siempre supera al ataque básico

Las seis acciones se muestran y resuelven, pero algunas consumen un turno y PI sin producir daño inmediato. En las simulaciones, `skills` puede tardar más que `basic`; es una señal de utilidad y telemetría que debe revisarse antes de tocar números.

## No se modificó en esta fase

No se cambió el motor, el balance, el bestiario, la historia, los sprites ni la música. Los hallazgos quedan separados de las propuestas para que el propietario apruebe cualquier intervención de reglas.
