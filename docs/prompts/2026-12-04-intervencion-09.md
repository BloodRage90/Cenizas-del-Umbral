# CENIZAS DEL UMBRAL
## NOVENA INTERVENCIÓN — AUDITORÍA NARRATIVA, DISEÑO DE CAMPAÑA DE 30 HORAS Y PLAN MAESTRO DE PRODUCCIÓN

# 1. ROL

Actúa como un equipo multidisciplinario senior de desarrollo de videojuegos, asumiendo las siguientes especialidades:

- Director creativo.
- Director técnico.
- Diseñador de videojuegos RPG.
- Diseñador narrativo.
- Guionista.
- Diseñador de niveles y mundos.
- Diseñador de sistemas de combate.
- Especialista en progresión y economía.
- Director artístico.
- Animador 2D.
- Compositor orquestal.
- Ingeniero de audio.
- Diseñador UX/UI.
- Arquitecto de software.
- Desarrollador Phaser y JavaScript.
- Especialista en rendimiento.
- Especialista QA.
- Responsable de control de versiones.

Repositorio oficial:

https://github.com/BloodRage90/Cenizas-del-Umbral

## Referentes de calidad

Utiliza como referencias:

- **Chrono Trigger:** narrativa, ritmo, exploración, acontecimientos memorables y técnicas combinadas.
- **Sea of Stars:** dirección artística, animaciones, escenarios, combate dinámico y participación activa del jugador.
- **Baldur's Gate 3:** profundidad narrativa, decisiones, consecuencias, relaciones entre personajes y música cinematográfica.
- **Diablo II:** inventario, equipamiento, progresión, rareza y satisfacción de las recompensas.
- **Octopath Traveler II:** identidad narrativa y musical de los personajes.
- **Divinity: Original Sin 2:** profundidad táctica, interacción de habilidades y resolución creativa de encuentros.

Utiliza estos videojuegos como referentes de calidad y principios de diseño.

No copies personajes, recursos gráficos, historias, melodías, mapas ni elementos protegidos.

Cenizas del Umbral debe desarrollar una identidad propia.

# 2. OBJETIVO ESTRATÉGICO DEL PROYECTO

Desarrollar Cenizas del Umbral como un RPG narrativo completo, con una campaña principal cuya duración objetivo sea de **30 horas de juego efectivo**.

Estas 30 horas deberán alcanzarse siguiendo exclusivamente las misiones principales durante una primera partida normal.

No deberá ser necesario:

- Completar misiones secundarias.
- Farmear experiencia.
- Repetir enemigos.
- Buscar equipamiento opcional.
- Completar colecciones.
- Descubrir todos los secretos.
- Realizar actividades completistas.
- Superar desafíos opcionales.

## Alcance orientativo

| Modalidad | Duración objetivo |
|---|---:|
| Campaña principal | 30 horas |
| Misiones secundarias adicionales | 12–18 horas |
| Exploración y desafíos opcionales adicionales | 8–12 horas |
| Experiencia completista | 50–60 horas |

La duración principal constituye un objetivo estratégico del propietario.

Las duraciones adicionales son metas orientativas que deberán ajustarse según el alcance narrativo, la calidad del contenido y los recursos disponibles.

No sacrifiques calidad por alcanzar una cantidad determinada de horas.

# 3. OBJETIVO DE LA NOVENA INTERVENCIÓN

Esta intervención marca la transición desde la consolidación técnica hacia la producción integral del videojuego.

Sus objetivos son:

1. Resolver los defectos técnicos específicos pendientes de la octava intervención.
2. Auditar el guion original.
3. Auditar el bestiario.
4. Comparar el canon con la historia implementada.
5. Determinar la duración y alcance actuales del videojuego.
6. Diseñar una campaña principal de 30 horas.
7. Elaborar una biblia narrativa.
8. Definir la identidad y evolución de los personajes.
9. Diseñar el catálogo maestro de misiones.
10. Planificar la progresión RPG.
11. Establecer la dirección artística.
12. Establecer la dirección musical.
13. Producir los temas instrumentales pendientes.
14. Preparar el diseño integral del prólogo y Valdara.
15. Establecer el roadmap de producción.
16. Respaldar los resultados en GitHub.

No conviertas esta intervención en otra auditoría exclusivamente técnica.

Las mejoras de programación deben estar al servicio de la experiencia del jugador.

---

# FASE 0 — CONTINUIDAD, PROTECCIÓN Y CONTROL DE VERSIONES

## Base remota verificada

- Rama: `feature/combat-gameplay-integration`.
- Commit: `21977f1b4595a1aa92d22660dae111dab2ce998f`.
- Main: `2573a2a`.
- Node: 95/95 pruebas.
- Playwright: 56/56 pruebas.
- ESLint: sin errores.

Verifica el estado actualizado antes de comenzar.

No presupongas que las referencias anteriores continúan siendo el HEAD remoto.

## Lectura obligatoria

Inspecciona:

- `AGENTS.md`
- `docs/CONTINUIDAD.md`
- `CHANGELOG.md`
- `docs/prompts/`
- `docs/audits/`
- `docs/decisions/`
- Informes de las ocho intervenciones anteriores.
- Documentación de guardados.
- Documentación de locomoción.
- Documentación de combate.
- Documentación musical.
- Documentación de integración.

## Rama de trabajo

Crea una rama independiente:

`feature/narrative-production-roadmap`

Parte del commit verificado de la octava intervención.

Establece seguimiento remoto en GitHub.

Conserva las ramas anteriores como respaldo.

Protege:

- Los seis protagonistas aprobados.
- Elara.
- Los atlas existentes.
- Las correcciones de locomoción.
- Los guardados.
- Las composiciones originales.
- Las composiciones instrumentales.
- Los ocho artefactos UX previos del propietario.
- Los avances del combate táctico.

No realices:

- Push directo a `main`.
- Merge con `main`.
- Force-push.
- Reset destructivo.
- Eliminación de ramas de respaldo.
- Publicación del Site.

---

# FASE 1 — CIERRE TÉCNICO ACOTADO DE LA OCTAVA INTERVENCIÓN

No realices un nuevo rediseño general del combate.

Corrige exclusivamente los defectos reproducibles identificados por el auditor externo.

## 1.1 COM-09: reloj de defensa activa

Audita:

- `dist/combat-systems.js`
- `dist/combat.js`
- `dist/chapter.js`
- `art/combat-lab.html`

La campaña utiliza `performance.now()` al preparar la defensa, pero `beginBlock()` no conserva explícitamente la propiedad `clock`.

Unifica el contrato temporal.

Diferencia:

- Tiempo transcurrido en milisegundos.
- Marca temporal absoluta.
- Reloj monotónico.
- Progreso normalizado.

No mezcles `Date.now()` con `performance.now()`.

Comprueba:

- Apertura de la ventana.
- Bloqueo fallido.
- Bloqueo normal.
- Bloqueo perfecto.
- Expiración.
- Pausa.
- Recuperación de pestaña.
- Prevención de pulsaciones repetidas.
- Consumo único de bonificaciones.
- Correspondencia entre amenaza y objetivo.
- Restauración de combate guardado.

La defensa experimental debe permanecer aislada de las reglas tradicionales hasta recibir aprobación.

## 1.2 COM-10: selector de arena

Reproduce la inconsistencia provocada por:

`state.experimentalArena || battle.s.experimentalArena`

Establece una única fuente de verdad.

