# Intervención 12 · prompt de producción

Fecha: 2026-12-07  
Repositorio: BloodRage90/Cenizas-del-Umbral  
Rama base: feature/valdara-content-polish  
SHA base informado: fc017225fc30da1f1fb64b09ab9968be34a2fe2c  
Rama de trabajo: feature/narrative-v31-production-baseline

## Objetivo recibido

Consolidar una línea base V3.1 reproducible para Cenizas del Umbral: corregir
los fallos de CI, fijar un entorno de desarrollo en la nube, preparar un
preview remoto separado del Site, recuperar el pipeline musical, conciliar sin
inventar el canon de seis libros/45 episodios/57 fichas, preparar coordinación
entre agentes y construir un backlog verificable por fases 0–9.

## Restricciones recibidas

- Leer AGENTS.md y docs/CONTINUIDAD.md antes de editar.
- Conservar los guardados cenizas-character-v1 y cenizas-campaign-v2.
- No tocar main, no usar force push, no publicar ni reemplazar el Site oficial.
- No subir credenciales, manuscritos privados, bancos pesados ni temporales.
- No producir toda la campaña simultáneamente; separar catálogo, diseño,
  implementación y verificación.
- Ejecutar pruebas unitarias, regresión, estáticas, recursos, audio, Playwright,
  ESLint y formato. Verificar el resultado en GitHub Actions.

## Entregables solicitados

Infraestructura Node/pnpm/lockfile/Playwright/FFmpeg/FFprobe/FluidSynth/ZIP,
Dev Container, CI, preview aislado con rama y commit visibles, pipeline MIDI a
audio documentado, matriz narrativa, backlog integral, coordinación de agentes,
auditoría ponderada y CHANGELOG. La respuesta final debe distinguir lo
verificado, lo bloqueado y lo que requiere aprobación.

## Decisiones tomadas

Se usó la rama de desarrollo indicada, se mantuvo intacto el Site y se preparó
un artefacto de GitHub Actions en vez de publicar automáticamente. Los
documentos literarios privados no se incorporaron al repositorio: la matriz
marca los elementos no verificables como bloqueados/pedientes.
