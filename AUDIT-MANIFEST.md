# Manifiesto de auditoría · Quinta intervención

Fecha de ejecución: 2 de diciembre de 2026  
Rama: `fix/locomotion-gameplay-orchestral`  
Commit evaluado: `5c8a8a2b9aecb6cddf26d8dad94e763c21d48586`  
Base comparada: `main` (sin merge, push ni publicación)

## Alcance

Se corrigió la orientación física por personaje y dirección en runtime, revisión y clips;
se verificó Nimra en cuatro fondos; se comparó audio con igualación perceptual sin cambiar
la producción; y se registraron siete clips desde `chapter.html` real. Los guardados y
las claves de `localStorage` no se modificaron.

## Trazabilidad

- Punto de partida de esta intervención: `59da08e`.
- Corrección funcional: `5c8a8a2` (`fix: align hero orientation and locomotion capture`).
- Evidencia y cierre documental: `388f5ea` (`docs: close fifth audit with gameplay evidence`).
- Herramientas: Node `v24.22.3`, pnpm `11.25.0`,
  FFmpeg (`ffmpeg version 8.0.1-full_build-www.gyan.dev Copyright (c) 2000-2025 the FFmpeg developers`) y Playwright del proyecto.
- Comandos reproducibles: `node --test tests/*.cjs`, `pnpm lint`, `pnpm test:e2e`,
  `node scripts/capture-locomotion-gameplay.cjs`, `node scripts/capture-nimra-transparency.cjs`,
  `node scripts/render-locomotion-videos.cjs`.

## Artefactos y hashes SHA-256

