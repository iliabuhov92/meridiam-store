import assert from 'node:assert/strict';
import {advance} from '../advance.mjs';
for(const hz of [30,60,120]){
 let x=0,previous=0;
 for(let i=0;i<hz*5;i++){
  x=advance(x,12,1/hz);
  assert(x>=previous&&x<=12,'forward travel must not overshoot');
  assert(x-previous<=6/hz+1/60,'fast input has a bounded visual step');previous=x;
 }
 assert(Math.abs(x-12)<1/60,'latest target must be reached');
 for(let i=0;i<hz*5;i++){
  x=advance(x,0,1/hz);assert(x<=previous&&x>=0,'reverse must not overshoot');previous=x;
 }
 assert(x===0,'reverse returns to lineup');
}
assert(advance(3,0,.016)<3,'reversal immediately changes direction; no queued scenes');
assert(advance(3,12,5)-3<=.3,'a stalled frame does not jump across the timeline');
console.log('PASS: bounded travel, convergence, reversal, stalled frame at 30/60/120 Hz');
