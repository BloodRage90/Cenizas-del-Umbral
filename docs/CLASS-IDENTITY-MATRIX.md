# Matriz de identidad jugable

La identidad se audita contra `character-data.js` y `combat.js`; no se rediseña en esta intervención.

| Protagonista | Rol actual | Verbo/acción visible | Fortaleza | Riesgo observado | Enemigos donde aporta valor |
|---|---|---|---|---|---|
| Cael · Guardia | Guerrero protector | `Provocar` · −2 CA | +2 CA de subclase y control de amenaza | La acción consume PI/turno y puede rendir menos que atacar en un turno sin amenaza | Objetivos con CA alta; jefes con defensa anunciada |
| Eiren · Explorador | Pícaro de alcance | `Marcar objetivo` | +2 iniciativa, +2 alcance y marca | El alcance no importa en `noBoard`; la marca necesita un impacto posterior | Enemigos con debilidad expuesta |
| Soren · Tejedor | Mago elemental | `Proyectil de ceniza` | +2 alcance, +1 espacio y +1 daño de ceniza | Sus espacios y el daño reducido por resistencia lo vuelven frágil en solitario | Enemigos vulnerables a fuego/arcano |
| Kaira · Berserker | Guerrero de riesgo | `Furia de ceniza` | +2 daño en el siguiente golpe | −2 CA y perder una acción puede empeorar la supervivencia | Enemigos con ventanas cortas o CA baja |
| Vesper · Sombra | Pícaro de aperturas | `Finta de sombra` | Furtivo, críticos y debilitamiento | Necesita un segundo momento/objetivo expuesto; el tutorial no siempre lo ofrece | Objetivos sin constructo o ya expuestos |
| Nimra · Arcanista | Mago de control | `Llama Arcana` / canalización | +1 CD y espacio al convertir PI | Canalizar difiere el daño y la supervivencia es baja sin apoyo | Enemigos con debilidades mágicas y combates largos |
| Elara | Acompañante de apoyo | Auto/manual, tácticas y mecanismos | Protege, remata y participa en técnicas | La lista de clases habilita combos que luego no siempre tienen actores concretos | Encuentros con mecanismo y técnicas de equipo |

## Acciones y contratos

Las seis acciones llegan al motor y están comprobadas por `tests/class-action-contract.cjs`. La matriz de utilidad se entrega en [`ability-utility-matrix.json`](../artifacts/combat-audit/ability-utility-matrix.json). Que una acción exista no implica que sea la mejor elección en cada turno: esa diferencia se medirá antes de cambiar costes o daño.

## Decisión pendiente

Hay que decidir si Elara es una “clase comodín” narrativa para combos o si cada técnica debe exigir unidades con `unit.class` real. La segunda opción es más legible; la primera conserva la fantasía de sinergia temprana. No se asume ninguna de las dos en esta rama.
