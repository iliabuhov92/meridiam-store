import test from 'node:test';
import assert from 'node:assert/strict';
import {composition,DockingTurn} from './timeline.mjs';
test('autoplay docks forward from every possible phase, without a cut',()=>{
 for(let f=0;f<480;f+=.7){const d=new DockingTurn(f);assert.equal(d.at(0),f);let prev=f;
  for(let i=1;i<=100;i++){const n=d.at(d.duration*i/100);assert.ok(n>=prev-1e-8);prev=n;}
  assert.equal(d.at(d.duration),d.end);assert.equal(d.end%240,0);
 }
});
test('lineup holds the same rear pose and benefits complete a full turn',()=>{
 assert.equal(composition(.18).frame,0);assert.equal(composition(.34).frame,0);
 assert.equal(composition(.48).frame,120);assert.equal(composition(1).frame,360);
});
test('reverse scroll is deterministic; mobile retains the same rotation',()=>{
 for(let i=0;i<=100;i++){const p=i/100;assert.equal(composition(p).frame,composition(p,true).frame);}
 assert.deepEqual(composition(.7),composition(.7));
 assert.deepEqual(composition(1).benefits,[1,1,1,1]);
});
