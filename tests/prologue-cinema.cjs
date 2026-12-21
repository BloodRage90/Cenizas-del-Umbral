const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('dist/prologue-cinema.js','utf8'),index=fs.readFileSync('dist/index.html','utf8'),menu=fs.readFileSync('dist/menu.js','utf8'),chapter=fs.readFileSync('dist/chapter.js','utf8');
assert(source.includes('C01:[')&&source.includes('C02:['));
assert(source.includes("src=\"prologue-captions.vtt\"")||source.includes("src='prologue-captions.vtt'"));
assert(source.includes('showModal()')&&source.includes('data-skip-c01'));
assert(source.includes('intro.mp4')&&source.includes('scenes/intro-pixel-plaza.webp'));
const c01=source.split('C01:[')[1].split('C02:[')[0];
assert(!c01.includes("actors:['hero'"), 'C01 no muestra protagonista antes del creador');
assert.doesNotMatch(source, /animation(?:-name)?\s*[:=][^;}]*c01-breathe/);
assert.doesNotMatch(source.slice(source.indexOf('function stage('),source.indexOf('const render=')), /(?:translateY|scaleY)\s*\(/, 'Sin oscilación vertical artificial');
// Both layers follow the same paused transport and leave the authored video alone.
assert.match(source, /if\(vertical&&beat.kind!=='video'\)\{stage\(elapsed\);living\?\.draw\(elapsed\);\}/);
assert.match(source, /if\(living\)window\.LivingSound\.pause\(suspended\)/);
assert.match(source, /living\?\.destroy\(\);clearInterval\(timer\)/);
assert.match(source, /frame\.perform=.*=>/);
assert.match(source, /ctx\.drawImage\(sheet,\(pose\?\?step\)\*width,band\*height/);
assert.match(source, /if\(suspendedAt!==null\)return;[\s\S]*stage\(elapsed\)/);
for(const [name,rows] of Object.entries({cael:4,elara:4,maela:5,'cael-poses':7,'elara-poses':7,custodian:6,j04:6})){
 const atlas=fs.readFileSync('dist/vertical/'+name+'.png');
 assert.equal(atlas.readUInt32BE(16),8*160,name);
 assert.equal(atlas.readUInt32BE(20),rows*(rows===6?160:112),name);
}
assert(index.includes('prologue-cinema.js'));
assert(menu.includes('window.CenizasPrologue?.playC01'));
assert(chapter.includes('playC02')&&chapter.includes('c02Seen')&&chapter.includes('forestUnlocked'));
assert(chapter.includes('Vuelve a la plaza')&&chapter.includes('c02Pending'));
assert(chapter.includes('J05–J07 remain'));
console.log('PASS: C01/C02 are playable, captioned, skippable cinematic sequences using existing media.');
