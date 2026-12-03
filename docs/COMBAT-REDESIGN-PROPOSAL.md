# Propuesta de rediseño controlado

Esta propuesta separa defectos reproducidos de decisiones de diseño. No se aplican cambios de reglas en `feature/combat-depth-audit`.

## P0 — corregir antes de cualquier expansión

1. **Contrato de combo:** decidir si Elara puede habilitar varias clases o si cada requisito debe tener un actor concreto. Añadir una prueba que impida que el botón aparezca cuando falte el participante.
2. **Estado de amenaza:** conservar el anuncio, la ventana de bloqueo y el registro; medir en navegador que la amenaza no quede tapada por el panel inferior.
3. **Persistencia:** mantener la migración por campo y el combate reanudable; probar una partida guardada durante una ventana de defensa.

## P1 — profundidad y coherencia

1. **Variantes conductuales:** conectar 3–5 `behavior` existentes (`spore`, `web`, `charge`, `mirror`, `burn`) a acciones telegráficas pequeñas, sin inflar PG. Cada una requiere prueba y telemetría.
2. **Arena lateral:** elegir entre mantener `noBoard` como contrato explícito (y retirar promesas de rango/movimiento) o reintroducir un posicionamiento visual mínimo sin casillas. No hacer ambas cosas a medias.
3. **Utilidad de clase:** registrar si el verbo de clase genera una ventaja inmediata, prepara otra acción o protege al grupo. El ataque básico sigue siendo una salida válida, pero no debe invalidar todas las técnicas.
4. **Elara automática:** reescribir la prioridad para la arena sin tablero: objetivo → mecanismo → defensa → ataque; no intentar acercarse a coordenadas que el jugador no puede controlar.

## P2 — presentación y arte

1. Añadir transiciones específicas de preparación, impacto, herido, crítico y caída a los seis atlas aprobados; no sustituir arte sin aprobación.
2. Mostrar un icono persistente para estados (`guard`, `finta`, `marca`, `channeling`) y mantener daño flotante legible.
3. Mantener el audio orquestal provisional, pero definir capas para entrada, golpe, bloqueo, crítico, combo, victoria y derrota.

## Criterios de aceptación

- Suite Node 85/85, Playwright 48/48 y ESLint 0/0.
- Cada `behavior` conectado tiene una prueba de anuncio, resolución y defensa.
- Una matriz de 100 semillas por encuentro no muestra un arquetipo por debajo de 70 % en el tutorial salvo que exista una ruta explícita de aprendizaje.
- El combo solo aparece con participantes reales o la interfaz explica por qué Elara es comodín.
- La experiencia móvil conserva botones táctiles ≥44 px y ningún texto técnico.
- La defensa activa es opcional: un jugador que no pulsa en la ventana todavía dispone de una ruta de estrategia comprensible.

## Pendientes de aprobación

- Mantener o retirar movimiento/alcance del diseño publicado.
- Semántica de clases de Elara en combos.
- Conductas prioritarias del bestiario.
- Ajustes de balance después de revisar la línea base.
- Arte definitivo para estados críticos/caídos y nueva música.
