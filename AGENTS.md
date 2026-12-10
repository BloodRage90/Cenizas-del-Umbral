# Cenizas del Umbral — reglas de continuidad y producción

Preferencias explícitas de Adrián, 17 de septiembre de 2026:

- Cada NPC nuevo debe tener identidad visual propia: rostro, cabello, edad, silueta y vestimenta acordes a su oficio e historia. Nunca usar el sprite del protagonista como NPC, ni cambiar solamente su color para simular otro personaje.
- Mantener la apariencia de cada personaje entre mapas, escenas y cinemáticas. Usar el catálogo de NPC; no recurrir al protagonista como sustituto si falta un diseño.
- Toda entrada debe existir visualmente en el escenario como puerta, arco, escalera o sendero apropiado. El punto de interacción, el recorrido y el lugar de regreso deben coincidir con su umbral visible. Un rótulo flotante no sustituye la arquitectura.
- Conservar animaciones de reposo y caminar, proporciones coherentes y nombres legibles de los NPC. Los objetos interactivos llevan destellos discretos, no explicaciones de misión flotantes.
- Conservar las partidas existentes. Verificar acceso a los umbrales y continuidad de escenas al cambiar arte o colisiones.

## Flujo permanente de agentes

Estas reglas aplican a quienes contribuyen al repositorio.

- La fuente oficial es GitHub. Trabajar en una rama con prefijo feature/, fix/,
  art/, audio/ o docs/; nunca hacer push directo a main, fusionar con main,
  publicar el Site oficial o usar force push sin autorización explícita.
- Antes de editar: leer AGENTS.md y docs/CONTINUIDAD.md, comprobar la rama, el
  remoto y el estado del árbol. No sobrescribir cambios ajenos; separar archivos
  no relacionados en el commit.
- Cada tarea debe registrar: identificador, objetivo, dependencias, archivos
  afectados, prioridad, criterios de aceptación, pruebas, rama, evidencias,
  estado y bloqueos.
- Cada bloque estable requiere pruebas relacionadas, un commit descriptivo y
  una comprobación de que el commit existe en el remoto. No declarar verde una
  prueba que no se ejecutó.
- Mantener reproducibilidad: Node 22, pnpm 11.25.0, lockfile versionado,
  Playwright Chromium, FFmpeg/FFprobe, FluidSynth y herramientas ZIP. El entorno
  de CI y el Dev Container son la referencia; no depender de instalaciones
  particulares del computador original.
- Las claves `cenizas-character-v1`, `cenizas-campaign-v2` y `cenizas-valdara-v1`
  son contratos públicos. Migrar de forma aditiva y conservar copias de seguridad.
- Separar motor, exploración, combate, misiones, diálogos, cinemáticas, arte,
  animación, audio, guardados, pruebas e infraestructura. Un cambio que cruce
  módulos debe documentar su contrato y su prueba de regresión.
- No inventar canon, nombres de episodios, reglas de jefes, arte final o música
  para rellenar una matriz. Clasificar lo que falte como bloqueado, diseñado,
  parcial o provisional y enlazar la evidencia.
- Para pruebas remotas usar artefactos aislados que indiquen rama y commit. No
  publicar manuscritos privados, credenciales, bancos de instrumentos ni
  temporales.
- Entrega mínima de cada intervención: rama local/remota, SHA inicial/final,
  commits, archivos, pruebas reales, estado de CI/preview, pendientes y decisión
  requerida. Registrar el traspaso en GitHub y en los documentos de producción.

## Eficiencia de terminal

- Acotar Git por rutas o revisiones y empezar con `git status --short --branch`, `git log --oneline -n 10` o `git diff --stat`, según la pregunta. Buscar con `rg` en las rutas pertinentes y abrir solo el rango necesario.
- Ejecutar pruebas dirigidas. Para las pruebas Node usar `node --test --test-reporter=dot <archivos>` cuando baste un indicador por prueba. Usar el reportero normal cuando se necesiten los nombres, tiempos o mensajes de las pruebas aprobadas.
- Si una salida es extensa, conservar stdout, stderr y el código de salida de esa ejecución. Mostrar un extracto útil y consultar el registro original para diagnosticar fallos. Mantener los comandos nativos como referencia de diagnóstico.
- La evaluación de RTK 1.3.0 favoreció los comandos nativos para este repositorio. Medir los bytes de terminal por separado del consumo de cuota.

## Distribución Web y Android

- Mantener un único código fuente en GitHub. El desarrollo y la compilación se realizan desde la nube.
- La distribución oficial contempla Web HTML5/PWA y una APK de Android mediante Capacitor o una tecnología equivalente compatible con Phaser.
- Considerar en cada cambio escritorio y móvil, recursos disponibles sin conexión, controles táctiles, teclado y mandos físicos, orientación horizontal, distintas resoluciones, pantalla completa, suspensión y reanudación, y audio compatible con Android.
- Diseñar la exportación e importación de partidas para el intercambio entre Web y APK. Separar el motor de los adaptadores de plataforma y evitar dependencias que dificulten el empaquetado.
- La APK privada se evalúa después de aceptar funcionalmente los libros I y II. Su generación y los cambios de infraestructura requieren un encargo específico. Google Play, los servicios de pago, `main` y el Site oficial requieren autorización expresa del propietario.
