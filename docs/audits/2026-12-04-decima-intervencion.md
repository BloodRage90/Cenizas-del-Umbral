# Auditoría de implementación — décima intervención

## Reproducido y corregido

- El modo de arena podía combinar el estado de la campaña con el estado del
  combate. Se corrigió a una única fuente para encuentros nuevos y se añadió
  regresión de carga/restauración.
- Juego nuevo mostraba una ranura de vídeo estática aunque existía un vídeo de
  28 s. Ahora inicia C01 en un diálogo nativo con escenas, subtítulos, pausa,
  continuar y salto; la duración de producción se completa con escenas
  reutilizando assets existentes.
- La victoria de J01 no tenía una transición C02 conectada al siguiente objetivo.
  Ahora guarda c02Seen, presenta pruebas y ofrece la salida al bosque sin
  iniciar J04.

## No se afirma como terminado

El audio nuevo no fue renderizado por falta de FluidSynth/SoundFont. J04–J07
siguen sin IDs activos y sus artes son marcadores de producción. La prueba
manual en cuatro viewports y el video de evidencia deben ejecutarse en el
navegador de publicación antes de declarar el slice aprobado.

## Evidencia automatizada

Los contratos de misión, bestiario, telemetría, C01 y arena están cubiertos por
101/101 pruebas Node. Playwright terminó con 56/56 casos en 1280×720, 844×390,
667×375 y 390×844; los casos de entrada y campaña no reportaron errores de
consola. El recorrido Juego nuevo → plaza jugable quedó entre 22,6 y 25,3 s en
los cuatro proyectos probados, por debajo de la meta de 45 s.

El comando de Playwright regenera las capturas de evidencia en
artifacts/ux/after. Esas capturas se conservan como salida de QA local y no se
incluyen automáticamente en la rama para evitar reemplazar evidencia anterior
sin revisión visual.
