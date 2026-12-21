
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
 const ready=new Map([[0,phone.src]]);
 let dead=false,activeFrame=0,active=-1,shop=false,progress=0,layout,trigger;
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
  const macro=Math.min(w*(m?1.36:.94),h*(m?.75:1.8));
  const mid=m?.61:.66;
  const source=[[(m?.5:.745)*w-macro/2,(m?.36:.18)*h,macro,macro*4/3],box(.3,mid,1),box(.72,mid,1)];
  const next=[box(m?.5:.26,m?.737:.51,ph,.75),box(m?.48:.26,m?.75:.52,ph*.6),box(.75,mid,1)];
  const line=[box(m?.17:.2,mid,Math.min(w*(m?.35:.27),h*.36),.75),box(.5,mid,Math.min(w*(m?.54:.43),h*.54)),box(m?.84:.81,mid,Math.min(w*(m?.32:.25),h*.34))];
  const bounds=stage.getBoundingClientRect();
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
  t=Math.min(1,t/.90);
  const day=part(t,.085,.23),phase=t<.153?0:t<.493?1:t<.81?2:3;
  const open=t>=(shop ? .955 : .975);
  if(open!==shop||active===-1){
   shop=open;body.classList.remove("settled");if(shop)setTimeout(()=>{if(shop&&!dead)body.classList.add("settled")},720);body.classList.toggle('shopping',shop);
   landing.inert=!shop;
   world.hidden=shop;
   if(!shop&&catalog.querySelectorAll('.card').length!==3)root.dispatchEvent(new Event('restoreline'));
   pose();
  }
  if(active!==phase){
   active=phase;
   body.classList.toggle('light',phase>0);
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
   gsap.set(el,{x,y,width,height,force3D:true,opacity:i?Math.min(1,step*4):1});
   el.style.setProperty('--shadow',day*(1-end));
  });
  landing.style.setProperty('--spread',part(t,.885,.975));
 }
 const state={p:0};
 const timeline=gsap.timeline({paused:true,onUpdate:()=>paint(state.p)}).to(state,{p:1,duration:1,ease:'none'});
 pose();paint(0);
 trigger=ScrollTrigger.create({trigger:root,start:'top top',end:()=>'+='+(root.offsetHeight-stage.offsetHeight),animation:timeline,scrub:true,onRefresh:()=>{pose();paint(state.p)}});
 const outro=gsap.fromTo('.screenWrap',{
  scale:()=>innerWidth<=760?1.27:2.56,xPercent:()=>innerWidth<=760?0:60,yPercent:0
 },{scale:1,xPercent:0,yPercent:0,ease:'power1.out',scrollTrigger:{
  trigger:'.finish',start:'top 65%',end:'top 5%',scrub:true,invalidateOnRefresh:true,
  onUpdate:self=>body.classList.toggle('closing-view',self.progress>.5)
 }});
 const copy=gsap.from('.closing',{opacity:0,y:28,duration:.44,scrollTrigger:{trigger:'.outro',start:'top 26%',toggleActions:'play none none reverse'}});
 const hideHeader=()=>body.classList.toggle('in-finish',document.querySelector('.finish').getBoundingClientRect().top<innerHeight*.4);
 window.addEventListener('scroll',hideHeader,{passive:true});
 const resize=new ResizeObserver(()=>{if(!dead){pose();paint(state.p)}});
 resize.observe(landing);resize.observe(stage);
 load();
 return ()=>{
  if(dead)return;dead=true;resize.disconnect();window.removeEventListener('scroll',hideHeader);body.classList.remove('in-finish');
  trigger.kill();timeline.kill();for(const tween of [outro,copy]){tween.scrollTrigger.kill();tween.kill()}
  ready.clear();body.classList.remove("settled",'closing-view','playing','presenting','light','shopping');
 };
}
