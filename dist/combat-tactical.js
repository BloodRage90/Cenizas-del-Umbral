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
    if (unit.x <= ZONES.rear.x) return 'rear';
    if (unit.x >= ZONES.front.x) return 'front';
    return 'middle';
  }

  function zoneIndex(zoneId) {
    return ZONES[zoneId]?.index ?? ZONES.middle.index;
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

  function occupiedZone(state, actor, zoneId) {
    return (state?.units || []).some((unit) => unit.hp > 0 && unit.id !== actor.id && unit.team === actor.team && zoneOf(unit) === zoneId);
  }

  function validZones(state, actor) {
    if (!state || !actor || actor.hp <= 0) return [];
    const current = zoneOf(actor);
    return ORDER.map((id) => ZONES[id]).filter((zone) => {
      const adjacent = Math.abs(zone.index - zoneIndex(current)) <= 1;
      return zone.id === current || (adjacent && !occupiedZone(state, actor, zone.id) && !occupied(state, zone.x, actor.team === 'party' ? 2 : 1, actor.id));
    }).map((zone) => ({ id: zone.id, label: zone.label, x: zone.x, y: actor.team === 'party' ? 2 : 1, current: zone.id === zoneOf(actor) }));
  }

  function moveToZone(state, actor, zoneId) {
    const zone = ZONES[zoneId];
    if (!state || !actor || !zone || actor.hp <= 0 || !validZones(state, actor).some((candidate) => candidate.id === zoneId)) return false;
    const current = zoneOf(actor);
    if (zone.id === current) return true;
    if (Math.abs(zone.index - zoneIndex(current)) !== 1) return false;
    if (occupiedZone(state, actor, zone.id)) return false;
    actor.x = zone.x;
    actor.y = actor.team === 'party' ? 2 : 1;
    return true;
  }

  function stepToward(state, actor, target) {
    if (!state || !actor || !target) return false;
    const from = zoneOf(actor), to = zoneOf(target);
    if (from === to) return false;
    const direction = zoneIndex(to) > zoneIndex(from) ? 1 : -1;
    const next = ORDER[zoneIndex(from) + direction];
    return moveToZone(state, actor, next);
  }

  function visualPosition(unit, state = {}) {
    const zone = zoneOf(unit);
    const index = zoneIndex(zone);
    const party = unit.team === 'party';
    const lane = party ? 68 + Math.max(-2, Math.min(3, (unit.y ?? 2) - 2)) * 3 : 62 + Math.max(-1, Math.min(3, (unit.y ?? 1) - 1)) * 3;
    const left = party ? [18, 30, 42][index] : [82, 70, 58][index];
    return { left, top: lane, zone };
  }

  function describe(state, actor, target) {
    return {
      actor: actor ? { id: actor.id, zone: zoneOf(actor), label: ZONES[zoneOf(actor)]?.label } : null,
      target: target ? { id: target.id, zone: zoneOf(target), label: ZONES[zoneOf(target)]?.label } : null,
      gap: actor && target ? zoneDistance(actor, target) : null,
      positions: validZones(state, actor),
    };
  }

  const api = { ZONES, ORDER, zoneOf, zoneIndex, zoneDistance, canAttack, validZones, moveToZone, stepToward, visualPosition, describe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasTactical = api;
})(typeof window !== 'undefined' ? window : globalThis);
