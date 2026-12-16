import test from 'node:test';
import assert from 'node:assert/strict';
import {ScrollMotion} from './scroll-motion.mjs';
import {composition,OpeningHandoff} from './timeline.mjs';
function run(targets,hz=60){const m=new ScrollMotion(),samples=[];for(const target of targets){const p=m.position;m.step(target,1/hz);assert.ok(Math.abs(m.position-p)<=.55/hz+1e-6);assert.ok(m.position>=0&&m.position<=1);samples.push(m.position);}return {m,samples};}
test('extreme impulse traverses the compositions in order without overlapping headings',()=>{
 for(const hz of [30,60,120]){const {m,samples}=run(Array(hz*5).fill(1),hz);assert.equal(m.position,1);assert.ok(m.settled);
 const story=samples.map(p=>new OpeningHandoff(90).at(p).story);
 for(const [a,b] of [[.23,.30],[.34,.40],[.42,.54],[.54,.68],[.73,.97]])assert.ok(story.some(p=>p>=a&&p<=b));
 for(const p of story){const c=composition(p);assert.ok([c.intro,c.lineup,c.details].filter(x=>x>0).length<=1);}
 }
});
test('repeated impulses do not accumulate a queue and reverse input wins',()=>{
 const targets=[...Array(25).fill(1),...Array(25).fill(.7),...Array(240).fill(0)];const {m}=run(targets);assert.equal(m.position,0);assert.ok(m.settled);
});
test('direction reversal brakes instead of changing velocity abruptly',()=>{
 const m=new ScrollMotion(.4);for(let i=0;i<20;i++)m.step(1,1/60);const v=m.velocity;m.step(0,1/60);assert.ok(Math.abs(m.velocity-v)<=3/60+1e-8);
 for(let i=0;i<240;i++)m.step(0,1/60);assert.equal(m.position,0);
});
test('long scheduling pause does not jump to the target',()=>{const m=new ScrollMotion(.3);m.step(1,10);assert.ok(m.position-.3<.03);});
test('small scrolling settles exactly without oscillation',()=>{const {m}=run(Array(180).fill(.015));assert.equal(m.position,.015);assert.ok(m.settled);});

