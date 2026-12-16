import test from 'node:test';
import assert from 'node:assert/strict';
import {GestureGate,nextStop,STOPS} from './gestures.mjs';
test('one forceful gesture and its long momentum tail starts only one transition',()=>{
 const gate=new GestureGate();let starts=0;
 for(let t=0;t<2500;t+=16)if(gate.feed(t,t<100?250:2,t>0&&t<900).start)starts++;
 assert.equal(starts,1);assert.equal(gate.feed(2800,100).start,true);
});
test('a new gesture during animation is consumed rather than queued',()=>{
 const gate=new GestureGate();assert(gate.feed(0,100).start);
 assert.equal(gate.feed(400,100,true).start,false);assert.equal(gate.feed(500,100,true).start,false);
 assert.equal(gate.feed(600,100,false).start,false);assert.equal(gate.feed(950,-100).direction,-1);
});
test('tiny deltas accumulate, and reverse input requires its own threshold',()=>{
 const gate=new GestureGate();assert.equal(gate.feed(0,4).start,false);assert.equal(gate.feed(10,-4).start,false);assert.equal(gate.feed(20,-7).direction,-1);
});
test('scene stops expose complete benefit text and release both boundaries',()=>{
 assert.equal(nextStop(STOPS[0],-1),undefined);assert.equal(nextStop(STOPS.at(-1),1),undefined);
 for(let i=0;i<STOPS.length-1;i++)assert.equal(nextStop(STOPS[i],1),STOPS[i+1]);
 for(let i=1;i<STOPS.length;i++)assert.equal(nextStop(STOPS[i],-1),STOPS[i-1]);
});

test('a new swipe after a long tail is accepted without a silent interval',()=>{
 const g=new GestureGate();assert(g.feed(0,120).start);
 for(let t=16;t<=1100;t+=16)assert.equal(g.feed(t,2,t<560).start,false);
 assert.equal(g.feed(1110,80).start,true);
 assert.equal(g.feed(1126,65,true).start,false);
});
test('deliberate reverse swipe does not get mistaken for momentum',()=>{
 const g=new GestureGate();g.feed(0,120);
 for(let t=16;t<700;t+=16)g.feed(t,3,t<560);
 assert.equal(g.feed(704,-30).direction,-1);
});
test('cancellation clears the gesture lock',()=>{
 const g=new GestureGate();g.feed(0,100);g.reset();assert.equal(g.feed(20,100).start,true);
});

