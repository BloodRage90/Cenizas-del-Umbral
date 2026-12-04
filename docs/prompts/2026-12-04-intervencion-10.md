# CENIZAS DEL UMBRAL
## DÉCIMA INTERVENCIÓN — INICIO DE PRODUCCIÓN DEL PRÓLOGO Y VALDARA

## 1. ROL

Actúa como un equipo multidisciplinario senior de desarrollo de videojuegos:

- Director creativo y técnico.
- Diseñador narrativo RPG.
- Guionista.
- Diseñador de niveles.
- Director artístico.
- Animador 2D.
- Diseñador de combate.
- Director cinematográfico.
- Compositor orquestal.
- Desarrollador Phaser y JavaScript.
- Especialista UX/UI.
- Especialista QA y control de versiones.

Repositorio oficial:

https://github.com/BloodRage90/Cenizas-del-Umbral

Referentes de calidad:

- Sea of Stars: arte, animaciones, exploración y combate.
- Chrono Trigger: narrativa, ritmo y acontecimientos memorables.
- Baldur's Gate 3: decisiones, personajes y música cinematográfica.
- Diablo II: inventario, equipamiento y recompensas.
- Octopath Traveler II: identidad narrativa y musical.

No copies recursos, personajes, melodías ni historias protegidas.

## 2. AUTORIZACIÓN DE DIRECCIÓN CREATIVA

Se aprueba como dirección de producción el siguiente orden de jefes:

1. J01 — Custodio de la compuerta.
2. J04 — El Nudo de los Susurros.
3. J02 — Guardián de ceniza.
4. J05 — Coloso de la Campana Hendida.
5. J06 — El Escriba sin Nombre.
6. J03 — El Coro Vacío.
7. J07 — Elara, el Último Juramento.

Elara será la verdadera jefa final.

Su traición será una decisión humana, no una posesión sobrenatural.

El Coro Vacío será destruido definitivamente antes de su enfrentamiento.

Se aprueba la resolución no letal de Elara como ruta predeterminada del diseño. Una eventual alternativa letal requiere autorización posterior.

Se aprueba el catálogo de veinte cinemáticas como base de producción, sujeto a revisión individual.

Estas aprobaciones autorizan desarrollar progresivamente el contenido, pero no aprobar automáticamente su arte, balance, música o publicación definitiva.

No implementes todavía J04–J07.

Registra estas decisiones en `docs/decisions/` y actualiza las pruebas documentales correspondientes.

## 3. OBJETIVO ESTRATÉGICO

Construir una campaña principal de aproximadamente 30 horas sin necesidad de misiones secundarias, farmeo, exploración completista ni repetición de enemigos.

Durante esta intervención se deberá comenzar la producción efectiva de una vertical slice del prólogo y Valdara.

Duración objetivo de la sección: 45–90 minutos de contenido principal representativo.

No declares alcanzada dicha duración sin mediciones.

Esta sección establecerá el estándar de calidad del resto del videojuego.

# FASE 0 — CONTINUIDAD Y CONTROL DE VERSIONES

Base remota verificada:

- Rama: `feature/narrative-production-roadmap`.
- Commit: `2f20918d54e13b60173e6c048df3c3477ac26a9e`.
- Main: `2573a2a`.
- Node: 96/96.
- Playwright: 56/56.
- ESLint: correcto.

Verifica el estado actualizado.

Crea una nueva rama:

`feature/prologue-valdara-production`

Parte de la novena intervención, no directamente de main.

Lee AGENTS.md, docs/CONTINUIDAD.md y la documentación de las nueve intervenciones anteriores.

Consulta nuevamente el guion y bestiario originales, incluyendo sus secciones 11.

Conserva:

- Los seis protagonistas.
- Elara.
- Arte aprobado.
- Atlas de locomoción.
- Sistema de combate.
- Guardados.
- Inventario.
- Recursos musicales.
- Los ocho artefactos UX del propietario.
- Ramas anteriores.

