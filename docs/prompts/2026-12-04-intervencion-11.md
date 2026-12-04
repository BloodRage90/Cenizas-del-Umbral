# CENIZAS DEL UMBRAL
## UNDÉCIMA INTERVENCIÓN — ADAPTACIÓN DEL LIBRO I Y PRODUCCIÓN EFECTIVA DEL VIDEOJUEGO

# 1. ROL

Actúa como un equipo multidisciplinario senior de desarrollo de videojuegos, especializado en:

- Adaptación literaria a videojuegos RPG.
- Dirección técnica.
- Diseño narrativo.
- Diseño de niveles.
- Programación Phaser y JavaScript.
- Dirección artística.
- Animación 2D.
- Dirección cinematográfica.
- Diseño de combate.
- Producción musical orquestal.
- Ingeniería de audio.
- UX/UI.
- QA y control de versiones.

Repositorio oficial:

https://github.com/BloodRage90/Cenizas-del-Umbral

Referentes:

- Chrono Trigger: adaptación narrativa, acontecimientos y ritmo.
- Sea of Stars: dirección artística, escenarios, animaciones y combate.
- Baldur's Gate 3: personajes, decisiones, consecuencias y producción musical cinematográfica.
- Diablo II: inventario y recompensas.
- Octopath Traveler II: identidad musical.

No copies personajes, melodías, recursos ni historias protegidas.

# 2. CAMBIO FUNDAMENTAL DE METODOLOGÍA

El director creativo ha ampliado directamente el guion original mediante un libro narrativo que contiene escenas, conversaciones, acontecimientos, decisiones, conflictos y descripciones del mundo.

A partir de esta intervención, tu función principal será adaptar este material literario al videojuego.

No deberás improvisar la historia ni sustituir personajes, criaturas o acontecimientos para resolver dificultades de implementación.

## Fuentes obligatorias

Guion original:

https://docs.google.com/document/d/1vl3B80VaJUUHUJt-UmWVYrgq5Nrg7rbGvcPrMKE68lI/edit

Consulta especialmente:

- Sección 4: acontecimientos originales de Valdara.
- Sección 8: misiones alternativas.
- Sección 10: reglas de dados.
- Sección 11: cinemáticas y giro final.
- Sección 12: Libro I — La ciudad sin campanas.

Bestiario original:

https://docs.google.com/document/d/1xeHq1GAqP45JTVcYzQp_SKiD9y42r6XfCCSm7vrle7Q/edit

Consulta todas sus fichas, incluyendo las secciones 10 y 11.

La sección 12 del guion contiene más de 6.000 palabras nuevas, once episodios narrativos, fichas de adaptación, storyboards y encargos musicales.

Debes leerla íntegramente antes de comenzar.

Si alguna fuente no está disponible, no inventes su contenido ni afirmes haberla consultado. Documenta el bloqueo exacto.

# 3. OBJETIVO ESTRATÉGICO

Construir una campaña principal de aproximadamente 30 horas de juego efectivo, sin necesidad de:

- Misiones secundarias.
- Farmeo.
- Repetición de enemigos.
- Recolección obligatoria de objetos opcionales.
- Desplazamientos artificialmente largos.
- Diálogos redundantes.

El Libro I representa las primeras cinco horas previstas de la campaña:

- Prólogo: 60 minutos.
- Valdara: 240 minutos.

Estos tiempos son presupuestos de diseño, no duraciones comprobadas.

No declares implementadas cinco horas por disponer del guion.

# FASE 0 — CONTINUIDAD Y RESPALDO

Base de trabajo:

- Rama: feature/prologue-valdara-production.
- Commit: 0a91deaadeee1b8926011487da097810467649e6.
- Main verificada anteriormente: 2573a2a.
- Node: 101/101.
- Playwright: 56/56.

Verifica el estado remoto.

Crea o reutiliza, si ya existe con avances pertinentes:

feature/valdara-content-polish

Parte de la décima intervención verificada.

No sobrescribas avances existentes.

Lee AGENTS.md, docs/CONTINUIDAD.md, CHANGELOG.md y los informes de auditoría anteriores.

Conserva las identidades aprobadas, locomoción, guardados, inventario, combate, recursos musicales y los ocho artefactos UX del propietario.

No modifiques main, no publiques el Site y no utilices force-push.

