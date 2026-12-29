// Local review package only. Keep the hosted room and its build unchanged.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
require('./build-web-dev.cjs');
function insert(file, needle, prefix) {
  const dest = path.join(process.argv[2], file);
  const source = fs.readFileSync(dest, 'utf8');
  if (!source.includes(needle)) throw Error('Revisar enlace de muestra en ' + file);
  fs.writeFileSync(dest, source.replace(needle, prefix + needle));
}
insert(
  'index.html',
  '<a class="button" id="books-pixel-link"',
  '<a class="button" id="rebuild-link" href="game/index.html">18.A.4 · El puente y el primer Eco</a>\n        <a class="button" id="polish-link" href="game/index.html">18.A.3 · Libros I y II · Agua y bronce</a>\n        <a class="button" id="living-link" href="game/index.html">18.A.2.4 · Escenarios vivos</a>\n        <a class="button" id="roster-link" href="game/index.html">18.A.2.3 · Reparto ilustrado</a>\n        <a class="button" id="painted-link" href="game/index.html">18.A.2.2 · Valdara y el Nudo</a>\n        <a class="button" id="vertical-link" href="game/index.html">18.A.2.1 · Muestra de Cael y Elara</a>\n        ',
);
insert(
  'room.js',
  "byId('books-pixel-link')",
  "byId('rebuild-link').addEventListener('click',event=>openCampaign(event,dev.startRebuild));\n  byId('polish-link').addEventListener('click', event => openCampaign(event,dev.startPolish));\n  byId('living-link').addEventListener('click', event => openCampaign(event,dev.startLiving));\n  byId('roster-link').addEventListener('click', event => openCampaign(event,dev.startRoster));\n  byId('painted-link').addEventListener('click', event => openCampaign(event,dev.startPainted));\n  byId('vertical-link').addEventListener('click', event => openCampaign(event,dev.startVertical));\n  ",
);
insert(
  'dev-storage.js',
  'const books = ',
  "const rebuilt = mode === 'rebuild'; const polished = rebuilt || mode === 'polish'; const living = polished || mode === 'living'; const roster = living || mode === 'roster'; const painted = roster || mode === 'painted'; const vertical = painted || mode === 'vertical';\n  ",
);
insert('dev-storage.js', "mode === 'books' ||", 'vertical || ');
insert(
  'dev-storage.js',
  'isBooksPixel:',
  "isRebuilt:()=>rebuilt, startRebuild(){sessionStorage.setItem(modeKey,'rebuild');}, isPolished: () => polished, startPolish(){sessionStorage.setItem(modeKey,'polish');}, isLiving: () => living, startLiving(){sessionStorage.setItem(modeKey,'living');}, isRoster: () => roster, startRoster(){sessionStorage.setItem(modeKey,'roster');}, isPainted: () => painted, startPainted(){sessionStorage.setItem(modeKey,'painted');}, isVertical: () => vertical, startVertical(){sessionStorage.setItem(modeKey,'vertical');}, ",
);
insert('dev-storage.js', "mode === 'books-pixel',", 'vertical || ');
insert('game/index.html', '</head>', '<script src="atelier.js"></script>');
insert('game/chapter.html', '</head>', '<script src="atelier.js"></script>');
insert('game/index.html', '</head>', '<script defer src="combat-sfx.js"></script>');
for (const file of ['game/index.html','game/chapter.html']) {
  for (const script of ['living-art','living-materials','living-world','living-sound']) insert(file,'</head>', '<script src="'+script+'.js"></script>');
}

insert('dev-storage.js', "books ? 'books:'", "rebuilt ? 'bridge04:' : ");
for (const file of ['game/index.html','game/chapter.html']) {
  insert(file,'</head>', '<link rel="stylesheet" href="bridge04.css"><script src="bridge04.js"></script>');
}
