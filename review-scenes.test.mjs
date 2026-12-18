import assert from 'node:assert/strict';
import {createSceneController} from './review-scenes.mjs';
const s=createSceneController();
assert.equal(s.request(1,0),1); // A short gesture starts a complete transition.
assert.equal(s.tick(920),null);assert.equal(s.current,1); // No more input required.
for(let t=30;t<1400;t+=30)assert.equal(s.request(t<400?2:5,t),null);
assert.equal(s.tick(1500),null);assert.equal(s.tick(1600),5); // Latest destination, no backlog.
assert.equal(s.request(4,1700),null);assert.equal(s.request(3,1750),null);
assert.equal(s.tick(2520),3); // Direction reversal finishes cleanly.
s.reset(0);assert.equal(s.current,0);assert.equal(s.pending,false);
assert.equal(s.request(-3,0),null);assert.equal(s.request(99,1000),5);
console.log('PASS completed transitions, inertia, reverse, bounds and no backlog');
