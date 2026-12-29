# Continuidad · entrada a 18.A

## Estado recuperable

- Último despliegue estable de Web DEV en `feature/intervencion-16-3-web-dev-workers` — `c17a85bdcb6c5b4a3cde0e38e993c8b640f41092`. [Actions de 17.C](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49694460716)
- Candidato parcial de Libros I–II en `feature/bloque-18-books-1-2-production` — `91cff5885ff7a93bdd92b041fb9a17dcb300ddcf`. Cuatro commits de juego sobre 17.C. Consultar la punta remota antes de continuar y conservar los commits de documentación posteriores.
- El cierre B06 ocurre en la explanada exterior a nivel 2. El patio y la Capilla pertenecen al Libro III. La modalidad anterior conserva su recorrido para comparación. Las dos variantes de arte de 18 comparten progreso aislado.
- Antes de ampliar la historia consultar las versiones vigentes de los manuscritos, guion y bestiario enlazados en la [matriz narrativa y evidencias](production/BLOQUE-18-BOOKS-1-2.md). Prevalece el canon literario. Los documentos privados requieren la cuenta conectada.

- Candidato 18.A en `feature/18-a-orientacion-combate`, base `7438ef0`. Usar la punta de esa rama para probar la brújula y el registro. El arte de fondos y la réplica del broche se prueban desde «Abrir Libros I y II con pixel art candidato».

## Entrada rápida

[Reglas de producción y distribución](../AGENTS.md) · [Pendientes priorizados](production/PRODUCTION-BACKLOG.md) · [Módulos y pruebas](production/AGENT-COORDINATION.md) · [Worker protegido](production/WEB-DEV.md)

Conservar el combate por turnos adaptado de D&D 3.5, la elección de control de Elara al inicio, el joystick de exploración y las flechas de combate. Los diálogos de personajes establecidos mantienen sus hojas en consulta. Preservar música por zona, pausa, continuación y preferencias de cierre automático de combate. El Site y GitHub tienen publicaciones independientes. Conservar la identidad del Site en cualquier intervención autorizada.

## Registro de continuidad

- **18 · 91cff58**. Preflight local 146/146. [Preflight remoto](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758852) y [CI integral](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758954) aprobados. Playwright dirigido local con 6 aprobadas y 2 omitidas por perfil. Juego nuevo → B06 con recarga en escritorio (376 883 ms) y móvil emulado (190 765 ms). Desnivel y cambio de arte en cuatro tamaños. Las duraciones miden automatización.
- **18 · publicación pendiente**. Worker local con rechazo 401 en 15 rutas. [Suite Web DEV del candidato](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758774) aprobada para 91cff58. QA-23 tiene 0/23 aceptaciones individuales completas por interfaz. Android físico pendiente.
- **18.A · protocolo**. Sobre `91cff58`, misma rama. Se consolidaron reglas, prioridades, índice y matriz de pruebas. Validación documental de 66 referencias locales y las tres claves históricas. Recuperar el SHA del último traspaso con `git log -1 --format=%H -- docs/CONTINUIDAD.md` en la rama de trabajo. Sin datos de cuota o tokens disponibles.

- **18.A · jugabilidad**. `9a08811` incorpora registro con pausa y franja de reacción. `754731b` añade orientación, ribera y ambiente. Primera ronda dirigida con Chromium local, registro en cuatro tamaños y desvío en escritorio y móvil emulado. Los casos parten de escenarios controlados. Verificar en Actions la integración posterior, incluida la campaña continua. Pendientes la revisión artística del propietario y QA-23.

En cada traspaso actualizar este corte y enlazar las evidencias. Registrar ID, rama, SHA recuperable, cambios locales sin confirmar, resultado por entorno, pendientes y bloqueos. Mantener los detalles históricos en Git y las prioridades en el backlog.
