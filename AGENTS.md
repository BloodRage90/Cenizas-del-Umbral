# Cenizas del Umbral — reglas de continuidad y producción

## Arte y navegación

- Cada NPC nuevo debe tener identidad visual propia: rostro, cabello, edad, silueta y vestimenta acordes a su oficio e historia. Nunca usar el sprite del protagonista como NPC, ni cambiar solamente su color para simular otro personaje.
- Mantener la apariencia de cada personaje entre mapas, escenas y cinemáticas. Usar el catálogo de NPC; no recurrir al protagonista como sustituto si falta un diseño.
- Toda entrada debe existir visualmente en el escenario como puerta, arco, escalera o sendero apropiado. El punto de interacción por proximidad, el recorrido y el lugar de regreso deben coincidir con su umbral visible. Evitar paredes invisibles. Un rótulo flotante no sustituye la arquitectura.
- Conservar animaciones de reposo y caminar, proporciones coherentes y nombres legibles de los NPC. Los objetos interactivos llevan destellos discretos, no explicaciones de misión flotantes.
- Conservar las partidas existentes. Verificar acceso a los umbrales y continuidad de escenas al cambiar arte o colisiones.

## Flujo de producción

Desde 18.A, trabajar dentro del encargo, sin Dot, subagentes ni procesos autónomos posteriores. Dirección creativa aprueba canon, arte y música finales, arquitectura, gastos, permisos y publicaciones.

- La fuente oficial es GitHub. Trabajar en una rama con prefijo feature/, fix/,
  art/, audio/ o docs/; nunca hacer push directo a main, fusionar con main,
  publicar el Site oficial o usar force push sin autorización explícita.
- Antes de editar: leer AGENTS.md y docs/CONTINUIDAD.md, comprobar la rama, el
  remoto y el estado del árbol. Resolver conflictos preservando canon, identidad de personajes y partidas. No sobrescribir cambios ajenos; separar archivos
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
  son contratos públicos. Migrar de forma aditiva y conservar copias de seguridad. Nunca borrar el almacenamiento para corregir fallos. Mantener autenticación del Worker y aislamiento de partidas, escenarios y laboratorios.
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
  requerida. Usar [CONTINUIDAD](docs/CONTINUIDAD.md) como único registro de traspaso en GitHub. Enlazar el diff, la matriz y los resultados en lugar de copiarlos.

## Eficiencia y continuidad desde 18.A

- Priorizar la calidad jugable. Reproducir el problema antes de editar. No regenerar fondos si basta corregir lógica o coordenadas. Conservar funcionalidades, seguridad, pruebas necesarias y criterios de aceptación.
- Acotar Git por revisión y ruta. Localizar símbolos con `rg` y leer solo los rangos pertinentes. Preferir comandos nativos y scripts deterministas versionados para operaciones repetidas, inventarios, matrices, imágenes y audio.
- Consultar evidencia por SHA, entorno y alcance. Repetir investigaciones, auditorías y pruebas aprobadas solo si los cambios afectan a su validez. Usar la [matriz por subsistema](docs/production/AGENT-COORDINATION.md) durante el desarrollo. Reservar las suites integrales para integración y cierre.
- Mantener los registros extensos fuera del contexto activo. Conservar stdout, stderr y código de salida originales, incluso al filtrar. Consultar extractos y comunicar fallos y bloqueos sin ocultar reintentos. Evitar informes intermedios redundantes.
- Dejar commits recuperables por subsistema. Antes de agotar contexto o uso, actualizar el registro con SHA recuperable, trabajo realizado, cambios locales, pendientes, pruebas y bloqueos. Verificar el SHA remoto tras cada publicación autorizada.
- Registrar utilización real solo si el entorno la expone. En su defecto, indicar métricas operativas observables (duración, casos, bytes de salida) por separado. Nunca deducir tokens ni cuota a partir del texto de terminal.

## Distribución Web y Android

- Mantener un único código fuente en GitHub. El desarrollo y la compilación se realizan desde la nube.
- La distribución oficial contempla Web HTML5/PWA y una APK de Android mediante Capacitor o una tecnología equivalente compatible con Phaser.
- Considerar en cada cambio escritorio y móvil, recursos disponibles sin conexión, controles táctiles, teclado y mandos físicos, orientación horizontal, distintas resoluciones, pantalla completa, suspensión y reanudación, y audio compatible con Android.
- Diseñar la exportación e importación de partidas para el intercambio entre Web y APK. Separar el motor de los adaptadores de plataforma y evitar dependencias que dificulten el empaquetado.
- La APK privada se evalúa después de aceptar funcionalmente los libros I y II. Su generación y los cambios de infraestructura requieren un encargo específico. Google Play, los servicios de pago, `main` y el Site oficial requieren autorización expresa del propietario.
