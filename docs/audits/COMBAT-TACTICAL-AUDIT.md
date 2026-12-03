# Auditoría de combate táctico — séptima intervención

Fecha: 2026-12-03
Rama: `feature/combat-tactical-prototype`
Base auditada: `feature/combat-depth-audit` (`6e48941`)

## Resultado ejecutivo

La intervención queda integrada como un prototipo experimental aislado. La arena
publicada, la historia, los guardados y la música de producción no se sustituyeron.
El laboratorio usa el motor real y permite repetir las pruebas con semilla, sin
contaminar la campaña.

## Implementado y probado

- Simulador v2 con iniciativa real, estrategias separadas, defensa activa,
  recursos, rechazos, percentiles y timeouts.
- Arena lateral opt-in por zonas (`rear`, `middle`, `front`) con alcance,
  ocupación y movimiento validados por el motor.
- Contratos de participantes concretos para combos; dos técnicas experimentales
  ejecutables (`Cacería sincronizada` y `Convergencia de ceniza`).
- Tres comportamientos de enemigo conectados (`spore`, `web`, `charge`) con
  telegráfico, resolución única y enfriamiento.
- Defensa experimental `perfect`, conservando el perfil normal por defecto.
- Laboratorio `art/combat-lab.html` con selecciones de protagonista, enemigo,
  nivel, equipo, Elara, semilla, arena, configuración, defensa, velocidad,
  música y movimiento reducido.
- Demos originales reproducibles de jefe y victoria, fuera de `dist/music/`.
- Comparación de 7.200 combates publicada/experimental y seis sesiones reales
  del laboratorio: los seis protagonistas, Elara manual/automática, victoria y
  derrota, con capturas, vídeos y manifiesto.

## Verificación

- Suite Node: 93 pruebas antes de la evidencia; la comprobación de artefactos y
  comparación se ejecutan también en la suite final.
- Suite E2E: 56/56 en 1280×720, 844×390, 667×375 y 390×844.
- Evidencia del laboratorio: seis sesiones, cero errores de consola; el informe
  está en `docs/COMBAT-PLAYABLE-EVIDENCE.md`.
- Balance reproducible: `docs/COMBAT-BALANCE-COMPARISON.md` y sus CSV/JSON.

## Experimental y pendiente de aprobación

- Sustituir la arena de producción por la arena táctica.
- Convertir las técnicas restantes de Elara en canon y definir sus costes.
- Conectar más patrones de enemigo y decidir la taxonomía final de telegráficos.
- Aprobar arte definitivo de estados, poses y señales de combate.
- Seleccionar demos musicales para producción y reemplazar las pistas actuales.
- Fijar balance definitivo de daño, vida, alcance, defensa y recompensas.
- Fusionar con `main`, publicar el Site o modificar ramas protegidas.

Estas decisiones quedan deliberadamente fuera de la rama de trabajo hasta recibir
aprobación explícita.