# FASE 1 — CONCILIACIÓN DEL CANON

Corrige el catálogo de bestiario.

El archivo dist/bestiary-catalog.js contiene 57 registros, pero algunos nombres no corresponden a sus identificadores.

Por ejemplo:

- E09: Náyade de la compuerta.
- E10: Diablillo de la rueda.
- E16: Bruto micelial.
- E25: Jabalí de hierro.
- E28: Araña umbría.
- E29: Ciervo de los cascabeles.
- MB02: El Relojero de las Esclusas.
- MB03: La Madre del Micelio.

Reconcilia individualmente las 57 fichas contra los documentos originales.

Diferencia criaturas documentadas, implementadas, propuestas, provisionales y aprobadas.

No marques criaturas como implementadas únicamente por existir en un arreglo.

No modifiques IDs persistidos sin migración compatible.

Genera una matriz de correspondencia verificable mediante pruebas.

# FASE 2 — ADAPTACIÓN DEL LIBRO I

## Prólogo

- P01: Una carta sin remitente.
- P02: El camino de las señales.
- P03: La guardia del puente.

## Valdara

- V01: La plaza de los nombres.
- V02: El peso de un testimonio.
- V03: El taller del silencio.
- V04: Las cuerdas que bajan.
- V05: Debajo del río.
- V06: Los que vigilan el agua.
- V07: El custodio de la compuerta.
- V08: La guardia elige.

Para cada episodio:

1. Lee su desarrollo literario.
2. Identifica los acontecimientos fundamentales.
3. Extrae los diálogos y sus alternativas.
4. Define los escenarios requeridos.
5. Identifica personajes, objetos y criaturas.
6. Convierte descripciones en acciones jugables.
7. Establece condiciones de inicio y cierre.
8. Integra consecuencias persistentes.
9. Vincula recursos artísticos y musicales.
10. Genera pruebas funcionales.

No presentes páginas completas de texto sobre el mapa.

Divide las conversaciones en intervenciones naturales.

Las descripciones del libro deben convertirse en actuación, iluminación, ambientación, objetos y acontecimientos.

# FASE 3 — ORDEN DE PRODUCCIÓN

Divide el Libro I en tres entregas.

## Entrega A — Llegada a Valdara

- C01.
- P01.
- P02.
- P03.
- V01.

Presupuesto orientativo: 85 minutos.

Constituye la primera sección vertical de calidad representativa.

Esta es la prioridad de la undécima intervención.

## Entrega B — Investigación y descenso

- V02.
- V03.
- V04.
- V05.

Presupuesto orientativo: 125 minutos.

## Entrega C — Custodio y partida

- V06.
- V07.
- V08.
- Presentación de J01.
- Cinemática C02.

Presupuesto orientativo: 90 minutos.

Total: 300 minutos principales.

No intentes implementar las tres entregas superficialmente.

Completa A con calidad suficiente antes de expandir B y C.

Puedes corregir y probar J01 y C02 en escenarios de QA aislados durante esta intervención.

No confundas esas pruebas con haber completado la ruta narrativa desde Juego nuevo.

# FASE 4 — ARQUITECTURA NARRATIVA

Reconcilia los IDs literarios P01–P03 y V01–V08 con los registros actuales de dist/mission-data.js.

Conserva MQ-00, MQ-01 y los identificadores persistidos cuando corresponda.

Los registros antiguos V09 y V10 deberán conciliarse como objetivos subordinados o migraciones justificadas, evitando duplicidades.

Cada misión debe tener:

- Estado real.
- Objetivo visible.
- Prerrequisitos.
- Acontecimientos.
- Condición de cierre.
- Recompensa.
- Consecuencias.
- Persistencia.

No asignes dependencias automáticamente según la posición dentro de un arreglo.

Reutiliza los sistemas existentes.

No crees un segundo motor narrativo incompatible con los guardados.

Las misiones 1A y 1B son opcionales, excluyentes y no forman parte de las cinco horas principales.

Permite rechazarlas y continuar.

Corrige cualquier bloqueo del taller provocado por exigir completar una ruta opcional.

# FASE 5 — CINEMÁTICAS

Consulta los storyboards de la sección 12.4.

## C01 — La cera y el silencio

Duración orientativa: 75 segundos.

Debe incluir:

