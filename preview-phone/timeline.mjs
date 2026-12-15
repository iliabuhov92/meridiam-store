export const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
export const ease = v => {v=clamp(v);return v*v*(3-2*v);};
export const mix = (a,b,t) => a+(b-a)*t;
export const FRAME_COUNT=240;
export function composition(progress,mobile=false){
 const p=clamp(progress),lineup=ease(p/.18),details=ease((p-.34)/.14);
 const turn=clamp((p-.48)/.52);
 return {
  intro:1-ease(p/.10),lineup:lineup*(1-details),details,
  x:mix(mix(mobile?.5:.69,mobile?.27:.36,lineup),mobile?.5:.70,details),
  graphiteX:mix(mobile?.72:.83,mobile?.73:.64,lineup),
  size:mix(mix(1,mobile?.78:.86,lineup),1,details),
  frame:120*details+240*turn,
  benefits:[0,1,2,3].map(i=>ease((turn-i*.23)/.07)),
  active:Math.min(3,Math.floor(turn/.23))
 };
}
// A monotonic Hermite curve preserves incoming angular velocity and settles at rest.
export class DockingTurn {
 constructor(frame,speed=30){
  this.start=frame;this.end=(Math.floor(frame/FRAME_COUNT)+1)*FRAME_COUNT;
  this.distance=this.end-frame;this.duration=clamp(this.distance/55+.35,.6,4.7);
  this.tangent=Math.min(speed*this.duration,3*this.distance);
 }
 at(seconds){
  const t=clamp(seconds/this.duration),t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*this.start+(t3-2*t2+t)*this.tangent+(-2*t3+3*t2)*this.end;
 }
}