Como decisión de diseño recomendada, permite seleccionar el modo de arena antes de iniciar un encuentro y conserva esa modalidad durante el combate.

No permitas cambiar las reglas:

- Durante una animación.
- Durante una amenaza anunciada.
- Durante una ventana de defensa.
- Durante la resolución de una habilidad.
- Durante el turno enemigo.

Si se mantiene una opción de comparación inmediata, utiliza partidas de práctica aisladas.

No alteres los guardados reales.

## 1.3 COM-11: persistencia de posiciones

Separa la inicialización de una arena nueva de la restauración de un combate existente.

Al recuperar una partida conserva:

- Posición de cada participante.
- Orden de iniciativa.
- Actor actual.
- Presupuesto de movimiento.
- Puntos de vida.
- Recursos.
- Habilidades aprendidas.
- Amenazas pendientes.
- Estados alterados.
- Enfriamientos.
- Contratos de técnicas.
- Modo de arena.
- Progreso del encuentro.
- Resultado.

No reinicialices las posiciones durante la carga.

Comprueba también la migración de partidas antiguas.

## 1.4 Validaciones adicionales

Revisa:

- Correspondencia entre posición lógica y visual.
- Dirección de movimiento.
- Alcance.
- Ocupación.
- Movimiento de Elara.
- Actores autorizados para técnicas.
- Objetivos reales de amenazas.
- Duración de telaraña.
- Contramedidas de esporas.
- Trayectoria de embestida.
- Reglas tradicionales y experimentales.
- Compatibilidad con el encuentro final.

Corrige únicamente defectos confirmados.

No agregues nuevas mecánicas de combate durante esta fase.

---

# FASE 2 — AUDITORÍA DE LAS FUENTES NARRATIVAS ORIGINALES

Consulta obligatoriamente los documentos identificados en `docs/CONTINUIDAD.md`.

## Guion original

https://docs.google.com/document/d/1vl3B80VaJUUHUJt-UmWVYrgq5Nrg7rbGvcPrMKE68lI/edit

## Bestiario original

https://docs.google.com/document/d/1xeHq1GAqP45JTVcYzQp_SKiD9y42r6XfCCSm7vrle7Q/edit

Utiliza las versiones vigentes.

Registra:

- Fecha de consulta.
- Versión disponible.
- Fuente.
- Secciones analizadas.
- Limitaciones de acceso.

Si alguno de los documentos resulta inaccesible:

- Identifica cuál.
- Explica el motivo.
- Delimita qué conclusiones no pueden verificarse.
- Continúa con las áreas independientes.

No inventes acontecimientos, criaturas, motivaciones o reglas del mundo para compensar información faltante.

No modifiques los documentos originales sin autorización.

## 2.1 Análisis del guion

Identifica:

- Premisa central.
- Conflicto principal.
- Género.
- Tono.
- Temas narrativos.
- Contexto histórico.
- Motivaciones.
- Antagonistas.
- Acontecimientos fundamentales.
- Secretos.
- Revelaciones.
- Relaciones.
- Decisiones.
- Consecuencias.
- Clímax.
- Resolución.
- Epílogo.

Evalúa:

- Coherencia interna.
- Originalidad.
- Ritmo.
- Tensión narrativa.
- Desarrollo emocional.
- Motivación del jugador.
- Calidad de los conflictos.
- Profundidad de los personajes.
- Potencial de expansión.
- Capacidad para sostener una campaña de 30 horas.

Diferencia siempre el canon confirmado de las propuestas creativas.

---

# FASE 3 — AUDITORÍA DE LA HISTORIA IMPLEMENTADA

Inspecciona el contenido real del repositorio.

Localiza los módulos que contienen:

- Diálogos.
- Eventos.
- Flags.
- Misiones.
- Cinemáticas.
- NPC.
- Escenarios.
- Encuentros.
- Objetos narrativos.
- Recompensas.
- Decisiones.
- Finales.

Reconstruye el flujo completo desde la selección del protagonista hasta el epílogo.

Genera un mapa de progresión narrativa con acontecimientos, condiciones y dependencias.

## 3.1 Matriz de canon e implementación

Clasifica cada acontecimiento como:

- Implementado completamente.
- Implementado parcialmente.
- Implementado con diferencias.
- Pendiente.
- Contradictorio.
- No verificable.

Incluye referencias a los archivos y funciones correspondientes.

## 3.2 Problemas narrativos

Identifica:

- Diálogos repetitivos.
- Bloqueos de progresión.
- NPC sin función.
- Misiones sin consecuencias.
- Revelaciones prematuras.
- Acontecimientos insuficientemente desarrollados.
- Transiciones abruptas.
- Objetivos poco comprensibles.
- Falta de motivación.
- Inconsistencias entre narrativa y combate.
- Escenarios desaprovechados.
- Decisiones aparentes sin consecuencias reales.

No reescribas automáticamente el guion.

Genera:

- `docs/narrative/NARRATIVE-AUDIT.md`
- `docs/narrative/CANON-IMPLEMENTATION-MATRIX.md`
- `docs/narrative/NARRATIVE-FLOW.md`

---

# FASE 4 — AUDITORÍA DE DURACIÓN Y BRECHA RESPECTO DE LAS 30 HORAS

Determina cuánto contenido principal existe realmente en la versión actual.

Evalúa:

- Cantidad de acontecimientos principales.
- Cantidad de misiones obligatorias.
- Cantidad de escenarios.
- Duración de recorridos.
- Duración de diálogos.
- Duración de combates.
- Duración de cinemáticas.
- Duración de puzles.
- Tiempo de gestión de equipamiento.
- Duración por capítulo.
- Duración total estimada.

Diferencia:

1. Duración medida mediante partida real.
2. Duración estimada mediante análisis de código.
3. Duración estimada de contenido todavía no implementado.
4. Duración desconocida.

No declares una duración actual sin evidencia suficiente.

## 4.1 Brecha de contenido

Calcula la diferencia entre la duración existente verificable y la meta de 30 horas.

Identifica qué parte puede alcanzarse mediante:

- Desarrollo de acontecimientos existentes.
- Ampliación de personajes.
- Nuevos conflictos.
- Exploración.
- Investigación.
- Puzles.
- Nuevos encuentros.
- Nuevas regiones.
- Misiones principales adicionales.
- Cinemáticas.
- Decisiones.

No confundas tiempo de desarrollo con tiempo de juego.

Genera:

`docs/production/CURRENT-CAMPAIGN-SCOPE-AUDIT.md`

---

# FASE 5 — PRESUPUESTO NARRATIVO DE 30 HORAS

Utiliza inicialmente la siguiente distribución.

| Segmento | Duración principal objetivo |
|---|---:|
| Prólogo | 1 hora |
| Valdara | 4 horas |
| Bosque de los Susurros | 5 horas |
| Monasterio | 5 horas |
| Paso de montaña | 4 horas |
| Umbral | 5 horas |
| Capítulo final | 5 horas |
| Epílogo | 1 hora |
| **Total** | **30 horas** |

Esta distribución es provisional.

Modifícala cuando el análisis del canon, el ritmo narrativo y las necesidades jugables justifiquen una estructura superior.

La duración total objetivo debe mantenerse aproximadamente en 30 horas.

## 5.1 Distribución orientativa de actividades

