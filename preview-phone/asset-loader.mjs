// Shared requests, bounded retries and a timeout: no permanent rejected promises.
export class FrameLoader {
 constructor({fetcher=(...args)=>fetch(...args),timeout=4000,attempts=2}={}){this.fetcher=fetcher;this.timeout=timeout;this.attempts=attempts;this.requests=new Map();}
 get(index,signal){
  if(this.requests.has(index))return this.requests.get(index);
  const request=this.load(index,signal).catch(error=>{this.requests.delete(index);throw error;});
  this.requests.set(index,request);return request;
 }
 async load(index,signal){
  for(let attempt=0;attempt<this.attempts;attempt++){
   if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
   const controller=new AbortController(),cancel=()=>controller.abort();
   signal?.addEventListener('abort',cancel,{once:true});
   const timer=setTimeout(cancel,this.timeout);
   try{
    const response=await this.fetcher(`assets/orbit/${String(index).padStart(3,'0')}.webp`,{signal:controller.signal,priority:'high'});
    if(!response.ok)throw Error(`Frame HTTP ${response.status}`);
    return await response.blob();
   }catch(error){if(signal?.aborted||attempt===this.attempts-1)throw error;}
   finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
  }
 }
}

