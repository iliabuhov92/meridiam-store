// Wheel events have no OS gesture ID. A quiet interval separates gesture bursts.
export const STOPS=[.10,.715,.790,.865,.940];
export class GestureGate {
 constructor(){this.reset();}
 reset(){this.last=-Infinity;this.started=-Infinity;this.used=false;this.distance=0;this.previous=0;this.direction=0;}
 feed(now,delta,busy=false){
  const magnitude=Math.abs(delta),direction=Math.sign(delta),gap=now-this.last;
  // A new physical swipe can begin while the previous momentum tail is still firing.
  // Recognize a renewed impulse or reversal, rather than requiring complete silence.
  const renewed=this.used&&!busy&&now-this.started>280&&magnitude>=16&&
   (direction!==this.direction||magnitude>=Math.max(24,this.previous*2.5));
  const fresh=gap>140||renewed;
  this.last=now;this.previous=magnitude;
  if(fresh){this.used=false;this.distance=0;}
  if(busy){this.used=true;this.direction=direction;return {start:false,fresh};}
  if(this.used)return {start:false,fresh};
  if(direction!==Math.sign(this.distance))this.distance=0;
  this.distance+=delta;
  if(Math.abs(this.distance)<10)return {start:false,fresh};
  this.used=true;this.started=now;this.direction=direction;
  return {start:true,fresh,direction};
 }
}
export function nextStop(progress,direction){
 return direction>0?STOPS.find(p=>p>progress+.006):[...STOPS].reverse().find(p=>p<progress-.006);
}
export function installGestures({story,stage,isEnabled,measure,getMetrics,render}){
 const gate=new GestureGate();let animation=0,pass=false;
 function cancel(){cancelAnimationFrame(animation);animation=0;gate.reset();pass=false;stage.dataset.transition='idle';}
 function moveTo(target){
  const from=scrollY,start=performance.now(),duration=560;
  stage.dataset.transition='running';
  const tick=now=>{const t=Math.min(1,(now-start)/duration),e=t*t*t*(t*(t*6-15)+10);
   scrollTo({top:from+(target-from)*e,behavior:'instant'});render();
   if(t<1)animation=requestAnimationFrame(tick);else{animation=0;stage.dataset.transition='idle';}
  };animation=requestAnimationFrame(tick);
 }
 addEventListener('wheel',event=>{
  if(!isEnabled()||event.ctrlKey||event.metaKey||!event.cancelable||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  if(!delta)return;
  measure();const {start,travel}=getMetrics(),end=start+travel;
  const enteringDown=scrollY<start&&delta>0&&scrollY+delta>=start;
  const enteringUp=scrollY>end&&delta<0&&scrollY+delta<=end;
  const inside=scrollY>=start-1&&scrollY<=end+1;
  if(!animation&&!inside&&!enteringDown&&!enteringUp)return;
  const p=(scrollY-start)/travel;
  if(!animation&&((p<=STOPS[0]+.006&&delta<0)||(p>=STOPS.at(-1)-.006&&delta>0))){pass=true;gate.reset();return;}
  const result=gate.feed(performance.now(),delta,Boolean(animation));
  if(result.fresh)pass=false;
  if(!result.start){if(!pass)event.preventDefault();return;}
  const stop=enteringDown?STOPS[0]:enteringUp?STOPS.at(-1):nextStop(p,result.direction);
  if(stop===undefined){pass=true;return;}
  event.preventDefault();pass=false;moveTo(start+stop*travel);
 },{passive:false});
 // Keyboard, touch, navigation and accessibility preferences can always interrupt.
 addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Escape','Tab'].includes(event.key))cancel();});
 addEventListener('touchstart',cancel,{passive:true});addEventListener('resize',cancel,{passive:true});
 document.addEventListener('click',event=>{if(event.target.closest('a'))cancel();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
 addEventListener('pagehide',cancel);
 return {cancel};
}

