# Continuidad · entrada a 18.A

## Estado recuperable

- Último despliegue estable de Web DEV en `feature/intervencion-16-3-web-dev-workers` — `c17a85bdcb6c5b4a3cde0e38e993c8b640f41092`. [Actions de 17.C](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49694460716)
- Candidato parcial de Libros I–II en `feature/bloque-18-books-1-2-production` — `91cff5885ff7a93bdd92b041fb9a17dcb300ddcf`. Cuatro commits de juego sobre 17.C. Consultar la punta remota antes de continuar y conservar los commits de documentación posteriores.
- El cierre B06 ocurre en la explanada exterior a nivel 2. El patio y la Capilla pertenecen al Libro III. La modalidad anterior conserva su recorrido para comparación. Las dos variantes de arte de 18 comparten progreso aislado.
- Antes de ampliar la historia consultar las versiones vigentes de los manuscritos, guion y bestiario enlazados en la [matriz narrativa y evidencias](production/BLOQUE-18-BOOKS-1-2.md). Prevalece el canon literario. Los documentos privados requieren la cuenta conectada.

## Entrada rápida

[Reglas de producción y distribución](../AGENTS.md) · [Pendientes priorizados](production/PRODUCTION-BACKLOG.md) · [Módulos y pruebas](production/AGENT-COORDINATION.md) · [Worker protegido](production/WEB-DEV.md)

Conservar el combate por turnos adaptado de D&D 3.5, la elección de control de Elara al inicio, el joystick de exploración y las flechas de combate. Los diálogos de personajes establecidos mantienen sus hojas en consulta. Preservar música por zona, pausa, continuación y preferencias de cierre automático de combate. El Site y GitHub tienen publicaciones independientes. Conservar la identidad del Site en cualquier intervención autorizada.

## Registro de continuidad

- **18 · 91cff58**. Preflight local 146/146. [Preflight remoto](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758852) y [CI integral](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758954) aprobados. Playwright dirigido local con 6 aprobadas y 2 omitidas por perfil. Juego nuevo → B06 con recarga en escritorio (376 883 ms) y móvil emulado (190 765 ms). Desnivel y cambio de arte en cuatro tamaños. Las duraciones miden automatización.
- **18 · publicación pendiente**. Worker local con rechazo 401 en 15 rutas. [Suite Web DEV del candidato](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/49776758774) en curso al registrar este corte. Consultar su resultado antes de repetirla. QA-23 tiene 0/23 aceptaciones individuales completas por interfaz. Android físico pendiente.
- **18.A · protocolo**. Sobre `91cff58`, misma rama. Se consolidaron reglas, prioridades, índice y matriz de pruebas. Validación documental de 66 referencias locales y las tres claves históricas. Recuperar el SHA del último traspaso con `git log -1 --format=%H -- docs/CONTINUIDAD.md` en la rama de trabajo. Sin datos de cuota o tokens disponibles.

En cada traspaso actualizar este corte y enlazar las evidencias. Registrar ID, rama, SHA recuperable, cambios locales sin confirmar, resultado por entorno, pendientes y bloqueos. Mantener los detalles históricos en Git y las prioridades en el backlog.

## 18.A · rama feature/bloque-18-a-professional-quality

Base 7438ef01, corte de implementación 5a74589. B02–B04, cierre exterior C03 con y sin J04, decisiones de Valdara y diario, salto lateral en las huertas, modo pixel, combate, música y mando. El paquete se prepara con scripts/build-web-dev.cjs. Para capturas locales definir AV18_DIR fuera del repositorio y ejecutar av18.spec.cjs en escritorio. Las tomas y los WAV de trabajo no se incluyen en el Worker.

En Chromium con Canvas se completaron 17 casos de campo de 17.C por interfaz, con estado inicial controlado, formación, recarga, victoria y comprobación de botín tras reabrir. No acredita todas las mecánicas. El recorrido continuo móvil sin J04 cerró B06 en 140367 ms en 92967b9. El escritorio detectó una carrera al pedir la posición del joystick durante el regreso de J04. Se espera ahora a su visibilidad. Tras ampliar 1A/1B se requiere repetir ambos recorridos. Pendientes de cierre QA-23, evaluación audiovisual y aceptación de producción. Sin actualización de Web DEV. Recuperar el último SHA con git log -1 en la rama.
