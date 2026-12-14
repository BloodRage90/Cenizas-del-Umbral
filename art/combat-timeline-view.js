/* global Phaser, document, window */
(function () {
  'use strict';
  const host = document.querySelector('#timeline-stage');
  const assets = host.dataset.assets;
  const { marks } = window.CenizasCombatTimeline;
  let scene;
  let pendingView;

  class ActionStage extends Phaser.Scene {
    preload() {
      for (const id of ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista']) {
        this.load.spritesheet(id, assets + 'combat-heroes/' + id + '.png', {
          frameWidth: 256,
          frameHeight: 256,
        });
      }
      this.load.image('elara', assets + 'elara-combat.webp');
      for (const id of Object.keys(window.CenizasRules.variants)) {
        this.load.image(id, assets + 'enemies/' + id + '.png');
      }
    }

    create() {
      const elara = this.textures.get('elara');
      for (let i = 0; i < 4; i++) elara.add(i, 0, (i % 2) * 627, Math.floor(i / 2) * 627, 627, 627);
      this.add.ellipse(180, 111, 343, 31, 0x445449, 0.44);
      this.units = {
        hero: this.add
          .sprite(83, 113, 'guardia', 0)
          .setOrigin(0.5, 236 / 256)
          .setDisplaySize(95, 95)
          .setDepth(2),
        elara: this.add
          .sprite(39, 128, 'elara', 0)
          .setOrigin(0.5, 0.91)
          .setDisplaySize(78, 78)
          .setDepth(3),
        enemy: this.add
          .sprite(267, 111, 'fungal-brute')
          .setOrigin(0.5, 0.98)
          .setDisplaySize(69, 88)
          .setDepth(1),
      };
      this.flash = this.add.circle(0, 0, 12, 0xffdb86).setDepth(4).setVisible(false);
      scene = this;
      if (pendingView) this.draw(...pendingView);
    }

    draw(edition, battle, action, age, phase, reduced) {
      this.units.enemy.setTexture(battle.enemy.sprite).setDisplaySize(94, 94);
      const active = action && this.units[action.actor];
      const target = action && this.units[action.target];
      const home = { hero: 83, elara: 39, enemy: 267 };
      for (const [id, unit] of Object.entries(this.units)) {
        const character = battle.s.units.find((item) => item.id === id);
        unit
          .setVisible(Boolean(character))
          .setX(home[id])
          .setAlpha(character?.hp > 0 ? 1 : 0.28)
          .clearTint();
      }
      const advancing =
        action &&
        (action.kind === 'enemy'
          ? action.executing
          : ['auto', 'act', 'tech'].includes(action.kind));
      const lunge =
        !advancing || !target || reduced || phase === 'interrupted'
          ? 0
          : age < marks.contact
            ? Math.min(1, age / marks.open)
            : Math.max(0, 1 - (age - marks.contact) / (marks.end - marks.contact));
      if (active && target) active.x += (target.x - active.x) * 0.62 * lunge;
      const contact = advancing && target && phase === 'impact';
      if (contact) target.setTint(0xf3a781);
      this.flash.setVisible(Boolean(contact && !reduced));
      if (contact)
        this.flash
          .setPosition(target.x, target.y - 38)
          .setAlpha(Math.max(0.1, 1 - (age - marks.contact) / 180));
      const attacking = advancing && phase !== 'charge' && phase !== 'interrupted';
      this.units.hero.setTexture(
        edition,
        action?.actor === 'hero' && attacking && !reduced
          ? age < marks.contact
            ? 1
            : age < marks.recover
              ? 2
              : 3
          : 0,
      );
      this.units.elara.setFrame(
        action?.actor === 'elara' && attacking && !reduced
          ? age < marks.contact
            ? 1
            : age < marks.recover
              ? 2
              : 3
          : 0,
      );
    }
  }

  window.CenizasCombatView = function (...args) {
    pendingView = args;
    if (!host.dataset.booted) {
      host.dataset.booted = 'true';
      new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        width: 360,
        height: 142,
        backgroundColor: '#0b2119',
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        input: { keyboard: false, mouse: false, touch: false },
        scene: ActionStage,
      });
    }
    scene?.draw(...args);
  };
})();
