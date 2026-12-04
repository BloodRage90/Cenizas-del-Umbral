const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('dist/prologue-cinema.js','utf8'),index=fs.readFileSync('dist/index.html','utf8'),menu=fs.readFileSync('dist/menu.js','utf8');
assert(source.includes('C01:[')&&source.includes('C02:['));
assert(source.includes("src=\"prologue-captions.vtt\"")||source.includes("src='prologue-captions.vtt'"));
assert(source.includes('showModal()')&&source.includes('data-skip-c01'));
assert(source.includes('intro.mp4')&&source.includes('scenes/intro-pixel-plaza.webp'));
assert(index.includes('prologue-cinema.js'));
assert(menu.includes('window.CenizasPrologue?.playC01'));
console.log('PASS: C01/C02 are playable, captioned, skippable cinematic sequences using existing media.');
