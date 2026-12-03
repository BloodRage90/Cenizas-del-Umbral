# Octava intervención · informe de resolución

Fecha: 3 de diciembre de 2026  
Rama: `feature/combat-gameplay-integration`

## Hallazgos cerrados

| Hallazgo | Resolución | Verificación |
| --- | --- | --- |
| `front` no era invertible con `zoneOf` | Zonas contiguas y coordenadas centralizadas en `dist/combat-tactical.js`; el renderer consulta la misma fuente solo en la arena experimental | `tests/combat-tactical.cjs`, `tests/static-report.cjs` |
| El laboratorio calculaba posiciones por separado | La arena experimental usa `Tactical.visualPosition`; la arena publicada mantiene su layout heredado | `tests/combat-tactical.cjs`, E2E |
| Turno/Elara y defensa eran simulados | La campaña opt-in usa la iniciativa del motor, Elara manual/IA y `performance.now()` para amenazas reales | `tests/active-defense-prototype.cjs`, `tests/combat-systems.cjs`, captura real |
| Comportamientos posicionales | Esporas afectan la zona anunciada, telaraña bloquea movimiento y embestida avanza una zona legal antes del golpe | `tests/enemy-behaviors.cjs` |
| Técnicas podían validarse con clases implícitas | Contrato versionado: guardados antiguos conservan la ruta anterior; arena experimental exige participantes vivos y actor autorizado | `tests/combo-contracts.cjs`, `tests/regressions.cjs` |
| Balance sin atribución causal | Simulador v3 con 27.000 corridas base, 7.680 factoriales, 720 de campaña y 60 comparaciones de ablación | `artifacts/combat-audit/balance-factorial.csv`, `balance-ablation.csv` |
| Evidencia rápida no era una sesión jugada | Se añadieron siete sesiones del capítulo real, seis protagonistas, una móvil, 18 pasos por sesión y 79 hashes | `artifacts/combat-audit/action-sessions/manifest.json` |

## Estado de audio

El pipeline FluidSynth/SoundFont se conserva reproducible y documentado. Las
demos orquestales no entran en producción; las previsualizaciones sintéticas de
combate siguen marcadas como experimentales. No se incorpora ningún banco,
master o dependencia pesada al repositorio.

## Pruebas ejecutadas

- `node --test tests/*.cjs`: **95/95**.
- `pnpm test:e2e`: **56/56** en 1280×720, 844×390, 667×375 y 390×844 (ejecutado
  después de integrar la arena y sus correcciones de flujo).
- `node scripts/capture-combat-sessions.cjs`: siete sesiones, `errors: []` en
  todas; escritorio y móvil.

## Pendientes de aprobación

No se cambia la arena publicada, el balance canónico, la música de producción,
los seis diseños aprobados, `main` ni el Site. La sustitución definitiva solo
procede con aprobación explícita del propietario.
