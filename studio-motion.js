
const url=n=>'preview-phone/assets/orbit/'+String(n).padStart(3,'0')+'.webp';
export function mountStory(root){
 const body=document.body,stage=root.querySelector('.stage'),world=root.querySelector('.world');
 const landing=root.querySelector('#landing'),catalog=root.querySelector('#catalog');
 const props=[...world.querySelectorAll('.prop')],phone=props[0].querySelector('img');
 const captions=[...world.querySelectorAll('.caption')],benefits=[...world.querySelectorAll('li')];
 const {gsap,ScrollTrigger}=window;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 body.classList.add('presenting');
 if(!gsap||!ScrollTrigger||reduce.matches||innerHeight<450){
  body.classList.add('basic','light','shopping');
  return ()=>body.classList.remove('basic','presenting','light','shopping');
 }
 gsap.registerPlugin(ScrollTrigger);
 body.classList.add('playing');
 const origin=document.createElement("div");
 origin.className="origin";world.append(origin);
 const ready=new Map([[0,phone.src]]);
 let dead=false,activeFrame=0,active=-1,shop=false,progress=0,layout;
 const slow=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
 async function load(){
  const queue=slow?[120]:[120,64,32,96,16,48,80,112,8,24,40,56,72,88,104];
  if(!slow&&innerWidth>760)for(let n=4;n<120;n+=8)queue.push(n);
  while(queue.length&&!dead){
   const n=queue.shift(),img=new Image();img.fetchPriority=n===120?'high':'low';img.src=url(n);
   try{await img.decode();if(dead)return;ready.set(n,img);if(n===120||progress<.3)paint(progress)}catch{}
  }
 }
 function pose(){
  const w=stage.clientWidth,h=stage.clientHeight,m=w<=760;
  const box=(x,y,size,ratio=1)=>[x*w-size/2,y*h-size/ratio/2,size,size/ratio];
  const ph=Math.min(w*(m?.63:.51),h*(m?.36:.61));
  const start=origin.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
  const mid=m?.61:.66;
  const source=[[start.left-bounds.left,start.top-bounds.top,start.width,start.height],box(.3,mid,1),box(.72,mid,1)];
  const next=[box(m?.5:.26,m?.737:.51,ph,.75),box(m?.48:.26,m?.75:.52,ph*.6),box(.75,mid,1)];
  const line=[box(m?.17:.2,mid,Math.min(w*(m?.35:.27),h*.36),.75),box(.5,mid,Math.min(w*(m?.54:.43),h*.54)),box(m?.84:.81,mid,Math.min(w*(m?.32:.25),h*.34))];
  const target=props.map((_,i)=>{
   const img=catalog.querySelectorAll('.card-image img:first-child')[i];
   if(!img)return line[i];
   const r=img.getBoundingClientRect();return [r.left-bounds.left,r.top-bounds.top,r.width,r.height];
  });
  layout={source,next,line,target};
  root.style.marginBottom=Math.max(0,landing.offsetHeight-h+28)+'px';
 }
 const ease=gsap.parseEase('power1.inOut');
 const part=(t,a,b)=>ease(Math.min(1,Math.max(0,(t-a)/(b-a))));
 const mix=(a,b,f)=>a.map((n,i)=>n+(b[i]-n)*f);
 function paint(t){
  if(dead||!layout)return;
  progress=t;

  const day=part(t,.085,.23);
  // Leave room for the handset to clear the incoming copy in both directions.
  const phase=t<.105?0:t>=.228&&t<.482?1:t>=.68&&t<.802?2:3;
  const open=t>=(shop ? .955 : .975);
  if(open!==shop||active===-1){
   shop=open;body.classList.remove("settled");if(shop)setTimeout(()=>{if(shop&&!dead)body.classList.add("settled")},720);body.classList.toggle('shopping',shop);
   landing.inert=!shop;
   world.hidden=shop;
   if(!shop&&catalog.querySelectorAll('.card').length!==3)root.dispatchEvent(new Event('restoreline'));
   pose();
  }
  body.classList.toggle('light',day>.5);
  if(active!==phase){
   active=phase;
   captions.forEach((el,i)=>el.classList.toggle('on',i===phase));
  }
  if(open)return;
  benefits.forEach((el,i)=>el.classList.toggle('seen',t>=.29+i*.061));
  stage.style.setProperty('--day',day);
  const first=part(t,.03,.267),line=part(t,.49,.73),end=part(t,.775,.974);
  const frame=120*part(t,.12,.29);
  let chosen=0;
  for(const n of ready.keys())if(Math.abs(n-frame)<Math.abs(chosen-frame))chosen=n;
  if(chosen!==activeFrame){phone.src=ready.get(chosen).src||ready.get(chosen);activeFrame=chosen}
  const {source,next,line:group,target}=layout;
  props.forEach((el,i)=>{
   const step=i===2?part(t,.61,.76):line;
   const [x,y,width,height]=mix(mix(mix(source[i],next[i],first),group[i],step),target[i],end);
   gsap.set(el,{x,y,width,height,autoRound:false,force3D:true,opacity:i?Math.min(1,step*4):1});
   el.style.setProperty('--shadow',day*(1-end));
  });
  landing.style.setProperty('--spread',part(t,.885,.975));
 }
 // Only complete compositions can be resting positions. Scroll distance never
 // controls the intermediate pose, even when momentum outlasts a transition.
 const stops=[0,.445,.766,.98],last=stops.length-1;
 const state={p:0};
 const events=new AbortController();
 const listen=(target,type,fn,passive=true)=>target.addEventListener(type,fn,{passive,signal:events.signal});
 let index=0,tween=null,lastWheel=-Infinity,consumed=false,total=0,touch=null;
 let span=root.offsetHeight-stage.offsetHeight;
 const topFor=i=>Math.round(root.offsetTop+span*i/last);
 const align=()=>window.scrollTo({top:topFor(index),behavior:'instant'});
 const blocked=()=>!!document.querySelector('dialog[open]');
 function jump(i,animate=true){
  if(dead)return;
  tween?.kill();tween=null;
  const prev=index;
  index=i;
  returningUntil=0;
  align();previousY=scrollY;
  if(!animate||prev===i){
   state.p=stops[i];paint(state.p);return;
  }
  tween=gsap.to(state,{
   p:stops[i],duration:[1.26,1.06,.87][Math.min(prev,i)],ease:'none',
   onUpdate:()=>paint(state.p),
   onComplete:()=>{state.p=stops[i];paint(state.p);tween=null}
  });
 }
 function step(direction){
  if(!tween&&direction&&index+direction>=0&&index+direction<=last)jump(index+direction);
 }
 // Use a small entry zone instead of requiring an exact pixel at the seam.
 const entryZone=()=>Math.max(48,Math.min(88,stage.clientHeight*.10));
 const inStore=dy=>index===last&&!tween&&(dy>0||window.scrollY>topFor(last)+entryZone());
 let returningUntil=0,previousY=scrollY;
 function markReturn(){
  returningUntil=performance.now()+450;
 }
 function returnToStory(){
  returningUntil=0;
  if(touch)touch.used=true;
  consumed=true;lastWheel=performance.now();
  step(-1);
 }
 listen(root,'openstore',()=>jump(last,false));
 listen(window,'wheel',e=>{
  if(blocked()||e.defaultPrevented||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const now=performance.now(),dy=e.deltaY;
  if(now-lastWheel>175||(index===last&&!tween&&dy<0&&total>0)){
   consumed=false;total=0;
  }
  lastWheel=now;
  if(!consumed&&inStore(dy)){
   if(dy<0)markReturn();else returningUntil=0;
   return;
  }
  if(e.cancelable)e.preventDefault();
  if(consumed||tween){consumed=true;return}
  total+=dy*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(Math.abs(total)<4)return;
  consumed=true;
  step(Math.sign(total));
 },false);
 listen(window,'touchstart',e=>{
  touch=null;
  if(blocked()||e.touches.length!==1)return;
  const finger=e.touches[0];
  touch={x:finger.clientX,y:finger.clientY,used:!!tween,native:false};
 });
 listen(window,'touchmove',e=>{
  if(!touch||e.touches.length!==1||blocked())return;
  const dx=touch.x-e.touches[0].clientX,dy=touch.y-e.touches[0].clientY;
  if(!touch.used&&index===last&&Math.abs(dy)>Math.abs(dx)){
   if(dy<0)markReturn();else returningUntil=0;
  }
  if(touch.native)return;
  if(!touch.used&&(Math.abs(dx)>Math.abs(dy)||inStore(dy))){touch.native=true;return}
  if(e.cancelable)e.preventDefault();
  if(touch.used||Math.abs(dy)<(index===last?8:12))return;
  touch.used=true;step(Math.sign(dy));
 },false);
 listen(window,'touchend',()=>{touch=null});
 listen(window,'touchcancel',()=>{touch=null});
 listen(window,'keydown',e=>{
  if(e.defaultPrevented||blocked()||e.ctrlKey||e.metaKey||e.altKey||
     e.target.closest('input,textarea,select,[contenteditable]')||
     (e.key===' '&&e.target.closest('a,button')))return;
  const dy=({ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1})[e.key];
  if(!dy||inStore(dy))return;
  e.preventDefault();if(!e.repeat)step(dy);
 },false);
 // Scrollbars, assistive technology and the native return from the shop.
 listen(window,'scroll',()=>{
  if(dead||blocked())return;
  const movingUp=scrollY<previousY;
  previousY=scrollY;
  const distance=scrollY-topFor(index);
  // A native swipe may stop just short of the top. Finish that same gesture.
  if(index===last&&!tween&&movingUp&&performance.now()<returningUntil){
   if(distance<=entryZone()){returnToStory();return}
   markReturn();
  }
  if(Math.abs(distance)<=2||(index===last&&distance>0&&!tween))return;
  if(tween){align();return}
  if(index===last&&distance<0){
   returnToStory();return;
  }
  const nearest=Math.max(0,Math.min(last,Math.round((scrollY-root.offsetTop)*last/span)));
  if(nearest!==index)jump(nearest,false);
  else align();
 });
 pose();paint(0);
 const outro=gsap.fromTo('.screenWrap',{
  scale:()=>innerWidth<=760?1.27:2.56,xPercent:()=>innerWidth<=760?0:60,yPercent:0
 },{scale:1,xPercent:0,yPercent:0,ease:'power1.out',scrollTrigger:{
  trigger:'.finish',start:'top 65%',end:'top 5%',scrub:true,invalidateOnRefresh:true,
  onUpdate:self=>body.classList.toggle('closing-view',self.progress>.5)
 }});
 const copy=gsap.from('.closing',{opacity:0,y:28,duration:.44,scrollTrigger:{trigger:'.outro',start:'top 26%',toggleActions:'play none none reverse'}});
 const hideHeader=()=>body.classList.toggle('in-finish',document.querySelector('.finish').getBoundingClientRect().top<innerHeight*.4);
 window.addEventListener('scroll',hideHeader,{passive:true});
 const resize=new ResizeObserver(()=>{if(!dead){
   const nextSpan=root.offsetHeight-stage.offsetHeight;
   if(nextSpan!==span){
    const atStop=Math.abs(scrollY-topFor(index))<3;
    span=nextSpan;
    if(index!==last||atStop)align();
   }
   pose();paint(state.p)
  }});
 resize.observe(landing);resize.observe(stage);
 load();
 return ()=>{
  if(dead)return;dead=true;origin.remove();resize.disconnect();window.removeEventListener('scroll',hideHeader);body.classList.remove('in-finish');
  events.abort();tween?.kill();for(const tween of [outro,copy]){tween.scrollTrigger.kill();tween.kill()}
  ready.clear();body.classList.remove("settled",'closing-view','playing','presenting','light','shopping');
 };
}
