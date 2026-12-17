const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('dist/chapter.js', 'utf8');
const start = source.indexOf('const priorSay=say;');
const end = source.indexOf('const oldApplyHeroSprite', start);
assert.notEqual(start, -1, 'the story wrapper exists');
assert.notEqual(end, -1, 'the story wrapper has a stable boundary');

const dialog = { open: false, onkeydown: null, onclick: null, querySelector: () => buttons[0] };
let buttons = [];
const context = {
  booksEdition: false,
  say: (_who, _text, options) => {
    buttons = options.map(([label, fn]) => ({ label, click: fn }));
    dialog.open = true;
  },
  $: id => id === 'story' ? dialog : null,
  state: { flags: {} },
  character: {},
  CD: {},
  save: () => {},
};
vm.createContext(context);
vm.runInContext(source.slice(start, end), context);

let picked = [];
context.say('Elara', 'elige', [
  ['Quedarme', () => picked.push('stay')],
  ['Seguir', () => picked.push('go')],
]);
assert.equal(dialog.onkeydown, null, 'Enter does not force the first button for multiple choices');
assert.equal(dialog.onclick, null, 'clicking the dialog background does not choose among multiple options');
buttons[1].click();
assert.deepEqual(picked, ['go'], 'the explicitly selected option remains authoritative');

picked = [];
context.say('Elara', 'continúa', [['Continuar', () => picked.push('continue')]]);
dialog.onkeydown({
  key: 'Enter', defaultPrevented: false, repeat: false,
  target: { tagName: 'DIV', closest: () => null },
  preventDefault() {},
});
assert.deepEqual(picked, ['continue'], 'single-option contextual advance still works with Enter');
dialog.onclick({ target: dialog });
assert.deepEqual(picked, ['continue', 'continue'], 'single-option background tap still advances');

// Check the same keyboard path with the candidate's separate, noninteractive class tip.
context.booksEdition = true;
context.battle = null;
context.window = {};
context.character.class = 'Guerrero';
context.CD.classVerbs = { Guerrero: { example: 'Provocar' } };
context.document = { createElement: () => ({ style: {} }) };
let children;
context.$ = id => id === 'story' ? dialog : { replaceChildren: (...nodes) => { children = nodes; } };
context.say('Elara', 'Seguimos.', [['Continuar', () => {}]]);
assert.equal(children[0], 'Seguimos.');
assert.equal(children[1].textContent, 'Provocar');
assert.equal(typeof dialog.onkeydown, 'function');

console.log('PASS: los diálogos respetan la opción elegida y solo aceleran decisiones únicas.');