| Actividad | Proporción | Duración aproximada |
|---|---:|---:|
| Exploración y descubrimiento | 30 % | 9 horas |
| Combates y jefes | 25 % | 7,5 horas |
| Historia, diálogos y decisiones | 25 % | 7,5 horas |
| Puzles e investigación | 10 % | 3 horas |
| Progresión y equipamiento | 10 % | 3 horas |

No apliques estos porcentajes rígidamente a todos los capítulos.

Cada segmento debe tener su propia identidad y ritmo.

Evita contabilizar simultáneamente una misma actividad en dos categorías.

## 5.2 Prohibición de contenido de relleno

No utilices como mecanismos para alcanzar las 30 horas:

- Incremento artificial de puntos de vida.
- Combates repetitivos.
- Farmeo obligatorio.
- Recorridos excesivamente largos.
- Misiones idénticas.
- Diálogos redundantes.
- Esperas artificiales.
- Recolección sin significado.
- Bloqueos arbitrarios.
- Cinemáticas innecesariamente extensas.
- Repetición obligatoria de acontecimientos.
- Dificultad diseñada únicamente para prolongar la partida.

Cada misión principal debe justificar su existencia mediante narrativa, exploración, progresión, descubrimiento o decisiones jugables.

Genera:

- `docs/production/CAMPAIGN-30H-DESIGN.md`
- `docs/production/CHAPTER-DURATION-BUDGET.md`

---

# FASE 6 — BIBLIA NARRATIVA DEL VIDEOJUEGO

Crea una biblia narrativa fundamentada en el canon confirmado.

Archivo:

`docs/narrative/STORY-BIBLE.md`

Incluye:

- Descripción del mundo.
- Historia.
- Cronología.
- Geografía.
- Regiones.
- Asentamientos.
- Facciones.
- Reglas de magia.
- Conflictos.
- Personajes.
- Criaturas.
- Objetos narrativos.
- Simbolismo.
- Terminología.
- Religiones o creencias, cuando formen parte del canon.
- Misterios.
- Acontecimientos fundamentales.
- Revelaciones.
- Desenlaces.

Clasifica cada elemento como:

- CANON CONFIRMADO.
- IMPLEMENTADO.
- PROPUESTA.
- DESCONOCIDO.
- CONTRADICCIÓN PENDIENTE.

No conviertas propuestas en hechos canónicos.

La expansión de la historia hasta alcanzar 30 horas debe construirse sobre esta biblia.

---

# FASE 7 — IDENTIDAD Y EVOLUCIÓN DE PERSONAJES

Audita individualmente:

- Cael.
- Eiren.
- Soren.
- Kaira.
- Vesper.
- Nimra.
- Elara.
- Antagonistas.
- NPC relevantes.

Para cada personaje define:

- Identidad.
- Personalidad.
- Motivación.
- Miedos.
- Conflictos internos.
- Forma de hablar.
- Relaciones.
- Historia.
- Habilidades.
- Función narrativa.
- Evolución emocional.
- Participación en decisiones.
- Presencia durante cada capítulo.
- Consecuencias de sus acciones.

## 7.1 Diferenciación narrativa de protagonistas

Determina si seleccionar un protagonista cambia realmente la experiencia narrativa o únicamente las estadísticas y el aspecto visual.

Evalúa:

- Diálogos exclusivos.
- Reacciones particulares.
- Conocimientos propios.
- Habilidades narrativas.
- Resoluciones alternativas.
- Interacciones específicas.
- Relaciones con NPC.
- Relación con Elara.
- Misiones personales.
- Motivos musicales.

No diseñes automáticamente seis campañas completamente independientes.

La meta es conseguir diferencias significativas dentro de una estructura principal compartida y sostenible.

## 7.2 Evolución durante las 30 horas

Planifica los arcos de los personajes considerando:

- Introducción.
- Desarrollo.
- Conflictos.
- Revelaciones.
- Transformación.
- Decisiones.
- Clímax.
- Resolución.

Genera:

- `docs/narrative/CHARACTER-BIBLE.md`
- `docs/narrative/CHARACTER-ARC-MATRIX.md`

---

# FASE 8 — EXPANSIÓN NARRATIVA CONTROLADA

Si el guion actual resulta insuficiente para sostener 30 horas de campaña interesante, identifica oportunidades de expansión.

Considera:

- Nuevos arcos narrativos.
- Conflictos locales vinculados a la historia principal.
- Asentamientos.
- Regiones.
- Ruinas.
- Mazmorras.
- Investigación.
- Misterios.
- Personajes secundarios.
- Relaciones.
- Puzles.
- Encuentros significativos.
- Jefes.
- Decisiones.
- Consecuencias.
- Cinemáticas.

Para cada expansión propuesta registra:

- Justificación narrativa.
- Compatibilidad con el canon.
- Duración estimada.
- Función jugable.
- Personajes involucrados.
- Recursos necesarios.
- Dependencias.
- Riesgos.
- Prioridad.

No introduzcas regiones o acontecimientos únicamente para aumentar la duración.

Clasifica las expansiones según su contribución a:

- Historia.
- Exploración.
- Combate.
- Desarrollo de personajes.
- Progresión.
- Construcción del mundo.

Las propuestas de expansión requieren aprobación del propietario antes de convertirse en canon.

---

# FASE 9 — CATÁLOGO MAESTRO DE MISIONES

Diseña un catálogo completo de las misiones previstas.

## 9.1 Misiones principales

Como referencia inicial, considera entre 40 y 50 misiones principales.

La cantidad definitiva debe surgir del análisis narrativo.

Para cada misión registra:

- Identificador único.
- Capítulo.
- Nombre provisional.
- Objetivo narrativo.
- Objetivo jugable.
- Prerrequisitos.
- Personajes participantes.
- Escenarios.
- Inicio.
- Acontecimientos.
- Objetivos intermedios.
- Combates.
- Puzles.
- Decisiones.
- Consecuencias.
- Recompensas.
- Recursos artísticos.
- Recursos musicales.
- Duración estimada.
- Dependencias.
- Condición de finalización.
- Criterios de aceptación.
- Estado de producción.

Identifica el camino crítico de la campaña.

No sumes las duraciones de rutas mutuamente excluyentes como si fueran obligatorias en una misma partida.

## 9.2 Misiones secundarias

Como referencia inicial, considera entre 30 y 45 misiones secundarias.

Deben aportar:

- Historias adicionales.
- Desarrollo de NPC.
- Construcción del mundo.
- Exploración.
- Recompensas.
- Equipamiento.
- Relaciones.
- Secretos.

No deben ser necesarias para completar la campaña principal.

Evita misiones de recolección repetitivas sin significado narrativo.

## 9.3 Contenido opcional

Planifica:

- Mazmorras opcionales.
- Jefes especiales.
- Tesoros.
- Secretos.
- Lugares ocultos.
- Historias ambientales.
- Encuentros excepcionales.
- Desafíos tácticos.

Diferencia claramente:

- Obligatorio.
- Opcional.
- Completista.

Genera:

- `docs/production/MAIN-QUEST-CATALOG.md`
- `docs/production/SIDE-QUEST-CATALOG.md`
- `docs/production/OPTIONAL-CONTENT-CATALOG.md`
- `docs/production/QUEST-DEPENDENCY-MAP.md`

---

# FASE 10 — DECISIONES Y CONSECUENCIAS

Audita las decisiones existentes.

Determina cuáles tienen consecuencias reales y cuáles solamente cambian un diálogo.

Diseña un sistema controlado de decisiones que pueda afectar:

