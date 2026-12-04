# Libro I · encargo de arte de la Entrega A

Este documento no declara arte final. Define encargos trazables para que cada
recurso pueda aprobarse antes de sustituir los fondos o NPC existentes.

## Espacios

| Recurso | Uso | Requisitos de dirección | Estado |
|---|---|---|---|
| Posta bajo lluvia | C01/C-J01 | Interior pequeño, fuego protegido, mesa de cartas, lluvia legible en la ventana | Brief; no hay asset final nuevo |
| Camino de llegada | P-02 | Sendero húmedo, señales físicas, bifurcación y retorno visible | Brief; debe conectarse a una entrada real |
| Mirador | P-02/V-01 | Vista del río y campanario, baranda y camino a puente | Brief; reutilización de paisaje pendiente |
| Puente y compuerta | P-03/V-07 | Puerta visible, dos ruedas, conducto, plaza al otro lado | Existente; revisar escala/colisión |
| Plaza de los nombres | V-01/C02 | Fuente, avisos, botica, puesto de Maela y salida al bosque | Existente; enriquecimiento sin regenerar fondo |
| Botica e interiores | V-01 | Mostrador, estantes y caja de testimonios, entradas legibles | Brief; dependiente de layout aprobado |

## Personajes menores

Mensajero, posadero, trabajador del camino, centinela, vecinos y escribas
requieren rostro, edad, cabello, silueta, oficio y vestuario propios. No se
acepta recolorear el protagonista ni reutilizar `combat-hero.png`. Cada ficha
debe incluir idle, caminar, contacto de pies, entrada/salida y retrato, además
de una prueba de transparencia y escala en 1280×720 y 390×844.

## Dependencias y aceptación

1. Aprobar una hoja de referencia por espacio y un atlas por NPC.
2. Entregar PNG/WebP optimizado con pivote y máscara de colisión documentados.
3. Conectar el arte a `assets.js`/`npc-visuals.js` sin cambiar claves de
   guardado ni las identidades de Elara, Maela, Ordan o Darien.
4. Validar entrada visible, recorrido y regreso en `navigation` antes de
   retirar cualquier marcador provisional.

Mientras falte la hoja aprobada, el juego conserva los recursos existentes y
el catálogo identifica el pendiente como `brief` o `placeholder`.
