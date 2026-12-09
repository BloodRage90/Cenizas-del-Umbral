# Recuperación Dot C120 · 2026-12-09

## Objetivo

Comparar el estado estable de Codex con la producción privada de Dot e integrar
solo cambios verificables, sin sobrescribir funcionalidades, guardados ni `main`.

## Dependencias

- Rama Codex: `feature/narrative-v31-production-baseline` en `a947eb9`.
- Respaldo Dot: `fix/story-choices-keyboard` en `a0e6219`.
- Bundle privado de Dot: `Cenizas-C120-a0e6219-opciones.zip`.
- Fuente de evidencia: panel de producción compartido por el propietario.

## Criterio de integración

El parche C120 debe aplicar sobre la rama Codex, resolver el comportamiento de
selección de diálogos y mantener compatibles las claves
`cenizas-character-v1` y `cenizas-campaign-v2`. Los commits privados restantes
no se integran sin un bundle completo que incluya su base verificable.

## Estado

Integrado en `feature/dot-recovery-c120`; respaldo remoto verificado en
`c7fbfc7`. La integración posterior a la rama narrativa queda a decisión del
propietario.
