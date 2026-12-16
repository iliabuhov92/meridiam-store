export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const mix=(a,b,t)=>a+(b-a)*t;
export const FRAME_COUNT=240;
const segment=(p,a,b)=>ease((p-a)/(b-a));
// Each interval has one job. Products stay opaque; copy never crossfades.
export function composition(progress,mobile=false){
 const p=clamp(progress),arrive=segment(p,.06,.18),depart=segment(p,.34,.40);
 const move=segment(p,.42,.54),turn=segment(p,.54,.68);
 const lineup=segment(p,.20,.23)*(1-segment(p,.30,.33));
 const details=segment(p,.69,.73),benefit=clamp((p-.73)/.24);
 return {
  intro:1-segment(p,0,.05),lineup,details,
  x:mix(mix(mobile?.5:.69,mobile?.27:.36,arrive),mobile?.5:.70,move),
  y:mix(mix(mobile?66:48,mobile?58:55,arrive),mobile?66:50,move),
  graphiteX:mix(mobile?.73:.64,1.65,depart),
  graphiteVisible:p>=.18&&p<.40,
  graphiteArrival:segment(p,.18,.20),
  size:mix(mix(1,mobile?.78:.86,arrive),1,move),
  graphiteSize:mobile?.78:.86,
  frame:mix(0,108,turn)+mix(0,24,segment(p,.73,.97)),
  benefits:[0,1,2,3].map(i=>segment(benefit,i*.24,i*.24+.10)),
  active:Math.min(3,Math.floor(benefit/.24))
 };
}
export const HANDOFF_END=.075;
export class OpeningHandoff {
 constructor(frame){this.start=((frame%FRAME_COUNT)+FRAME_COUNT)%FRAME_COUNT;this.end=this.start>120?240:0;}
 at(progress){const p=clamp(progress),story=clamp((p-HANDOFF_END)/(1-HANDOFF_END));
  return {story,frame:p<HANDOFF_END?mix(this.start,this.end,ease(p/HANDOFF_END)):this.end+composition(story).frame};}
}

