(function (root) {
  'use strict';

  /* Experimental side-arena geometry. It has no renderer or rule loop: the
   * production Battle object remains the source of truth. */
  const ZONES = Object.freeze({
    rear: Object.freeze({ id: 'rear', label: 'Retaguardia', x: 1, index: 0 }),
    middle: Object.freeze({ id: 'middle', label: 'Centro', x: 2, index: 1 }),
    front: Object.freeze({ id: 'front', label: 'Vanguardia', x: 3, index: 2 }),
  });
  const ORDER = Object.freeze(['rear', 'middle', 'front']);

  function zoneOf(unit) {
    if (!unit || !Number.isFinite(unit.x)) return 'middle';
    if (unit.x <= 1) return 'rear';
    if (unit.x <= 3) return 'middle';
    return 'front';
  }

  function zoneDistance(a, b) {
    return Math.abs((ZONES[zoneOf(a)] || ZONES.middle).index - (ZONES[zoneOf(b)] || ZONES.middle).index);
  }

  function canAttack(attacker, target, range = 1, { area = false } = {}) {
    if (!attacker || !target || attacker.hp <= 0 || target.hp <= 0) return false;
    const gap = zoneDistance(attacker, target);
    return area ? gap <= Math.max(1, range) : gap <= Math.max(0, range);
  }

  function occupied(state, x, y, exceptId = null) {
    return (state?.units || []).some((unit) => unit.hp > 0 && unit.id !== exceptId && unit.x === x && unit.y === y);
  }

  function validZones(state, actor) {
    if (!state || !actor || actor.hp <= 0) return [];
    return ORDER.map((id) => ZONES[id]).filter((zone) => {
      const y = actor.team === 'party' ? 2 : 1;
      return zone.id === zoneOf(actor) || !occupied(state, zone.x, y, actor.id);
    }).map((zone) => ({ id: zone.id, label: zone.label, x: zone.x, y: actor.team === 'party' ? 2 : 1, current: zone.id === zoneOf(actor) }));
  }

  function moveToZone(state, actor, zoneId) {
    const zone = ZONES[zoneId];
    if (!state || !actor || !zone || actor.hp <= 0 || !validZones(state, actor).some((candidate) => candidate.id === zoneId)) return false;
    if (zone.id === zoneOf(actor)) return true;
    actor.x = zone.x;
    actor.y = actor.team === 'party' ? 2 : 1;
    return true;
  }

  function describe(state, actor, target) {
    return {
      actor: actor ? { id: actor.id, zone: zoneOf(actor), label: ZONES[zoneOf(actor)]?.label } : null,
      target: target ? { id: target.id, zone: zoneOf(target), label: ZONES[zoneOf(target)]?.label } : null,
      gap: actor && target ? zoneDistance(actor, target) : null,
      positions: validZones(state, actor),
    };
  }

  const api = { ZONES, ORDER, zoneOf, zoneDistance, canAttack, validZones, moveToZone, describe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasTactical = api;
})(typeof window !== 'undefined' ? window : globalThis);
