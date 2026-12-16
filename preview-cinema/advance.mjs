// A single latest target, with bounded travel and soft braking. No gesture queue.
export function advance(current,target,dt){
 const delta=target-current;
 if(Math.abs(delta)<1/60)return target;
 const elapsed=Math.max(0,Math.min(dt,.05));
 const step=Math.min(Math.abs(delta)*(1-Math.exp(-elapsed/.16)),6*elapsed);
 return current+Math.sign(delta)*step;
}
