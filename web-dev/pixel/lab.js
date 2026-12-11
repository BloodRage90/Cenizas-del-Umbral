/* global Phaser, document, window, navigator */
'use strict';

const stage = document.querySelector('#stage');
const edition = document.querySelector('#edition');
const filter = document.querySelector('#filter');
const motion = document.querySelector('#motion');
const info = document.querySelector('#info');
const actors = ['cael', 'elara', 'maela', 'ordan', 'nilo'];
const arrows = { ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up' };
const directions = ['down', 'left', 'right', 'up'];
const vectors = [
  [0, 1],
  [-1, 0],
  [1, 0],
  [0, -1],
];
const route = [
  [42, 0],
  [42, 23],
  [-42, 23],
  [-42, -23],
  [0, -23],
  [0, 0],
];
const oldScales = [
  [110, 110],
  [93, 93],
  [110, 110],
  [110, 110],
  [(140 * 82) / 176, 82],
];
const oldOrigins = [0.96, 0.98, 0.94, 0.94, 1];
const foot = { x: 780, y: 773 };
const phaseLength = 8;
const pressed = new Set();
const pointers = new Map();

let playback = false;
let lab;

function setPlayback(next) {
  if (playback === next) return;
  playback = next;
  motion.textContent = next ? 'Pausar recorrido' : 'Reproducir recorrido';
}

function updateStatus() {
  if (stage.dataset.ready !== 'true') return;
  const description =
    edition.value === 'before'
      ? 'Atlas actuales. Maela y Ordan conservan su pose estática.'
      : 'Prototipo. Reposo y marcha dibujados para las cuatro direcciones.';
  info.textContent = description + ' Cámara ×' + lab.cameras.main.zoom.toFixed(2) + '.';
}

function oldFrame(index, direction, distance, moving) {
  if (index === 0) return direction * 6 + (moving ? 1 + (Math.floor(distance / 14) % 4) : 0);
  if (index === 1) return direction * 4 + (moving ? Math.floor(distance / 8) % 4 : 1);
  if (index === 4) return moving ? Math.floor(distance / 6.5) % 4 : 0;
  return index - 2;
}

class PixelLab extends Phaser.Scene {
  preload() {
    this.load.once('loaderror', () => {
      info.textContent = 'No se pudieron cargar los atlas. Recarga para volver a intentar.';
    });
    this.load.image('plaza', '../game/scenes/plaza-forest.webp');
    this.load.spritesheet('old-0', '../game/hero-walk/guardia.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('old-1', '../game/elara-walk.webp');
    this.load.image('residents', '../game/npc-atlas.webp');
    this.load.image('old-4', '../game/npc-citizens.webp');
    for (const id of actors) {
      this.load.spritesheet(id, id + '.png', { frameWidth: 48, frameHeight: 56 });
    }
  }

  create() {
    const elara = this.textures.get('old-1');
    const residents = this.textures.get('residents');
    const courier = this.textures.get('old-4');
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = Math.floor((col * 1254) / 4);
        const y = Math.floor((row * 1254) / 4);
        elara.add(
          row * 4 + col,
          0,
          x,
          y,
          Math.floor(((col + 1) * 1254) / 4) - x,
          Math.floor(((row + 1) * 1254) / 4) - y,
        );
      }
    }
    for (let i = 0; i < 2; i++) residents.add(i, 0, i * 627, 0, 627, 627);
    for (const [i, x] of [204, 359, 514, 669].entries()) courier.add(i, 0, x, 952, 140, 176);

    this.add.image(0, 0, 'plaza').setOrigin(0);
    this.cast = actors.map((id, i) => ({
      before: this.add
        .sprite(0, 0, i === 2 || i === 3 ? 'residents' : 'old-' + i, oldFrame(i, 0, 0, false))
        .setOrigin(0.5, oldOrigins[i])
        .setDisplaySize(...oldScales[i]),
      after: this.add
        .sprite(0, 0, id, 0)
        .setOrigin(0.5, 52 / 56)
        .setScale(2),
      shadow: this.add.ellipse(0, 0, i === 3 ? 38 : 31, 11, 0x23251e, 0.4),
    }));
    lab = this;
    this.restore();
    this.scale.on('resize', () => this.size());
    this.size();
    this.applyFilter();
    stage.dataset.ready = 'true';
    updateStatus();
  }

  restore() {
    this.x = 0;
    this.y = 0;
    this.distance = 0;
    this.direction = 0;
    this.idle = 0;
    this.leg = 0;
    this.rest = 0;
  }

  size() {
    const camera = this.cameras.main;
    // Same formula as CampaignScene, based on the viewport of the device.
    camera.setZoom(
      Math.max(0.82, Math.min(1.3, Math.max(window.innerWidth / 1536, window.innerHeight / 1024))),
    );
    camera.centerOn(foot.x, foot.y - 42);
    updateStatus();
  }

  applyFilter() {
    const mode =
      filter.value === 'linear'
        ? Phaser.Textures.FilterMode.LINEAR
        : Phaser.Textures.FilterMode.NEAREST;
    for (const key of [...actors, 'old-0', 'old-1', 'residents', 'old-4']) {
      this.textures.get(key).setFilter(mode);
    }
  }

  move(dt) {
    const [nx, ny] = vectors.reduce(
      ([x, y], [dx, dy], index) => {
        const direction = directions[index];
        return pressed.has(direction) || [...pointers.values()].includes(direction)
          ? [x + dx, y + dy]
          : [x, y];
      },
      [0, 0],
    );
    const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    const axis = (value) => (Math.abs(value ?? 0) >= 0.3 ? Math.sign(value) : 0);
    const padX = Number(!!pad?.buttons[15]?.pressed) - Number(!!pad?.buttons[14]?.pressed);
    const padY = Number(!!pad?.buttons[13]?.pressed) - Number(!!pad?.buttons[12]?.pressed);
    let dx = nx || padX || axis(pad?.axes[0]);
    let dy = ny || padY || axis(pad?.axes[1]);
    const step = 0.092 * dt;
    if (dx || dy) {
      setPlayback(false);
      const length = Math.hypot(dx, dy);
      dx = Phaser.Math.Clamp(this.x + (dx * step) / length, -59, 59) - this.x;
      dy = Phaser.Math.Clamp(this.y + (dy * step) / length, -33, 33) - this.y;
      return [dx, dy];
    }
    if (!playback) return [0, 0];
    if (this.rest > 0) {
      this.rest -= dt;
      return [0, 0];
    }
    const [targetX, targetY] = route[this.leg];
    dx = targetX - this.x;
    dy = targetY - this.y;
    const length = Math.hypot(dx, dy);
    if (length <= step) {
      this.leg = (this.leg + 1) % route.length;
      this.rest = 570;
      return [dx, dy];
    }
    return [(dx * step) / length, (dy * step) / length];
  }

  update(_, delta) {
    const dt = Math.min(delta, 50);
    const [dx, dy] = this.move(dt);
    const distance = Math.hypot(dx, dy);
    const moving = distance > 0.005;
    if (moving) {
      this.x += dx;
      this.y += dy;
      this.distance += distance;
      this.direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
      this.idle = 0;
    } else {
      this.idle += dt;
    }
    const blink = this.idle % 2350 > 2130 ? 1 : 0;
    const frame =
      this.direction * 8 + (moving ? 2 + (Math.floor(this.distance / phaseLength) % 6) : blink);
    const before = edition.value === 'before';
    const camera = this.cameras.main;
    const align = (position, midpoint, viewport) =>
      filter.value === 'snap'
        ? (Math.round((position - midpoint) * camera.zoom + viewport / 2) - viewport / 2) /
            camera.zoom +
          midpoint
        : position;
    this.cast.forEach(({ before: previous, after: next, shadow }, i) => {
      const x = foot.x + this.x + (i - 2) * 74;
      const y = foot.y + this.y + (i % 2) * 11;
      const sx = align(x, foot.x, camera.width);
      const sy = align(y, foot.y - 42, camera.height);
      shadow
        .setVisible(!before)
        .setPosition(sx, sy)
        .setDepth(y - 0.5);
      previous.setVisible(before);
      next.setVisible(!before);
      if (before) {
        previous
          .setPosition(sx, sy)
          .setDepth(y)
          .setFrame(oldFrame(i, this.direction, this.distance, moving))
          .setFlipX(i === 4 && this.direction === 1);
      } else {
        next.setPosition(sx, sy).setDepth(y).setFrame(frame);
      }
    });

    Object.assign(stage.dataset, {
      x: this.x.toFixed(2),
      y: this.y.toFixed(2),
      distance: this.distance.toFixed(2),
      direction: directions[this.direction],
      frame: String(frame),
      moving: String(moving),
      edition: edition.value,
      filter: filter.value,
    });
  }
}

