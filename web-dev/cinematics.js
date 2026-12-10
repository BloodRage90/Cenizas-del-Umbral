'use strict';
(() => {
  const heroes = window.CenizasCharacterData.playableCharacters;
  const select = document.getElementById('cinema-hero');
  const bellStyles = document.getElementById('bell-styles');
  const status = document.getElementById('cinema-status');
  const buttons = [...document.querySelectorAll('[data-cinema]')];
  heroes.forEach(({ id, name }) => select.add(new Option(name, id)));
  const requested = new URLSearchParams(location.search).get('hero');
  if (heroes.some(({ id }) => id === requested)) select.value = requested;
  for (const button of buttons) {
    button.addEventListener('click', async () => {
      buttons.forEach((control) => {
        control.disabled = true;
      });
      status.textContent = '';
      const selected = heroes.find(({ id }) => id === select.value);
      const character = { ...selected, playableId: selected.id };
      const id = button.dataset.cinema;
      try {
        if (id === 'bell') {
          bellStyles.media = 'all';
          await window.CenizasBellCinema.show();
        } else await window.CenizasPrologue.play(id, { character, withIria: true, hasOrder: true });
      } catch {
        status.textContent = 'No se pudo cargar esta cinemática.';
      } finally {
        bellStyles.media = 'not all';
        buttons.forEach((control) => {
          control.disabled = false;
        });
        button.focus();
      }
    });
  }
})();