- La posta bajo la lluvia.
- La entrega de la carta.
- El sello caliente.
- La advertencia escrita.
- El río.
- El puente.
- Valdara.
- Elara.
- Transición hacia el creador de personajes.

No muestres a Cael u otro protagonista antes de que el jugador seleccione su identidad.

## C-J01 — La piedra gira

Duración orientativa: 18–25 segundos.

Presenta al Custodio, las ruedas, el conducto y la primera amenaza sin provocar daño antes de devolver el control al jugador.

## C02 — Al otro lado de la puerta

Duración orientativa: 110 segundos.

Debe ocurrir después de regresar a la plaza y resolver la reunión con Elara.

No lanzarla automáticamente al ganar J01.

Incluye entrega de pruebas, protección de las familias, decisión de Elara y salida hacia el bosque.

Elara guarda una copia separada de los nombres de los responsables.

No etiquetes esta acción como pista de traición.

No utilices música siniestra.

## Correcciones obligatorias

- Pausa real de temporizadores y animaciones.
- Avance automático de planos temporizados.
- Avance manual de diálogos interactivos.
- Volumen funcional.
- Respeto de música desactivada.
- Teclado y táctil.
- Subtítulos.
- Reducción de movimiento.
- Persistencia.
- Omisión sin pérdida de información.
- Repetición sin duplicar recompensas.

No simules actuación mediante oscilaciones verticales de sprites estáticos.

Utiliza animaciones aprobadas y nuevos recursos cuando corresponda.

# FASE 6 — DIRECCIÓN ARTÍSTICA

Produce o prepara para aprobación los recursos necesarios para la Entrega A:

- Posta.
- Camino de llegada.
- Mirador.
- Puente.
- Plaza.
- Botica.
- Interiores necesarios.
- Mensajero.
- Posadero.
- Trabajador del camino.
- Centinela.
- Vecinos.
- Escribas.
- Objetos de investigación.

Estos personajes menores y espacios son ampliaciones propuestas en el Libro I.

No introduzcas otros acontecimientos o personajes sin justificar su relación con el guion.

Conserva las identidades aprobadas de los protagonistas y NPC existentes.

Mantén perspectiva, escala, iluminación, proporciones y transparencia coherentes.

No reemplaces personajes originales mediante simples cambios de color.

Prioriza actuación, movimiento natural, entradas visibles y animación ambiental.

Si el entorno no permite generar arte adecuado, entrega encargos específicos, previsualizaciones y una lista de dependencias. No declares producido arte inexistente.

# FASE 7 — COMBATE Y BESTIARIO DEL LIBRO I

Los encuentros principales del primer libro son:

- E01: Eco de ceniza incipiente.
- E03: Guardia de la Última Vigilia.
- J01: Custodio de la compuerta.

E09 y E10 son candidatos de ampliación, no requisitos obligatorios.

No introduzcas enemigos de capítulos posteriores.

## J01

Respeta su ficha original:

- 16 PG actuales de 31 máximos.
- CA 13.
- Iniciativa −1.
- Puño +2.
- Daño 1d4+1.
- Descarga 1d4 de electricidad.
- Reflejos CD 12 para mitad de daño.
- Conducto CA 10 y 3 PG.
- Interrupción de carga y reducción única de 4 PG.
- Dos ruedas con una acción estándar por rueda.
- Victoria por desactivación o derrota.

Contrasta estos parámetros con el motor existente y documenta cualquier discrepancia antes de modificar el balance.

Elara todavía no participa en combate.

Ordan ayuda con los mecanismos, pero no recibe ataques gratuitos.

Comprueba viabilidad para los seis protagonistas.

No aumentes PG para prolongar artificialmente el encuentro.

Mantén ambas arenas y las preferencias existentes.

No sustituyas la arena publicada sin autorización.

# FASE 8 — NUEVO ESTÁNDAR MUSICAL

## Requisito fundamental

La banda sonora debe tener calidad cinematográfica.

El juego no deberá reproducir archivos MIDI mediante sintetizadores durante la partida.

Los archivos MIDI podrán conservarse como partituras editables y fuentes reproducibles.

Formatos:

- MIDI: composición.
- WAV: master.
- Stems WAV: producción.
- OGG: reproducción optimizada.
- MP3: reproducción compatible y audición.

No utilizar osciladores sinusoidales simples como método principal de producción musical.

## Herramientas

