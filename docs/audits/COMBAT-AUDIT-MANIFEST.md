# Manifiesto de auditoría de combate

- **Base evaluada:** `544e6d12b0de6a5cf4e1ee240d4091c064cda2f7`
- **Rama:** `feature/combat-depth-audit`
- **Evidencia:** `artifacts/combat-audit/`
- **Matriz:** 14.400 ejecuciones deterministas (6 protagonistas, 3 encuentros, 8
  estrategias, 100 semillas).
- **Sesiones reales:** seis combates de protagonista, una sesión con Elara automática y
  una defensa activa contra el Guardián de ceniza.

## Archivos incluidos

- `balance-summary.json` y `balance-summary.csv`: resultados agregados.
- `balance-runs.json`: trazas por semilla, para reproducir o filtrar casos concretos.
- `ability-utility-matrix.json`: acciones, costes, efectos, riesgos y técnicas combinadas.
- `screenshots/*.png`: estado visual de cada sesión.
- `videos/*.webm`: sesiones capturadas desde `chapter.html` real.

No se incluyen masters, stems, bancos instrumentales, credenciales, dependencias ni
temporales. La propuesta no cambia el motor: los cambios de reglas, IA, arte final y audio
quedan listados como decisiones que requieren aprobación.

## SHA-256 de la evidencia

```text
bb60a27825b78c5f1988fb81ec34ae6bd75d1a7d455623b693e6032f08135dee  ability-utility-matrix.json
1a4f0f2c3c73461cbc6589f354a9716f250b00653179ddbcabba68e8f40e8493  balance-runs.json
1358acf0937722940c5d75cf2cc49a3d94fc5f674bc489b16e498f75a2e6a5c8  balance-summary.csv
99f481ff2b250d57897e532ede02112a21cf16b4d5f458728cf0b37e040bc9dd  balance-summary.json
9864dcd6eeb5ebd79a8a6186b3df57696dfe47365e90291617f4a4ea0e5ae356  screenshots/active-defense-ash.png
57f0500f95c7ee105b1d3bc57d947dadc9de3907ccd4b301eab20f29037d2773  screenshots/arcanista-basic.png
a51ea39ae86d16bc6ffaad6dc416789b1803ebb617e629890ecf568e1a4fc1ff  screenshots/berserker-basic.png
26e304e31813df66ad5a7c0de77215fab1db6b334235bf9db902815f613cf460  screenshots/elara-auto.png
dfd5545a41159eb41a1d87a786ba053bb45548323aeb73bbcb5986b1adc8a8f7  screenshots/explorador-basic.png
fa9e0d128e3d6b8f5ec4a9949135ea949ec8f100568d03c2200686ba9103ab90  screenshots/guardia-basic.png
5ea573302d51cece6d2d8b511ee7136066cf3393e1674d8f6ceff01bb8f297dd  screenshots/sombra-basic.png
76093c9d1e67aa84a66abd43741340a25cc2f81e984df6edd689f6da0230885b  screenshots/tejedor-basic.png
90544f1e06669c1eeffa7b6a24a2e2ad8fa7e6a616a79b8ca4709001aa54bab7  videos/active-defense-ash.webm
59ab8dbd3e219cc954a53925ed4e01462864652101daf740bad7c0a4f1ba86ba  videos/arcanista-basic.webm
dccf28fd6fd3b502b78af202a0c560c8b48c53e5b6831f36a25a999393414100  videos/berserker-basic.webm
43ea0f08f2c60d6993eeb887b611b1e78e1c8b431020025a104fc783a0797cf3  videos/elara-auto.webm
1d08b605e011699e0bbfe29c51e35929083753c8ff0aec0047da821d0c85b21a  videos/explorador-basic.webm
d4d96d0a678cb830a2858532bfb82c02aaaf2e847acfbb57a010209adb8d443b  videos/guardia-basic.webm
1e0a2df53aec405c07462cecd961c0947a75da7662ee43610646214df599cf10  videos/sombra-basic.webm
3f9b83c43b85bedf2fddd291d1ec786dfd2b69af3a617ed708c58853872f43bd  videos/tejedor-basic.webm
```
