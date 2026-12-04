# Vertical slice ejecutable: C01 → Valdara → J01 → C02

## Estado

- C01 «La cera y el silencio» se abre desde «Juego nuevo», usa el vídeo
  existente dist/intro.mp4 y cuatro fondos pixel de Valdara/Umbral. La secuencia
  suma una apertura de 28 s y escenas jugables de transición hasta una duración
  objetivo de 60–90 s; no es una pantalla de texto estática.
- Tiene subtítulos WebVTT, pausa, continuar, saltar, teclado, toque, control de
  volumen y respeto por prefers-reduced-motion.
- Al terminar llama al creador existente. No borra ni sobrescribe el guardado:
  CenizasBridge.startNew() mantiene su copia de seguridad actual.
- Tras una victoria de custodian, C02 muestra pruebas, familias y la primera
  pista ambigua de la copia que Elara conserva. Solo después ofrece partir al
  bosque. J04 no se activa.

## Contratos conservados

Los NPC usan guard.webp, atlas de residentes y sus módulos existentes. El
protagonista solo se usa como protagonista; no se pinta sobre Elara, Maela,
Ordan ni Darien. Las banderas nuevas (c02Seen, forestUnlocked) son aditivas y
no sustituyen cenizas-campaign-v2.

## Pendiente del slice

La mezcla musical final de C01/C02 sigue pendiente de render externo. Se usa el
tema existente como previsualización y se documenta el bloqueo en el informe de
audio; no se declara una composición nueva como final.
