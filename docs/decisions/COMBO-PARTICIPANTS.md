# Contrato de participantes de combos

## Alcance

La rama experimental deja de inferir un combo a partir de la lista de clases
disponibles. Cada técnica declara `participants` y el motor busca unidades
concretas, vivas y distintas. El rol `elara` solo coincide con la unidad cuyo
id es `elara`; los demás roles coinciden con la clase de la unidad.

## Implementado

- `Juramento gemelo` mantiene el combo histórico de Elara y Guardia.
- `Cacería sincronizada` requiere a Elara y un Pícaro/Explorador.
- `Convergencia de ceniza` requiere a Elara y un Mago/Tejedor.
- Una técnica inválida no consume PI ni deja efectos parciales.

La validación estricta solo se usa en `Battle.availableTechs()` y `Battle.useTech()`;
la función pública `canUseTech` conserva su contrato amplio por compatibilidad con
guardados y pruebas antiguas.

## Pendiente de aprobación

Las técnicas `Embestida resonante`, `Danza del velo` y `Resonancia arcana` tienen
contrato y nombre documentados, pero siguen sin implementación y no aparecen en el
combate. Activarlas requiere aprobar animación, coste y efecto.
