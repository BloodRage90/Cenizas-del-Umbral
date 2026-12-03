# Octava intervención · consolidación del combate jugable

Fecha: 3 de diciembre de 2026  
Repositorio: `BloodRage90/Cenizas-del-Umbral`  
Rama autorizada: `feature/combat-gameplay-integration`  
Base: `feature/combat-tactical-prototype` @ `7bf05b6676e8b26232ca71721bda077ba2a68cac`

## Encargo recibido

Transformar el prototipo táctico en una experiencia jugable dentro de la
campaña, usando el motor, escenarios, atlas, personajes, animaciones y audio
existentes. Corregir las regresiones del auditor sin copiar recursos de otros
juegos, sin reescribir historia/lore y sin tocar `main`, el Site o las partidas.

## Fases solicitadas

1. Unificar zonas, coordenadas, posición visual, distancia, alcance, ocupación,
   coste y posiciones disponibles; validar movimiento contiguo, ida/vuelta,
   ocupación, alcance, área y presupuesto.
2. Integrar una arena lateral experimental opt-in en `chapter.html`/`chapter.js`
   con escenarios y arte reales, sin cuadrícula permanente ni motor paralelo.
3. Usar la iniciativa real y hacer funcional a Elara manual y automática;
   conservar «Resolver rápido» solo como diagnóstico.
4. Convertir la defensa activa en una ventana temporal real con reloj monotónico,
   bloqueo fallido/normal/perfecto, PI y bonificación ofensiva de un solo uso.
5. Versionar el contrato de técnicas combinadas para no cambiar guardados
   antiguos; validar participantes vivos, actor, objetivo, alcance, recursos,
   efectos únicos y animaciones coherentes.
6. Consolidar `spore`, `web` y `charge` con anticipación, contramedida, duración,
   enfriamiento y pruebas.
7. Corregir el simulador a metodología v3: ablation/factorial de arena,
   comportamientos, defensa, técnicas y progresión; incluir encuentros de
   campaña y métricas de rondas, daño, rechazos, utilidad y duración.
8. Conectar las poses aprobadas sin regenerar protagonistas, evitando recuadros,
   contaminación de celdas, doble espejado y daño duplicado.
9. Recuperar el pipeline reproducible FluidSynth/SoundFont; no presentar síntesis
   matemática como audio muestreado ni reemplazar producción sin aprobación.
10. Generar evidencia acción por acción en el capítulo real, escritorio y móvil,
    con errores de consola, recursos fallidos, vídeos, capturas y hashes.
11. Mantener Node 95/95, Playwright 56/56, ESLint sin errores y añadir pruebas
    específicas de los hallazgos.

## Entrega y límites

Se requieren commits independientes por geometría, integración visual, turnos y
defensa, técnicas/comportamientos, balance, audio y documentación/evidencia.
Cada commit estable se respalda solo en la rama de trabajo. La aprobación de
arena publicada, reglas definitivas, balance, técnicas canónicas, arte, música,
merge con `main` y publicación queda reservada al propietario.