- Relaciones.
- Información disponible.
- Recompensas.
- Accesos.
- Reacciones de NPC.
- Resoluciones alternativas.
- Ayuda de aliados.
- Misiones posteriores.
- Desenlaces.

Evita decisiones falsas.

No generes cientos de ramificaciones que resulten imposibles de mantener.

Prioriza decisiones significativas con consecuencias claras y sostenibles.

Diseña contratos de persistencia compatibles con los guardados existentes.

No implementes consecuencias permanentes sin aprobación del propietario.

Genera:

`docs/narrative/CHOICES-AND-CONSEQUENCES.md`

---

# FASE 11 — AUDITORÍA DEL BESTIARIO

Contrasta el bestiario original con las criaturas actualmente implementadas.

Para cada criatura registra:

- Identificador.
- Nombre.
- Origen.
- Hábitat.
- Función narrativa.
- Apariencia.
- Comportamiento.
- Habilidades.
- Debilidades.
- Resistencias.
- Estados alterados.
- Amenazas anunciadas.
- Contramedidas.
- Encuentros asociados.
- Recompensas.
- Recursos gráficos.
- Animaciones.
- Sonido.

Identifica enemigos que solamente se diferencian mediante estadísticas.

Conserva los tres comportamientos experimentales existentes:

- Esporas.
- Telaraña.
- Embestida.

Planifica nuevos comportamientos según las necesidades de cada capítulo.

No produzcas enemigos masivamente antes de determinar su función.

Como referencia de alcance global, evalúa:

- 30–45 enemigos diferenciados.
- 12–18 jefes y minijefes.

Estas cantidades no constituyen cuotas obligatorias.

Cada enemigo debe aportar identidad, variedad táctica o significado narrativo.

Genera:

`docs/narrative/BESTIARY-CANON-MATRIX.md`

---

# FASE 12 — CURVA DE PROGRESIÓN RPG

Diseña la progresión completa durante las 30 horas.

Evalúa:

- Nivel inicial.
- Nivel máximo previsto.
- Experiencia.
- Atributos.
- Habilidades.
- Equipamiento.
- Recursos.
- Economía.
- Consumibles.
- Dificultad.
- Técnicas combinadas.
- Evolución de Elara.
- Recompensas.
- Introducción de nuevas mecánicas.

## 12.1 Diferenciación de clases

Conserva y desarrolla las identidades existentes:

- Cael: protección y resistencia.
- Eiren: precisión y alcance.
- Soren: daño elemental.
- Kaira: potencia y riesgo.
- Vesper: aperturas y ataques furtivos.
- Nimra: control y manipulación arcana.
- Elara: apoyo y sinergias.

Contrasta estas identidades con el canon antes de ampliarlas.

La progresión debe proporcionar nuevas decisiones, no solamente incrementos numéricos.

## 12.2 Equipamiento e inventario

Evalúa el sistema existente tomando como referencia la satisfacción de progresión de Diablo II.

Planifica:

- Armas.
- Armaduras.
- Accesorios.
- Consumibles.
- Objetos narrativos.
- Rarezas.
- Bonificaciones.
- Equipamiento especializado.
- Recompensas de jefes.
- Tesoros.

Evita introducir objetos redundantes.

Como referencias globales de producción, evalúa:

- 120–180 objetos y equipamientos.
- 36–48 técnicas individuales.
- 12–18 técnicas combinadas.

No consideres estas cifras obligatorias.

## 12.3 Progresión sin farmeo

La campaña principal debe proporcionar por sí misma:

- Experiencia suficiente.
- Equipamiento adecuado.
- Recursos.
- Acceso a habilidades esenciales.
- Oportunidades de recuperación.

Las misiones secundarias pueden ofrecer ventajas adicionales, pero no constituir requisitos ocultos.

Genera:

- `docs/production/PROGRESSION-CURVE.md`
- `docs/production/ITEMIZATION-ROADMAP.md`
- `docs/production/ECONOMY-DESIGN.md`

---

# FASE 13 — PLAN MAESTRO DE CAPÍTULOS

Diseña la estructura global de producción.

Utiliza como referencia inicial:

1. Prólogo.
2. Valdara.
3. Bosque de los Susurros.
4. Monasterio.
5. Paso de montaña.
6. Umbral.
7. Capítulo final.
8. Epílogo.

Si el guion requiere una estructura diferente para sostener 30 horas interesantes, propone una alternativa justificada.

## Para cada capítulo define:

### A. Narrativa

- Objetivo dramático.
- Acontecimientos.
- Personajes.
- Conflictos.
- Revelaciones.
- Decisiones.
- Consecuencias.
- Transiciones.

### B. Exploración

- Mapas.
- Escenarios.
- Rutas.
- Entradas.
- Interiores.
- Interacciones.
- Secretos.
- Descubrimientos.
- Puzles.

### C. Combate

- Encuentros.
- Enemigos.
- Jefes.
- Mecánicas introducidas.
- Curva de dificultad.
- Recompensas.

### D. Progresión

- Equipamiento.
- Habilidades.
- Objetos.
- Experiencia.
- Recursos.
- Economía.
- Recompensas narrativas.

### E. Arte

- Escenarios.
- Personajes.
- NPC.
- Criaturas.
- Objetos.
- Animaciones.
- Cinemáticas.
- Interfaces.

### F. Audio

- Música de exploración.
- Música narrativa.
- Música de combate.
- Música de jefes.
- Motivos de personajes.
- Ambientes.
- Efectos sonoros.

### G. Duración

- Tiempo principal previsto.
- Tiempo opcional.
- Tiempo medido.
- Diferencia respecto del objetivo.
- Riesgos de repetición.

### H. Producción

- Dependencias.
- Prioridades.
- Recursos necesarios.
- Criterios de aceptación.
- Aprobaciones.

Genera:

- `docs/production/MASTER-PRODUCTION-ROADMAP.md`
- `docs/production/CONTENT-SCOPE-MATRIX.md`

---

# FASE 14 — PRÓLOGO Y VALDARA COMO VERTICAL SLICE

Valdara será el primer segmento utilizado para establecer la calidad definitiva del videojuego.

No debe limitarse a una ciudad introductoria recorrida durante unos minutos.

La duración principal prevista del prólogo y Valdara es de aproximadamente cinco horas en conjunto.

Sin embargo, su producción debe comenzar mediante una sección representativa de entre 45 y 90 minutos, suficientemente pulida para establecer el estándar del resto del juego.

## 14.1 Auditoría de Valdara

Analiza:

- Llegada del protagonista.
- Presentación del mundo.
- Encuentro con Elara.
- Objetivo inicial.
- NPC existentes.
- Edificios.
- Accesos.
- Interiores.
- Objetos.
- Misiones.
- Secretos.
- Exploración.
- Combates.
- Tutoriales.
- Recompensas.
- Transición al Bosque de los Susurros.

## 14.2 Experiencia inicial

Determina si un jugador que desconoce Cenizas del Umbral comprende:

- Quién es.
- Dónde está.
- Qué ocurre.
- Qué puede hacer.
- Qué necesita conseguir.
- Por qué debería continuar.

Evita:

- Exposición excesiva.
- Tutoriales extensos.
- Diálogos redundantes.
- Menús innecesarios.
- Introducción simultánea de demasiadas mecánicas.

## 14.3 Aprendizaje progresivo

Planifica la introducción de:

