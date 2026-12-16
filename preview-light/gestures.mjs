// Wheel events have no OS gesture ID. A quiet interval separates gesture bursts.
export const STOPS=[.10,.715,.790,.865,.940];
export class GestureGate {
 constructor(){this.last=-Infinity;this.used=false;this.distance=0;}
 feed(now,delta,busy=false){
  const fresh=now-this.last>240;this.last=now;
  if(fresh){this.used=false;this.distance=0;}
  if(busy){this.used=true;return {start:false,fresh};}
  if(this.used)return {start:false,fresh};
  if(Math.sign(delta)!==Math.sign(this.distance))this.distance=0;
  this.distance+=delta;
  if(Math.abs(this.distance)<10)return {start:false,fresh};
  this.used=true;return {start:true,fresh,direction:Math.sign(this.distance)};
 }
}
export function nextStop(progress,direction){
 return direction>0?STOPS.find(p=>p>progress+.006):[...STOPS].reverse().find(p=>p<progress-.006);
}
export function installGestures({story,stage,isEnabled,measure,getMetrics,render}){
 const gate=new GestureGate();let animation=0,pass=false;
 function cancel(){cancelAnimationFrame(animation);animation=0;stage.dataset.transition='idle';}
 function moveTo(target){
  const from=scrollY,start=performance.now(),duration=900;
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
  const result=gate.feed(performance.now(),delta,Boolean(animation));
  if(result.fresh)pass=false;
  if(!result.start){if(!pass)event.preventDefault();return;}
  const p=(scrollY-start)/travel;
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

