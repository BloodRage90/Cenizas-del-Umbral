/* global module */
(function (root) {
  'use strict';

  const campaignMaps = new Set([
    'taller',
    'criptas',
    'lindero',
    'bosque',
    'embarcadero',
    'molino',
    'monasterio',
    'archivo',
    'enfermeria',
    'capilla',
  ]);
  const fixed = {
    taller: { echo: 'ordan' },
    criptas: { custodian: 'register' },
    capilla: { ash: 'serethChapel' },
    bosque: { j04: 'j04' },
  };

  function definition(place, kind, encounter) {
    if (!campaignMaps.has(place)) return null;
    if (encounter && ['whisper', 'sentinel', 'ash'].includes(kind))
      return {
        id: encounter.id,
        anchor: encounter,
        policy: encounter.variant === 'willow-spirit' ? 'forest' : 'native',
      };
    const spot = fixed[place]?.[kind];
    return spot ? { id: kind, spot, policy: kind === 'j04' ? 'forest' : 'native' } : null;
  }

  function formation(nav, room, origin, anchor) {
    const hero = nav.safe(room, { x: origin.x, y: origin.y });
    const foe = nav.safe(
      room,
      anchor ? { x: anchor.x, y: anchor.y } : { x: hero.x + 96, y: hero.y - 12 },
    );
    const nearby = [
      { x: hero.x + 96, y: hero.y - 12 },
      { x: hero.x - 96, y: hero.y - 12 },
      { x: hero.x, y: hero.y - 96 },
      { x: hero.x, y: hero.y + 96 },
    ].filter((point) => nav.clear(room, hero, point));
    // En los senderos diagonales ninguna de las cuatro posiciones cardinales cabe.
    function radial(clearance, accept = () => true) {
      for (const radius of [96, 80, 64]) {
        for (let i = 0; i < 24; i++) {
          const angle = (i * Math.PI) / 12;
          const point = {
            x: hero.x + Math.cos(angle) * radius,
            y: hero.y + Math.sin(angle) * radius,
          };
          if (radius >= clearance && accept(point) && nav.clear(room, hero, point)) return point;
        }
      }
    }
    const enemy =
      Math.hypot(foe.x - hero.x, foe.y - hero.y) >= 60 &&
      Math.hypot(foe.x - hero.x, foe.y - hero.y) <= 205 &&
      nav.clear(room, hero, foe)
        ? foe
        : nearby[0] || radial(60);
    if (!enemy) return null;
    const side = enemy.x >= hero.x ? -1 : 1;
    const elara =
      [
        { x: hero.x + side * 58, y: hero.y + 24 },
        { x: hero.x + side * 58, y: hero.y - 24 },
        { x: hero.x, y: hero.y + 62 },
        { x: hero.x, y: hero.y - 62 },
      ].find(
        (point) =>
          nav.clear(room, hero, point) && Math.hypot(point.x - enemy.x, point.y - enemy.y) >= 60,
      ) || radial(60, (p) => Math.hypot(p.x - enemy.x, p.y - enemy.y) >= 60);
    return { hero, enemy, elara };
  }

  const api = { definition, formation };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasSceneEncounters = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
