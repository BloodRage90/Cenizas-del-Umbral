# Intervención 16 · C03 y continuidad del Bosque

Se desarrolló en Codex Cloud desde `949f24666c44fbe4ca57937167263a84243cbe6b`, en `feature/intervencion-16-c03-transicion`. La prioridad fue completar la transición opcional tras J04 y entregar un candidato visual al propietario. [CI de la base](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48561496250)

## Guion y presentación

C03 adapta el guion, el Libro II v3.1 y el storyboard del repositorio. La voz repite palabras absorbidas y cesa fuera del claro. Elara decide preguntar quién autorizó la entrega. El cotejo exige la orden en el inventario e Iria interviene si acompaña al grupo. La escena no asigna culpables ni cambia decisiones de campaña. Usa fondos y atlas locales del proyecto, incluida la celda de Iria de `npc-atlas.webp`, y reutiliza el contexto musical del Bosque. [Storyboard](../production/CINEMATIC-STORYBOARDS.md)

La narración ocupa un único párrafo accesible. Los botones mantienen pausa, continuación y omisión por teclado o toque. Un mando con mapeo estándar permite avanzar con el botón principal, omitir con el secundario y pausar con Inicio. La escena se suspende cuando la página queda oculta y respeta la preferencia de movimiento reducido. La revisión directa carga los recursos locales sin dependencias externas nuevas. [Captura 1280](media/intervencion-16-c03-1280.png) · [Captura 390](media/intervencion-16-c03-390.png)

## Contrato de guardado y navegación

- La victoria real de J04 guarda el cierre provisional, el amuleto, el botín y `book2.c03 = {version: 1, status: 'pending', beat: null}` juntos. Al empezar un plano se guarda su índice. Recargar retoma el inicio de ese plano.
- `completed` y `skipped` son finales. El diario reproduce C03 sin alterar el progreso, también en guardados previos que ya cerraron J04. Quien evita J04 conserva la ruta al monasterio sin recibir un estado C03.
- El punto de recuperación en `bosque` es `{x:900,y:635}`. El mirador está en `{x:1400,y:435}` y el patio recibe a los personajes en `{x:800,y:930}`. Los tres puntos pasan la comprobación de colisión y la ruta del Nudo al mirador es conexa. El punto histórico `{x:778,y:896}` no es transitable en el Bosque. Tanto ese valor como `null` se sustituyen por el punto seguro al recuperar una C03 pendiente. Tras el cierre, las recargas respetan la posición alcanzada.
- Las claves `cenizas-character-v1`, `cenizas-campaign-v2` y `cenizas-valdara-v1` se conservan. La directriz Web y Android queda registrada en `AGENTS.md` y `docs/CONTINUIDAD.md`.

## Revisión y pruebas

En el Escritorio Cloud, abrir `http://127.0.0.1:3000/c03-review.html`, elegir protagonista y pulsar **Reproducir C03**. La pestaña quedó abierta. El entorno anuncia un portal SSH, sin enlace HTTP alojado. La revisión directa es silenciosa. El arte y la puesta en escena siguen sujetos a la revisión del propietario. Quedan para encargos posteriores la validación en hardware físico, el intercambio de partidas Web/APK y la evaluación de empaquetado Android una vez aceptados los libros I y II.

Se ejecutaron las 126 pruebas Node, incluido el nuevo contrato de coordenadas, con Node 22.14.0. La validación de navegador distingue los casos por segmentos del intento de campaña continua. [Actions de la rama](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fintervencion-16-c03-transicion)
