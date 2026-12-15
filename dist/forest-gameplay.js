/* global module */
(function (root) {
  'use strict';

  const attacks = {
    lash: { label: 'Latigazo · prepara el bloqueo', interruptible: false },
    sweep: { label: 'Barrido de raíces · puedes interrumpir', interruptible: true },
    vine: { label: 'Enredadera · amenaza de inmovilización', interruptible: true },
    guard: { label: 'El sauce protege sus raíces', interruptible: false },
  };

  function target(battle, pattern) {
    const units = battle.s.units.filter((u) => u.team === 'party' && u.hp > 0);
    return units.sort((a, b) => {
      if (pattern === 'vine')
        return Number(Boolean(a.webbed)) - Number(Boolean(b.webbed)) || b.hp - a.hp;
      if (pattern === 'sweep')
        return Number(Boolean(a.guard)) - Number(Boolean(b.guard)) || a.hp - b.hp;
      return a.hp / a.max - b.hp / b.max;
    })[0];
  }

  function enemyIntent(battle, timing) {
    const s = battle.s;
    const phase = s.kind === 'j04' && s.j04Foci.length ? 'foco aislado' : 'formación intacta';
    const pattern =
      s.kind === 'j04'
        ? s.warning?.type === 'j04-sweep'
          ? 'sweep'
          : s.j04Foci.length === 1 && s.round % 3 === 0
            ? 'guard'
            : 'lash'
        : battle.enemy.hp <= battle.enemy.max / 2 && s.round % 3 === 0
          ? 'guard'
          : s.round % 2
            ? 'vine'
            : 'lash';
    const attack = attacks[pattern];
    return {
      kind: 'enemy',
      actor: 'enemy',
      target: target(battle, pattern)?.id,
      pattern,
      announce: s.kind === 'j04' ? attack.label + ' · ' + phase : attack.label,
      charged: attack.interruptible,
      executing: pattern !== 'guard',
      reaction: pattern !== 'guard' && timing ? 'block' : null,
      interruptible: attack.interruptible && s.pi >= 2,
      partiallyInterruptible: attack.interruptible && s.pi >= 1,
    };
  }

  function nativeIntent(battle, timing) {
    const { warning, opening, cancelNext, pi, kind, units } = battle.s;
    const strongest = ['pulse', 'radius'].includes(warning?.type) || warning?.action === 'heavy';
    const boss = ['custodian', 'sentinel', 'ash'].includes(kind);
    const executing =
      !cancelNext &&
      (boss
        ? kind === 'ash' || Boolean(warning)
        : !opening && warning?.type === 'pattern' && !['guard', 'pulse'].includes(warning.action));
    const foe = battle.enemy;
    const victims = units.filter((u) => u.team === 'party' && u.hp > 0);
    victims.sort((a, b) => {
      if (warning?.action === 'curse') return b.hp - a.hp;
      if (strongest) return Number(Boolean(a.guard)) - Number(Boolean(b.guard)) || b.hp - a.hp;
      return a.hp / a.max - b.hp / b.max;
    });
    const victim = victims[0];
    const phase = !boss
      ? ''
      : battle.s.exposed
        ? ' · núcleo expuesto'
        : battle.s.wheels?.length
          ? ' · sello debilitado'
          : ' · sello intacto';
    return {
      kind: 'enemy',
      actor: foe.id,
      target: victim?.id,
      native: true,
      announce: !executing
        ? null
        : strongest
          ? 'Descarga anunciada · puedes interrumpir' + phase
          : 'Golpe anunciado · prepara el bloqueo' + phase,
      charged: executing && strongest,
      executing,
      reaction: executing && timing ? 'block' : null,
      interruptible: executing && strongest && pi >= 2,
      partiallyInterruptible: executing && strongest && pi >= 1,
    };
  }

  function applyNativeEnemy(battle, action) {
    if (battle.s.result || battle.actor?.id !== action.actor) return false;
    const input = action.input;
    if (input?.kind === 'interrupt' && action.interruptible && battle.spendPI(2)) {
      battle.s.cancelNext = false;
      battle.s.warning = null;
      battle.log('Interrupción total: ataque cancelado.');
      battle.end();
      return true;
    }
    if (input?.kind === 'disrupt' && action.partiallyInterruptible && battle.spendPI(1)) {
      battle.reaction = 'dodge';
      battle.log('Interrupción parcial: daño reducido.');
    } else if (input?.kind === 'block' && action.target) {
      battle.prepareBlock(action.target, { clock: 'simulation', duration: 1200 });
      battle.resolveBlock(input.age);
    }
    battle.enemyTurn(action.target);
    battle.reaction = null;
    battle.s.block = null;
    return true;
  }

  function applyEnemy(battle, action) {
    const s = battle.s;
    const foe = battle.enemy;
    const victim = s.units.find((u) => u.id === action.target && u.hp > 0);
    if (s.result || battle.actor?.id !== 'enemy' || foe.hp <= 0 || !victim) return false;
    foe.guard = false;
    const full = action.input?.kind === 'interrupt' && action.interruptible && battle.spendPI(2);
    const partial =
      action.input?.kind === 'disrupt' && action.partiallyInterruptible && battle.spendPI(1);
    if (action.input?.kind === 'block') {
      battle.prepareBlock(victim.id, { clock: 'simulation', duration: 1200 });
      battle.resolveBlock(action.input.age);
    }
    if (full) battle.log('Interrupción total: ataque cancelado.');
    else if (action.pattern === 'guard') {
      battle.log('El sauce se protege hasta su próximo turno.');
    } else {
      if (partial) battle.log('Interrupción parcial: daño reducido y estado cancelado.');
      battle.reaction = partial ? 'dodge' : null;
      if (action.pattern === 'sweep') {
        const raw = Math.max(1, Math.floor((battle.die(4) + battle.die(4)) / 2));
        const dealt = battle.incoming(victim, raw);
        victim.hp = Math.max(0, victim.hp - dealt);
        battle.log(`${victim.name} recibe ${dealt} PG del barrido.`);
      } else {
        const damage = battle.hit(foe, victim);
        if (action.pattern === 'vine' && !partial && damage > 0 && victim.hp > 0) {
          victim.webbed = true;
          victim.webbedUntil = s.round + 2;
          battle.applyAcDebuff(victim, 2, 2);
          battle.log(`${victim.name} queda enredado hasta su próximo ciclo.`);
        }
      }
      battle.reaction = null;
    }
    s.block = null;
    if (s.kind === 'j04') {
      s.warning = action.pattern === 'lash' ? { type: 'j04-sweep' } : null;
      s.cancelNext = false;
    }
    battle.check();
    if (!s.result) {
      battle.end();
      if (action.pattern === 'guard') foe.guard = true;
    }
    return true;
  }

  function resonance(battle) {
    if (!battle.s.action || battle.s.forestResonance || !battle.spendPI(2)) return false;
    battle.s.forestResonance = true;
    battle.s.action = false;
    battle.log('Resonancia: la próxima ofensiva del grupo gana precisión.');
    return true;
  }

  function autoAction(battle, tactic) {
    const a = battle.actor;
    if (a.hp <= Math.ceil(a.max / 3) && battle.s.potions > 0) return 'potion';
    if (battle.s.kind === 'j04' && battle.s.j04Foci.length === 1 && tactic === 'protect')
      return 'mechanism';
    if (
      battle.hero.hp <= Math.ceil(battle.hero.max / 4) &&
      tactic === 'protect' &&
      battle.s.warning
    )
      return 'guard';
    return 'attack';
  }

  const api = { enemyIntent, applyEnemy, nativeIntent, applyNativeEnemy, resonance, autoAction };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasForestGameplay = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
