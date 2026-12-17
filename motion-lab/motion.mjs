const TAU=Math.PI*2;
export function createMotion(){
 let angle=.25,zoom=0,transition=null,index=0;
 const speed=TAU/10;
 function select(next){
  index=Math.max(0,Math.min(3,next));
  if(index===3){const destination=angle+((TAU-angle%TAU)%TAU);transition={angle,zoom,to:destination,elapsed:0};}
  else transition=null;
 }
 function tick(dt){
  dt=Math.min(.05,Math.max(0,dt));
  if(transition){transition.elapsed+=dt;const t=Math.min(1,transition.elapsed/1.25),s=t*t*(3-2*t);angle=transition.angle+(transition.to-transition.angle)*s;zoom=transition.zoom+(1-transition.zoom)*s;}
  else{angle+=speed*dt;zoom=Math.max(0,zoom-dt/1.1);}
  return {angle,zoom,index};
 }
 return {tick,select,get index(){return index;}};
}
