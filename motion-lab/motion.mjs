const TAU=Math.PI*2;
const poses=[{zoom:0,tilt:-.10,x:.06,focus:0},{zoom:.20,tilt:.025,x:-.08,focus:.015},{zoom:.72,tilt:-.025,x:.02,focus:.29}];
export function createMotion(){
 let state={angle:.25,...poses[0]},transition=null,index=0;
 function select(next){
  next=Math.max(0,Math.min(2,next));if(next===index)return;
  index=next;const desired=index===1?Math.PI+.09:index===2?-.10:state.angle+.5;
  const delta=index===0?.5:Math.atan2(Math.sin(desired-state.angle),Math.cos(desired-state.angle));
  transition={from:{...state},to:{angle:state.angle+delta,...poses[index]},elapsed:0};
 }
 function tick(dt){
  dt=Math.min(.05,Math.max(0,dt));
  if(transition){transition.elapsed+=dt;const t=Math.min(1,transition.elapsed/1.7),s=t*t*t*(t*(t*6-15)+10);for(const key of Object.keys(state))state[key]=transition.from[key]+(transition.to[key]-transition.from[key])*s;if(t===1)transition=null;}
  else if(index===0)state.angle+=TAU/12*dt;
  return {...state,index,moving:!!transition||index===0};
 }
 return {tick,select,get index(){return index;}};
}
