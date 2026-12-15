/* global module */
(function (root) {
  'use strict';

  // Active simulation milliseconds. The impact cue stays independent of the
  // frame that displays it. The tail accepts late reactions before settlement.
  const marks = Object.freeze({
    open: 456,
    perfectStart: 576,
    contact: 660,
    perfectEnd: 744,
    close: 840,
    settle: 841,
    recover: 1080,
    end: 1370,
  });
  const sceneMarks = Object.freeze({
    ...marks,
    perfectEnd: 659,
    close: 659,
    settle: 660,
    recover: 830,
    end: 1040,
  });
  const turnMarks = Object.freeze({ ...sceneMarks, settle: 100, recover: 140, end: 190 });

  function eventTime(time, frame, stamp, now) {
    return time + Math.max(0, Math.min(120, frame <= stamp ? Math.min(stamp, now) - frame : 0));
  }

  const interruptCost = 1;

  class Timeline {
    constructor(runId, apply, saved, timing = marks) {
      this.timing = timing;
      this.apply = apply;
      this.state = saved || {
        runId,
        time: 0,
        readyAt: 0,
        sequence: 0,
        pending: null,
        last: null,
        wins: 0,
      };
    }

    get marks() {
      return this.timing === sceneMarks && this.state.pending?.kind === 'end'
        ? turnMarks
        : this.timing;
    }

    get phase() {
      const marks = this.marks;
      const { pending, time, last } = this.state;
      if (!pending) return last?.outcome ? 'finished' : 'selection';
      const age = time - pending.started;
      if (age >= marks.recover) return 'recovery';
      if (age >= marks.settle) return 'resolution';
      if (pending.input?.kind === 'interrupt') return 'interrupted';
      if (age >= marks.contact) return 'impact';
      if (age >= marks.open) return 'reaction';
      return pending.kind === 'enemy' && pending.charged ? 'charge' : 'anticipation';
    }

    start(intent, started = this.state.time) {
      if (this.phase !== 'selection') return null;
      const id = this.state.runId + ':' + ++this.state.sequence;
      this.state.pending = {
        ...intent,
        id,
        started,
        input: null,
        committed: false,
      };
      return id;
    }

    react(id, kind, time = this.state.time) {
      const marks = this.marks;
      this.advance(time);
      const action = this.state.pending;
      if (!action || action.id !== id || action.committed || action.input) return false;
      const age = this.state.time - action.started;
      if (age < marks.open || age > marks.close) return false;
      if (kind === 'interrupt') {
        if (!action.interruptible || age >= marks.contact) return false;
      } else if (kind === 'disrupt') {
        if (!action.partiallyInterruptible || age >= marks.contact) return false;
      } else if (!kind || kind !== action.reaction) return false;
      action.input = { kind, age };
      return true;
    }

    // A renderer may call advance at any rate; only passing a deadline matters.
    advance(time) {
      const marks = this.marks;
      if (!Number.isFinite(time)) return;
      this.state.time = Math.max(this.state.time, time);
      const action = this.state.pending;
      if (!action) return;
      const age = this.state.time - action.started;
      if (age >= marks.settle) this.impact(action.id);
      if (age >= marks.end && action.committed) {
        this.state.readyAt = action.started + marks.end;
        this.state.pending = null;
      }
    }

    impact(id) {
      const marks = this.marks;
      const action = this.state.pending;
      if (
        !action ||
        action.id !== id ||
        action.committed ||
        this.state.time - action.started < marks.settle
      )
        return false;
      // No async work or checkpoint between battle effects and this receipt.
      const report = this.apply(action);
      action.committed = true;
      this.state.last = { id, reaction: action.input, ...report };
      if (report.outcome === 'victory') this.state.wins++;
      return true;
    }
  }

  function enemyIntent(battle, distance, defense) {
    const { warning, experimentalTactics, variantBehavior, behaviorCooldown, opening } = battle.s;
    const behavior =
      experimentalTactics && variantBehavior && (warning?.type === 'behavior' || !behaviorCooldown);
    const executing = behavior
      ? warning?.type === 'behavior'
      : !opening && warning?.type === 'pattern';
    const charged =
      !executing || ['heavy', 'charge', 'spore', 'web', 'pulse'].includes(warning?.action);
    const spore = behavior && executing && warning.action === 'spore';
    const target = battle.s.units
      .filter(
        (u) =>
          u.team === 'party' &&
          u.hp > 0 &&
          (!spore || !warning.zone || battle.tactical?.zoneOf(u) === warning.zone),
      )
      .sort((a, b) => distance(battle.enemy, a) - distance(battle.enemy, b))[0];
    const receivesDamage =
      executing &&
      (behavior
        ? ['charge', 'spore'].includes(warning.action)
        : !['guard', 'pulse'].includes(warning.action));
    return {
      kind: 'enemy',
      actor: 'enemy',
      target: target?.id,
      charged,
      executing,
      interruptible: Boolean(executing && charged && battle.s.pi >= interruptCost),
      reaction: target && receivesDamage && defense !== 'none' ? 'block' : null,
    };
  }

  function applyRules(battle, action) {
    const actor = battle.actor;
    const target = battle.s.units.find((unit) => unit.id === action.target);
    if (battle.s.result || actor?.id !== action.actor || actor.hp <= 0) return false;
    if (action.kind === 'enemy') {
      if (action.input?.kind === 'interrupt' && battle.s.warning && battle.spendPI(interruptCost)) {
        battle.s.warning = null;
        if (battle.s.experimentalTactics) battle.s.behaviorCooldown = 1;
        battle.log('Carga interrumpida antes del impacto.');
        battle.end();
      } else {
        if (action.input?.kind === 'block' && target?.hp > 0) {
          battle.prepareBlock(target.id, { clock: 'simulation', duration: 1200 });
          battle.resolveBlock(action.input.age);
        }
        battle.enemyTurn();
        battle.s.block = null;
      }
      return true;
    }
    if (action.kind === 'auto') {
      battle.auto('protect');
      return true;
    }
    if (action.kind === 'end') {
      battle.end();
      return true;
    }
    if (action.kind === 'move') return battle.moveZone(action.value);
    if (action.kind === 'tech') return battle.useTech(action.value);
    const age = action.input?.age;
    return battle.act(action.value, {
      precision: age >= marks.perfectStart && age <= marks.perfectEnd,
    });
  }

  const api = { Timeline, marks, sceneMarks, eventTime, enemyIntent, applyRules };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasCombatTimeline = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
