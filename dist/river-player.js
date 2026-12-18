(() => {
  const songs = [
    ['intro', 'Tema principal', 'intro', 'Oboe y arpa · re menor · 78 BPM'],
    ['plaza', 'Valdara', 'plaza', 'Clarinete en tres tiempos · fa mayor · 94 BPM'],
    ['elara', 'Elara', 'plaza', 'Violonchelo y oboe · la dórico · 74 BPM'],
    ['bosque', 'Bosque de los Susurros', 'bosque', 'Flauta y cuerdas · mi dórico · 68 BPM'],
    ['battle', 'Combate normal', 'battle', 'Trompa y timbal · re menor · 144 BPM'],
    ['custodian', 'Custodio J01', 'custodian', 'Trombón en tres tiempos · do menor · 108 BPM'],
    ['j04', 'Nudo J04', 'forest-battle', 'Clarinete y oboe · do sostenido frigio · 5/4 · 126 BPM'],
  ];
  const menu = document.querySelector('select'),
    player = document.querySelector('audio'),
    buttons = [...document.querySelectorAll('button')];
  songs.forEach(([id, title]) => menu.add(new Option(title, id)));
  let active = 0;
  function load(side, reset = false) {
    const [id, title, old, detail] = songs[menu.selectedIndex];
    const fraction = !reset && player.duration ? player.currentTime / player.duration : 0;
    const play = !player.paused;
    active = side;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === side)));
    player.onloadedmetadata = () => {
      player.currentTime = fraction * player.duration;
    };
    player.src = 'music/' + (side === 2 ? 'symphony/' + id : side ? 'river/' + id : old) + '.mp3';
    document.querySelector('#detail').textContent =
      title + ' · ' + (side ? detail : 'Resonancias II · ' + old);
    if (play) player.play().catch(() => {});
  }
  buttons.forEach((button, i) => (button.onclick = () => load(i)));
  menu.onchange = () => load(active, true);
  load(0, true);
})();
