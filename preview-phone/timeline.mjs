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
export const HANDOFF_END=.075;
// Scroll owns the handoff. No phase-dependent timer can hold the page still.
export class OpeningHandoff {
 constructor(frame){
  this.start=((frame%FRAME_COUNT)+FRAME_COUNT)%FRAME_COUNT;
  this.end=this.start===0?0:FRAME_COUNT;
 }
 at(progress){
  const p=clamp(progress),story=clamp((p-HANDOFF_END)/(1-HANDOFF_END));
  return {story,frame:p<HANDOFF_END?mix(this.start,this.end,ease(p/HANDOFF_END)):this.end+composition(story).frame};
 }
}
