# Catálogo de misiones principales

| ID | Misión | Zona | Jefe/transición | Estado |
|---|---|---|---|---|
| MQ-00 | La carta sellada | Prólogo | C01 | actual + C01 propuesta |
| MQ-01 | Las campanas de Valdara | Valdara | J01 / C02 | actual |
| MQ-02 | El Nudo que escucha | Bosque | J04 / C03 | propuesta |
| MQ-03 | El precio de obedecer | Monasterio | J02 / C04 | actual + expansión propuesta |
| MQ-04 | La campana hendida | Montaña | J05 / C05 | propuesta |
| MQ-05 | El peso de los nombres | Umbral | J06 / C06 | propuesta |
| MQ-06 | El último tañido | Cámara final | J03 / C07 | actual + transición propuesta |
| MQ-07 | El último juramento | Cámara posterior | J07 / C08 | propuesta |
| MQ-08 | La justicia de los vivos | Epílogo | C09–C10 | propuesta sobre epílogo actual |

No se cambia el ID de las misiones existentes sin migración de guardado.

## Registros detallados del prólogo y Valdara

Cada registro tiene un ID estable, objetivos verificables, dependencias, evento de
inicio/cierre, recompensa y consecuencia. Las banderas son una proyección del
guardado actual; no sustituyen sus claves históricas.

| ID | Padre | Objetivo | Prerrequisito | Cierre/persistencia | Recompensa |
|---|---|---|---|---|---|
| P-01 | MQ-00 | Observar la carta y su cera caliente | Juego nuevo | letter.seen | pista inicial |
| P-02 | MQ-00 | Cruzar el puente visible | letter.seen | bridge.reached | entrada a Valdara |
| P-03 | MQ-00 | Reconocer la campana bajo la ciudad | bridge.reached | bell.heard | tutorial de interacción |
| V-01 | MQ-01 | Hablar con Elara y mostrar la carta | bridge.reached | elara.met | pista de Darien |
| V-02 | MQ-01 | Obtener el aviso que conserva Maela | elara.met | maela.clue | testigo protegido o registro seguido |
| V-03 | MQ-01 | Investigar la cera del taller de Ordan | maela.clue | ordan.workshop | acceso a criptas |
| V-04 | MQ-01 | Cerrar ruedas y enfrentar a J01 | ordan.workshop | custodian.defeated | registro de traslados |
| V-05 | MQ-01 | Leer pruebas y decidir acompañar a Elara | custodian.defeated | C02.seen | primera pista ambigua |
| V-06 | MQ-01 | Entrar por la salida al bosque | C02.seen | forest.unlocked | transición de zona |
| V-07 | MQ-01 | Proteger testigos o seguir al escriba | maela.clue | witness.branch | consecuencia social opcional |
| V-08 | MQ-01 | Dejar una copia con Maela | custodian.defeated | evidence.copy | seguridad de familias |
| V-09 | MQ-01 | Descansar y preparar el encuentro | ordan.workshop | workshop.ready | recursos revisados |
| V-10 | MQ-01 | Cerrar la puerta y registrar el nombre | C02.seen | forest.unlocked | diario actualizado |

## Escala del catálogo

La ruta de 30 horas se descompone en 9 macroarcos y unas 46 misiones principales
o de consecuencia (13 detalladas arriba y 33 registros equivalentes de Bosque,
Monasterio, Montaña, Umbral, cierre y epílogo). El contenido opcional queda fuera
del total y no altera el orden de los jefes. La implementación activa solo usa los
IDs presentes en el motor; MQ-02, MQ-04, MQ-05 y MQ-07 siguen siendo propuestas
hasta que se aprueben sus encuentros.
