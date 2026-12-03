# Séptima intervención · evolución táctica del combate

- **Fecha:** 2026-12-03
- **Repositorio:** BloodRage90/Cenizas-del-Umbral
- **Rama de trabajo:** `feature/combat-tactical-prototype`
- **Base:** `feature/combat-depth-audit` @ `6e4894160bee129c7114d02a9480a9651159dc09`
- **Fuente recibida:** `C:\Users\aasencio\.codex\attachments\63fd4797-8981-4fdf-bf76-87d9ee4472ed\Texto pegado.txt`

## Objetivo

Producir un prototipo táctico jugable, aislado de producción, que mejore la
calidad de las decisiones de combate sin cambiar el canon, los guardados ni la
arena publicada. La intervención exige corregir primero la metodología de
simulación y documentar con evidencia qué está implementado, probado,
experimental o pendiente de aprobación.

## Alcance solicitado

1. Validar el simulador con iniciativa real, estrategias comparables, defensa
   por niveles de habilidad, escenarios de laboratorio/campaña y métricas
   completas.
2. Prototipar una arena lateral por zonas, sin cuadrícula visible, opt-in y
   accesible con teclado, ratón y táctil.
3. Mantener diferenciados los seis protagonistas y documentar estadísticas
   experimentales sin cambiar el balance canónico.
4. Definir contratos de técnicas combinadas y probar dos técnicas representativas
   con Elara; no activar combinaciones por clases declaradas de forma implícita.
5. Conectar comportamientos de enemigos al motor existente, empezando por
   `spore`, `web` y `charge`.
6. Prototipar defensa activa, dirección de arte/animación, demos musicales,
   interfaz táctica y `art/combat-lab.html`.
7. Añadir pruebas, capturas, clips, documentación y commits independientes,
   respaldados únicamente en esta rama.

## Aprobaciones reservadas

No se autoriza sustituir la arena de producción, cambiar el balance definitivo,
incorporar técnicas al canon, reemplazar arte o música de producción, fusionar
con `main` ni publicar el Site. Cualquier pendiente se registra con su motivo.