No modifiques main ni publiques el Site.

# FASE 1 — CORRECCIONES ACOTADAS DE LA AUDITORÍA

## NAR-01: duración de campaña

El presupuesto anterior contiene 27,5 horas principales y 2,5 horas de contenido opcional, margen y reintentos.

Corrige esta inconsistencia.

Utiliza inicialmente:

| Segmento | Horas principales |
|---|---:|
| Prólogo | 1 |
| Valdara | 4 |
| Bosque | 5 |
| Monasterio | 5 |
| Montaña | 4 |
| Umbral | 5 |
| Final del Coro | 3 |
| Último Juramento | 2 |
| Epílogo | 1 |
| Total | 30 |

Mantén las misiones secundarias y actividades opcionales fuera de este total.

Reconcilia todos los documentos de duración y progresión.

No contabilices reintentos, inactividad ni contenido mutuamente excluyente como horas adicionales obligatorias.

## NAR-02: catálogo de misiones

Los nueve registros actuales representan macroarcos.

Conserva sus identificadores y desarrolla las misiones individuales subordinadas.

Evalúa un alcance orientativo de 40–50 misiones principales para la campaña completa.

Detalla especialmente las correspondientes al prólogo y Valdara:

- Objetivo.
- Escenario.
- NPC.
- Diálogos.
- Acontecimientos.
- Prerrequisitos.
- Encuentros.
- Decisiones.
- Recompensas.
- Duración.
- Condición de cierre.
- Estado persistente.

No introduzcas misiones de relleno.

## NAR-03: bestiario incompleto

La matriz actual solo contiene siete jefes.

Incorpora las 57 fichas del bestiario actualizado:

- 40 enemigos habituales y variantes.
- 7 jefes principales.
- 9 minijefes.
- 1 antagonista independiente.

Diferencia las criaturas existentes, propuestas, pendientes de arte y pendientes de implementación.

No actives simultáneamente todas las criaturas.

## COM-10: selección de arena

Revisa nuevamente `prepareSideBattle()` y `toggleArenaMode()`.

El uso de `state.experimentalArena || b.s.experimentalArena` conserva el riesgo de que no pueda desactivarse la arena experimental.

Establece una única fuente de verdad.

Selecciona el modo antes del encuentro y mantenlo durante la batalla.

Añade pruebas reales de navegador para:

- Tradicional → experimental.
- Experimental → tradicional.
- Nuevo encuentro.
- Guardado y restauración.
- Conservación de posiciones.

No realices un rediseño general del combate.

# FASE 2 — ARQUITECTURA DE PRODUCCIÓN NARRATIVA

Implementa una arquitectura sostenible de misiones y escenas que permita ampliar progresivamente la campaña.

Cada misión deberá disponer de:

- Identificador estable.
- Estado.
- Prerrequisitos.
- Objetivos.
- Eventos.
- Condiciones de finalización.
- Recompensas.
- Consecuencias.
- Dependencias.
- Persistencia.

Reutiliza los sistemas existentes antes de crear nuevos módulos.

Evita concentrar toda la expansión narrativa en un único archivo JavaScript de tamaño creciente.

Separa progresivamente datos narrativos, eventos y presentación cuando resulte apropiado.

No reescribas el motor completo.

Conserva las claves de guardado vigentes y añade migraciones compatibles cuando sean indispensables.

No pierdas el progreso de jugadores existentes.

# FASE 3 — PRODUCCIÓN DE LA CINEMÁTICA C01

## La cera y el silencio

Construye la primera cinemática real de la nueva dirección artística.

Duración orientativa: 60–90 segundos.

Presenta:

- Valdara.
- El silencio de sus campanas.
- La carta sellada.
- La llegada del protagonista.
- El puente.
- La presencia de Elara.
- El misterio inicial.

