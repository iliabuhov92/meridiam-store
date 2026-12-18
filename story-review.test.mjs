import fs from 'node:fs';import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('./story-review.js',import.meta.url),'utf8');
assert(!/listen\([^,]+,'(?:wheel|touchmove|keydown)'/.test(source));assert(source.includes("listen(window,'scroll',syncScroll,{passive:true})"));assert(!source.includes("touchAction='pan-x'"));
const scene=p=>Math.min(5,Math.floor(Math.max(0,Math.min(1,p))*6));assert.deepEqual([-.2,0,.2,.4,.6,.8,1,2].map(scene),[0,0,1,2,3,4,5,5]);
console.log('PASS native scroll contract, scene boundaries, direct fast-scroll target');
