# Huecos de arte de locomoción

Estado: atlas de caminar aprobado e integrado; ampliaciones pendientes.

Los seis personajes tienen una hoja funcional 6×4 para explorar: frente,
izquierda, derecha y espalda, con seis pasos por dirección. Estas hojas cubren
la caminata normal y el reposo. No hay arte físico aprobado para los estados
que siguen:

| Personaje | Falta | Tratamiento actual | No hacer |
| --- | --- | --- | --- |
| Cael · Guardia | carrera, retroceso, esquiva, objeto, celebración | caminar aprobado y estados de combate existentes | no usar escudo/triángulos procedurales como pose nueva |
| Eiren · Explorador | carrera, retroceso, esquiva, objeto, celebración | caminar aprobado; arco visible en su silueta | no cambiarlo a espada ni reutilizar la hoja de Vesper |
| Soren · Tejedor | carrera, retroceso, esquiva, objeto, celebración, guardia | caminar aprobado; brasas horneadas donde corresponde | no añadir otro efecto mágico sobre la hoja |
| Kaira · Berserker | carrera, retroceso, esquiva, objeto, celebración, guardia | caminar aprobado; hacha y manto propios | no recolorearlo como Guardia |
| Vesper · Sombra | carrera, retroceso, esquiva, objeto, celebración | caminar aprobado; capucha y dos dagas | no convertirlo en Explorador |
| Nimra · Arcanista | carrera, retroceso, esquiva, objeto, celebración y más movimiento mágico | caminar aprobado; bastón y orbes propios | no usar el cuerpo de Soren ni dibujar runas flotantes |

Para completar un hueco se necesita una celda RGBA de 256×256 anclada al
personaje correspondiente, con pivote `(128,236)`, cuatro direcciones y la
misma paleta. La ampliación debe actualizar el manifiesto y sus pruebas antes
de entrar al runtime. Hasta recibir esa aprobación, el juego conserva la
caminata aprobada y no presenta un falso “arte final”.

## Matriz de validación de producción · 2 de diciembre de 2026

La herramienta `art/locomotion-review.html` y los clips de
`artifacts/locomotion-videos/` validan la marcha normal en cuatro direcciones.
Esta matriz separa el material que existe del que todavía requiere una hoja
física nueva:

| Personaje | Reposo | Marcha 4 direcciones | Carrera | Retroceso | Esquiva | Objeto | Celebración | Transición |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cael · Guardia | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Eiren · Explorador | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Soren · Tejedor | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Kaira · Berserker | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Vesper · Sombra | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Nimra · Arcanista | disponible y aprobado | disponible y aprobado | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |
| Elara · NPC | disponible y aprobado | disponible y aprobado (hoja 4×4 propia) | inexistente | provisional con marcha invertida | inexistente | inexistente | inexistente | combate ↔ exploración validada |

“Provisional” significa una reutilización explícita de la marcha para permitir
la prueba funcional; no se presenta como arte final. La matriz no cambia la
identidad de los NPC ni añade capas geométricas al juego.

Los prompts individuales para completar los huecos están en
`docs/LOCOMOTION-ART-PROMPTS.md`.
