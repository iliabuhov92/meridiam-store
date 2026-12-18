// Transitions run in time, not at fractional scroll positions.
// Inertia only replaces one pending destination; it never creates a queue.
export function createSceneController({duration=920,quiet=180,count=6}={}){
 let current=0,target=0,until=0,lastInput=-Infinity;
 const clamp=i=>Math.max(0,Math.min(count-1,Math.trunc(i)));
 function start(now){current=target;until=now+duration;return current;}
 return {
  request(index,now,{direct=false}={}){
   const wasQuiet=now-lastInput>=quiet;lastInput=now;target=clamp(index);
   if(target===current)return null;
   if(now>=until&&(direct||wasQuiet))return start(now);
   return null;
  },
  tick(now){return target!==current&&now>=until&&now-lastInput>=quiet?start(now):null;},
  reset(index=0){current=target=clamp(index);until=0;lastInput=-Infinity;},
  get current(){return current;},get pending(){return target!==current;},
  get deadline(){return Math.max(until,lastInput+quiet);}
 };
}
