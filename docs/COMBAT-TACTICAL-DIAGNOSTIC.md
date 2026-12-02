# Diagnóstico táctico de combate

Quinta intervención · 2 de diciembre de 2026

Este documento es un registro de diagnóstico, no un cambio de balance. No modifica
daños, vida, defensa ni probabilidades. Su propósito es dejar claro qué debe medirse en
una sesión jugable antes de decidir ajustes.

| Arquetipo | Ataque básico | Verbo de clase | Defensa activa | Elara | Rondas | Daño recibido | Tiempo | Estado |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | --- |
| Guardia del puente | pendiente | Provocar | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |
| Explorador | pendiente | Marca del Cazador | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |
| Tejedor de ceniza | pendiente | Proyectil de ceniza | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |
| Berserker de ceniza | pendiente | Furia de ceniza | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |
| Sombra | pendiente | Finta de sombra | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |
| Arcanista | pendiente | Llama Arcana | ¡BLOQUEA! / Aislar foco | manual/auto | — | — | — | instrumentar sesión |

## Criterios de aceptación

- Un combate de seis rondas requiere como máximo diez confirmaciones de dados cuando
  «Cierre automático» está activo.
- El primer turno muestra el verbo de clase, el objetivo fijado, sus PG restantes y la
  defensa activa antes del primer golpe.
- «Resolver rápido» deja el resultado en el registro sin bloquear el flujo.
- La prueba E2E puede terminar el encuentro usando solo «Atacar» o el verbo de clase de
  cada arquetipo.

## Cómo completar el registro

Ejecutar una sesión visible con `pnpm test:e2e` y guardar rondas, modales, daño,
defensa y tiempo por arquetipo. Hasta que exista esa captura, los guiones largos no se
rellenan con estimaciones: el equilibrio queda pendiente de una decisión de diseño.

