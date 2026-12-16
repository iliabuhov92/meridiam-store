import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameLoader} from './asset-loader.mjs';
const ok={ok:true,blob:async()=>new Blob(['frame'])};
test('transient failure retries and shares the successful result',async()=>{
 let calls=0;const loader=new FrameLoader({fetcher:async()=>{if(++calls===1)throw Error('offline');return ok;}});
 const [a,b]=await Promise.all([loader.get(12),loader.get(12)]);assert.equal(a,b);assert.equal(calls,2);await loader.get(12);assert.equal(calls,2);
});
test('timeout aborts a stalled request and retries within a bounded budget',async()=>{
 let calls=0;const loader=new FrameLoader({timeout:5,fetcher:async(url,{signal})=>{calls++;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('timeout'))));}});
 await assert.rejects(loader.get(8));assert.equal(calls,2);assert.equal(loader.requests.size,0);
});
test('cancelled obsolete frame does not retry and can be requested later',async()=>{
 let calls=0;const loader=new FrameLoader({fetcher:async(url,{signal})=>{if(++calls>1)return ok;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('cancel'))));}});
 const controller=new AbortController(),request=loader.get(18,controller.signal);controller.abort();await assert.rejects(request);assert.equal(calls,1);await loader.get(18);assert.equal(calls,2);
});
test('HTTP failure is not retained permanently',async()=>{
 let succeeds=false,calls=0;const loader=new FrameLoader({fetcher:async()=>{calls++;return succeeds?ok:{ok:false,status:503};}});
 await assert.rejects(loader.get(4));assert.equal(calls,2);succeeds=true;await loader.get(4);assert.equal(calls,3);
});