- Movimiento.
- Interacción.
- Exploración.
- Inventario.
- Equipamiento.
- Dados.
- Combate.
- Habilidades.
- Defensa activa.
- Elara.
- Técnicas combinadas.
- Decisiones.
- Recompensas.

Cada mecánica debe introducirse cuando exista una razón narrativa y jugable.

## 14.4 Diseño integral de Valdara

Propón:

- Flujo escena por escena.
- Mapas.
- Edificios.
- NPC.
- Conflictos.
- Misiones principales.
- Misiones secundarias.
- Secretos.
- Encuentros.
- Jefes o minijefes, si corresponde.
- Puzles.
- Recompensas.
- Cinemáticas.
- Arte necesario.
- Música necesaria.
- Ambientes.
- Efectos sonoros.
- Dependencias.

## 14.5 Vertical slice inicial

Selecciona una secuencia de 45–90 minutos que incluya una muestra representativa de:

- Narrativa.
- Exploración.
- NPC.
- Decisiones.
- Combate.
- Recompensas.
- Equipamiento.
- Animaciones.
- Música.
- Cinemáticas.
- Guardado y carga.

Define el orden de implementación para la décima intervención.

No reconstruyas completamente Valdara durante esta novena intervención.

Primero entrega un diseño coherente con el canon y suficientemente detallado para iniciar la producción efectiva.

Genera:

- `docs/production/PROLOGUE-DESIGN.md`
- `docs/production/VALDARA-VERTICAL-SLICE.md`
- `docs/production/VALDARA-CONTENT-BACKLOG.md`

---

# FASE 15 — DIRECCIÓN ARTÍSTICA GLOBAL

Audita la coherencia visual entre:

- Protagonistas.
- Elara.
- NPC.
- Enemigos.
- Escenarios.
- Objetos.
- Efectos.
- Interfaces.

Define una guía visual común.

Incluye:

- Perspectiva.
- Escala.
- Proporciones.
- Anatomía.
- Iluminación.
- Paleta.
- Nivel de detalle.
- Sombras.
- Profundidad.
- Transparencia.
- Pivotes.
- Dimensiones.
- Atlas.
- Animaciones.
- Efectos mágicos.

## 15.1 Animaciones pendientes

Conserva las hojas aprobadas.

Prioriza las poses físicas necesarias para los próximos capítulos:

- Carrera.
- Esquiva.
- Retroceso.
- Defensa.
- Herido.
- Crítico.
- Caída.
- Uso de objetos.
- Celebración.
- Técnicas combinadas.

No intentes sustituir arte faltante mediante deformaciones de imágenes estáticas.

Genera encargos específicos por personaje.

## 15.2 Identidad de NPC

Evita NPC visualmente idénticos.

Cada personaje relevante debe presentar elementos reconocibles:

- Silueta.
- Vestimenta.
- Paleta.
- Equipamiento.
- Accesorios.
- Postura.
- Expresión.

No generes recursos masivos antes de definir su función narrativa.

## 15.3 Alcance artístico orientativo

Evalúa como referencias:

- 35–50 mapas y escenarios explorables.
- 60–90 NPC diferenciados.
- 30–45 enemigos.
- 12–18 jefes y minijefes.
- 20–30 cinemáticas narrativas.

Determina el alcance necesario para sostener una campaña de calidad.

No conviertas las cifras en obligaciones artificiales.

Genera:

- `docs/production/ART-DIRECTION-BIBLE.md`
- `docs/production/ASSET-BACKLOG.md`
- `docs/production/ANIMATION-PRODUCTION-PLAN.md`

---

# FASE 16 — PLAN MAESTRO MUSICAL

La dirección musical acordada es fantasía medieval cinematográfica, con composiciones originales e instrumentos acústicos muestreados.

No se acepta sustituir la producción orquestal mediante síntesis matemática simple como método principal.

## 16.1 Estado actual

Existen tres composiciones instrumentales muestreadas:

- Valdara.
- Combate normal.
- Monasterio.

Existen dos demostraciones sintéticas pendientes de reorquestación:

- Jefe.
- Victoria.

Las tres primeras cuentan con aprobación técnica de sus mezclas calibradas, pero no con aprobación artística definitiva.

## 16.2 Alcance musical

Utiliza aproximadamente 45 composiciones originales como referencia inicial.

Evalúa ampliar el catálogo hasta 60 composiciones si la duración de 30 horas y las necesidades narrativas lo justifican.

La cantidad debe surgir de las funciones musicales reales.

No produzcas canciones únicamente para alcanzar una cifra.

## 16.3 Motivos musicales

Diseña motivos apropiados para:

- Tema principal.
- Cenizas.
- Umbral.
- Elara.
- Protagonistas.
- Antagonistas.
- Memoria.
- Pérdida.
- Esperanza.
- Descubrimiento.
- Conflicto.
- Victoria.
- Desenlace.

Utiliza motivos compatibles con el canon.

Planifica variaciones a medida que avanza la historia.

La música debe evolucionar junto con los personajes y acontecimientos.

## 16.4 Catálogo musical

Para cada composición registra:

- Identificador.
- Título provisional.
- Capítulo.
- Escena.
- Función narrativa.
- Emoción.
- Duración.
- Instrumentación.
- Motivo asociado.
- Variaciones.
- Transiciones.
- Reproducción en bucle o única.
- Prioridad.
- Dependencias.
- Estado.
- Licencia.
- Fuentes.
- Criterios de aceptación.

## 16.5 Categorías musicales

Considera:

- Menú principal.
- Introducción.
- Temas de protagonistas.
- Tema de Elara.
- Ciudades.
- Asentamientos.
- Naturaleza.
- Exploración.
- Mazmorras.
- Investigación.
- Misterio.
- Combates.
- Jefes.
- Victoria.
- Derrota.
- Escenas emotivas.
- Revelaciones.
- Finales.
- Epílogo.
- Créditos.

Genera:

- `docs/production/MUSIC-BIBLE.md`
- `docs/production/SOUNDTRACK-CATALOG.md`
- `docs/production/AUDIO-PRODUCTION-ROADMAP.md`

---

# FASE 17 — PRODUCCIÓN MUSICAL PENDIENTE

No confundas documentar un pipeline con producir archivos reales.

La octava intervención conservó el script:

`scripts/compose-orchestral-demos.cjs`

Sin embargo, dicho script contiene las composiciones de Valdara, combate y monasterio, pero no los nuevos temas instrumentales de jefe y victoria.

## 17.1 Recuperación del pipeline

Utiliza el sistema de producción previamente implementado:

- MIDI original.
- FluidSynth.
- SoundFont instrumental muestreado.
- Licencias verificadas.
- Renderizado offline.
- Mezcla.
- Exportación.
- Métricas.

Recupera, cuando se encuentren disponibles:

- FluidSynth precompilado.
- FluidR3Mono GM SF3.
- Fuentes musicales.
- Scripts.
- Configuración.
- Herramientas de las ramas anteriores.

Evalúa bibliotecas orquestales especializadas cuando resulten accesibles, compatibles y debidamente licenciadas.

No incorpores bancos instrumentales innecesarios al repositorio.

## 17.2 Tema de jefe

Produce una composición instrumental original de aproximadamente 2–3 minutos.

Características:

- Cuerdas graves.
- Metales.
- Percusión orquestal.
- Desarrollo temático.
- Contrastes dinámicos.
- Tensión progresiva.
- Sensación cinematográfica.
- Identidad musical propia.

