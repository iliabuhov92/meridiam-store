import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const sandbox={AbortController,setTimeout,clearTimeout};vm.runInNewContext(readFileSync(new URL('./frame-cache.js',import.meta.url),'utf8'),sandbox);
const Cache=sandbox.PhoneFrameCache,blobs=Array.from({length:121},(_,i)=>i);
const flush=async()=>{for(let i=0;i<80;i++)await Promise.resolve();};
const bitmap=id=>({id,closed:false,close(){this.closed=true;}});
test('fast direction changes discard stale frames and prioritize the latest target',async()=>{
 const pending=new Map(),closed=[],ready=[];let cache;
 const decode=id=>new Promise(resolve=>pending.set(id,()=>{const b=bitmap(id);b.close=()=>closed.push(id);resolve(b);}));
 cache=new Cache(blobs,()=>ready.push(cache.target),{decode});
 cache.show(50);assert.equal(pending.size,2);cache.show(100);
 pending.get(50)();pending.get(51)();await flush();assert.deepEqual(closed.sort((a,b)=>a-b),[50,51]);assert.equal(ready.length,0);
 assert(pending.has(100));pending.get(100)();await flush();assert.deepEqual(ready,[100]);assert.equal(cache.show(100).id,100);
 cache.dispose();
});
test('moving through the entire sequence keeps at most twelve decoded frames',async()=>{
 const created=[];const cache=new Cache(blobs,()=>{},{decode:async id=>{const b=bitmap(id);created.push(b);return b;}});
 await cache.prime();
 for(let i=0;i<=120;i+=3){cache.show(i);await flush();assert(cache.cache.size<=12);assert.equal(cache.show(i).id,i);}
 assert(created.filter(b=>!b.closed).length<=12);cache.dispose();assert(created.every(b=>b.closed));
});
test('dispose closes both cached images and late decoder results',async()=>{
 let resolve;const result=bitmap(0);const cache=new Cache(blobs,()=>{},{decode:()=>new Promise(r=>resolve=r)});
 const loading=cache.prime();cache.dispose();resolve(result);await loading;assert(result.closed);assert.equal(cache.cache.size,0);
});
test('a decoder failure does not spin or prevent later frames loading',async()=>{
 let attempts=0;const cache=new Cache(blobs,()=>{},{decode:async id=>{if(id===1){attempts++;throw new Error('decode');}return bitmap(id);}});
 await cache.prime();cache.show(1);await flush();cache.show(1);await flush();assert.equal(attempts,1);
 cache.show(5);await flush();assert.equal(cache.show(5).id,5);cache.dispose();
});
test('loop prefetch crosses the seam, and the exact lineup frame stays decoded',async()=>{
 const cache=new Cache(Array.from({length:240},(_,i)=>i),()=>{},{decode:async id=>bitmap(id),loop:true,limit:16});
 await cache.prime();cache.show(239);await flush();assert.equal(cache.show(0).id,0);assert.ok(cache.cache.has(1));
 for(let i=20;i<230;i+=10){cache.show(i);await flush();assert.ok(cache.cache.size<=16);assert.ok(cache.cache.has(0));}
 cache.dispose();
});
test('slightly late frames remain usable during fast scroll instead of starving the canvas',async()=>{
 const pending=new Map(),ready=[];
 const cache=new Cache(Array.from({length:240},(_,i)=>i),()=>ready.push(true),{decode:id=>new Promise(resolve=>pending.set(id,()=>resolve(bitmap(id)))),loop:true});
 cache.show(50);cache.show(59);pending.get(50)();await flush();
 assert.equal(cache.nearest(59).index,50);assert.ok(ready.length>0);assert.equal(cache.nearest(100),null);
 cache.dispose();
});

test('stale in-flight requests are cancelled when the scroll target jumps',async()=>{
 const aborted=[];const cache=new Cache(blobs,()=>{},{cancelStale:true,decode:(id,signal)=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>{aborted.push(id);reject(Error('aborted'));}))});
 cache.show(10);cache.show(90);await flush();assert.deepEqual(aborted,[10,11]);assert(cache.pending.has(90));cache.dispose();await flush();
});

