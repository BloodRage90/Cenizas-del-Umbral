# Telemetría local de juego

La décima intervención añade dist/telemetry.js como registro de prueba local.
La clave es cenizas-telemetry-v1; no usa red, cookies ni identificadores
personales y conserva como máximo 3000 eventos.

Se registran inicio de sesión, entrada de escena, misión iniciada/completada,
diálogo, cinemática y fase, combate y resultado, inventario, pausa, inactividad
y reintento. Los datos aceptados son IDs de contenido, resultado, viewport y
duración; el nombre del personaje y el contenido de diálogos quedan fuera.

summary() permite un informe humano y exportJSON() permite adjuntar el registro a
una prueba automatizada. Si localStorage está bloqueado el módulo funciona en
memoria y no impide jugar.