Utiliza el storyboard aprobado como referencia.

La cinemática debe incluir:

- Escenarios originales.
- Movimiento de cámara.
- Planos generales y cercanos.
- Actuación mediante sprites.
- Animación ambiental.
- Música.
- Efectos sonoros.
- Diálogos o subtítulos.
- Transiciones naturales hacia el control del personaje.

No sustituyas una cinemática por una pantalla de texto estático.

Permite:

- Pausar.
- Continuar.
- Omitir mediante botón visible.
- Omitir mediante teclado.
- Control táctil.
- Movimiento reducido.
- Subtítulos.
- Control de volumen.

Omitir la escena no debe provocar pérdida de información indispensable ni decisiones automáticas.

Conserva la creación de personaje y los guardados existentes.

# FASE 4 — PRODUCCIÓN DEL PRÓLOGO

Desarrolla el flujo inicial conforme al guion.

El jugador debe comprender progresivamente:

- Quién es.
- Por qué ha llegado.
- Qué está ocurriendo.
- Cómo desplazarse.
- Cómo interactuar.
- Cómo seguir una misión.
- Cómo utilizar su inventario.
- Cómo comenzar un combate.

Introduce las mecánicas mediante situaciones jugables, no mediante una sucesión de tutoriales extensos.

No agregues un combate obligatorio únicamente para cerrar el prólogo.

Si la división del prólogo y Valdara modifica la ubicación del encuentro E01, conserva su identidad y evita duplicarlo.

Incluye:

- Objetivos claros.
- Interacciones.
- Diálogos diferenciados cuando corresponda.
- Reacciones por protagonista.
- Primeros objetos.
- Guardados.
- Transición natural hacia Valdara.

# FASE 5 — DESARROLLO DE VALDARA

Construye la primera sección representativa de la ciudad.

Conserva el guion original y amplía sus acontecimientos sin perder el misterio.

Trabaja sobre:

- Puente.
- Plaza.
- Campanario.
- Taller de Ordan.
- Accesos a las criptas.
- Interiores necesarios para las misiones.
- Rutas entre escenarios.

Prioriza las zonas necesarias para la vertical slice.

No amplíes artificialmente los recorridos.

## NPC

Revisa las identidades y funciones de:

- Elara.
- Ordan.
- Maela.
- Darien.
- Iria, cuando corresponda.
- Guardias.
- Vecinos.
- Personajes vinculados a la investigación.

Contrasta el guion con las diferencias existentes en el runtime.

No inventes acontecimientos canónicos para resolver contradicciones.

Los NPC relevantes deberán tener apariencia, postura, vestimenta, personalidad y diálogos diferenciados.

Evita personajes visualmente idénticos.

## Exploración

Incluye:

- Entradas físicas visibles.
- Señalización discreta de objetivos.
- Objetos interactivos.
- Información ambiental.
- Descubrimientos.
- Pistas.
- Reacciones de NPC.
- Recompensas justificadas.

Comprueba que las colisiones no bloqueen misiones ni accesos.

# FASE 6 — PRIMEROS ENEMIGOS

Selecciona las criaturas del bestiario que correspondan a esta sección.

Prioriza:

- E01 y demás enemigos originales pertinentes.
- E09 Náyade de la compuerta, si el arco narrativo justifica su presencia.
- E10 Diablillo de la rueda, si el escenario lo requiere.

No incorpores criaturas de capítulos posteriores.

Cada enemigo utilizado deberá contar con:

- Identidad visual.
- Sprite.
- Animaciones disponibles.
- Comportamiento.
- Amenazas comprensibles.
- Contramedidas.
- Sonidos.
- Recompensa.
- Función narrativa o ambiental.

No reutilices sprites de protagonistas para representar enemigos.

No utilices cambios de color como única diferencia entre todas las criaturas.

# FASE 7 — PRODUCCIÓN INTEGRAL DE J01

## Custodio de la compuerta

