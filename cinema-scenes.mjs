// Gesture recognition adapted from Coffee One, sequence-35b.
export const SCENE_STOPS=Object.freeze([0,3.15,4.4,6.05,8.3,11.96]);
export function createGestureLatch(){
 let last=-Infinity,accepted=-Infinity,sign=0,sum=0,fired=false,peak=0,previous=0,decays=0;
 function reset(){last=accepted=-Infinity;sign=0;sum=peak=previous=decays=0;fired=false;}
 function push(delta,now,{freshContact=false}={}){
  if(!Number.isFinite(delta)||!delta)return 0;
  const magnitude=Math.abs(delta),direction=Math.sign(delta),gap=now-last;last=now;
  if(magnitude<.5)return 0;
  const renewed=fired&&now-accepted>240&&decays>=4&&previous<peak*.4&&magnitude>=18&&magnitude>previous*2.8;
  const reverse=direction!==sign&&magnitude>=8;
  if(freshContact||gap>220||reverse||renewed){sum=0;fired=false;peak=0;decays=0;sign=direction;}
  if(direction!==sign)return 0;
  decays=magnitude<previous*.97?decays+1:decays;peak=Math.max(peak,magnitude);previous=magnitude;
  if(fired)return 0;
  sum+=magnitude;
  if(sum<14)return 0;
  fired=true;accepted=now;return direction;
 }
 return {push,reset};
}