FluidSynth y FluidR3Mono pueden utilizarse como herramientas de prototipado y respaldo.

No constituyen automáticamente el estándar artístico definitivo.

Evalúa bibliotecas orquestales especializadas con instrumentos acústicos muestreados.

Prioriza:

- Articulaciones naturales.
- Expresión.
- Variaciones dinámicas.
- Humanización.
- Cuerdas realistas.
- Maderas.
- Metales.
- Percusión orquestal.
- Reverberación coherente.
- Espacialidad.
- Mezcla.

Verifica licencias y disponibilidad.

No realices compras ni instalaciones privilegiadas sin autorización.

## Resolver el bloqueo anterior

Recupera las herramientas de la rama:

fix/locomotion-gameplay-orchestral

Consulta fuentes oficiales:

https://github.com/FluidSynth/fluidsynth/releases

https://github.com/musescore/MuseScore

Configura un procedimiento portable y reproducible.

Separa generación de fuentes MIDI del renderizado.

Ejecuta una prueba real de render.

No vuelvas a entregar únicamente documentación que indique que falta FluidSynth.

Si el entorno continúa bloqueado, produce obligatoriamente las fuentes musicales editables, identifica la dependencia exacta y documenta la alternativa.

# FASE 9 — CATÁLOGO MUSICAL DEL LIBRO I

Consulta la sección 12.5 del guion.

Contiene catorce encargos musicales y ambientales:

- A01: Cenizas del Umbral.
- A02: La última posta.
- A03: El río guarda silencio.
- A04: Junto a la lámpara.
- A05: Los nombres al sol.
- A06: Nombres que permanecen.
- A07: Las manos del campanero.
- A08: Lo que repite la ceniza.
- A09: Acero y voluntad.
- A10: Bajo el río.
- A11: El peso de obedecer.
- A12: La rueda bajo el río.
- A13: Por primera vez, el agua.
- A14: Al otro lado de la puerta.

No es obligatorio producir los catorce recursos simultáneamente.

## Prioridad de esta intervención

- A01: tema principal.
- A02: ambiente de posta.
- A03: música del camino.
- A04: tema de Elara.
- A05: recuperar y evaluar la composición existente de Valdara.

Recupera también A09 para las pruebas de combate.

Produce A12 y A13 si es viable dentro de la consolidación audiovisual de J01.

## Tema de Elara

Debe transmitir confianza, cercanía y determinación.

Conserva un motivo melódico reconocible que pueda transformarse posteriormente en el tema de J07, «El juramento que quebramos».

No debe anticipar explícitamente su traición.

Entrega:

- Composiciones originales.
- Fuentes reproducibles.
- Audio prerenderizado.
- Licencias.
- Métricas.
- Puntos de bucle.
- Transiciones.
- Comparación audible.

Conserva los masters y las fuentes mediante respaldo adecuado.

No incorpores bancos instrumentales pesados al historial sin justificación.

No reemplaces música de producción sin aprobación artística.

# FASE 10 — SONIDO AMBIENTAL

Desarrolla los efectos asociados a los acontecimientos literarios:

- Lluvia.
- Fuego.
- Papel.
- Cera.
- Pasos sobre barro.
- Pasos sobre piedra.
- Viento.
- Agua.
- Puertas.
- Mercado.
- Madera.
- Cuerdas.
- Válvulas.
- Ruedas.
- Ceniza.
- Combate.
- Señales de amenaza.

Diferencia música, ambientes y efectos.

Sincroniza los pasos con los contactos reales de locomoción.

Respeta volumen y preferencias de accesibilidad.

No reproduzcas efectos repetitivos en cada fotograma.

# FASE 11 — TELEMETRÍA EFECTIVA

Amplía la telemetría existente.

No limitarse a contar acontecimientos.

Registrar tiempo activo por:

- Episodio.
- Misión.
- Exploración.
- Diálogo.
- Cinemática.
- Combate.
- Inventario.
- Pausa.
- Inactividad.
- Reintento.
- Contenido opcional.

Utilizar intervalos no superpuestos.

Añadir consentimiento, desactivación y eliminación de registros.

No enviar datos personales ni utilizar servicios externos.

Diferenciar duración humana, duración automatizada y presupuesto de diseño.

No presentar 85 minutos presupuestados como 85 minutos efectivamente jugados.

