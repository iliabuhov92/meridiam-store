import test from 'node:test';
import assert from 'node:assert/strict';
import {composition,OpeningHandoff,HANDOFF_END} from './timeline.mjs';
test('opening responds to scroll from every autoplay phase without a timer',()=>{
 for(let f=0;f<240;f+=.7){const h=new OpeningHandoff(f);assert.ok(Math.abs(h.at(0).frame-f)<1e-10);let previous=f;
  for(let i=1;i<=100;i++){const state=h.at(HANDOFF_END*i/100);assert.ok(state.frame>=previous-1e-8);assert.equal(state.story,0);previous=state.frame;}
  assert.equal(h.at(HANDOFF_END).frame%240,0);
  assert.ok(h.at(.3).story>0,'fast scroll must reach the lineup immediately');
 }
});
test('reversing during handoff retraces the same poses and resumes the displayed start',()=>{
 const h=new OpeningHandoff(173);
 const forward=[0,.01,.03,.05,.075,.2].map(p=>h.at(p));
 assert.deepEqual([.2,.075,.05,.03,.01,0].map(p=>h.at(p)).reverse(),forward);
 assert.equal(h.at(0).frame,173);assert.equal(h.at(.075).frame,240);
 assert.equal(new OpeningHandoff(0).at(.02).frame,0);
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