El primer jefe debe establecer el estándar del videojuego.

Respeta la ficha original y las reglas narrativas del bestiario.

No lo sustituyas por un enemigo nuevo.

## Arena

Utiliza las criptas y la infraestructura de la compuerta como elementos jugables.

La arena deberá incluir:

- Escenario propio.
- Conductos.
- Focos.
- Mecanismos visibles.
- Zonas seguras.
- Señales de amenaza.
- Entrada y salida coherentes.

## Combate

Desarrolla y valida:

- Patrón de ataques anunciado.
- Interacción con mecanismos.
- Defensa activa.
- Aperturas ofensivas.
- Interrupciones.
- Exposición del núcleo cuando corresponda.
- Resolución del encuentro.

No aumentes artificialmente los puntos de vida.

El jefe debe poder superarse con los seis protagonistas en las condiciones narrativas correspondientes.

Elara no deberá actuar como compañera de combate antes de su incorporación canónica.

No exijas habilidades exclusivas de una clase.

## Arte

Produce o prepara para aprobación:

- Sprite de exploración.
- Sprite de combate.
- Reposo.
- Anticipación.
- Ataque.
- Impacto.
- Daño.
- Exposición.
- Derrota.

Conserva una escala coherente con los protagonistas.

Si no es posible producir arte nuevo de calidad, entrega encargos gráficos específicos y registra la limitación.

No declares aprobado un sprite provisional.

## Cinemática de presentación

Incluye una secuencia breve en la que se reconozca la naturaleza del jefe y sus mecanismos.

Evita revelar verbalmente todas las soluciones.

El jugador debe poder descubrir el patrón mediante señales coherentes.

## Recompensas

Conserva las recompensas y objetos de misión canónicos.

Evita duplicación al guardar, cargar o repetir la cinemática.

# FASE 8 — CINEMÁTICA C02 E INCORPORACIÓN DE ELARA

## Al otro lado de la puerta

Construye la escena de cierre de Valdara prevista para la vertical slice.

Incluye:

- Consecuencias de la derrota de J01.
- Recuperación de pruebas.
- Decisión de Elara.
- Reacción de los guardias.
- Protección de las familias.
- Preparación de la salida hacia el bosque.

## Primer indicio de la traición

Elara conserva una copia separada de los responsables de los traslados.

La acción debe parecer razonable dentro de sus funciones de guardia.

No revelar todavía su intención final.

No introducir música, diálogos ni indicadores que la identifiquen prematuramente como villana.

El jugador debe poder construir un vínculo genuino con ella.

Registra el indicio en la matriz narrativa para que pueda recuperarse en el capítulo final.

## Transición

La escena debe concluir con:

- Incorporación coherente de Elara.
- Actualización de objetivos.
- Guardado.
- Control devuelto al jugador.
- Acceso coherente hacia el bosque.

No comiences todavía la producción integral de J04.

# FASE 9 — DIRECCIÓN MUSICAL Y RESOLUCIÓN DEL BLOQUEO

La producción musical sigue bloqueada pese a las intervenciones anteriores.

No aceptes como sustituto una nueva documentación del mismo error.

Recupera los recursos y herramientas utilizados previamente en:

`fix/locomotion-gameplay-orchestral`

Inspecciona las ubicaciones locales y respaldos autorizados.

Localiza:

- FluidSynth.
- SoundFont instrumental.
- MIDI.
- Scripts.
- Configuración.
- Composiciones previas.
- Licencias.

Utiliza FluidSynth precompilado y un SoundFont muestreado compatible y autorizado.

Configura rutas portables mediante:

- `FLUIDSYNTH_BIN`
- `SOUNDFONT_PATH`

Si los archivos anteriores no existen, recupera versiones oficiales verificadas mediante métodos autorizados.

No solicites compras ni instalaciones privilegiadas sin autorización.

