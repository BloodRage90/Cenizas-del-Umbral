(function (root) {
  'use strict';

  /* Small, engine-free combat contracts shared by the campaign and tests. */
  const MAX_PI = 5;
  const ENEMY_BEHAVIORS = Object.freeze({
    spore: Object.freeze({ id: 'spore', label: 'Nube de esporas', telegraph: 'El Bruto micelial contamina su zona: puedes apartarte antes de que estalle.', cooldown: 2, positional: true }),
    web: Object.freeze({ id: 'web', label: 'Telaraña umbría', telegraph: 'La Araña umbría tensa una telaraña alrededor del objetivo.', cooldown: 2 }),
    charge: Object.freeze({ id: 'charge', label: 'Embestida', telegraph: 'El Jabalí de hierro retrocede y prepara una embestida.', cooldown: 2 })
  });
  const TECHS = Object.freeze({
    filoUmbrio: Object.freeze({
      id: 'filoUmbrio',
      name: 'Filo Umbrío',
      requires: ['Pícaro', 'Guerrero'],
      participants: ['Pícaro', 'Guerrero'],
      cost: 2,
      multiplier: 1.5,
      description: 'El Pícaro abre una grieta: el próximo golpe del Guerrero suma +2 daño y −2 CA durante el ciclo.'
    }),
    llamaArcana: Object.freeze({
      id: 'llamaArcana',
      name: 'Llama Arcana',
      requires: ['Mago', 'Guerrero'],
      participants: ['Mago', 'Guerrero'],
      cost: 3,
      multiplier: 1.6,
      description: 'El Mago imbuye el arma: el próximo golpe del Guerrero añade 1d4 de fuego.'
    }),
    sombraDoble: Object.freeze({
      id: 'sombraDoble',
      name: 'Sombra Doble',
      requires: ['Pícaro', 'Mago'],
      participants: ['Pícaro', 'Mago'],
      cost: 2,
      multiplier: 1.5,
      description: 'El Mago ralentiza y el Pícaro garantiza el ataque furtivo.'
    }),
    provocar: Object.freeze({
      id: 'provocar',
      name: 'Provocar',
      requires: ['Guerrero'],
      participants: ['Guerrero'],
      cost: 1,
      multiplier: 1,
      description: 'El Guerrero quiebra la defensa del objetivo: −2 CA hasta el siguiente ciclo.'
    }),
    elaraCombo: Object.freeze({
      id: 'elaraCombo',
      name: 'Juramento gemelo',
      requires: ['elara', 'Guerrero'],
      participants: ['elara', 'Guerrero'],
      cost: 2,
      multiplier: 1.25,
      description: 'Elara fija al objetivo y el Guardia remata en el mismo pulso.'
    }),
    caceriaSincronizada: Object.freeze({
      id: 'caceriaSincronizada',
      name: 'Cacería sincronizada',
      requires: ['elara', 'Pícaro'],
      participants: ['elara', 'Pícaro'],
      cost: 2,
      multiplier: 1.35,
      experimental: true,
      implemented: true,
      description: 'Elara fija la presa y el Explorador prepara una apertura: el próximo impacto suma +2 daño.'
    }),
    convergenciaCeniza: Object.freeze({
      id: 'convergenciaCeniza',
      name: 'Convergencia de ceniza',
      requires: ['elara', 'Mago'],
      participants: ['elara', 'Mago'],
      cost: 2,
      multiplier: 1.4,
      experimental: true,
      implemented: true,
      description: 'Elara sostiene el objetivo mientras el Tejedor concentra una ráfaga arcana.'
    })
  });

  const Data = typeof module !== 'undefined' && module.exports ? require('./character-data.js') : (root.CenizasCharacterData || {});
  const classVerbs = Data?.classVerbs || {};
  const raceVerbs = Data?.raceVerbs || {};

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const monotonicNow = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : 0);
  const resources = (state = {}) => ({
    pi: clamp(Number.isFinite(state.pi) ? Math.floor(state.pi) : 0, 0, MAX_PI),
    piMax: MAX_PI,
    block: state.block && typeof state.block === 'object' ? { ...state.block } : null,
    blockStreak: Number.isFinite(state.blockStreak) ? Math.max(0, Math.floor(state.blockStreak)) : 0,
    techsUsed: Array.isArray(state.techsUsed) ? state.techsUsed.slice(-20) : []
  });

  function beginBlock(targetId = 'enemy', options = {}) {
    const clock = options.clock === 'monotonic' ? 'monotonic' : 'simulation';
    return {
      targetId,
      clock,
      startedAt: Number.isFinite(options.startedAt) ? options.startedAt : clock === 'monotonic' ? monotonicNow() : 0,
      duration: Number.isFinite(options.duration) ? options.duration : 1200,
      windowStart: Number.isFinite(options.windowStart) ? options.windowStart : 0.38,
      windowEnd: Number.isFinite(options.windowEnd) ? options.windowEnd : 0.7,
      attempts: 0,
      status: 'pending',
      reduction: 0,
      profile: 'timed',
      perfectStart: Number.isFinite(options.perfectStart) ? options.perfectStart : 0.48,
      perfectEnd: Number.isFinite(options.perfectEnd) ? options.perfectEnd : 0.62,
      attackBonus: 1
    };
  }

  function resolveBlock(block, elapsed, options = {}) {
    if (!block || block.status !== 'pending') return { success: false, ignored: true, reduction: 0, piGain: 0 };
    block.attempts = (block.attempts || 0) + 1;
    const measured = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    const progress = options.unit === 'progress' || (block.clock !== 'monotonic' && measured <= 1) ? measured : measured / block.duration;
    const success = progress >= block.windowStart && progress <= block.windowEnd;
    const perfect = success && progress >= block.perfectStart && progress <= block.perfectEnd;
    block.status = success ? 'success' : 'fail';
    block.quality = perfect ? 'perfect' : success ? 'normal' : 'fail';
    block.reduction = perfect ? 0.6 : success ? 0.5 : 0;
    block.piGain = success ? 1 : 0;
    return { success, quality: block.quality, reduction: block.reduction, piGain: block.piGain, attackBonus: perfect ? block.attackBonus || 0 : 0, attempts: block.attempts };
  }

  function partyClasses(party = []) {
    const classes = new Set();
    for (const unit of party) {
      if (!unit || unit.hp <= 0) continue;
      const declared = (Array.isArray(unit.classes) ? unit.classes : [unit.class]).concat(unit.id || []);
      for (const name of declared) if (name) classes.add(name);
    }
    return classes;
  }
  function techParticipants(id, party = []) {
    const tech = TECHS[id];
    if (!tech) return [];
    const candidates = party.filter((unit) => unit && unit.hp > 0);
    const requirements = tech.participants || tech.requires || [];
    const result = [];
    function visit(index, used) {
      if (index >= requirements.length) return true;
      const required = requirements[index];
      const found = candidates.find((unit) => !used.has(unit.id || unit) && (required === 'elara' ? unit.id === 'elara' : unit.class === required));
      if (!found) return false;
      used.add(found.id || found);
      result.push(found);
      if (visit(index + 1, used)) return true;
      result.pop();
      used.delete(found.id || found);
      return false;
    }
    return visit(0, new Set()) ? result.slice() : [];
  }
  function canUseTech(id, party = [], pi = 0, options = {}) {
    const tech = TECHS[id];
    if (!tech || pi < tech.cost) return false;
    if (options.strict) return techParticipants(id, party).length === (tech.participants || tech.requires || []).length;
    const classes = partyClasses(party);
    return tech.requires.every(name => classes.has(name));
  }

  function racialSecret(race, place) {
    const data = raceVerbs[race] || raceVerbs.Humano || { verb: 'Recordar', promise: 'Reconocer las señales del Umbral.', dialogue: 'El Umbral escucha a quien conserva su propia voz.' };
    return { id: `${place}:${race}`, race, place, verb: data.verb, promise: data.promise, dialogue: data.dialogue };
  }

  const ELARA_PROTOTYPES = Object.freeze({
    juramentoGemelo: { id: 'juramentoGemelo', protagonist: 'Cael', status: 'existing', techId: 'elaraCombo' },
    caceriaSincronizada: { id: 'caceriaSincronizada', protagonist: 'Eiren', status: 'implemented', techId: 'caceriaSincronizada' },
    convergenciaCeniza: { id: 'convergenciaCeniza', protagonist: 'Soren', status: 'implemented', techId: 'convergenciaCeniza' },
    embestidaResonante: { id: 'embestidaResonante', protagonist: 'Kaira', status: 'documented' },
    danzaDelVelo: { id: 'danzaDelVelo', protagonist: 'Vesper', status: 'documented' },
    resonanciaArcana: { id: 'resonanciaArcana', protagonist: 'Nimra', status: 'documented' },
  });
  const api = { MAX_PI, TECHS, ELARA_PROTOTYPES, ENEMY_BEHAVIORS, classVerbs, raceVerbs, resources, beginBlock, resolveBlock, partyClasses, techParticipants, canUseTech, racialSecret };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasCombatSystems = api;
})(typeof window !== 'undefined' ? window : globalThis);