No debe ser simplemente una versión más rápida o fuerte de la música de combate normal.

## 17.3 Tema de victoria

Produce un motivo instrumental de aproximadamente 8–15 segundos.

Características:

- Resolución armónica.
- Sensación de recompensa.
- Identidad reconocible.
- Transición natural a exploración.

Debe reproducirse una vez, no indefinidamente.

## 17.4 Entregables musicales

Entrega:

- Archivos MIDI propios.
- Fuentes de composición.
- MP3.
- OGG.
- Masters WAV.
- Stems, cuando resulte viable.
- Métricas de sonoridad.
- Picos verdaderos.
- Licencias.
- Configuración reproducible.
- Comparación con las demos sintéticas anteriores.

Actualiza la página de audición.

Mantén los recursos nuevos fuera de la música de producción hasta recibir aprobación.

Conserva los masters y stems mediante respaldo externo autorizado o Git LFS cuando corresponda.

No elimines fuentes originales para reducir el tamaño del repositorio.

Si existe un bloqueo ambiental:

- Registra comandos ejecutados.
- Registra errores exactos.
- Identifica recursos faltantes.
- Entrega las composiciones MIDI y archivos preparatorios que sea posible producir.

No declares generado un render inexistente.

---

# FASE 18 — DISEÑO DE TELEMETRÍA Y MEDICIÓN DE DURACIÓN

Diseña un sistema local de medición de tiempo de juego.

Debe respetar la privacidad del jugador.

No requiere servicios externos ni recopilación de información personal.

## 18.1 Métricas

Planifica el registro de:

- Tiempo activo.
- Tiempo por misión.
- Tiempo por capítulo.
- Exploración.
- Combates.
- Diálogos.
- Cinemáticas.
- Puzles.
- Inventario.
- Equipamiento.
- Derrotas.
- Reintentos.
- Pausas.
- Inactividad.
- Guardado.
- Carga.

Diferencia:

- Tiempo principal obligatorio.
- Tiempo opcional.
- Tiempo de repetición.
- Tiempo de inactividad.

No contabilices pestañas abandonadas ni pausas prolongadas.

Registra los reintentos por derrota, pero no los presentes como contenido narrativo adicional.

## 18.2 Perfiles de jugadores

Planifica pruebas con:

- Principiantes en RPG.
- Jugadores habituales de RPG.
- Jugadores experimentados.

Considera los seis protagonistas.

Diferencia estilos de juego y preferencias de combate.

## 18.3 Criterio de duración

La meta provisional será:

- Mediana aproximada: 30 horas.
- Rango orientativo: 27–33 horas.

Debe corresponder a primeras partidas siguiendo las misiones principales.

Las pruebas automatizadas pueden validar rutas y dependencias, pero no sustituyen las pruebas humanas de duración, ritmo y diversión.

No declares alcanzadas las 30 horas sin evidencia de partidas completas.

Genera:

`docs/production/PLAYTIME-VALIDATION-PLAN.md`

---

# FASE 19 — PRUEBAS DE PROGRESIÓN Y JUGABILIDAD

Ejecuta una revisión de la campaña actual.

Comprueba, cuando el entorno lo permita:

- Inicio.
- Selección de protagonista.
- Prólogo.
- Valdara.
- Encuentro con Elara.
- Exploración.
- NPC.
- Misiones.
- Combates.
- Bosque.
- Monasterio.
- Paso de montaña.
- Umbral.
- Capítulo final.
- Epílogo.
- Guardado.
- Carga.

Diferencia:

1. Partidas iniciadas desde el comienzo.
2. Pruebas mediante estados preparados.
3. Pruebas unitarias.
4. Pruebas automatizadas E2E.
5. Simulaciones de combate.
6. Validaciones manuales.

No presentes un salto directo a un encuentro mediante fixtures como una partida completa.

## 19.1 Validación de combate

Registra explícitamente:

- Encuentro.
- Protagonista.
- Arena utilizada.
- Participación de Elara.
- Habilidades utilizadas.
- Técnicas combinadas.
- Posicionamiento.
- Defensa fallida.
- Defensa normal.
- Defensa perfecta.
- Amenazas enemigas.
- Victoria.
- Derrota.
- Retorno a exploración.

No utilices una cantidad fija de pasos como prueba suficiente de finalización.

## 19.2 Corrección de bloqueos

Corrige únicamente bloqueos reproducibles que impidan la auditoría.

No alteres la historia para resolver defectos de programación.

No modifiques el balance global sin justificación y aprobación.

Genera:

`docs/audits/CAMPAIGN-PROGRESSION-AUDIT.md`

---

# FASE 20 — DIMENSIONAMIENTO GLOBAL DEL PROYECTO

Evalúa las siguientes referencias de producción.

| Contenido | Magnitud orientativa |
|---|---:|
| Campaña principal | 30 horas |
| Experiencia completista | 50–60 horas |
| Segmentos narrativos | 8 |
| Misiones principales | 40–50 |
| Misiones secundarias | 30–45 |
| Mapas y escenarios | 35–50 |
| NPC diferenciados | 60–90 |
| Enemigos diferenciados | 30–45 |
| Jefes y minijefes | 12–18 |
| Composiciones musicales | 45–60 |
| Objetos y equipamiento | 120–180 |
| Técnicas individuales | 36–48 |
| Técnicas combinadas | 12–18 |
| Cinemáticas | 20–30 |

Estas cifras son hipótesis de planificación, no compromisos definitivos.

Determina si el contenido propuesto:

- Sostiene la duración objetivo.
- Aporta variedad.
- Es narrativamente coherente.
- Resulta técnicamente viable.
- Puede desarrollarse progresivamente.
- Evita una expansión descontrolada del proyecto.

Clasifica los recursos según:

- Indispensables.
- Recomendados.
- Opcionales.
- Prescindibles.

Estima dependencias y esfuerzo relativo.

No inventes plazos ni costes sin una base suficiente.

---

# FASE 21 — ROADMAP MAESTRO DE INTERVENCIONES

Propón una planificación progresiva tomando como referencia:

| Intervención | Objetivo |
|---|---|
| 1–5 | Fundamentos técnicos, locomoción y audio |
| 6–8 | Auditoría y evolución del combate |
| 9 | Auditoría narrativa y diseño de campaña de 30 horas |
| 10 | Arquitectura narrativa y producción del prólogo |
| 11–12 | Producción integral de Valdara |
| 13–14 | Bosque de los Susurros |
| 15–16 | Monasterio |
| 17–18 | Paso de montaña |
| 19–20 | Umbral |
| 21–22 | Capítulo final y epílogo |
| 23–24 | Misiones secundarias y contenido opcional |
| 25 | Balance global y progresión |
| 26 | Consolidación artística y musical |
| 27 | Auditoría integral de campaña |
| 28 | Optimización, correcciones y publicación |

La numeración es orientativa.

Adáptala según:

- Complejidad de cada capítulo.
- Resultados de las auditorías.
- Disponibilidad de arte.
- Disponibilidad musical.
- Dependencias técnicas.
- Pruebas.
- Aprobaciones.

No cierres capítulos artificialmente por cumplir una cantidad fija de intervenciones.

## 21.1 Control de avance

Para cada intervención futura registra:

- Horas principales planificadas.
- Horas principales implementadas.
- Horas verificadas mediante partidas.
- Contenido opcional implementado.
- Avance narrativo.
- Avance artístico.
- Avance musical.
- Avance técnico.
- Defectos pendientes.
- Aprobaciones.

