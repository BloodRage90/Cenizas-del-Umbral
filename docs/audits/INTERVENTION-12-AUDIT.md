# Auditoría de Intervención 12

Fecha: 2026-12-07  
Base: fc017225fc30da1f1fb64b09ab9968be34a2fe2c  
Rama: feature/narrative-v31-production-baseline

## Reproducción de la línea base

La auditoría remota reportó 101/104 porque FFprobe no estaba instalado y el
paquete ZIP se inspeccionaba como TAR. El árbol local conserva los cambios UX
previos sin añadirlos a esta intervención. Se reprodujeron las causas en los
scripts de empaquetado y en la ausencia de herramientas audiovisuales del
entorno; no se eliminó ninguna aserción para hacer pasar la suite.

## Correcciones aplicadas

1. scripts/archive.cjs selecciona zip en Linux/macOS y tar de Windows en modo
   ZIP; tests/helpers/zip-list.cjs lee el directorio central ZIP de forma nativa.
2. CI instala FFmpeg/FFprobe, FluidSynth, SoundFont GM, zip/unzip y Chromium de
   Playwright antes de ejecutar las comprobaciones.
3. package.json fija Node 22 y pnpm 11.25.0; .nvmrc y Dev Container repiten el
   contrato. build:info deja rama, commit y canal visibles en el preview.
4. El catálogo de Libro I conserva la Entrega A mediante book1.p01/p02/p03,
   sin resetear guardados ni cambiar las claves históricas.

## Evaluación honesta (100 puntos)

| Área        |    Inicial | Línea base final | Evidencia                                          |
| ----------- | ---------: | ---------------: | -------------------------------------------------- |
| Jugabilidad |      13/20 |            13/20 | E2E previo 56/56; no se rediseñó el combate        |
| Arte        |      10/15 |            10/15 | catálogo de arte y capturas existentes             |
| Animación   |      10/15 |            10/15 | pruebas de locomoción existentes                   |
| Narrativa   |      11/15 |            12/15 | matriz Libro I y trazabilidad V3.1                 |
| Combate     |       8/10 |             8/10 | contratos J01 y suite de combate                   |
| Código      |       6/10 |             8/10 | duplicados eliminados previamente; ZIP/CI portable |
| UX          |        3/5 |              3/5 | cuatro viewports E2E previos                       |
| Rendimiento |        2/5 |              2/5 | no se declara una medición nueva                   |
| Audio       |        2/5 |              2/5 | pipeline documentado, render nuevo pendiente       |
| **Total**   | **65/100** |       **68/100** | mejora técnica, no contenido artístico fingido     |

La subida es deliberadamente pequeña: la documentación y la infraestructura no
se cuentan como mejoras jugables o artísticas.

## Estado de evidencias

- Automatizadas: suite Node, estática, empaquetado, lint, formato y Playwright
  se ejecutan desde el workflow nuevo. La ejecución remota final
  [47833712921](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/47833712921)
  terminó en verde: 104/104 pruebas Node y 56/56 escenarios E2E en los cuatro
  viewports; el artifact aislado
  [cenizas-preview-0caeec3](https://api.github.com/repos/BloodRage90/Cenizas-del-Umbral/actions/artifacts/16065328140)
  se cargó correctamente. El preflight de identidad también quedó en verde en
  [47833712879](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/47833712879).
- Aisladas: el preview de CI se descarga como artifact y muestra branch/commit.
- Manuales pendientes: recorrido continuo Valdara→J01, prueba en teléfono real,
  aprobación de arte/audio y verificación editorial de los seis libros.
- Corregido después de la primera ejecución: el laboratorio de combate móvil
  ya no desborda horizontalmente y la llegada a la plaza reintenta de forma
  segura si el escenario todavía está ocupado. La prueba E2E ahora tolera que
  la cinemática termine entre la detección y el clic de «Saltar», sin convertir
  esa carrera en un reintento ciego. El Site oficial no se modifica.