| Archivo | SHA-256 |
| --- | --- |
| `artifacts/audio-review.png` | `156db0fa3245056d5177b2a2fe38a329486b0b42dfc2d271f3ef150998f59e22` |
| `artifacts/nimra-transparency-review.png` | `6769d15058ac9c9141593cc8a10c7ed6fe7abde236ec6a2316a196d7cf8f0931` |
| `artifacts/audio-demos/alternatives/README.md` | `0fc0ddcf81767bc9d293a84c57f8bdafdb9e77b4fe58828c7a29e7722037c2a4` |
| `artifacts/audio-demos/alternatives/combat-mix-metrics.json` | `a3e60d33b149b278b0509078be9459fbd8c0976b35878756929990db0bd29a16` |
| `artifacts/audio-demos/alternatives/combat-mix.mp3` | `7d8d1dee0ad75d1d0c76787fbbb7d578537589a9c1cc3c2a511632055b85ad66` |
| `artifacts/audio-demos/alternatives/monastery-mix-metrics.json` | `fa0e7e036598cbe3706f0aa781e2c18696adfd48573d286538509976723a7d5f` |
| `artifacts/audio-demos/alternatives/monastery-mix.mp3` | `551174c393aa98371fee81a67f20fcd533264209524f645d660942003177645a` |
| `artifacts/audio-demos/alternatives/valdara-mix-metrics.json` | `a5145a7b72187b8df3b09d0d94d63bf19e094816cbc983f5ee59647793860d84` |
| `artifacts/audio-demos/alternatives/valdara-mix.mp3` | `2f572886d8fe18dc0ed1b14dade2a48670c7f7ec473d42e9ef695d1f0c90474d` |
| `artifacts/locomotion-gameplay/arcanista-gameplay.webm` | `d2788fc4a74497a523ec3787945b3edb7b3127c471801e42d6b874b4e6c9ff1b` |
| `artifacts/locomotion-gameplay/berserker-gameplay.webm` | `e10bebf54bd621807b89e2576f7e31c1321d54a44075d5a93528b639f86b3b46` |
| `artifacts/locomotion-gameplay/elara-gameplay.webm` | `4c1af7e3c09d43b4125c51b53b387c952e49a350fa03f2aba1f6add300fc6cf6` |
| `artifacts/locomotion-gameplay/explorador-gameplay.webm` | `f8f5d05df11cf657ef1cdfa07c50b1fa0e8998c289658cf06e58e3dbede34afd` |
| `artifacts/locomotion-gameplay/guardia-gameplay.webm` | `0e7001c98d5f3c12bc02bad2548e2b67420f0bc159c26a0f6c16b59765b1ff80` |
| `artifacts/locomotion-gameplay/manifest.json` | `3863ac4ba4a8115050982884425d2498f7ee9c8a17ecd54ae94572ce2db222b9` |
| `artifacts/locomotion-gameplay/sombra-gameplay.webm` | `fe156dc22856867c605c002ded4058c75eebeae515741f013365f777fd0dc401` |
| `artifacts/locomotion-gameplay/tejedor-gameplay.webm` | `beaf4fa1d441084fa5c249398587b58117b750ea11de62715c68b72dd5fa9fd8` |
| `artifacts/locomotion-review/arcanista-down.png` | `b07e433b7b9ed09cf454736c0a1695b08d376df2a9f9e7924d180b1a3a1039a8` |
| `artifacts/locomotion-review/arcanista-left.png` | `de0b9b7a50e28a9f07c9a5f45e8a905333eb27c79aa2ab36252c097f52404f93` |
| `artifacts/locomotion-review/arcanista-right.png` | `1b9a66445535d084a8e9bb3e1d18888c238d4c044bcbaa1c8f2e313ebe72831f` |
| `artifacts/locomotion-review/arcanista-up.png` | `a58f95a859c1fe86d424c29ae8e7d7dbd9b0f10d407f71f04671dcb76f975b96` |
| `artifacts/locomotion-review/berserker-down.png` | `6587f2c4e2753e487cf6d4aa07c14d6392606819a3c144fd844f977752e44f81` |
| `artifacts/locomotion-review/berserker-left.png` | `b32254dfb2ddfbad70a49db30be9064070018a9890b00c4ece73402adf875928` |
| `artifacts/locomotion-review/berserker-right.png` | `099edc01dde2ab472caf7dcd351961add77af83f1b1996886bb07793099061ea` |
| `artifacts/locomotion-review/berserker-up.png` | `aa27182fd0eea91863b6f5eabb6bd0af741269ebb14ab192d7d4fcbe8298ad42` |
| `artifacts/locomotion-review/elara-down.png` | `d568252dc4c0f7400bd5a43145168877fe052cdab2c723f2fe90e1ecc5dbb893` |
| `artifacts/locomotion-review/elara-left.png` | `3ec30a2cad3721c11c75bc960c2d9b13bc7395d4768b768d86d0a18d9e91cc79` |
| `artifacts/locomotion-review/elara-right.png` | `757776a5595de59f62cab7a9d43d2f242bb738e5d5dd750d4f79f8840c3ddde7` |
| `artifacts/locomotion-review/elara-up.png` | `613caf2cdf3927f9e34c07276750f41500fa34b2d677c5630029ad327322be82` |
| `artifacts/locomotion-review/explorador-down.png` | `06f4a663015b060671e104512e91efbf86d0e2d34a837d549a90c8744dcd1a68` |
| `artifacts/locomotion-review/explorador-left.png` | `f1686ae265be7e1365f27fe35cd8eb6a705738c85ef23671611e796ba84b1126` |
| `artifacts/locomotion-review/explorador-right.png` | `13d97b163061a5392b03585e6693d6715d2a63a44469c5ebfe4e7d4f649669b1` |
| `artifacts/locomotion-review/explorador-up.png` | `1c555a19691114aad748d0e08ed5f3f883dd53777cec0bc761c985fef02d4ca6` |
| `artifacts/locomotion-review/guardia-down.png` | `c2c44a4b843e1a8451f7c98893c70945b0316e1ad6222f283b01fb732c55fd15` |
| `artifacts/locomotion-review/guardia-left.png` | `50aa2176a16f8f53edb066c3689d4bb8777b54dfebdc0e85bd127817191e01cf` |
| `artifacts/locomotion-review/guardia-right.png` | `129e5c8d580db1f1082c6c9f74318b993e9e2187bd34eb988120118e9e5da4cc` |
| `artifacts/locomotion-review/guardia-up.png` | `ca84d08cba1eddc538df44b396727a4ec73581812809d0e6bc9bc19cd2789e68` |
| `artifacts/locomotion-review/sombra-down.png` | `932a0c44fe02a1d92557e26d02472640cab93b14ee4ddc385d764f106dbb3a65` |
| `artifacts/locomotion-review/sombra-left.png` | `6888aa04132441a4fa4f4230ec64771ac136f753546661641ddcbbec308948bf` |
| `artifacts/locomotion-review/sombra-right.png` | `45ce36f30036a158a799a02f155cf200e221f17dc650963c7ff8d81ee075e1b9` |
| `artifacts/locomotion-review/sombra-up.png` | `58304c8e13886f46ca2bc7cd7f069e4d3f88e12f399af8ca6fbb28157a11438b` |
| `artifacts/locomotion-review/summary.json` | `4fa36d3c37d24cd480718c155b8e7e91935d1a6c01edc09031006d8c871743eb` |
| `artifacts/locomotion-review/tejedor-down.png` | `6f98beb47e4328b376811f87523d6e408db9ceffc18c635bc8fcd21e0be27ca3` |
| `artifacts/locomotion-review/tejedor-left.png` | `8eb0cc2465004658f2ae7e26503bbbdc583acf0fc491359be467b1f05b00f087` |
| `artifacts/locomotion-review/tejedor-right.png` | `e4164827f5fb4026b122d2f02038b244ea3b1a021472afb6b4b4515c9803c746` |
| `artifacts/locomotion-review/tejedor-up.png` | `e607724429f88275880afcb89ea106af4c959feb24f468846b70dba5c724fb21` |
| `artifacts/locomotion-videos/arcanista-locomotion.webm` | `fdade94dfd1b8272cd5cf2af507ffd57c60dd62a605e19f2e12e9b4e55570f63` |
| `artifacts/locomotion-videos/berserker-locomotion.webm` | `e364af7c631940c993011557d7181065b833d3987d69a17a348c920cb6e1e5fe` |
| `artifacts/locomotion-videos/elara-locomotion.webm` | `29ee386438c049a5f9ade091902d34462384666db789a19d6212ff760c8921ec` |
| `artifacts/locomotion-videos/explorador-locomotion.webm` | `c0a5e4b2732ec00cabfe12b04c1d40fcacb37fecd0fe50d94fd6693293853f17` |
| `artifacts/locomotion-videos/guardia-locomotion.webm` | `7fe6db528a8b8153928ccffbf399c2b1ac694ec452709aba8389119888e1afa8` |
| `artifacts/locomotion-videos/sombra-locomotion.webm` | `6f1878f3c7d8ad3cc113b5fe6e87f38d1558a07c9470e581a74a4016894ce018` |
| `artifacts/locomotion-videos/tejedor-locomotion.webm` | `572c9b90dbe5f0529b96675b68d68bbf02e184f3b014624c5ef89fac48c9da9a` |

