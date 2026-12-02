# Prompts de producción de locomoción

Estos prompts son especificaciones para un artista de pixel art. No autorizan
a inventar un personaje, cambiar el canon ni sustituir una hoja aprobada. Cada
hoja nueva debe pasar por la herramienta de revisión y por la aprobación del
propietario antes de entrar en `dist/`.

## Contrato común

- Usar la hoja `art/src/<id>/combat.png` y `art/src/<id>/walk.png` como ancla
  exacta de identidad; no reinterpretar rostro, pelo, ropa, arma, escala ni
  paleta.
- Entregar PNG RGBA transparente, sin texto, UI, segundo personaje, halo
  geométrico ni tinte global.
- Celda de 256×256 px, hoja 6×4 para los seis protagonistas, cuatro filas en
  orden frente/izquierda/derecha/espalda, pivote de pies `(128,236)` y contorno
  oscuro de 2 px.
- Seis pasos por dirección para caminar/correr: contacto, apoyo, paso, paso
  opuesto, recuperación y cierre. Los dos pies deben alternar apoyo visible;
  el cuerpo, rodillas, manos y vestimenta deben responder al peso.
- Para estados que no son locomoción, conservar el mismo pivote y la silueta
  de combate. Entregar además una clave de estado en `pose-map/<id>.json`.
- Mantener los efectos mágicos horneados solo si la hoja de combate ya los
  declara en `fx_baked`; no dibujar un segundo efecto sobre el cuerpo.

## Cael · Guardia del puente (`cael`)

Ancla: `art/src/cael/combat.png`, escudo y espada larga, capa azul. Añade
`run`, `backstep`, `dodge`, `use-item` y `celebrate`; la carrera debe inclinar
la capa y llevar el escudo delante sin tapar las piernas. En la esquiva, el
escudo absorbe el movimiento y la espada queda baja; nunca uses el hacha de
Kaira. Entrega cuatro direcciones × seis celdas por estado y contactos de pie
en las celdas 0 y 3.

## Eiren · Explorador (`eiren`)

Ancla: `art/src/eiren/combat.png` y `walk-v2.png`, arco y carcaj visibles,
paleta verde/ocre. La carrera debe hacer oscilar el carcaj y el faldón; el
retroceso mantiene la mano cerca de la cuerda. La esquiva es un paso bajo con
el arco recogido y la celebración levanta el arco sin convertirlo en espada o
dagas. Mantén el rostro, escala y flechas de la hoja aprobada.

## Soren · Tejedor de ceniza (`soren`)

Ancla: `art/src/soren/combat.png`, túnica oscura, bastón y brasas ya horneadas.
La carrera es contenida, con bastón que acompaña el ritmo; el retroceso debe
proteger la mano del foco. En `cast`, el brazo y el bastón describen un arco
breve, mientras que las brasas siguen en la capa separada indicada por
`fx_baked`; no añadir runas geométricas ni cambiar la túnica.

## Kaira · Berserker de ceniza (`kaira`)

Ancla: `art/src/kaira/combat.png`, manto rojo y hacha doble. La carrera debe
tener hombros más pesados y una zancada amplia; la esquiva baja el centro de
gravedad y el hacha queda atrás. La celebración alza el hacha doble; nunca
uses el escudo o la capa azul de Guardia. Conserva la silueta robusta y la
paleta roja en las cuatro direcciones.

## Vesper · Sombra (`vesper`)

Ancla: `art/src/vesper/combat.png`, capucha violeta y dos dagas. La carrera es
ligera y baja, con faldones que llegan después del cuerpo; la esquiva puede
cruzar las dagas delante del torso, pero no debe parecer un arco de Explorador.
El uso de objeto mantiene una daga enfundada y la otra mano libre. No cambies
la escala pequeña ni agregues símbolos flotantes.

## Nimra · Arcanista (`nimra`)

Ancla: `art/src/nimra/combat.png`, bastón, cabello claro y orbes violetas. La
carrera debe conservar el bastón vertical y una oscilación pequeña de túnica;
la esquiva arrastra la capa, no el cuerpo. En `cast`, separa los orbes en una
capa compatible con `fx_baked` y conserva las manos visibles. Nunca reutilices
el cuerpo de Soren ni añadas placas de Guardia.

## Elara · aliada NPC (`elara`)

Ancla: `dist/elara-walk.webp` y `dist/elara-combat.webp`; es un NPC y no puede
usar la hoja del protagonista. Si se amplía su atlas, conserva la cuadrícula
4×4 que ya consume `chapter.js`, su vestido y su silueta propia. Entrega
`run`, `backstep`, `dodge`, `use-item` y `celebrate` con el mismo pivote visual
que su marcha actual, sin convertirla en una séptima opción del creador.

## Criterio de aceptación

Cada hoja se revisa en claro, oscuro y plaza; se pausa y avanza cuadro a cuadro;
se comprueba el pivote y los contactos; se captura una comparación contra el
recorte 5×4 histórico; y se registra el hash de la fuente. Si algún cuadro
carece de movimiento anatómico suficiente, se clasifica como “inexistente” y
no se conecta al runtime.
