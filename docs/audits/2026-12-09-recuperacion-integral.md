# Informe de recuperación, auditoría y consolidación

Fecha de corte: 2026-12-09  
Rama auditada: `feature/dot-recovery-c120`  
Commit auditado: `1dadd0498bff11b2d9fd8bc0965afada6b6a75a6`  
Base SNES: `feature/narrative-v31-production-baseline` · `a947eb9b076622462f5f247ffc90630494bc2504`  
Main protegido: `2573a2ab93d613b5a0c04a6820ac0cec9f1b03ea`

## 1. Estado técnico real

| Estado | Referencia | Resultado |
| --- | --- | --- |
| Main | `2573a2a` | Línea oficial protegida; no se modificó. |
| Línea base SNES | `a947eb9` | 104 Node y 56 Playwright verificados; motor, atlas y documentación de V3.1. |
| Recuperación Codex | `1dadd04` | Base SNES + corrección C120 de decisiones de diálogo y regresión. Respaldada en GitHub. |
| Producción privada C120 | `a0e6219` | ZIP de 1.168.004 bytes; no se integra. SHA-256: `e26fb43f22dd06b8c60edecbb7eb1654696df6ea99c76bce0ddb8be89bfe4e12`. |
| Respaldo privado Libro I | `a472cf3` | Bundle verificable; seis commits alcanzables sobre `a947eb9`. Rama remota libre, sin push realizado. |

El estado de trabajo conservó ocho cambios locales preexistentes en
`artifacts/ux/after/`; no se tocaron ni se incluyeron en la auditoría.

## 2. Pruebas ejecutadas

- Node: **105/105**, 0 fallos.
- Playwright local: **56/56** en 1280×720, 844×390, 667×375 y 390×844.
- Preflight: **105/105** y matriz visual **144/144**.
- Lint: correcto. El entorno local avisa que usa Node 24.22.3 frente al motor declarado Node 22.x; no cambia el resultado.
- Formato: correcto.
- `git diff --check`: correcto para la línea base y para el bundle recuperado.

La ejecución remota de preflight para `1dadd04` terminó verde:
[48367110895](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48367110895).
La validación remota [48367111083](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48367111083)
fue cancelada antes de las pruebas: el job tiene un límite de 30 minutos y
quedó descargando `fluid-soundfont-gm` (128 MB; 200 MB de descargas y 337 MB
de espacio adicional). El registro no muestra error de paquete; muestra
`The operation was canceled` al cumplirse el límite. Por tanto, no es una
regresión del juego ni una suite verde remota.

## 3. Recuperación de `a472cf3`

El ZIP original se verificó con tamaño 181.313 bytes, MD5
`4cc1b84ec65ea7270b3485a27e9d3b91` y SHA-256
`24e92d0fff6c16b9c3efa5e972e9aa33acdd96e520c66a51e67a1917841cb197`.
Las 22 entradas de `SHA256SUMS.txt` coincidieron.

`git bundle verify` confirmó la referencia
`feature/book-i-complete-production` en `a472cf3`, requisito exacto
`a947eb9`, y un algoritmo SHA-1 válido. El historial recuperable contiene seis
commits, no 158:

1. `a472cf3` · sincronización de guardado y joystick táctil.
2. `b878d5f` · recorrido real Valdara → bosque sin guardado preparado.
3. `34e2756` · conservación de evidencias en el traspaso al bosque.
4. `ce420c5` · aislamiento de C02 y pruebas de estado.
5. `ea77283` · bloqueo de acceso al bosque hasta cerrar C02.
6. `c1cf42c` · resolución de J01 al cerrar ambas ruedas.

La cifra de 158 corresponde al manifiesto del ZIP C120, no al bundle original
recuperado. No se reconstruyeron commits inexistentes ni se ejecutaron scripts
recibidos del respaldo.

Archivos fuente recuperables del bundle: `dist/chapter.js`, `dist/combat.js` y
las pruebas `tests/c02-gate.cjs`, `tests/combat.cjs`,
`tests/e2e/c02-gate.spec.cjs`, `tests/e2e/campaign.spec.cjs`,
`tests/e2e/valdara-evidence.spec.cjs` y `tests/prologue-cinema.cjs`.

Clasificación:

- **Funcional candidato:** compuerta C02, conservación de evidencias y cierre
  de J01 por las dos ruedas.
- **Prueba/evidencia:** las cinco pruebas nuevas o ajustadas del bundle y sus
  logs; no son una certificación remota.
- **Parcial/incompatible sin integración selectiva:** `chapter.js` y
  `combat.js` privados reescriben puntos que ya cambiaron en C120; aplicarlos
  completos puede duplicar `offerC02`, alterar la semántica de J01 o cambiar
  el inventario. Requieren integración de comportamiento con pruebas nuevas.
- **Documental:** manifiestos, hashes, encargo y registro de historial.
- **Ausente:** arte, audio, mapas nuevos y código verificable de los Libros
  II–VI en este respaldo.

## 4. Comparación y compatibilidad

