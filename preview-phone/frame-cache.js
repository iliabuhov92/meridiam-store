/* Decode only the neighbourhood of the requested frame, not the whole film. */
class PhoneFrameCache {
 constructor(blobs,onReady,{decode=blob=>createImageBitmap(blob),limit=12}={}){
  this.blobs=blobs;this.onReady=onReady;this.decode=decode;this.limit=limit;
  this.cache=new Map();this.pending=new Set();this.queue=[];this.target=0;this.failed=new Set();this.disposed=false;
 }
 async prime(){const frame=await this.decode(this.blobs[0]);if(this.disposed){frame.close();return;}this.cache.set(0,frame);}
 show(index){
  this.target=Math.max(0,Math.min(this.blobs.length-1,index));
  const order=[0,1,-1,2,-2,3,-3,4,-4];
  this.queue=order.map(d=>this.target+d).filter(i=>i>=0&&i<this.blobs.length&&!this.cache.has(i)&&!this.pending.has(i)&&!this.failed.has(i));
  this.pump();
  const frame=this.cache.get(this.target);
  if(frame){this.cache.delete(this.target);this.cache.set(this.target,frame);}
  return frame;
 }
 pump(){
  while(!this.disposed&&this.pending.size<2&&this.queue.length){
   const index=this.queue.shift();this.pending.add(index);
   this.decode(this.blobs[index]).then(frame=>{
    if(this.disposed||Math.abs(index-this.target)>6){frame.close();return;}
    this.cache.set(index,frame);
    while(this.cache.size>this.limit){const oldest=[...this.cache.keys()].find(i=>i!==this.target);this.cache.get(oldest).close();this.cache.delete(oldest);}
    if(index===this.target)this.onReady();
   }).catch(()=>{this.failed.add(index);}).finally(()=>{this.pending.delete(index);this.pump();});
  }
 }
 dispose(){this.disposed=true;this.queue=[];for(const frame of this.cache.values())frame.close();this.cache.clear();}
}
globalThis.PhoneFrameCache=PhoneFrameCache;
