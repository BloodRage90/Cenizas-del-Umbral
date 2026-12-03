# Fase 14 — respaldo y control de versiones

- **Fecha:** 2026-12-03
- **Número:** Fase 14
- **Objetivo:** respaldar la candidata validada y la auditoría de combate en ramas de
  desarrollo independientes, con commits verificables en GitHub.
- **Repositorio:** `BloodRage90/Cenizas-del-Umbral`
- **Candidata de partida:** `integration/locomotion-audio-clean` en
  `544e6d12b0de6a5cf4e1ee240d4091c064cda2f7`.
- **Rama autorizada:** `feature/combat-depth-audit`.

## Restricciones conservadas

- No se hace push directo a `main`, merge, publicación del Site, force-push ni eliminación
  de ramas.
- Se preservan las claves `cenizas-character-v1` y `cenizas-campaign-v2` y las partidas
  existentes.
- Se excluyen credenciales, `node_modules`, cachés, temporales, masters, stems y bancos
  instrumentales. Los recursos audiovisuales pesados quedan fuera del historial salvo la
  evidencia comprimida y ligera necesaria para revisar la auditoría.
- Los NPC mantienen su catálogo visual propio; esta intervención no sustituye sprites ni
  regenera fondos.

## Entregable

La rama de trabajo conserva commits independientes por fase y se verifica con la API de
GitHub después de cada push. El último enlace y los hashes finales se registran en el
informe de cierre de esta intervención.