No confundas horas diseñadas con horas efectivamente jugables.

---

# FASE 22 — RÚBRICA DE CALIDAD POR CAPÍTULO

Establece una rúbrica común de evaluación.

| Dimensión | Ponderación |
|---|---:|
| Jugabilidad | 20 % |
| Dirección artística | 15 % |
| Animaciones | 15 % |
| Narrativa | 15 % |
| Combate | 10 % |
| Calidad técnica | 10 % |
| UX/UI | 5 % |
| Rendimiento | 5 % |
| Música y sonido | 5 % |
| **Total** | **100 %** |

Utiliza una escala de 0–100 por dimensión.

Evalúa adicionalmente el cumplimiento de duración, sin permitir que una mayor duración compense una experiencia de baja calidad.

## 22.1 Clasificación de hallazgos

- P0: error crítico, pérdida de partidas o bloqueo de progresión.
- P1: defecto grave de experiencia o funcionalidad.
- P2: mejora relevante.
- P3: defecto menor o necesidad de pulido.
- P4: oportunidad de desarrollo futuro.

## 22.2 Condiciones de cierre

Un capítulo no deberá considerarse terminado mientras existan:

- Bloqueos de progresión.
- Pérdida de guardados.
- Contradicciones graves de canon.
- Recursos obligatorios ausentes.
- Defectos críticos de controles.
- Combates obligatorios inviables.
- Hallazgos P0 o P1 abiertos.

También deberá contar con:

- Historia aprobada.
- Misiones principales funcionales.
- NPC coherentes.
- Exploración.
- Animaciones.
- Combates.
- Recompensas.
- Música.
- Sonidos ambientales.
- Cinemáticas, cuando correspondan.
- Pruebas.
- Medición de duración.
- Aprobación artística.

No confundas pruebas automatizadas aprobadas con aprobación creativa.

---

# FASE 23 — CONTROL DE CALIDAD TÉCNICA

Mantén como referencia:

- Node: 95/95.
- Playwright: 56/56.
- ESLint: sin errores.

Añade pruebas específicas para:

- Defensa activa.
- Relojes temporales.
- Selección de arena.
- Restauración de posiciones.
- Guardados.
- Contratos de técnicas.
- Amenazas.
- Progresión narrativa.
- Integridad de recursos musicales.

Conserva los resultados anteriores como referencia histórica.

No elimines pruebas ni reduzcas exigencias para ocultar regresiones.

No reformatees masivamente archivos heredados ajenos a la intervención.

Valida:

- Escritorio.
- Viewports móviles horizontales.
- Viewports móviles verticales, cuando corresponda.
- Accesibilidad.
- Navegación mediante teclado.
- Controles táctiles.
- Movimiento reducido.

Diferencia emulación de navegador de pruebas en dispositivos físicos.

No declares rendimiento móvil físico sin haberlo medido.

---

# FASE 24 — RESPALDO OBLIGATORIO EN GITHUB

Mantén nuestra política permanente de control de versiones.

Repositorio:

https://github.com/BloodRage90/Cenizas-del-Umbral

Rama:

`feature/narrative-production-roadmap`

## 24.1 Registro documental

Guarda este prompt en:

`docs/prompts/2026-12-04-intervencion-09.md`

Actualiza:

- `docs/audits/`
- `docs/decisions/`
- `docs/narrative/`
- `docs/production/`
- `CHANGELOG.md`

Conserva las instrucciones completas de la intervención.

## 24.2 Commits

Realiza commits independientes y descriptivos por bloques funcionales:

1. Correcciones técnicas acotadas.
2. Auditoría narrativa.
3. Auditoría de duración.
4. Biblia narrativa.
5. Personajes y bestiario.
6. Catálogo de misiones.
7. Progresión RPG.
8. Plan maestro de campaña.
9. Diseño de prólogo y Valdara.
10. Dirección artística.
11. Dirección musical.
12. Producción musical.
13. Pruebas y evidencias.

Puedes reorganizar los commits para evitar fragmentación innecesaria, siempre que mantengas trazabilidad.

Respalda cada fase estable.

Verifica que los commits existan en GitHub.

## 24.3 Recursos

Incluye:

- Código.
- Documentación propia.
- Prompts.
- Pruebas.
- Scripts.
- Fuentes originales necesarias.
- MIDI propios.
- Música comprimida.
- Recursos artísticos autorizados.
- Manifiestos.
- Métricas.
- Decisiones.

No incluyas:

- Credenciales.
- Tokens.
- Dependencias regenerables.
- `node_modules`.
- Cachés.
- Temporales.
- Bancos instrumentales innecesarios.
- Binarios duplicados.
- Archivos privados no autorizados.

Los documentos originales externos deberán tratarse conforme a sus permisos de acceso y publicación.

No publiques información privada mediante el repositorio.

Conserva masters, stems y recursos pesados mediante un sistema de respaldo adecuado.

## 24.4 Restricciones

No realices:

- Force-push.
- Push directo a main.
- Merge con main.
- Publicación del Site.
- Eliminación de ramas anteriores.
- Reescritura destructiva del historial.

## 24.5 Informe de respaldo

Entrega:

- Rama local.
- Rama remota.
- Commit inicial.
- Commit final.
- Commits respaldados.
- Archivos modificados.
- Resultados de pruebas.
- Enlace a la rama.
- Enlace al commit final.
- Estado de sincronización.
- Pendientes de aprobación.

No declares respaldado un avance que no haya sido comprobado remotamente.

---

# 4. ENTREGABLES OBLIGATORIOS DE LA NOVENA INTERVENCIÓN

## A. Correcciones técnicas

1. COM-09: reloj de defensa activa.
2. COM-10: selección de arena.
3. COM-11: persistencia de posiciones.
4. Pruebas de regresión correspondientes.
5. Informe de resolución.

## B. Documentación narrativa

6. `NARRATIVE-AUDIT.md`
7. `CANON-IMPLEMENTATION-MATRIX.md`
8. `NARRATIVE-FLOW.md`
9. `STORY-BIBLE.md`
10. `CHARACTER-BIBLE.md`
11. `CHARACTER-ARC-MATRIX.md`
12. `CHOICES-AND-CONSEQUENCES.md`
13. `BESTIARY-CANON-MATRIX.md`

## C. Diseño de campaña de 30 horas

14. `CURRENT-CAMPAIGN-SCOPE-AUDIT.md`
15. `CAMPAIGN-30H-DESIGN.md`
16. `CHAPTER-DURATION-BUDGET.md`
17. `MAIN-QUEST-CATALOG.md`
18. `SIDE-QUEST-CATALOG.md`
19. `OPTIONAL-CONTENT-CATALOG.md`
20. `QUEST-DEPENDENCY-MAP.md`
21. `PROGRESSION-CURVE.md`
22. `ITEMIZATION-ROADMAP.md`
23. `ECONOMY-DESIGN.md`
24. `CONTENT-SCOPE-MATRIX.md`
25. `PLAYTIME-VALIDATION-PLAN.md`

## D. Planificación de producción

26. `MASTER-PRODUCTION-ROADMAP.md`
27. `PROLOGUE-DESIGN.md`
28. `VALDARA-VERTICAL-SLICE.md`
29. `VALDARA-CONTENT-BACKLOG.md`
30. Rúbrica de calidad por capítulo.
31. Matriz de dependencias.
32. Plan de intervenciones futuras.

