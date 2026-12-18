# 18.A.2.2 · Valdara y el Nudo

Muestra jugable para Dirección Creativa. Base `7f78399cea9a2c65481c261ef75e28c0bc052038`. Juego y tomas B en [4790d5b](https://github.com/BloodRage90/Cenizas-del-Umbral/commit/4790d5b4d1a1188edfd342337a0bc4c9c427a0d8). Rama `feature/bloque-18-a-2-2-integracion-artistica`. Las capturas A locales llevan la marca ae8bd92 de la distribución anterior. Entre ese SHA y 7f78399 solo cambiaron el comparador, documentación y una prueba. El empaquetador nuevo comprueba la base por SHA.

## Integración y criterio de revisión

Se usó ImageGen con REFERENCIA.png como guía. Las siete láminas PNG con transparencia en art/atelier mantienen las poses independientes de los mapas. El comando `node art/atelier/pack.cjs` compila los WebP de distribución desde las láminas. Conserva pivotes y traslada el hueco oscuro de la cerámica a las posturas activas. No hace falta ejecutarlo para jugar. El selector de la muestra se añade durante la construcción local, en scripts/build-vertical.cjs. Se mantienen las modalidades anteriores, el guardado de Libros, los fondos, las posiciones de interacción, el control de Elara y las ventanas del reloj de combate.

| Elemento | Evidencia y límite |
|---|---|
| Cael y Elara | Acero, escudo y capa azul frente a cuero, verde y coleta cobriza. Marcha por distancia, perfiles espejados, cambio de apoyo y perspectiva según la altura del pie. Contrastar con el viajero de la señal y la figura del depósito. La tela y la coleta están dibujadas por pose. La cadencia de cuatro pasos y la inversión de armas al espejar necesitan valoración humana. No se certifica ausencia absoluta de deslizamiento. |
| Valdara | Maela y Nilo comparten lámina con celdas distintas. El mensajero alterna cinco poses laterales. Pies, sombras y vegetación usan la profundidad del mapa. Los faroles principales se redibujan desde los mismos píxeles del fondo. Las máscaras poligonales son aproximadas. |
| Puente y J04 | Las raíces permanecen en su base mientras cambia el apoyo. La cerámica ámbar se apaga antes de la pizarra turquesa. El segundo aislamiento deshace al Nudo. El Custodio conserva su atlas. En la combinación de Cael y Elara se revisaron preparación, contacto y retorno a 352, 704 y 1136 ms en ambas versiones. Se aprecia el avance de ambas armas y la vuelta a la posición inicial. |
| C01–C03 | Un solo texto de escena en la muestra con anuncio accesible y pista VTT del vídeo conservada. En C02 el primer pase dejaba la copia alta respecto a la palma. Se corrigió en 4790d5b. En C03 se distinguen la recogida, la incorporación y la mirada hacia la tapia. La copia sigue siendo pequeña sobre las flores. |

## Orquesta y escucha

Se usaron los MIDI editables de art/audio-18 y la receta scripts/chamber.py. VSCO 2 CE de Sam Gossner y Simon Dalzell, edición de Elan Hickler, [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e), 127 muestras verificadas por identificador Git. [sfizz 1.2.3](https://github.com/sfztools/sfizz/releases/tag/1.2.3) bajo BSD-2-Clause. El aviso de prioridad de hilo se produjo en render fuera de línea. Se añadieron arpa, flauta y trombón y se ajustó la octava del arpa. Las tres pistas B anteriores de Elara, combate y J04 siguen idénticas en Git. Las mezclas completas anteriores se recuperan en la base.

| Pieza | LUFS A / B en 33 s | B completa, LUFS / dBTP | Escucha de muestra |
|---|---|---|---|
| Introducción | −18,3 / −18,2 | −15,5 / −3,1 | Destacan el ataque del arpa y el oboe. |
| Plaza | −18,3 / −18,2 | −16,8 / −5,3 | Frases con aire entre ataques. La madera queda expuesta en los huecos. |
| Bosque | −18,3 / −18,3 | −17,5 / −4,8 | Flauta clara y cola de sala. |
| Custodio | −18,2 / −18,3 | −14,7 / −2,8 | Grave áspero y cuerda corta. |

Se midió EBU R128 sobre los archivos codificados con ganancia fija por corte. Se probó el retorno desde los últimos 360 ms en los siete temas y el cambio plaza → Elara → bosque → combate → Custodio → J04 → bosque. Se observó solapamiento en los seis cambios sin fotogramas con ambos canales inactivos. Esta comprobación no mide continuidad a nivel de muestra ni calidad acústica en altavoces de teléfono.

## Pruebas y mediciones locales

Node 22.14.0, 166/166, auditoría estática, ESLint y formato correctos. Playwright sobre Chromium con Canvas. Diez casos aislados correctos de defensa perfecta y parcial en J04 y Custodio y poses de los seis protagonistas. Comparador probado en vertical con 20 capturas decodificadas y reproducción, conmutación y reinicio de ocho pares. Ambos ZIP superaron unzip -t. El informe de entrega incorpora los resultados de campaña, patio y CI una vez terminadas esas ejecuciones.

Tomas preparadas con el mismo guardado y cámara, semilla fija solo en la comparación J04 y reloj controlado en las poses. En 960 × 540 se ven el diálogo del puente y las referencias de escala. En 390 × 844 el panel tapa a la pareja, por lo que se incluye también la vista previa. Los vídeos a 24 fps conservan el tiempo de captura. Marcha de 16,67 / 16,54 s y combate de 17,54 / 17,46 s. El temporizador permitió seis acciones en A y cinco en B. Las tomas de C02 y C03 recorren los cuatro planos completos mediante Continuar. No se infieren tiempos humanos de las automatizaciones.

| Vista y edición | Carga / recarga hasta control C03 (ms) | Heap JS tras GC (bytes) | Mediana / p95 inicial (ms) | p95 recarga (ms) |
|---|---|---|---|---|
| 960 A | 966 / 890 | 7 176 820 | 16,7 / 17,2 | 18,4 |
| 960 B | 983 / 790 | 7 163 952 | 16,7 / 17,7 | 17,1 |
| 390 A | 799 / 690 | 7 223 012 | 16,7 / 17,6 | 18,5 |
| 390 B | 870 / 705 | 7 182 424 | 16,6 / 17,5 | 17,7 |

Una carga y una recarga por vista en bosque con C03 pendiente y 90 intervalos de animación por fase. La espera inicial subió 17 y 71 ms. No se midió memoria gráfica ni total de proceso. Guardado preparado con cierre por focos e inventario intactos al alternar las cuatro modalidades en ambas vistas. Sin pruebas físicas de teléfono, mando ni APK. Pendientes la aceptación artística y musical y la decisión sobre la cadencia de marcha a escala real.

## Reproducción de la entrega

En un clon con los dos SHA disponibles, Node 22.14, pnpm 11.25, Chromium, FFmpeg, Bash, zip y sha256sum, desde la punta de la rama ejecutar lo siguiente.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
bash scripts/package22.sh ../paquetes-18-2-2
```

Se construyen ambas versiones en un clon temporal y se capturan escenas sin regenerar arte ni música. La recaptura cambia marcas de tiempo, fotogramas y sumas. Usar SHA256SUMS de cada ejecución. Para construir solo el juego, ejecutar `node scripts/build-vertical.cjs ../Juego` en el SHA jugable y servir la carpeta por HTTP local. En el ZIP basta `node Iniciar.cjs` y abrir http://127.0.0.1:4174/. Para comparar, extraer el segundo ZIP y abrir Comparar.html. Elegir «18.A.2.2 · Valdara y el Nudo» en el juego, con la orquesta C si ya se había guardado otra preferencia.
