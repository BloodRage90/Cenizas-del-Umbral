# Intervención 13 · auditoría selectiva y consolidación

Fecha: 2026-12-10 · rama: `feature/snes-gameplay-consolidation`

## Evidencia de recuperación

- C120 fue descargado desde el respaldo privado y su SHA-256 coincide con
  `e26fb43f22dd06b8c60edecbb7eb1654696df6ea99c76bce0ddb8be89bfe4e12`.
- El bundle original de `a472cf3` verifica contra `a947eb9`; contiene seis
  commits alcanzables. El bundle C120 reconstruye 158 commits sobre `a472cf3`,
  pero no se importa ni se publica.
- No se ejecutaron scripts ni se incorporaron recursos de audio/arte recibidos.

## Selección aplicada

- **J01:** cerrar las dos ruedas resuelve el Custodio una sola vez, sin un ataque
  adicional; guardados antiguos con ambas ruedas se reparan al cargar.
- **C02:** la secuencia queda pendiente hasta la reunión con Elara; puede
  reanudarse, omitirse o reintentarse sin abrir el bosque prematuramente.
- **Inventario:** la transición de Valdara normaliza carta, broche, folio,
  registro y diapasón sin duplicarlos; las claves históricas de guardado se
  conservan.
- **CI:** la instalación multimedia conserva todos los paquetes y añade caché,
  reintentos y margen para una primera descarga fría.

## No aplicado

- Libro II–VI, previews privados, prototipos J04 y la cifra de 158 commits:
  quedan clasificados como evidencia parcial/documental, no como producción
  jugable integrada.
- C03 móvil (`{x:778,y:896}` frente a `null`) sigue pendiente: el candidato no
  está conectado a la rama actual y no se relajaron sus expectativas.
- No se tocó `main`, el Site ni se hizo publicación.

## Pruebas de esta intervención

- `node --test tests/*.cjs`: **106/106** pruebas, 0 fallos.
- `node scripts/run-tests.cjs`: preflight y regresiones de juego en verde.
- `node tests/hero-visuals.cjs`: matriz visual **144/144**.
- `pnpm.cmd test:static`: en verde.
- `pnpm.cmd lint`: en verde.
- `pnpm.cmd format:check`: en verde.
- `git diff --check`: sin errores (solo avisos normales de conversión CRLF/LF).
- `pnpm.cmd test:e2e`: **64/64** en `desktop`, `landscape-844`,
  `landscape-667` y `mobile-390`; sin errores de consola en las pruebas de
  entrada.
- Run remoto previo de la rama recuperada: `48382877261` (verde, SHA
  `c5f8d786`).
- Run remoto de esta rama: `48532558022` (verde, SHA `7fb0b5a`; los 16 pasos
  del job terminaron correctamente, incluido Playwright de cuatro viewports).
  [Ver ejecución en GitHub](https://github.com/BloodRage90/Cenizas-del-Umbral/actions/runs/48532558022).
- Preview aislado generado por CI: artefacto
  `cenizas-preview-7fb0b5ae1585d66e54f6808b75e3f4bf833f09dd`, disponible hasta
  el 24 de diciembre de 2026, SHA-256
  `64b6f927bfd344435263792021be3cdcea24050f094f3f9182746adca55eb72d`.
