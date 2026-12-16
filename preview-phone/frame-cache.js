/* Decode only the neighbourhood of the requested frame, not the whole film. */
class PhoneFrameCache {
 constructor(blobs,onReady,{decode=blob=>createImageBitmap(blob),limit=12,loop=false,cancelStale=false,retryFailures=false}={}){
  this.blobs=blobs;this.onReady=onReady;this.decode=decode;this.limit=limit;this.loop=loop;
  this.cache=new Map();this.pending=new Set();this.queue=[];this.target=0;this.failed=new Set();this.disposed=false;this.cancelStale=cancelStale;this.retryFailures=retryFailures;this.controllers=new Map();this.retries=new Map();this.timers=new Set();
 }
 async prime(){const frame=await this.decode(this.blobs[0]);if(this.disposed){frame.close();return;}this.cache.set(0,frame);}
 distance(a,b){const d=Math.abs(a-b);return this.loop?Math.min(d,this.blobs.length-d):d;}
 nearest(index,maxDistance=12){
  let best=null,distance=maxDistance+1;
  for(const [i,bitmap] of this.cache){const d=this.distance(i,index);if(d<distance){distance=d;best={bitmap,index:i};}}
  return distance<=maxDistance?best:null;
 }
 show(index){
  const previous=this.target;
  this.target=Math.max(0,Math.min(this.blobs.length-1,index));
  let delta=this.target-previous;
  if(this.loop&&Math.abs(delta)>this.blobs.length/2)delta-=Math.sign(delta)*this.blobs.length;
  const dir=Math.sign(delta)||1,order=this.loop?[0,dir,2*dir,3*dir,-dir,4*dir,5*dir,-2*dir,6*dir]:[0,1,-1,2,-2,3,-3,4,-4];
  if(this.cancelStale)for(const [i,controller] of this.controllers)if(this.distance(i,this.target)>12)controller.abort();
  this.queue=order.map(d=>this.loop?(this.target+d+this.blobs.length)%this.blobs.length:this.target+d).filter(i=>i>=0&&i<this.blobs.length&&!this.cache.has(i)&&!this.pending.has(i)&&!this.failed.has(i));
  this.pump();
  const frame=this.cache.get(this.target);
  if(frame){this.cache.delete(this.target);this.cache.set(this.target,frame);}
  return frame;
 }
 pump(){
  while(!this.disposed&&this.pending.size<2&&this.queue.length){
   const index=this.queue.shift();this.pending.add(index);
   const controller=this.cancelStale?new AbortController():null;if(controller)this.controllers.set(index,controller);
   this.decode(this.blobs[index],controller?.signal).then(frame=>{
    if(this.disposed||(this.distance(index,this.target)>(this.loop?24:6)&&!(this.loop&&index===0))){frame.close();return;}
    this.cache.set(index,frame);
    while(this.cache.size>this.limit){const oldest=[...this.cache.keys()].find(i=>i!==this.target&&(!this.loop||i!==0));if(oldest===undefined)break;this.cache.get(oldest).close();this.cache.delete(oldest);}
    if(index===this.target||(this.loop&&this.distance(index,this.target)<=12))this.onReady();
    }).catch(error=>{
    if(controller?.signal.aborted)return;
    this.failed.add(index);
    if(this.retryFailures&&!this.disposed&&(this.retries.get(index)||0)<1){
     this.retries.set(index,1);
     const timer=setTimeout(()=>{this.timers.delete(timer);this.failed.delete(index);if(!this.disposed&&this.distance(index,this.target)<=12)this.onReady();},1000);this.timers.add(timer);
    }
   }).finally(()=>{this.controllers.delete(index);this.pending.delete(index);if(!this.disposed){this.pump();if(controller?.signal.aborted&&this.distance(index,this.target)<=12)this.onReady();}});
  }
 }
 dispose(){this.disposed=true;for(const timer of this.timers)clearTimeout(timer);for(const controller of this.controllers.values())controller.abort();this.queue=[];for(const frame of this.cache.values())frame.close();this.cache.clear();}
}
globalThis.PhoneFrameCache=PhoneFrameCache;

