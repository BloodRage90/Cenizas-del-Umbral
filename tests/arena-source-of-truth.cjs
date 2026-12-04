const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('dist/chapter.js','utf8');
assert(source.includes('state.experimentalArena is the one source of truth'));
assert(!source.includes('state.experimentalArena===true||b.s.experimentalArena===true'),'new encounters must not merge two arena sources');
assert(source.includes("const tactical=restoring?b.s.experimentalArena===true:state.experimentalArena===true"));
assert(source.includes('feature/prologue-valdara-production')===false);
console.log('PASS: new encounters use the persisted arena mode and restored combats use their serialized mode.');
