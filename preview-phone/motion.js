import {ScrollMotion} from './scroll-motion.mjs?v=inertia5';
import {FrameLoader} from './asset-loader.mjs?v=inertia5';
import {clamp,mix,composition,OpeningHandoff,HANDOFF_END,FRAME_COUNT} from './timeline.mjs?v=inertia5';
const root=document.querySelector('.narrative'),stage=root.querySelector('.stage');
const primary=root.querySelector('.primary'),secondary=root.querySelector('.secondary');
const canvas=primary.querySelector('canvas'),context=canvas.getContext('2d'),video=primary.querySelector('video');
video.muted=true;
const poster=primary.querySelector('.poster');
const intro=root.querySelector('.intro'),colors=root.querySelector('.colors-copy'),benefits=root.querySelector('.benefits-copy');
const silverLabel=root.querySelector('.silver-label'),graphiteLabel=root.querySelector('.graphite-label');
const items=[...benefits.querySelectorAll('li')],pause=root.querySelector('.pause'),hint=root.querySelector('.hint');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:700px)'),compact=matchMedia('(max-height:500px) and (max-width:900px)');
let cache,ready=false,loading=false,paused=false,raf=0,lastTime=0,phase='auto',angle=0,handoff=null;
let progress=0,lastDraw=-1,visible=true,raw=0;
const scrollMotion=new ScrollMotion();
const blocked=()=>reduced.matches||compact.matches||Boolean(navigator.connection?.saveData);
function opacity(el,value){el.style.opacity=value;el.setAttribute('aria-hidden',String(value<.05));el.inert=value<.05;}
function measure(){const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));raw=clamp((header-root.getBoundingClientRect().top)/(root.offsetHeight-stage.offsetHeight));}
function draw(frame,prefetch=true){const target=((Math.round(frame)%FRAME_COUNT)+FRAME_COUNT)%FRAME_COUNT;
 const exact=prefetch?cache.show(target):cache.cache.get(target),sample=exact?{bitmap:exact,index:target}:cache.nearest(target,12);
 if(sample&&sample.index!==lastDraw){context.clearRect(0,0,768,1024);context.drawImage(sample.bitmap,0,0,768,1024);lastDraw=sample.index;canvas.dataset.frame=sample.index;root.classList.add('has-orbit');}
 if(!sample&&lastDraw<0){poster.src=target>=85&&target<=155?'assets/orbit/120.webp':'assets/orbit/000.webp';root.classList.remove('has-orbit');}}
