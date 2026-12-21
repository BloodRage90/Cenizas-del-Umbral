# 18.A.2.4 · Escenarios vivos

[Base 89d5c55](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/89d5c5586037ac404f1a362377a5f50d86b87f8d) · [A acc0684](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/acc068402766ed100888f1e7a9b2263ae6e8351a) · [B 6f0c288](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/6f0c2881f8aacb02dfbd92cd3841305b4aa7549a) · [Cambios](https://github.com/BloodRage90/Cenizas-del-Umbral/compare/89d5c55...feature/bloque-18-a-2-4-living-world).

## Contrato

La nueva entrada del paquete local comparte la ranura de Libros con las anteriores. Mantiene los 36 diseños y las siete mezclas de la revisión anterior. El selector antiguo sigue usando RiverLayers. La variante viva utiliza la misma navegación, el mismo reloj y los mismos eventos de apoyo de locomoción. No añade estado a las partidas. Las preferencias de volumen ambiental y reducción se guardan por separado. El bloque termina en las huertas de B06.

Los fondos no se redistribuyen por capas. LivingArt obtiene muestras de la imagen cargada por Phaser y aplica máscaras de color, recortes de silueta y bordes suaves. LivingWorld libera las texturas regionales al cambiar de mapa, reduce el movimiento en combate y consulta la vista de cámara. En el plano cercano manda el apoyo del actor. Solo las vistas lejanas de plaza y bosque tienen desplazamiento de paisaje, limitado a cinco píxeles. Se mantiene la arquitectura pintada. El movimiento local del agua, tela y follaje se superpone a la pintura fija. No existe geometría tridimensional nueva.

## Matriz P0 · ocho mapas

| Lugar y desvíos | Capas, luz y movimiento | Ambiente y apoyo | Interacción y profundidad | Evidencia de revisión |
|---|---|---|---|---|
| Plaza de Valdara, depósito, patio y botica | Fuente, dos vasos, salpicaduras, pendones, chimenea, flores, campana al recibir señal, faroles y lejanía | Fuente, plaza, hojas y piedra | Brocal y tablón, faroles y puestos, vecinos, escolta y entrega | Vídeo, cambio al Taller, exterior18, C01 y C02 |
| Taller del silencio | Fuego, brasas, piedra, hueco de luz, humo, salida de agua y oscilación de mecanismos hasta cerrar válvula | Horno, engranajes, agua y piedra | Mostrador y pretil, Ordan, Eco y Cuervo. Campanas sin toque nuevo | Vídeo y formaciones |
| Criptas del río | Saltos, espuma, corrientes, bruma y luz sobre piedra. La corriente superior se atenúa con las dos ruedas o el Custodio vencido | Corriente lateral, caída, mecanismo y piedra | Balaustradas, compuerta y J01. Se conserva el ritual jugable | Vídeo y Custodio |
| Lindero | Pastos, copas, árbol, claros y bruma | Viento, hojas y hierba | Troncos y arbustos. Cofre atenuado durante la lucha | Vista del sendero, Centinela y formaciones |
| Bosque de los Susurros | Capas de valle, saltos y cauce, bruma, banderas, follaje y luz | Río, hojas, aire, hierba y puente de piedra | Carro, fresno, pretil, crecida y desvío sobre el polígono original, sauce y focos | Vídeo, diálogo vertical, seis grupos, J04, C02 y C03 |
| Garganta del molino | Saltos, espuma, roca, matorral y sol sobre la senda | Caudal, crujido de madera, hojas y hierba | La rueda permanece detenida según «La rueda que no gira». Agua en la salida, carga y cercas | Vídeo y cuatro encuentros |
| Embarcadero | Corriente, bruma, barca amarrada, cuerda, tela, maleza y farol | Río, madera, hojas y pasos de muelle | Postes de amarre y puesto, rescate y Tovin | Vídeo, Caballero y ruta de rescate |
| Explanada y huertas | Cultivos, árboles, luces de llegada y bruma | Aire, hojas y tierra | Tapia, bancales y dos alturas. Sin acceder al patio del monasterio | Imagen, exterior18, C03 y cierre B06 |

Las máscaras cubren regiones seleccionadas y los postes existentes. Queda pendiente valorar manualmente bordes de vegetación, reflejos, cruces de armas y apoyo en diagonales. Se han conservado las ilustraciones, los útiles de las misiones y los carteles existentes. No se encargaron mapas ni figuras nuevos.

## Encuentros y planos

En la prueba de Eco, Cael y Ordan estaban en (620, 540). El recurso del héroe era books-pixel-cael. Al luchar se apartan espectadores ajenos al grupo, se atenúan señales y cofres y se dibujan los combatientes por encima de la vegetación. Al salir se restauran las visibilidades. Los ajustes de formación consultan los tramos transitables, respetan formaciones ya guardadas y conservan los anclajes propios de J04. El encuadre de combate se ajusta para dejar margen al panel inferior. La cámara de exploración recupera el seguimiento al concluir.

La matriz de [18.A.2.3](BLOQUE-18-A-2-3.md) define los 16 encuentros de campo y el fresno opcional. La serie de formación estable y las seis combinaciones del fresno usan estados preparados. Las rutas naturales parten del menú Juego nuevo. No sumar ambas coberturas. Las capturas del comparador corresponden a casos preparados. C01 conserva el vídeo original, C02 conserva el recorrido seco y C03 conserva el orden de miradas. En los planos ilustrados el ambiente sigue el recorte del fondo y la pausa del transporte.

## Sonido y accesibilidad

LivingSound sintetiza en Web Audio nueve timbres propios con ruido determinista, filtros y envolventes. Los ciclos de seis segundos tienen un solapamiento de 300 ms. Cada punto usa distancia y panorama, con transición al cambiar de mapa y atenuación en diálogos y combate. Procedencia y derechos iguales a los del código del juego. Sin muestras externas, bancos ni maestros nuevos. Se mantienen las licencias de VSCO 2 CE y sfizz. El usuario debe habilitar música y activar el audio por gesto. El control Ambiente y la casilla de reducción se encuentran en el diálogo musical. Se respeta la preferencia de movimiento del sistema. No se acredita escucha humana.

## Reproducir y medir

Usar Node 22.14.0, pnpm 11.25.0 con el lockfile, Chrome con AVC, FFmpeg, FFprobe y ZIP. Desde un clon con ambas revisiones, consultar el flujo de entrega cifrada review24.yml o definir PLAYWRIGHT_EXECUTABLE_PATH y ejecutar `bash scripts/package24.sh /tmp/revision24` en un destino nuevo. El empaquetador reconstruye cada revisión por SHA. Las fechas y el muestreo real del navegador hacen que las sumas cambien entre ejecuciones. Comprobar el manifiesto de cada entrega por separado.

Con el servidor local en el puerto 4173, ejecutar `node scripts/measure24.cjs B` o sustituir B por A con el servidor de referencia o por R en el perfil reducido. El segundo argumento opcional selecciona un ancho. El tercero, gl, solicita WebGL por software con un Chromium que lo admita. Usar el backend que devuelve Phaser. Los 150 intervalos por muestra miden navegador, movimiento por teclado y el turno de J04. La suma de texturas RGBA es una estimación sin sobrecostes del controlador. PSS incluye los procesos de Chromium observables en Linux. No extrapolar a hardware físico.

Los resultados de cierre, fallos y reintentos están en los registros de entrega y en [Actions de la rama](https://github.com/BloodRage90/Cenizas-del-Umbral/actions?query=branch%3Afeature%2Fbloque-18-a-2-4-living-world). Se requiere criterio creativo sobre la muestra, escucha y prueba física. No se autoriza promoción ni continuación automática.

## Acceso a la entrega

El repositorio es público. La autenticación para descargar artefactos no concede exclusividad al propietario. El flujo de muestra cifra el archivo que contiene ambos ZIP mediante CMS y AES-256-GCM. Solo se versiona el certificado público. La clave de recuperación se entrega por separado. Tras extraer el artefacto, usar OpenSSL 3 con `openssl cms -decrypt -binary -inform DER -in Entrega.zip.cms -inkey Clave-18.A.2.4.pem -out Entrega.zip`, extraer el archivo resultante y comprobar `sha256sum -c SHA256SUMS`. El código y la vista de desarrollo del flujo general conservan la visibilidad del repositorio.

## Resultados de cierre

Los registros locales de la entrega distinguen los 49 casos controlados de campo de los tres recorridos continuos de Juego nuevo a B06 (focos, paso sin J04 y daño con rescate). El comparador contiene 12 vídeos con señal de audio y 34 capturas. La copia local del juego se recuperó desde los recursos de acc0684 y desde el repositorio. Se verificaron los bytes y el arranque del ZIP reconstruido. La recuperación de la descarga remota en este entorno quedó limitada por HTTP 403. Las dos copias de muestra iniciales sin cifrar se retiraron de Actions. No se completó el respaldo en Drive.

En las cuatro vistas Canvas, el p95 medio entre dos series por estado quedó entre 17,1 y 18,1 ms en B. Las texturas RGBA estimadas pasaron de 167,8 a 170,5 MiB. En 844 × 390 subió el máximo de PSS de 452 a 523 MiB. Tras seis recargas adicionales ambas versiones crecieron unos 100 MiB y B mantuvo tres bucles activos. Pendientes la observación prolongada de memoria, los picos de p99, la valoración visual, la escucha y el hardware físico. WebGL con SwiftShader resultó más lento que Canvas.

En 74a2105 pasaron la [CI general](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50848204915) (166 pruebas Node y 96 de navegador) y la [entrega cifrada](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50848204858) con el visor extraído. La [revisión previa](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/50846422695) pasó en d8b9d50. Solo se modificaron la distribución cifrada y su documentación tras esa revisión. El registro de cierre conserva la evidencia de 74a2105 sin volver a generar medios.
