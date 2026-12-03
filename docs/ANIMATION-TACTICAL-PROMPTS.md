# Prompts de animación táctica (propuesta, sin arte definitivo)

Estos briefs usan como referencia los seis atlas aprobados y el pivote RGBA
registrado en `dist/hero-atlas.json`. Ninguno incorpora arte nuevo sin aprobación.

## Cael · Guardia del puente

- **Preparar/bloquear:** escudo al frente, peso bajo, espada detrás; 5 fotogramas,
  64×80 px por celda, pivote en ambos pies, vista lateral derecha.
- **Retroceso/herido:** hombro retrocede y la capa sigue un fotograma; 4 fotogramas,
  sin iconos ni geometría auxiliar, transparencia RGBA.

## Eiren · Explorador

- **Preparar/marcar:** arco elevado y mano señalando la apertura, 5 fotogramas,
  arco visible sin tapar el rostro.
- **Esquiva:** desplazamiento lateral de dos píxeles con recuperación clara, 4
  fotogramas, misma base y escala del atlas aprobado.

## Soren · Tejedor de ceniza

- **Conjuro:** bastón en diagonal y ceniza orbitando en tres puntos, 6 fotogramas,
  el efecto debe quedar detrás de la silueta.
- **Agotado:** hombros caídos y luz del bastón apagada, 4 fotogramas, sin brillo
  adicional que simule un ataque.

## Kaira · Berserker de ceniza

- **Furia:** hacha atrás, cabello y capa con arrastre, 6 fotogramas, lectura clara
  del riesgo defensivo.
- **Crítico:** avance corto y arco del arma en 5 fotogramas; no reutilizar el ataque
  del Guardia.

## Vesper · Sombra

- **Finta:** silueta baja, daga secundaria y capa separada en dos masas, 5
  fotogramas con salida y retorno.
- **Caída:** una rodilla al suelo y capucha visible, 4 fotogramas, pivote estable.

## Nimra · Arcanista

- **Canalizar:** ambas manos al foco, runa contenida y respiración, 6 fotogramas;
  la animación debe pausar antes de disparar.
- **Bloqueo arcano:** esfera delante del torso, 5 fotogramas; evitar duplicar los
  cristales ya presentes en el sprite aprobado.

Todas las hojas: PNG RGBA, sin fondo, celdas uniformes, 4 direcciones solo para
exploración y lateral independiente para combate; definir contactos, pivote y
duración por fotograma antes de producir el atlas final.