function paint(p){const m=mobile.matches,c=composition(p,m),y=c.y;
 primary.style.left=`${100*c.x}%`;primary.style.top=`${y}%`;primary.style.transform=`translate(-50%,-50%) scale(${c.size})`;
 secondary.style.left=`${100*(c.graphiteX+(1-c.graphiteArrival)*1.1)}%`;secondary.style.top=`${m?58:55}%`;secondary.style.transform=`translate(-50%,-50%) scale(${c.graphiteSize})`;
 opacity(secondary,c.graphiteVisible?1:0);opacity(intro,c.intro);intro.style.translate=`0 ${-25*(1-c.intro)}px`;
 opacity(colors,c.lineup);opacity(silverLabel,c.lineup);opacity(graphiteLabel,c.lineup);opacity(benefits,c.details);
 items.forEach((item,i)=>{let a=c.benefits[i];if(m&&i<3)a*=1-c.benefits[i+1];
  opacity(item,a);item.style.transform=`translateY(${14*(1-a)}px)`;item.classList.toggle('past',i<c.active);});
 opacity(hint,c.intro);pause.hidden=!ready||phase!=='auto'||p>.01||blocked();
 root.querySelector('.progress span').style.transform=`scaleX(${p})`;
 stage.dataset.target=raw.toFixed(4);stage.dataset.phase=phase;stage.dataset.progress=p.toFixed(4);
 return c;
}
function wake(){if(!raf&&ready&&!blocked()&&!document.hidden&&visible)raf=requestAnimationFrame(tick);}
function tick(now){raf=0;const dt=Math.min(.05,(now-(lastTime||now))/1000);lastTime=now;measure();
 if(phase==='auto'&&raw>0){angle=video.readyState>=2?video.currentTime*30:0;handoff=new OpeningHandoff(angle);video.pause();if(video.readyState>=2)context.drawImage(video,0,0,768,1024);lastDraw=-1;if(video.readyState>=2)root.classList.add('has-orbit');root.classList.remove('is-autoplay');phase='handoff';}
 if(phase==='auto'){
  root.classList.toggle('is-autoplay',video.readyState>=2&&!video.error);paint(0);draw(0,false);
 }else{
  progress=scrollMotion.step(raw,dt);
  const state=handoff.at(progress);phase=progress<HANDOFF_END?'handoff':'scroll';
  paint(state.story);draw(state.frame);
  if(raw===0&&progress===0){phase='auto';scrollMotion.reset(0);angle=handoff.start;handoff=null;video.currentTime=angle/30;root.classList.add('is-autoplay');if(!paused)video.play().catch(()=>{});}
 }
 if(phase!=='auto'&&!scrollMotion.settled)wake();
}
function configure(){
 const enable=ready&&!blocked();const waiting=!ready&&!blocked()&&root.dataset.motion!=='unavailable';
 const firstEnable=enable&&!root.classList.contains('enhanced'),previousY=scrollY;
 root.classList.toggle('enhanced',enable);root.classList.toggle('static',!enable&&!waiting);
 root.classList.toggle('is-loading',waiting);
 if(!enable)root.classList.remove('has-orbit');pause.hidden=!enable;
 if(!enable){video.pause();root.classList.remove('is-autoplay');cancelAnimationFrame(raf);raf=0;[primary,secondary,intro,colors,benefits,silverLabel,graphiteLabel,...items].forEach(el=>{el.removeAttribute('style');el.removeAttribute('aria-hidden');el.inert=false;});}
 else {
  if(firstEnable){
   const anchor=['#colors','#benefits'].includes(location.hash)?document.querySelector(location.hash):null;
   if(anchor)anchor.scrollIntoView({behavior:'instant',block:'start'});else scrollTo({top:previousY,behavior:'instant'});
  }
  measure();phase=raw>0?'scroll':'auto';progress=raw;scrollMotion.reset(raw);lastTime=0;handoff=raw>0?new OpeningHandoff(0):null;
  const state=handoff?handoff.at(progress):{story:0,frame:angle};paint(state.story);draw(state.frame,phase!=='auto');root.classList.toggle('is-autoplay',phase==='auto');if(phase==='auto'&&!paused)video.play().catch(()=>{});else video.pause();wake();
 }
}
async function prepare(){
 if(ready||loading||blocked()||!context||typeof createImageBitmap!=='function')return;
 loading=true;
 try{
  const loader=new FrameLoader();
  cache=new PhoneFrameCache(Array.from({length:FRAME_COUNT},(_,i)=>i),wake,{
   limit:12,loop:true,cancelStale:true,retryFailures:true,
   decode:async(i,signal)=>createImageBitmap(await loader.get(i,signal))
  });
  // The poster and native video are immediately usable. Neither waits for another colour.
  cache.prime().then(wake).catch(()=>{if(phase!=='auto')wake();});
  ready=true;configure();
 }catch(error){root.dataset.motion='unavailable';loading=false;configure();console.warn('Phone motion unavailable; static content remains accessible.',error.message);}
}
pause.addEventListener('click',()=>{paused=!paused;if(paused)video.pause();else if(phase==='auto')video.play().catch(()=>{});pause.textContent=paused?'▶ Продолжить':'Ⅱ Пауза';pause.setAttribute('aria-label',paused?'Продолжить вращение':'Приостановить вращение');wake();});
addEventListener('scroll',()=>{measure();wake();},{passive:true});
addEventListener('resize',()=>{measure();wake();},{passive:true});
reduced.addEventListener('change',()=>{configure();prepare();});
compact.addEventListener('change',()=>{configure();prepare();});
mobile.addEventListener('change',()=>{measure();wake();});
document.addEventListener('visibilitychange',()=>{lastTime=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;video.pause();}else {if(phase==='auto'&&!paused)video.play().catch(()=>{});wake();}});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){lastTime=0;if(phase==='auto'&&!paused&&ready)video.play().catch(()=>{});wake();}else{cancelAnimationFrame(raf);raf=0;video.pause();}},{rootMargin:'100px'}).observe(root);
addEventListener('pagehide',()=>{cancelAnimationFrame(raf);raf=0;});
addEventListener('pageshow',()=>{lastTime=0;wake();});
video.addEventListener('loadeddata',wake);
video.addEventListener('playing',wake);
video.addEventListener('error',()=>{root.classList.remove('is-autoplay');wake();});
configure();prepare();

// Native lazy loading starts too early while the initial layout is still short.
const mediaObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){const img=entry.target;img.src=img.dataset.src;mediaObserver.unobserve(img);}
},{rootMargin:'400px'});
document.querySelectorAll('img[data-src]').forEach(img=>mediaObserver.observe(img));

