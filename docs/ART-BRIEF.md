# Cenizas del Umbral · brief de arte jugable

## Estado de esta iteración

**ARTE APROBADO E INTEGRADO.** Las seis hojas PNG transparentes de los
protagonistas fijos están conectadas al runtime. Las poses que todavía no
existen se mantienen como pendientes explícitos, sin inventar assets ni cambiar
las claves de guardado o el motor de reglas.

La hoja de combate es la fuente de verdad para Cael, Eiren, Soren, Kaira,
Vesper y Nimra. El runtime usa sus atlas 6×4 de combate y 6×4 de exploración,
con pivote común y estados HERIDO/CRÍTICO/CAÍDO separados. Las poses adicionales
que aún no tienen celda física están listadas en `docs/ART-GAPS.md`.

Las hojas actuales son reutilizables y funcionales:

En combate se conserva una tira lateral por protagonista. En exploración se
genera un atlas direccional 6×4 desde la hoja base de cuatro ángulos: seis
pasos seguros (`0,1,2,3,2,1`) por `down`, `left`, `right` y `up`. El equipo,
la silueta racial y la presentación del personaje se pintan sobre esa misma
figura; nunca se filtran `windup`, `strike` ni `hurt` durante el desplazamiento.

| Id | Personaje | Archivo actual | Poses | Estado |
| --- | --- | --- | --- | --- |
| guardia | Cael · Guardia del puente | `dist/combat-heroes/guardia.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |
| explorador | Eiren · Explorador | `dist/combat-heroes/explorador.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |
| tejedor | Soren · Tejedor de ceniza | `dist/combat-heroes/tejedor.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |
| berserker | Kaira · Berserker de ceniza | `dist/combat-heroes/berserker.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |
| sombra | Vesper · Sombra | `dist/combat-heroes/sombra.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |
| arcanista | Nimra · Arcanista | `dist/combat-heroes/arcanista.png` | idle, wind-up, strike, hurt, critical, down, technique | aprobado e integrado |

## Pose de vida crítica

Cuando una unidad queda con **25 % de PG o menos**, el combate activa el estado
persistente `low-health`: la silueta respira con dificultad, se inclina y la
barra de vida recibe un contorno de peligro. El estado se evalúa en cada render,
por lo que aparece inmediatamente al cruzar el umbral y permanece hasta que la
vida vuelve a superar el 25 % (o la unidad cae). La pose no depende de recibir
otro golpe.

Las hojas aprobadas contienen 24 celdas físicas de combate y 24 de exploración
(ambas 6×4). El manifiesto
conecta las celdas de vida crítica, caída y técnica por protagonista; los efectos
horneados no se duplican. En exploración cada personaje usa un atlas 6×4: seis
pasos seguros por cada ángulo (`down`, `left`, `right`, `up`) con su equipo y
silueta.

## Contrato técnico de una hoja

- PNG RGBA con fondo transparente.
- 24 celdas de combate y 24 celdas de exploración en cuadrículas 6×4, con el
  mismo lienzo y punto de apoyo en los pies.
- 256×256 px por celda; 1536×1024 px por atlas integrado.
- El manifiesto ordena `idle`, `prepare`, `strike`, `recover`, `hurt`, `critical`,
  `down`, `guard` y `technique`. El runtime conserva la rotación/escala de KO como
  complemento, no como sustituto del arte de la celda.
- La silueta, arma y equipo deben estar integrados en el personaje. No se
  permiten cuadros, triángulos, cruces, runas o tintes como sustitutos de arte.
- La tira lateral se usa en creador y combate; el atlas direccional de
  exploración conserva su silueta, equipo, escala y pivote. Cuando se apruebe
  arte final, puede reemplazar ambos recursos sin cambiar las claves de
  guardado ni el contrato de poses.

## Dirección visual por protagonista

Cada personaje es fijo y tiene identidad propia. La lista es una guía para el
arte final; no altera el lore ni los nombres existentes.

### Cael · Guardia del puente

Guerrero masculino. Silueta ancha, escudo grande en el brazo izquierdo, espada
larga y capa azul con broche de puente. Idle firme, wind-up levantando el
escudo, strike con la espada, hurt protegiendo el torso.

### Eiren · Explorador

Pícaro masculino. Silueta ligera, arco corto, carcaj visible y capa verde de
viaje. Idle con una mano en el arco, wind-up tensando la cuerda, strike
disparando, hurt en retirada. No debe compartir la capucha ni las dagas de
Sombra.

### Soren · Tejedor de ceniza

Mago masculino orco. Hombros anchos, colmillos y manto oscuro con brasas
flotando alrededor del bastón. Idle con humo contenido, wind-up concentrando
ceniza, strike lanzando el proyectil, hurt perdiendo chispas.

### Kaira · Berserker de ceniza

Guerrera femenina orca. Silueta musculosa, hacha doble, vendas y manto rojo
rasgado. Idle inclinada hacia delante, wind-up con ambas hachas, strike en arco
amplio, hurt con una rodilla en tierra. No debe parecer una Guardia recoloreada.

### Vesper · Sombra

Pícara femenina mediana. Silueta baja, capucha violeta, dos dagas separadas y
pasos cortos. Idle agazapada, wind-up ocultando una daga, strike cruzado, hurt
desapareciendo hacia atrás. No debe compartir arco, carcaj o postura de
Explorador.

### Nimra · Arcanista

Maga femenina gnoma. Escala pequeña, bastón rúnico y foco violeta en la mano;
la cabeza y las manos deben leerse incluso a tamaño de combate. Idle flotación
leve, wind-up formando un sello, strike con llama arcana, hurt con el foco
apagándose.

## Variantes y alcance

El modo simple juega con estos seis diseños fijos. El modo avanzado conserva la
compatibilidad D&D y sus perfiles raciales, pero no se anuncia como un catálogo
de 144 hojas pintadas: las variantes de `dist/hero-visuals.js` son un marcador
de integración hasta que exista arte aprobado. Las diferencias de raza/género
en avanzado deben seguir siendo legibles sin reemplazar la silueta de la clase.

## Flujo de aprobación

1. Entregar una prueba de seis tiras con la misma escala y pivote.
2. Revisar una captura en creador, exploración y combate a 1280×720 y 390×844.
3. Aprobar o pedir cambios de silueta/equipo.
4. Ejecutar `node scripts/build-hero-atlases.cjs` para validar y publicar el
   manifiesto.

## Estado posterior a la auditoría de ramas

Las fuentes canónicas viven ahora en `art/src/<id>/` dentro de `main` y la
rama `art/integrate-sheets` contiene el pipeline de ingesta. La primera pasada
provisional está en `art/provisional/` y se revisa en `art/approval.html` y
`art/labels.html`. Estas hojas ya tienen 6×4 celdas, pivote normalizado,
transparencia RGBA y estados físicos mapeados; se promueven a runtime con
`--integrate` después de la aprobación visual.

## Integración aprobada · 2026-11-30

La hoja de aprobación fue aceptada por el director de juego. `art/integrate-sheets`
promueve las seis hojas limpias a `dist/combat-heroes/` (combate 6×4) y
`dist/hero-walk/` (exploración 6×4). `dist/hero-atlas.json` queda en estado
`APPROVED_ART_INTEGRATED`; los estados HERIDO, CRÍTICO y CAÍDO usan celdas físicas
separadas. Las poses todavía ausentes (carrera, esquiva, objeto, celebración y
guardia de Soren/Kaira) siguen documentadas en `docs/ART-GAPS.md`.

La integración no cambia las claves de guardado ni el motor de combate. Las
hojas aprobadas se conectan mediante `hero-visuals.js`, `locomotion.js` y
`battle-visuals.js`; las poses todavía ausentes siguen siendo explícitas en
`docs/ART-GAPS.md`.