## Tamaño y exclusiones

Los clips y capturas son evidencia liviana. El paquete de auditoría excluye masters WAV,
stems, MIDI, bancos, `node_modules`, temporales y credenciales. Los masters/stems se
conservan en la rama local de trabajo para reproducibilidad; no se reescribe su historial.

## Estado de integración

`integration/locomotion-audio-clean` se creará desde `main` actualizado y recibirá solo
runtime, pruebas, documentos y evidencia necesaria. Su contenido, tamaño, exclusiones,
riesgos y resultado de pruebas se documentarán en esta misma auditoría. La publicación en
GitHub/Sites queda expresamente fuera de alcance.

## Diferencias frente a main

`git diff --stat main...HEAD` al generar este manifiesto:

```text
CHANGELOG.md                                       |  76 ++-
 art/audio-review.html                              | 563 +++++++++++++++++++++
 art/locomotion-review.html                         | 270 ++++++++++
 art/nimra-transparency-review.html                 |  45 ++
 artifacts/audio-demos/README.md                    |  12 +
 artifacts/audio-demos/alternatives/README.md       |   8 +
 .../alternatives/combat-mix-metrics.json           |  12 +
 artifacts/audio-demos/alternatives/combat-mix.mp3  | Bin 0 -> 3661455 bytes
 .../alternatives/monastery-mix-metrics.json        |  12 +
 .../audio-demos/alternatives/monastery-mix.mp3     | Bin 0 -> 3883406 bytes
 .../alternatives/valdara-mix-metrics.json          |  12 +
 artifacts/audio-demos/alternatives/valdara-mix.mp3 | Bin 0 -> 4092804 bytes
 artifacts/audio-demos/compressed/combat-new.mp3    | Bin 0 -> 3661459 bytes
 artifacts/audio-demos/compressed/combat-new.ogg    | Bin 0 -> 3353517 bytes
 artifacts/audio-demos/compressed/monastery-new.mp3 | Bin 0 -> 3883405 bytes
 artifacts/audio-demos/compressed/monastery-new.ogg | Bin 0 -> 3754242 bytes
 artifacts/audio-demos/compressed/valdara-new.mp3   | Bin 0 -> 4092795 bytes
 artifacts/audio-demos/compressed/valdara-new.ogg   | Bin 0 -> 3819902 bytes
 artifacts/audio-demos/masters/combat-new.wav       | Bin 0 -> 40347750 bytes
 artifacts/audio-demos/masters/monastery-new.wav    | Bin 0 -> 42793062 bytes
 artifacts/audio-demos/masters/valdara-new.wav      | Bin 0 -> 45106278 bytes
 artifacts/audio-demos/midi/combat-new.mid          | Bin 0 -> 24828 bytes
 artifacts/audio-demos/midi/monastery-new.mid       | Bin 0 -> 15406 bytes
 artifacts/audio-demos/midi/valdara-new.mid         | Bin 0 -> 20898 bytes
 artifacts/audio-demos/source/combat-new-bass.mid   | Bin 0 -> 4747 bytes
 .../audio-demos/source/combat-new-counter.mid      | Bin 0 -> 2697 bytes
 .../audio-demos/source/combat-new-harmony.mid      | Bin 0 -> 6234 bytes
 artifacts/audio-demos/source/combat-new-melody.mid | Bin 0 -> 4676 bytes
 .../audio-demos/source/combat-new-metrics.json     |  16 +
 .../audio-demos/source/combat-new-percussion.mid   | Bin 0 -> 6838 bytes
 artifacts/audio-demos/source/combat-new.json       |  92 ++++
 .../audio-demos/source/monastery-new-bass.mid      | Bin 0 -> 1877 bytes
 .../audio-demos/source/monastery-new-counter.mid   | Bin 0 -> 1827 bytes
 .../audio-demos/source/monastery-new-harmony.mid   | Bin 0 -> 4720 bytes
 .../audio-demos/source/monastery-new-melody.mid    | Bin 0 -> 3456 bytes
 .../audio-demos/source/monastery-new-metrics.json  |  16 +
 .../source/monastery-new-percussion.mid            | Bin 0 -> 3930 bytes
 artifacts/audio-demos/source/monastery-new.json    |  92 ++++
 artifacts/audio-demos/source/valdara-new-bass.mid  | Bin 0 -> 2475 bytes
 .../audio-demos/source/valdara-new-counter.mid     | Bin 0 -> 2730 bytes
 .../audio-demos/source/valdara-new-harmony.mid     | Bin 0 -> 6267 bytes
 .../audio-demos/source/valdara-new-melody.mid      | Bin 0 -> 4713 bytes
 .../audio-demos/source/valdara-new-metrics.json    |  16 +
 .../audio-demos/source/valdara-new-percussion.mid  | Bin 0 -> 5209 bytes
 artifacts/audio-demos/source/valdara-new.json      |  92 ++++
 artifacts/audio-demos/stems/combat-new-bass.wav    | Bin 0 -> 6956110 bytes
 artifacts/audio-demos/stems/combat-new-counter.wav | Bin 0 -> 6963278 bytes
 artifacts/audio-demos/stems/combat-new-harmony.wav | Bin 0 -> 7032910 bytes
 artifacts/audio-demos/stems/combat-new-melody.wav  | Bin 0 -> 6973518 bytes
 .../audio-demos/stems/combat-new-percussion.wav    | Bin 0 -> 7319630 bytes
 artifacts/audio-demos/stems/monastery-new-bass.wav | Bin 0 -> 7426126 bytes
 .../audio-demos/stems/monastery-new-counter.wav    | Bin 0 -> 7763022 bytes
 .../audio-demos/stems/monastery-new-harmony.wav    | Bin 0 -> 7481422 bytes
 .../audio-demos/stems/monastery-new-melody.wav     | Bin 0 -> 7464014 bytes
 .../audio-demos/stems/monastery-new-percussion.wav | Bin 0 -> 7409742 bytes
 artifacts/audio-demos/stems/valdara-new-bass.wav   | Bin 0 -> 7808078 bytes
 .../audio-demos/stems/valdara-new-counter.wav      | Bin 0 -> 8181838 bytes
 .../audio-demos/stems/valdara-new-harmony.wav      | Bin 0 -> 7886926 bytes
 artifacts/audio-demos/stems/valdara-new-melody.wav | Bin 0 -> 7830606 bytes
 .../audio-demos/stems/valdara-new-percussion.wav   | Bin 0 -> 7818318 bytes
 artifacts/audio-review.png                         | Bin 0 -> 495999 bytes
 artifacts/audit-test-results.txt                   |  23 +
 artifacts/cenizas-audit-2026-12-02.zip             | Bin 0 -> 31313202 bytes
 artifacts/locomotion-review.zip                    | Bin 0 -> 3034884 bytes
 artifacts/locomotion-review/arcanista-down.png     | Bin 0 -> 83532 bytes
 artifacts/locomotion-review/arcanista-left.png     | Bin 0 -> 84103 bytes
 artifacts/locomotion-review/arcanista-right.png    | Bin 0 -> 84311 bytes
 artifacts/locomotion-review/arcanista-up.png       | Bin 0 -> 80244 bytes
 artifacts/locomotion-review/berserker-down.png     | Bin 0 -> 94243 bytes
 artifacts/locomotion-review/berserker-left.png     | Bin 0 -> 93460 bytes
 artifacts/locomotion-review/berserker-right.png    | Bin 0 -> 94882 bytes
 artifacts/locomotion-review/berserker-up.png       | Bin 0 -> 90347 bytes
 artifacts/locomotion-review/elara-down.png         | Bin 0 -> 80398 bytes
 artifacts/locomotion-review/elara-left.png         | Bin 0 -> 82048 bytes
 artifacts/locomotion-review/elara-right.png        | Bin 0 -> 81668 bytes
 artifacts/locomotion-review/elara-up.png           | Bin 0 -> 76313 bytes
 artifacts/locomotion-review/explorador-down.png    | Bin 0 -> 86052 bytes
 artifacts/locomotion-review/explorador-left.png    | Bin 0 -> 85692 bytes
 artifacts/locomotion-review/explorador-right.png   | Bin 0 -> 86129 bytes
 artifacts/locomotion-review/explorador-up.png      | Bin 0 -> 82673 bytes
 artifacts/locomotion-review/guardia-down.png       | Bin 0 -> 87855 bytes
 artifacts/locomotion-review/guardia-left.png       | Bin 0 -> 83177 bytes
 artifacts/locomotion-review/guardia-right.png      | Bin 0 -> 83530 bytes
 artifacts/locomotion-review/guardia-up.png         | Bin 0 -> 79010 bytes
 artifacts/locomotion-review/sombra-down.png        | Bin 0 -> 73769 bytes
 artifacts/locomotion-review/sombra-left.png        | Bin 0 -> 71351 bytes
 artifacts/locomotion-review/sombra-right.png       | Bin 0 -> 71674 bytes
 artifacts/locomotion-review/sombra-up.png          | Bin 0 -> 68617 bytes
 artifacts/locomotion-review/summary.json           |   6 +
 artifacts/locomotion-review/tejedor-down.png       | Bin 0 -> 90670 bytes
 artifacts/locomotion-review/tejedor-left.png       | Bin 0 -> 86049 bytes
 artifacts/locomotion-review/tejedor-right.png      | Bin 0 -> 87044 bytes
 artifacts/locomotion-review/tejedor-up.png         | Bin 0 -> 88043 bytes
 artifacts/locomotion-videos/README.md              |  12 +
 .../locomotion-videos/arcanista-locomotion.webm    | Bin 0 -> 106579 bytes
 .../locomotion-videos/berserker-locomotion.webm    | Bin 0 -> 119301 bytes
 artifacts/locomotion-videos/elara-locomotion.webm  | Bin 0 -> 98615 bytes
 .../locomotion-videos/explorador-locomotion.webm   | Bin 0 -> 95370 bytes
 .../locomotion-videos/guardia-locomotion.webm      | Bin 0 -> 95268 bytes
 artifacts/locomotion-videos/sombra-locomotion.webm | Bin 0 -> 63982 bytes
 .../locomotion-videos/tejedor-locomotion.webm      | Bin 0 -> 105157 bytes
 dist/chapter.js                                    |  12 +-
 dist/game.js                                       |  12 +-
 dist/hero-atlas.json                               | 268 +++++++++-
 dist/hero-visuals.js                               |  63 ++-
 dist/locomotion.js                                 |  26 +-
 dist/music.css                                     |   2 +-
 dist/music.js                                      |  24 +-
 docs/ART-BRIEF.md                                  |  17 +-
 docs/AUDIO-DIRECTION.md                            |  68 +++
 docs/AUDIO-MIX-ALTERNATIVES.md                     |  15 +
 docs/AUDIO-PIPELINE-BLOCKER.md                     |  67 +++
 docs/EPERM-REPORT.md                               |  45 ++
 docs/GAMEPLAY-BASELINE.md                          |  54 ++
 docs/GAMEPLAY-QA.md                                |  43 ++
 docs/INTEGRATION-PROPOSAL.md                       |  60 +++
 docs/LOCOMOTION-ART-GAPS.md                        |  47 ++
 docs/LOCOMOTION-ART-PROMPTS.md                     |  89 ++++
 docs/LOCOMOTION-AUDIT.md                           |  58 +++
 docs/LOCOMOTION-QUALITY-MATRIX.md                  |  25 +
 docs/ORCHESTRAL-DEMO-NOTES.md                      |  44 ++
 docs/PERFORMANCE-BASELINE.md                       |  53 ++
 docs/PLAYTEST-REPORT.md                            |  95 ++++
 docs/SOUNDTRACK-LICENSES.md                        |  73 +++
 eslint.config.js                                   |  20 +
 package.json                                       |  12 +-
 scripts/build-audio-mix-alternatives.cjs           | 117 +++++
 scripts/build-hero-atlases.cjs                     |  43 +-
 scripts/capture-audio-review.cjs                   | 162 ++++++
 scripts/capture-locomotion-gameplay.cjs            | 184 +++++++
 scripts/capture-locomotion-review.cjs              | 119 +++++
 scripts/capture-nimra-transparency.cjs             |  32 ++
 scripts/compose-orchestral-demos.cjs               | 426 ++++++++++++++++
 scripts/measure-performance.cjs                    | 129 +++++
 scripts/package-audit.cjs                          | 106 ++++
 scripts/package-locomotion-review.cjs              |  29 ++
 scripts/render-locomotion-videos.cjs               |  87 ++++
 scripts/serve-review.cjs                           |  41 ++
 scripts/verify-music-preview.cjs                   | 110 ++++
 tests/audio-mix-alternatives.cjs                   |  30 ++
 tests/audio-pipeline.cjs                           |  43 ++
 tests/audio-review.cjs                             |  30 ++
 tests/e2e/combat-hero-sprites.spec.cjs             |   2 +-
 tests/exploration-locomotion.cjs                   |   4 +-
 tests/hero-art.cjs                                 |   3 +-
 tests/hero-atlas-integrity.cjs                     |  91 ++++
 tests/hero-orientation.cjs                         | 104 ++++
 tests/locomotion-cadence.cjs                       |  11 +
 tests/locomotion-pose-sheet.cjs                    |  10 +-
 tests/locomotion-review.cjs                        |  46 ++
 tests/music.cjs                                    | 191 ++++++-
 tests/nimra-transparency.cjs                       |  27 +
 tests/package-audit.cjs                            |  35 ++
 153 files changed, 4771 insertions(+), 108 deletions(-)
```
