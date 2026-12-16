import test from 'node:test';
import assert from 'node:assert/strict';
import {composition,OpeningHandoff,HANDOFF_END} from './timeline.mjs';
test('headings never overlap, including partial opacity',()=>{
 for(let i=0;i<=10000;i++){const c=composition(i/10000);assert.ok([c.intro,c.lineup,c.details].filter(v=>v>0).length<=1);}
});
test('lineup holds rear pose; graphite exits before silver moves or turns',()=>{
 for(let p=.23;p<=.30;p+=.001){const c=composition(p);assert.equal(c.frame,0);assert.equal(c.lineup,1);assert.equal(c.x,.36);}
 for(let p=.34;p<=.40;p+=.001){const c=composition(p);assert.equal(c.frame,0);assert.equal(c.x,.36);assert.equal(c.details,0);}
 for(let p=.42;p<=1;p+=.001)assert.equal(composition(p).graphiteVisible,false);
});
test('benefits retain the screen-facing arc, on desktop and mobile',()=>{
 for(let p=.73;p<=1;p+=.001){const c=composition(p);assert.ok(c.frame>=108&&c.frame<=132);assert.equal(c.frame,composition(p,true).frame);}
 assert.deepEqual(composition(1).benefits,[1,1,1,1]);
});
test('opening takes the shortest route, reverses deterministically and reaches exact rear pose',()=>{
 for(let f=0;f<240;f+=.7){const h=new OpeningHandoff(f);assert.ok(Math.abs(h.end-h.start)<=120);assert.equal(h.at(HANDOFF_END).frame%240,0);
 const positions=[0,.01,.04,.075,.3];assert.deepEqual(positions.map(p=>h.at(p)),positions.toReversed().map(p=>h.at(p)).reverse());}
});