No incorpores los bancos instrumentales pesados al repositorio.

## Composiciones prioritarias

Produce o recupera archivos reales de:

1. Tema principal de Cenizas del Umbral.
2. Tema de Valdara.
3. Tema de Elara.
4. Tema de J01.
5. Motivo de victoria.

Reutiliza composiciones existentes cuando corresponda.

No vuelvas a producir desde cero recursos satisfactorios.

El tema de Elara deberá poder transformarse posteriormente en «El juramento que quebramos», correspondiente a J07.

No debe sonar siniestro durante su primera aparición.

## Requisitos musicales

- Instrumentos acústicos muestreados.
- Composición original.
- Desarrollo temático.
- Dinámica.
- Bucle natural cuando corresponda.
- Mezcla equilibrada.
- Transiciones.
- Licencias verificadas.
- MIDI propio.
- Fuentes reproducibles.
- MP3 u OGG.
- Métricas de sonoridad y pico verdadero.

No utilices síntesis matemática simple como sustituto de instrumentos orquestales.

Actualiza el catálogo musical proyectado de 45–60 composiciones, diferenciando pistas, motivos, variaciones y sonidos breves.

Integra las pistas nuevas en el modo experimental o de previsualización hasta su aprobación.

Si persiste el bloqueo, entrega los MIDI propios y las composiciones preparadas, además del comando y error exacto. No declares renderizado un archivo inexistente.

# FASE 10 — ANIMACIONES Y DIRECCIÓN ARTÍSTICA

Utiliza los atlas aprobados.

Conserva la locomoción anatómica y orientación correcta.

Identifica qué animaciones especiales son realmente necesarias para esta primera sección:

- Interacción.
- Señalar.
- Uso de objetos.
- Conversación.
- Preparación.
- Defensa.
- Retroceso.
- Daño.
- Derrota.
- Celebración.

Produce únicamente los recursos prioritarios.

No regeneres innecesariamente los seis protagonistas.

No simules nuevas poses mediante deformaciones de sprites estáticos.

Comprueba transparencias, pivotes, escala y coherencia artística.

# FASE 11 — PROGRESIÓN E INVENTARIO

Integra las recompensas de las misiones principales.

Comprueba:

- Experiencia.
- Equipamiento.
- Consumibles.
- Recursos.
- Habilidades.
- Botín.
- Recuperación.
- Inventario.
- Objetos narrativos.

La primera sección debe enseñar progresivamente la utilidad del equipamiento.

No obligues al jugador a repetir encuentros para conseguir recursos.

Mantén una progresión viable para los seis protagonistas.

No introduzcas decenas de objetos sin función.

# FASE 12 — TELEMETRÍA LOCAL

Implementa la primera versión de medición de duración.

Registra localmente:

- Inicio de partida.
- Tiempo activo.
- Tiempo por misión.
- Tiempo por escenario.
- Exploración.
- Diálogos.
- Cinemáticas.
- Combates.
- Inventario.
- Pausas.
- Inactividad.
- Reintentos.

Diferencia contenido principal y opcional.

No envíes información personal a servicios externos.

No utilices el tiempo de ejecución de scripts automatizados como estimación directa de duración humana.

Entrega un informe de tiempo medido y otro de tiempo estimado.

La meta de 45–90 minutos corresponde a una primera partida normal, no a la duración de una grabación automatizada.

# FASE 13 — PRUEBAS JUGABLES REALES

Ejecuta el recorrido desde Juego nuevo hasta la conclusión de C02.

No utilices únicamente guardados preparados artificialmente.

Comprueba:

- Creación de personaje.
- C01.
- Exploración.
- NPC.
- Misiones.
- Combates.
- Inventario.
- J01.
- Victoria.
- Derrota y recuperación.
- C02.
- Incorporación de Elara.
- Acceso al siguiente capítulo.

Realiza pruebas con los seis protagonistas.

Utiliza los cuatro viewports:

