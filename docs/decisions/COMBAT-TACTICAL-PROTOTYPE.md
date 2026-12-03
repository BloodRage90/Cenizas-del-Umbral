# Prototipo de arena táctica

## Decisión

La arena experimental usa tres zonas laterales (`Retaguardia`, `Centro`,
`Vanguardia`) sobre las coordenadas internas que ya posee el motor. No muestra
cuadrícula y no reemplaza `s.noBoard=true` en el flujo publicado.

## Economía

Cambiar de zona consume un punto de movimiento del turno. El ataque sigue
siendo una acción independiente y el motor impide mover si no queda presupuesto
o si la posición está ocupada. El alcance se valida contra la distancia entre
zonas; los proyectiles mantienen el rango de su perfil.

## Acceso

El prototipo se habilita solo con `save.experimentalArena=true` o desde el
laboratorio de combate. El módulo `dist/combat-tactical.js` es geometría pura:
no duplica la resolución de reglas y permite que la interfaz futura use teclado,
ratón o táctil sin arrastre obligatorio.

## Aprobación pendiente

Antes de integrarlo al capítulo se debe revisar una sesión real en los cuatro
viewports y decidir si la utilidad de posicionamiento justifica sustituir la
arena actual. No se ha aplicado ningún cambio de balance ni de canon.