| Área | Línea base/modelo SNES | Dot recuperable | Decisión |
| --- | --- | --- | --- |
| Motor y combate | Turnos, defensa activa, ATB, J01–J03 y seis protagonistas | Ajuste puntual de J01 | Conservar motor SNES; evaluar solo el contrato de doble rueda. |
| Mapas/navegación | 14 zonas, colisiones, locomoción y guardados | Gate de salida C02 | Compatible en intención; comparar contra el gate existente antes de portar. |
| Sprites/animación | Atlas aprobados, 144 combinaciones y poses auditadas | Ningún recurso nuevo | La línea SNES es la fuente de verdad. |
| Misiones/eventos | C01/C02 jugables y C03 en roadmap | C02, evidencias y handoff | Reutilizable como parche selectivo; no copiar el archivo completo. |
| Cinemáticas | C01/C02 con pausa y omisión | Pruebas de C02, sin medios | No añade cinemática final. |
| Música/SFX | Pipeline reproducible y 25 pistas | Sin cambios | No hay recuperación de audio que integrar. |
| Bestiario/jefes | J01–J03 activos; J04–J07 propuestos | J01 únicamente | Mantener canon y balance SNES. |
| Inventario/progresión | Claves históricas y migración por campo | Añade/repone evidencias | Riesgo de duplicado; normalizar antes de aceptar. |
| Guardados | `cenizas-character-v1`, `cenizas-campaign-v2` | No cambia esquema | Compatible en principio; requiere regresión de guardados antiguos. |
| Libros I–VI | Libro I trazable; II–VI en propuesta/privado | Este bundle solo cubre Libro I | No atribuir implementación de II–VI a este respaldo. |

## 5. C03 móvil y posición persistida

No se modificaron las expectativas. La rama actual no contiene C03 como
secuencia jugable conectada: `dist/mission-data.js` y el catálogo la marcan
como `roadmap/propuesta`. Por ello no es posible reproducir ese fallo desde la
interfaz actual sin importar un candidato privado que no está autorizado para
integración.

La evidencia privada sí registra el caso: tras C03 móvil la posición era
`{x:778,y:896}` cuando el test esperaba `null`. Se conserva como bloqueo de
aceptación, no como test relajado. El registro T-159 también anota una falla de
sincronización de C03 y una revalidación posterior, pero no constituye una
prueba de la rama pública.

## 6. Avance verificable por libro

El panel maestro reporta, como muestras privadas y no como publicación:

| Libro | Muestra informada | Brecha |
| --- | --- | --- |
| I | 4/9 criterios (44,4 %) | Aceptación íntegra y CI remoto. |
| II | 1/2 (50 %) | Hardware, arte/audio finales y balance opcional. |
| III | 0/2 | M01–M06/J02 solo en candidato privado. |
| IV | 0/1 | IV-01–07/J05 sin acabado final. |
| V | 0/1 | J06 impide concluir UM06. |
| VI | 0/2 | Depende de J06; música final y móvil físico pendientes. |

La matriz de canon local confirma J01–J03 implementados y J04–J07/C01–C10
como propuesta o parcial; no se activa contenido narrativo nuevo en esta fase.

## 7. Errores P0/P1

- **P0:** validación CI remota bloqueada por instalación de medios; no hay
  fallo funcional demostrado.
- **P0:** C03 móvil con posición persistida incorrecta, no reproducible en la
  rama actual y pendiente de un candidato autorizado.
- **P1:** no aceptar `chapter.js`/`combat.js` privados completos por conflicto
  con C120 y riesgo de regresión de guardados, inventario y gate C02.
- **P1:** la cifra de 158 commits no está respaldada por el bundle a472; falta
  el repositorio/base que contenga los 152 commits restantes.
- **P1:** el Site sigue fuera de alcance; no se publicó nada y `main` no fue
  tocado.

## 8. Recomendación de arquitectura y rama

Mantener `feature/dot-recovery-c120` como rama de auditoría y candidato
estable. No crear una fusión masiva. Si se aprueba continuar, crear una rama
derivada para un único parche funcional (primero C02/J01), portar por función,
conservar la fuente de verdad SNES y añadir pruebas de guardado antes de cada
commit. La rama privada `feature/book-i-complete-production` queda aislada y
sin push hasta recibir autorización explícita.

## 9. Plan ordenado posterior (requiere aprobación)

1. Obtener el bundle/base completo que respalde los 158 commits o cerrar esa
   afirmación como no verificable.
2. Habilitar CI sin descargar el SoundFont de 128 MB en cada ejecución (cache
   o artefacto controlado); no cambiar expectativas de pruebas.
3. Integrar selectivamente C02 y la victoria de J01 en una rama nueva, con
   pruebas de migración y reanudación.
4. Recuperar/reproducir C03 en un candidato autorizado y resolver la posición
   persistida.
5. Solo después, ejecutar revisión de campaña completa y solicitar decisión de
   integración/publicación.

## 10. Estado de autorización

Auditoría y recuperación terminadas. No se hizo integración masiva, push de la
rama privada, modificación de `main` ni publicación del Site. Queda pendiente
la aprobación del informe y del plan del punto 9.