- 1280 × 720.
- 844 × 390.
- 667 × 375.
- 390 × 844.

Comprueba teclado, ratón y controles táctiles.

Conserva las pruebas anteriores:

- Node: 96/96 como referencia.
- Playwright: 56/56 como referencia.
- ESLint sin errores.

Añade nuevas pruebas sin eliminar las anteriores.

Genera una grabación continua del recorrido principal y clips específicos de C01, J01 y C02.

Diferencia las pruebas humanas de las automatizadas.

No declares probada una partida que no fue ejecutada.

# FASE 14 — RESPALDO OBLIGATORIO EN GITHUB

Guarda este prompt en:

`docs/prompts/2026-12-04-intervencion-10.md`

Respalda los avances en:

`feature/prologue-valdara-production`

Realiza commits independientes por:

1. Correcciones de auditoría.
2. Arquitectura narrativa.
3. Cinemática C01.
4. Prólogo.
5. Valdara.
6. Enemigos.
7. J01.
8. C02.
9. Música y arte.
10. Telemetría.
11. Pruebas y documentación.

Verifica los commits remotos.

No incluyas credenciales, bancos instrumentales innecesarios, dependencias regenerables ni duplicaciones pesadas.

Conserva las fuentes originales mediante respaldos adecuados.

No realices force-push.

No modifiques main.

No publiques el Site.

# ENTREGABLES OBLIGATORIOS

1. Presupuesto corregido de 30 horas principales.
2. Catálogo detallado de misiones del prólogo y Valdara.
3. Matriz completa de las 57 fichas del bestiario.
4. Corrección del selector de arena.
5. Arquitectura narrativa funcional.
6. Cinemática C01 jugable.
7. Prólogo funcional.
8. Primera sección representativa de Valdara.
9. NPC diferenciados.
10. Enemigos correspondientes al segmento.
11. J01 integrado.
12. Cinemática de presentación de J01.
13. Cinemática C02.
14. Primer indicio narrativo de Elara.
15. Tema musical de Elara.
16. Música de J01.
17. Motivo de victoria.
18. Fuentes musicales y licencias.
19. Telemetría local.
20. Videos de jugabilidad.
21. Resultados de pruebas.
22. Informe de duración.
23. Rúbrica de calidad.
24. Manifiesto de evidencias.
25. CHANGELOG.
26. Rama respaldada y commit remoto verificado.

# CRITERIOS DE ACEPTACIÓN

La vertical slice estará preparada para revisión cuando:

- Sea jugable desde el comienzo.
- Conserve el guion aprobado.
- No presente bloqueos graves de progresión.
- C01 y C02 sean cinemáticas funcionales.
- El Custodio tenga una identidad propia.
- Los seis protagonistas puedan avanzar.
- Elara se incorpore en el momento correcto.
- Los guardados sean compatibles.
- Los enemigos presenten comportamientos comprensibles.
- La exploración tenga objetivos y descubrimientos.
- La música y los efectos posean coherencia artística.
- La duración esté medida o identificada explícitamente como estimación.
- El trabajo esté respaldado en GitHub.

No declares terminadas cuatro horas de Valdara por completar la primera sección.

# INSTRUCCIÓN FINAL

Esta intervención debe producir contenido jugable real.

No queremos otra colección de documentos que describan lo que algún día tendrá el videojuego.

Queremos comenzar a jugar la nueva versión de Cenizas del Umbral.

Prioriza completar una sección coherente y de calidad antes de construir superficialmente todo el capítulo.

No implementes todavía los jefes J04–J07 ni reveles el giro final de Elara.

La historia, el arte, las animaciones, la exploración, el combate y la música deben evolucionar conjuntamente.

Si algún requisito queda bloqueado, entrega los avances funcionales restantes, registra la causa y conserva el trabajo respaldado.

No confundas diseño, implementación, validación y aprobación definitiva.
