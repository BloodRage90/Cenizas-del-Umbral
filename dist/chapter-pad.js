// La cinemática y el combate ya reciben el mando en sus propios relojes.
(function (root) {
  let previous = new Set();
  const idle = { x: 0, y: 0 };
  function moveFocus(dialog, step) {
    const items = [
      ...dialog.querySelectorAll('button:enabled,input:enabled,select:enabled,a[href]'),
    ].filter((el) => el.getClientRects().length);
    const i = items.indexOf(document.activeElement);
    items[i < 0 ? 0 : (i + step + items.length) % items.length]?.focus();
  }
  document.addEventListener('keydown', (event) => {
    const dialog = document.querySelector('#story[open]');
    if (!dialog || !event.key.startsWith('Arrow') || event.defaultPrevented) return;
    event.preventDefault();
    moveFocus(dialog, ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1);
  });
  root.CenizasChapterPad = function (enabled) {
    let pad;
    try {
      pad = Array.from(navigator.getGamepads?.() || []).find((p) => p?.mapping === 'standard');
    } catch {
      return idle;
    }
    if (!pad) {
      previous.clear();
      return idle;
    }
    const down = new Set(pad.buttons.flatMap((button, i) => (button.pressed ? [i] : [])));
    const last = previous;
    previous = down;
    const edge = (i) => down.has(i) && !last.has(i);
    if (!enabled) return idle;
    const dialog = document.querySelector('dialog[open]');
    if (dialog) {
      if (!['story', 'paper', 'music-dialog'].includes(dialog.id)) return idle;
      if (edge(12) || edge(14)) moveFocus(dialog, -1);
      if (edge(13) || edge(15)) moveFocus(dialog, 1);
      if (edge(0) && dialog.contains(document.activeElement)) document.activeElement.click();
      if (edge(1) && dialog.id !== 'story') dialog.close();
      return idle;
    }
    for (const [button, id] of [
      [0, 'interact'],
      [2, 'bag'],
      [3, 'journal'],
      [9, 'music-button'],
    ]) {
      if (edge(button)) {
        document.getElementById(id)?.click();
        return idle;
      }
    }
    const axis = (index, minus, plus) =>
      Number(down.has(plus)) - Number(down.has(minus)) ||
      (Math.abs(pad.axes[index]) > 0.22 ? pad.axes[index] : 0);
    return { x: axis(0, 14, 15), y: axis(1, 12, 13) };
  };
})(window);