window.addEventListener('keydown', (event) => {
  if (!arrows[event.key] || event.target?.tagName === 'SELECT') return;
  event.preventDefault();
  pressed.add(arrows[event.key]);
});
window.addEventListener('keyup', (event) => pressed.delete(arrows[event.key]));
function cancelInput() {
  pressed.clear();
  pointers.clear();
  setPlayback(false);
}
window.addEventListener('blur', cancelInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelInput();
});
for (const button of document.querySelectorAll('.pad button')) {
  button.addEventListener('pointerdown', (event) => {
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.dir);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(name, (event) => pointers.delete(event.pointerId));
  }
  // A hardware or assistive click has no pointerdown.
  button.addEventListener('click', (event) => {
    if (event.detail === 0 && lab) {
      pressed.add(button.dataset.dir);
      window.setTimeout(() => pressed.delete(button.dataset.dir), 115);
    }
  });
}
edition.addEventListener('change', () => {
  filter.value = edition.value === 'before' ? 'linear' : 'snap';
  lab?.applyFilter();
  updateStatus();
});
filter.addEventListener('change', () => lab?.applyFilter());
motion.addEventListener('click', () => setPlayback(!playback));
document.querySelector('#reset').addEventListener('click', () => {
  cancelInput();
  lab?.restore();
});

new Phaser.Game({
  type: Phaser.AUTO,
  parent: stage,
  width: stage.clientWidth,
  height: stage.clientHeight,
  backgroundColor: '#27382d',
  scale: { mode: Phaser.Scale.RESIZE },
  render: { antialias: true },
  scene: PixelLab,
});