# FASE 12 — EVIDENCIA JUGABLE

Ejecuta el recorrido continuo:

Juego nuevo → C01 → creación de personaje → posta → camino → puente → plaza → cierre de V01.

Registra los acontecimientos realmente ejecutados.

Entrega:

- Grabación continua.
- Capturas.
- Cinemáticas.
- Interacciones.
- Diálogos alternativos.
- Animaciones.
- Música.
- Métricas.
- Manifiesto.

No utilices fixtures para afirmar que se completó la ruta desde el comienzo.

Los fixtures están permitidos como pruebas aisladas y deben identificarse.

Valida los seis protagonistas, teclado y controles táctiles.

Prueba J01 y C02 en sesiones independientes mientras se completa el resto del libro.

# FASE 13 — PREVISUALIZACIÓN PARA EL PROPIETARIO

Entrega una versión que pueda ejecutarse localmente.

Incluye:

- Instrucciones verificadas.
- Comandos.
- URL local.
- Partida de revisión aislada.
- Acceso a cinemáticas.
- Acceso a audición musical.
- Revisión de arte.
- Exportación de métricas.

No publiques el Site ni habilites despliegues públicos sin autorización.

# FASE 14 — CONTROL DE CALIDAD

Mantén como referencia:

- Node: 101/101.
- Playwright: 56/56.
- ESLint correcto.

Añade pruebas funcionales de:

- Correspondencia del bestiario.
- Progresión de episodios.
- Cinemáticas.
- Pausa.
- Volumen.
- Guardados.
- Rutas alternativas.
- Progresión sin opcionales.
- Combate.
- Telemetría.
- Accesibilidad.

No sustituir pruebas funcionales por simples búsquedas de cadenas en archivos.

Validar:

- 1280 × 720.
- 844 × 390.
- 667 × 375.
- 390 × 844.

Diferencia emulación de dispositivo físico.

No elimines pruebas antiguas para ocultar regresiones.

# FASE 15 — RESPALDO OBLIGATORIO EN GITHUB

Guarda este prompt actualizado en docs/prompts/ con el número 11 y la fecha real de ejecución.

Respalda cada fase estable en:

feature/valdara-content-polish

Conserva el guion de adaptación autorizado, los recursos, las fuentes y la documentación correspondiente.

Respeta los permisos del documento original.

Commits separados para:

1. Conciliación narrativa y bestiario.
2. Correcciones cinematográficas.
3. Arquitectura de episodios.
4. Prólogo y llegada a Valdara.
5. Arte y animaciones.
6. Audio.
7. Combate.
8. Telemetría.
9. Pruebas y evidencias.

Verifica los SHA remotos.

No realices force-push.

No modifiques main.

No publiques el Site.

# ENTREGABLES

- Matriz de adaptación del Libro I.
- Bestiario conciliado.
- Cinemática C01.
- Episodios P01–P03 funcionales.
- Episodio V01 funcional.
- Posta, camino, puente y plaza enriquecidos.
- Personajes diferenciados.
- Diálogos e interacciones.
- Recursos artísticos nuevos o encargos de producción.
- Tema principal.
- Tema de Elara.
- Música de exploración.
- Ambiente de posta.
- Música de Valdara recuperada.
- Fuentes musicales y licencias.
- Audio real prerenderizado cuando el entorno lo permita.
- Correcciones de J01 y C02.
- Telemetría.
- Grabaciones.
- Previsualización local.
- Pruebas.
- Informe de duración.
- Rúbrica de calidad.
- Rama y commits respaldados.

# INSTRUCCIÓN FINAL

Cenizas del Umbral debe desarrollarse como la adaptación de una obra literaria original.

El libro establece la historia.

El bestiario establece las criaturas.

Los storyboards establecen las cinemáticas.

La dirección musical establece las necesidades sonoras.

Tu función es convertir estas fuentes en una experiencia jugable coherente.

No inventes nuevos acontecimientos principales cuando encuentres dificultades técnicas.

No sustituyas criaturas para cumplir cantidades.

No presentes documentación como si fuera producción audiovisual.

No declares alcanzada una duración sin medirla.

Completa la primera entrega con calidad, conserva el trabajo respaldado y deja preparada la producción de los episodios siguientes.

Prioriza contenido real, inmersión, narrativa, animaciones, exploración y música cinematográfica.

