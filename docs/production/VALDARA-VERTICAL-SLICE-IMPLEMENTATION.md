# Vertical slice ejecutable: C01 → creador → Valdara → J01 → reunión → C02

## Estado

- C01 «La cera y el silencio» se abre desde «Juego nuevo», usa el vídeo
  existente `dist/intro.mp4` y cuatro fondos pixel aprobados. La secuencia
  comienza sin protagonista seleccionado, muestra la carta, el sello, el río,
  el puente, Valdara y Elara, y termina en el creador. La duración objetivo
  de diseño es 75 s; no se declara como 75 s efectivos hasta medir el recorrido.
- Tiene subtítulos WebVTT, pausa, continuar, saltar, teclado, toque, control de
  volumen y respeto por prefers-reduced-motion.
- Al terminar llama al creador existente. No borra ni sobrescribe el guardado:
  CenizasBridge.startNew() mantiene su copia de seguridad actual.
- Tras una victoria de `custodian`, el estado queda en `c02Pending` y la ruta
  bloquea la salida al bosque. El jugador vuelve a la plaza y habla con Elara;
  solo al aceptar la reunión se reproduce C02 «La carta conserva una copia».
  La cinemática muestra las pruebas, la protección de las familias y la salida
  al bosque, y no se reproduce automáticamente al ganar J01. J04 no se activa.

## Contratos conservados

Los NPC usan `guard.webp`, atlas de residentes y sus módulos existentes. El
protagonista solo se usa como protagonista; no se pinta sobre Elara, Maela,
Ordan ni Darien. Las banderas nuevas (`c02Pending`, `c02Seen`,
`forestUnlocked`) son aditivas y no sustituyen `cenizas-campaign-v2`. Un
guardado que ya tenga `custodian` puede migrarse: el adaptador propone volver a
la plaza, sin borrar progreso.

## Pendiente del slice

La mezcla musical final de C01/C02 sigue pendiente de render externo. Se usa el
tema existente como previsualización y se documenta el bloqueo en el informe de
audio; no se declara una composición nueva como final. La entrega A conserva
los briefs de posta, camino, mirador, puente y plaza en
`BOOK-I-ART-BRIEF.md` para producción artística posterior.
