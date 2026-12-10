# Referencias de diseño

Estas referencias se consultaron como patrones de diseño. No se copió código ni se incorporó una dependencia de terceros en `dist/`.

| Repositorio | Tareas | Qué se estudió/adaptó | Licencia / integración |
|---|---|---|---|
| [googlechrome/modern-web-guidance](https://github.com/googlechrome/modern-web-guidance) | RSI / responsive UI | Recomendaciones de controles táctiles, accesibilidad y carga de imágenes | Referencia; no se copió código. La búsqueda CLI no pudo ejecutarse porque `npx` no está instalado en este entorno |
| [donth77/reach-the-relay](https://github.com/donth77/reach-the-relay) | 1, 8 | Orden de turnos y lectura de la línea temporal | Referencia; no se integró código |
| [luigi3141/aetheria](https://github.com/luigi3141/aetheria) | 1 | Separación de escena y estado de combate | Referencia; no se integró código |
| [jvandeus/TriggerBattleSystem](https://github.com/jvandeus/TriggerBattleSystem) | 2 | Modelo declarativo de técnicas combinadas | Adaptado a `dist/combat-systems.js`; no se copió código |
| [KonstantinDjairo/Chrono-Trigger-C](https://github.com/KonstantinDjairo/Chrono-Trigger-C) | 2 | Idea de fórmulas de daño compuestas | Referencia conceptual; no se integró código |
| [networkingguru/incursion-roguelike](https://github.com/networkingguru/incursion-roguelike) | 4 | Convertir rasgos de raza en verbos jugables | Referencia; no se integró código |
| [TheDroidYourLookingFor/EmberQuest](https://github.com/TheDroidYourLookingFor/EmberQuest) | 4, 5 | Flujo de creación con raza y clase | Referencia; no se integró código |
| [alife-sdk/ai](https://github.com/alife-sdk/ai) / [visual-novel-dialogue](https://github.com/robingamedev/visual-novel-dialogue) | 4, 9 | Diálogo condicional y estados narrativos | Referencia; no se integró código |
| [gvorbeck/codex-quest](https://github.com/gvorbeck/codex-quest) | 5 | Creación como asistente con previsualización | Referencia; no se integró código |
| [vykymoon/rpg-character-creator](https://github.com/vykymoon/rpg-character-creator) | 5 | Estructura por pasos y validación | Referencia; no se integró código |
| [Chupacharcos/Adaptive-Music-Engine](https://github.com/Chupacharcos/Adaptive-Music-Engine) | 7 | Crossfade entre capas/contextos | El repositorio actual conserva un crossfade propio; no se vendoriza código. Verificar licencia MIT antes de una futura integración |

El motor sigue siendo Phaser 3 + JavaScript sin build. Las claves `cenizas-character-v1`, `cenizas-campaign-v2` y `cenizas-valdara-v1` se conservan.

## Intervención 15

| Fuente consultada | Aplicación en esta rama |
|---|---|
| [googlechrome/modern-web-guidance · accesibilidad](https://github.com/GoogleChrome/modern-web-guidance/blob/583b65a/skills/modern-web-guidance/guides/accessibility/accessibility.md) | C02 usa diálogo nativo, foco inicial en Continuar, región de narración única y botones principales de al menos 44 px. Playwright prueba teclado y controles visibles en los cuatro tamaños. |
| [byWulf/threejs-dice · DiceD20](https://github.com/byWulf/threejs-dice/blob/fbefa73/lib/dice.js) | Revisión de la topología icosaédrica del d20 y su atribución existente en `dist/dice.js`. MIT, copyright 2017 Michael Wolf. |
| [jvandeus/TriggerBattleSystem](https://github.com/jvandeus/TriggerBattleSystem/tree/ae73fcb) | Referencia de diseño para separar técnicas y estadísticas de combate. Los controles de focos llaman a la acción de mecanismo existente. |
| [KonstantinDjairo/Chrono-Trigger-C · Batalha.c](https://github.com/KonstantinDjairo/Chrono-Trigger-C/blob/81b6fbd/Batalha.c) | Referencia comparativa de fórmulas de daño con estadísticas y tiradas. La prueba J04 de daño verifica el resultado con las reglas propias del juego. |
| [Chupacharcos/Adaptive-Music-Engine](https://github.com/Chupacharcos/Adaptive-Music-Engine/tree/bb649fb) | Comparación entre capas sincronizadas al compás y el fundido de 900 ms del juego entre dos canales en `dist/music.js`. C02 respeta la preferencia de música. |
| [sgossner/VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE/tree/4403009) | Referencia de biblioteca orquestal para audiciones externas. CI continúa con su SoundFont GM. |
| [sfztools/sfizz-render](https://github.com/sfztools/sfizz-render/tree/923c0e2) | Referencia de render externo MIDI + SFZ → WAV. El render de CI conserva FluidSynth y FFmpeg. |
| [musescore/MuseScore](https://github.com/musescore/MuseScore/tree/3529ad4) | Referencia de edición de partituras e intercambio MIDI/MusicXML fuera del navegador. El compositor de CI conserva su generación de MIDI. |
