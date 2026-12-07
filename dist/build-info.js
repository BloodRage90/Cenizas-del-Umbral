'use strict';
(() => {
  const fallback = { branch: 'local-preview', commit: 'unpublished', channel: 'local' };
  const short = value => String(value || 'unknown').slice(0, 12);
  const render = info => {
    const badge = document.createElement('aside');
    badge.id = 'build-badge';
    badge.setAttribute('aria-label', `Versión de prueba ${info.branch}, commit ${info.commit}`);
    badge.textContent = `PRUEBA · ${short(info.branch)} · ${short(info.commit)}`;
    document.body.append(badge);
  };
  fetch('build-info.json', { cache: 'no-store' })
    .then(response => (response.ok ? response.json() : fallback))
    .catch(() => fallback)
    .then(render);
})();
