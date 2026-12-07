# Coordinación Dot ↔ Codex

## Contrato de tarea

Cada encargo se registra con:

ID, objetivo, dependencias, archivos afectados, prioridad, criterios de
aceptación, pruebas requeridas, rama, evidencias, estado y bloqueos.

## Responsabilidades

- Dot: mantener el backlog, ordenar dependencias, revisar evidencias y preparar
  el siguiente encargo.
- Codex: leer las reglas, implementar cambios acotados, ejecutar pruebas,
  corregir regresiones y entregar commits verificables.
- Dirección creativa: aprobar canon, arte final, música final, cambios de
  arquitectura, gastos, permisos, main, Site y publicación.

## Ramas y commits

Una tarea independiente usa una rama feature/, fix/, art/, audio/ o docs/.
Cada fase estable recibe un commit descriptivo. El push es únicamente a la rama
de trabajo y nunca usa force push. El handoff incluye SHA inicial/final, pruebas
reales, archivos, bloqueos y enlace remoto.

## Paralelismo y conflictos

Solo paralelizar módulos sin archivos compartidos. Si dos tareas tocan el mismo
contrato, una persona mantiene la fuente de verdad y la otra espera o aporta una
prueba/documentación. Resolver conflictos conservando save keys, identidad de
NPC y canon aprobado.

## Canal sin integración directa

Cuando Dot y Codex no compartan un canal, Dot escribe el encargo en
docs/prompts/ y/o el backlog; Codex responde con un documento de auditoría,
commit y resultado de pruebas. El siguiente agente lee esos documentos desde
GitHub. No se presume sincronización automática.