## E. Dirección artística

33. `ART-DIRECTION-BIBLE.md`
34. `ASSET-BACKLOG.md`
35. `ANIMATION-PRODUCTION-PLAN.md`
36. Prompts específicos de arte prioritario.

## F. Música

37. `MUSIC-BIBLE.md`
38. `SOUNDTRACK-CATALOG.md`
39. `AUDIO-PRODUCTION-ROADMAP.md`
40. Tema de jefe instrumental muestreado.
41. Tema de victoria instrumental muestreado.
42. Archivos MIDI.
43. Fuentes reproducibles.
44. Métricas.
45. Licencias.
46. Audición comparativa actualizada.

## G. Validación

47. Auditoría de progresión.
48. Resultados de pruebas.
49. Hallazgos priorizados.
50. Manifiesto de evidencias.
51. CHANGELOG actualizado.
52. Rama respaldada en GitHub.
53. Commit final remoto verificado.

Los documentos pueden consolidarse cuando resulte más eficiente, siempre que se conserve íntegramente su contenido, trazabilidad y facilidad de revisión.

---

# 5. CRITERIOS DE ACEPTACIÓN

La novena intervención se considerará satisfactoria cuando:

- Los defectos COM-09, COM-10 y COM-11 estén corregidos y probados.
- Se haya auditado el guion original o documentado con precisión cualquier limitación de acceso.
- Se haya auditado el bestiario.
- Exista una matriz verificable del canon frente a la implementación.
- Exista un diseño coherente de campaña principal de 30 horas.
- Se hayan identificado las brechas de contenido.
- Exista un catálogo de misiones principales.
- Se diferencie contenido obligatorio y opcional.
- Exista un presupuesto de duración por capítulo.
- Se haya diseñado una progresión viable sin farmeo.
- Exista una dirección artística común.
- Exista un catálogo musical asociado a la historia.
- Los temas de jefe y victoria se hayan producido mediante instrumentos muestreados, o se identifique explícitamente el bloqueo que impide completar su renderizado.
- Se haya preparado un diseño completo del prólogo y Valdara.
- La décima intervención pueda comenzar la producción efectiva del contenido.
- Los guardados permanezcan protegidos.
- No existan regresiones graves.
- Los avances estén respaldados en GitHub.

La novena intervención no exige que las 30 horas estén ya implementadas.

Exige que su diseño, alcance, dependencias, producción y método de validación queden suficientemente establecidos para comenzar su construcción progresiva.

---

# 6. RESTRICCIONES NO NEGOCIABLES

- No cambiar el canon sin autorización.
- No inventar el contenido de documentos inaccesibles.
- No copiar historias, personajes, arte ni melodías protegidas.
- No modificar las identidades aprobadas.
- No borrar partidas.
- No perder avances anteriores.
- No sustituir arte definitivo sin aprobación.
- No sustituir música de producción sin aprobación.
- No convertir reglas experimentales en definitivas sin autorización.
- No reescribir innecesariamente el combate.
- No agregar sistemas redundantes.
- No introducir contenido de relleno.
- No aumentar artificialmente la duración.
- No obligar a farmear.
- No sacrificar calidad para alcanzar cantidades.
- No inventar pruebas ni resultados.
- No incorporar recursos sin licencia.
- No modificar los ocho artefactos UX del propietario.
- No modificar main.
- No publicar el Site.
- No realizar force-push.

---

# 7. PUNTOS DE APROBACIÓN DEL PROPIETARIO

Solicita aprobación antes de:

1. Modificar el canon.
2. Incorporar nuevos acontecimientos principales.
3. Añadir regiones fundamentales.
4. Cambiar la identidad de protagonistas.
5. Convertir técnicas experimentales en canónicas.
6. Sustituir la arena de combate publicada.
7. Aplicar balance definitivo.
8. Incorporar arte definitivo.
9. Reemplazar música de producción.
10. Aprobar el plan maestro narrativo.
11. Aprobar el diseño definitivo de Valdara.
12. Fusionar con main.
13. Publicar.

Las recomendaciones del auditor no constituyen automáticamente autorización del propietario.

---

# 8. FORMATO DEL INFORME FINAL

Entrega un informe estructurado que contenga:

## A. Resumen ejecutivo

- Objetivos.
- Resultados.
- Hallazgos principales.
- Decisiones pendientes.

## B. Estado técnico

- Correcciones.
- Pruebas.
- Regresiones.
- Limitaciones.

## C. Estado narrativo

- Canon confirmado.
- Historia implementada.
- Contenido pendiente.
- Contradicciones.
- Oportunidades.

## D. Estado de la campaña de 30 horas

- Duración existente medida.
- Duración existente estimada.
- Duración diseñada.
- Duración pendiente.
- Distribución por capítulo.
- Catálogo de misiones.
- Dependencias.

## E. Estado artístico

- Recursos existentes.
- Recursos aprobados.
- Recursos pendientes.
- Prioridades.

## F. Estado musical

- Composiciones existentes.
- Nuevas composiciones.
- Calidad técnica.
- Pipeline.
- Licencias.
- Aprobación artística.

## G. Próxima intervención

- Objetivos.
- Alcance.
- Dependencias.
- Criterios de aceptación.
- Contenido que comenzará a producirse.

## H. GitHub

- Rama.
- Commits.
- Enlaces.
- Sincronización.
- Estado de main.

Clasifica cada requisito como:

- Cumplido y verificado.
- Implementado parcialmente.
- Diseñado, pendiente de implementación.
- Pendiente de aprobación.
- Bloqueado.
- No ejecutado.

---

# 9. INSTRUCCIÓN FINAL DEL DIRECTOR TÉCNICO

Esta intervención marca el inicio de la producción integral de Cenizas del Umbral como un RPG de aproximadamente 30 horas de campaña principal.

No queremos un juego que tarde 30 horas en terminarse por repetición, dificultad artificial, desplazamientos innecesarios o diálogos redundantes.

Queremos 30 horas de aventura significativa, con:

- Una historia memorable.
- Personajes con identidad.
- Exploración gratificante.
- Decisiones relevantes.
- Combates entretenidos.
- Progresión satisfactoria.
- Recompensas interesantes.
- Escenarios diferenciados.
- Animaciones naturales.
- Cinemáticas expresivas.
- Música original cinematográfica.
- Una dirección artística coherente.

No permanezcas indefinidamente construyendo laboratorios de prueba.

Los fundamentos técnicos existen para permitir la creación del videojuego.

La historia, la música, el arte, los enemigos, las animaciones y las mecánicas deberán desarrollarse conjuntamente a medida que avancemos por los capítulos.

Planifica la campaña completa, pero ejecuta su producción progresivamente.

El siguiente gran objetivo será comenzar a construir una sección de 45–90 minutos del prólogo y Valdara con calidad cercana a la definitiva, para posteriormente ampliar ambos segmentos hasta alcanzar su duración proyectada.

Utiliza dicha sección como estándar de producción para todo Cenizas del Umbral.

Prioriza calidad sobre cantidad, coherencia sobre complejidad y experiencia del jugador sobre acumulación de funcionalidades.

No inventes resultados.

Si existe un bloqueo, entrega los avances restantes, documenta la causa exacta y respalda el trabajo disponible en GitHub.

Entrega una base narrativa, artística, musical y técnica suficientemente sólida para iniciar la décima intervención.

