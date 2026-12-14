(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width: 650px)');
 const short=matchMedia('(max-height: 560px)');
 const video=document.querySelector('video'),film=document.querySelector('.film'),toggle=document.querySelector('.motion-toggle');
 let inView=false,userPaused=false,failed=false,loaded=false,scrollPlaying=false;
 const blocked=()=>reduced.matches||Boolean(navigator.connection?.saveData);
 function updateButton(){toggle.hidden=blocked()||failed||!loaded;toggle.innerHTML=video.paused?'▶ <span>Продолжить</span>':'Ⅱ <span>Пауза</span>';toggle.setAttribute('aria-label',video.paused?'Продолжить анимацию':'Приостановить анимацию');}
 function play(){if(blocked()||failed||userPaused||!inView||document.hidden||scrollPlaying)return;video.play()?.catch(()=>{userPaused=true;updateButton();});}
 function start(){if(blocked()||failed)return;if(!loaded){loaded=true;video.src=narrow.matches?'../phone-hero-mobile-v13.mp4':'../phone-hero-v13.mp4';video.load();}play();updateButton();}
 video.addEventListener('playing',()=>{film.classList.add('ready');updateButton();});
 video.addEventListener('pause',updateButton);
 video.addEventListener('canplay',play);
 video.addEventListener('error',()=>{failed=true;video.pause();film.classList.remove('ready');updateButton();});
 toggle.addEventListener('click',()=>{if(video.paused){userPaused=false;play();}else{userPaused=true;video.pause();}updateButton();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else play();});
 reduced.addEventListener('change',()=>{if(blocked()){video.pause();film.classList.remove('ready');}else start();updateButton();});
 if('IntersectionObserver' in window){
  const vo=new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)start();else video.pause();},{threshold:.15});vo.observe(film);
  const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');ro.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(e=>ro.observe(e));document.documentElement.classList.add('js');
 }
 const steps=[...document.querySelectorAll('[data-step]')],frames=[...document.querySelectorAll('[data-frame]')];
 const approach=document.querySelector('.approach'),canvas=document.querySelector('.approach-canvas'),ctx=canvas.getContext('2d');
 const heroCopy=document.querySelector('.hero-copy'),cameraCopy=document.querySelector('.camera-copy'),hint=document.querySelector('.scroll-hint');
 const product=document.querySelector('.hero-product'),still=document.querySelector('.approach-still');
 let sequence=[],sequenceReady=false,sequenceLoading=false,useSequence=false,lastFrame=-1;
 let active=-1,raf=0,lastTime=0,current=0,target=0,handoff=0,enabled=false,dirty=true;
 let geometry={start:0,range:1,bottomSpace:0,centers:[]};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const eligible=()=>Boolean(ctx)&&!narrow.matches&&!short.matches&&!blocked();
 function measure(){
  // All layout reads are batched here, never between per-frame style writes.
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));
  geometry={start:approach.getBoundingClientRect().top+scrollY-top,
   range:Math.max(1,approach.offsetHeight-(innerHeight-top)),
   bottomSpace:66+Math.max(0,(product.clientHeight-film.clientHeight)/2),
   centers:steps.map(el=>{const r=el.getBoundingClientRect();return r.top+scrollY+r.height/2;})};
  dirty=true;schedule();
 }
 function syncStory(){
  if(narrow.matches)return;
  const focus=scrollY+innerHeight*.52;let best=0,distance=Infinity;
  geometry.centers.forEach((center,i)=>{const d=Math.abs(center-focus);if(d<distance){distance=d;best=i;}});
  if(best!==active){active=best;frames.forEach((f,i)=>f.classList.toggle('is-active',i===best));document.querySelector('[data-counter]').textContent=String(best+2).padStart(2,'0');}
 }
 function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
 function tick(time){
  raf=0;
  if(dirty){dirty=false;syncStory();target=clamp((scrollY-geometry.start)/geometry.range);}
  if(!enabled){lastTime=0;return;}
  // Time-based damping gives the same response at 60 Hz and 120 Hz.
  const dt=lastTime?Math.min(64,time-lastTime):16.67;lastTime=time;
  current+=(target-current)*(1-Math.exp(-dt/95));
  if(Math.abs(target-current)<.00003)current=target;
  const handoffTarget=current>.001?1:0;
  handoff=handoffTarget?Math.min(1,handoff+dt/180):Math.max(0,handoff-dt/180);
  renderApproach(current);
  if(current!==target||handoff!==handoffTarget)schedule();else lastTime=0;
 }
 function renderApproach(p){
  // A late download may switch renderers only back at the opening pose.
  if(p===0&&sequenceReady&&!useSequence){useSequence=true;lastFrame=-1;}
  const travel=smooth((p-.12)/.7),position=travel*40,index=Math.floor(position);
  if(useSequence&&position!==lastFrame){
   const mix=position-index;ctx.clearRect(0,0,800,1000);ctx.globalAlpha=1-mix;ctx.drawImage(sequence[index],0,0,800,1000);
   if(mix>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=mix;ctx.drawImage(sequence[Math.min(40,index+1)],0,0,800,1000);}
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';lastFrame=position;canvas.dataset.frame=String(index);
  }
  // Separate fade-out / fade-in: never overlay two conflicting phone poses.
  const incomingFrame=smooth((handoff-.5)*2);
  approach.style.setProperty('--film-opacity',1-smooth(handoff*2));
  approach.style.setProperty('--frame-opacity',useSequence?incomingFrame:0);
  approach.style.setProperty('--still-opacity',useSequence?0:incomingFrame);
  approach.style.setProperty('--product-y',`${geometry.bottomSpace*smooth((p-.4)/.3)}px`);
  const out=1-smooth(p/.25),incoming=smooth((p-.48)/.24);
  approach.style.setProperty('--copy-opacity',out);approach.style.setProperty('--copy-y',`${-24*(1-out)}px`);
  approach.style.setProperty('--copy-events',out<.1?'none':'auto');heroCopy.inert=out<.1;
  cameraCopy.setAttribute('aria-hidden',String(incoming<.1));toggle.inert=out<.1;hint.inert=out<.1;
  approach.style.setProperty('--camera-opacity',incoming);approach.style.setProperty('--camera-y',`${20*(1-incoming)}px`);
  const next=p>.001;
  if(next!==scrollPlaying){scrollPlaying=next;if(next)video.pause();else play();}
 }
 async function prepareApproach(){
  if(sequenceReady||sequenceLoading||!eligible())return;
  sequenceLoading=true;
  try{
   const decoded=[];
   for(let base=0;base<=40;base+=6){
    const batch=await Promise.all(Array.from({length:Math.min(6,41-base)},(_,j)=>new Promise((resolve,reject)=>{
     const img=new Image();img.decoding='async';img.onload=()=>img.decode().then(()=>resolve(img),reject);img.onerror=reject;img.src=`assets/approach/${String(base+j).padStart(3,'0')}.webp`;
    })));
    decoded.push(...batch);
   }
   sequence=decoded;sequenceReady=true;schedule();
  }catch{sequenceLoading=false;} // The reserved scene keeps its static close-up.
 }
 function configureApproach(){
  enabled=eligible();document.documentElement.classList.toggle('motion-layout',enabled);
  approach.classList.toggle('is-enhanced',enabled);
  if(enabled&&!still.getAttribute('src'))still.src=still.dataset.src;
  if(!enabled){
   scrollPlaying=false;current=target=handoff=0;heroCopy.inert=false;toggle.inert=false;hint.inert=false;
   approach.removeAttribute('style');play();
  }
  measure();current=target=clamp((scrollY-geometry.start)/geometry.range);lastTime=0;
  if(enabled){handoff=current>.001?1:0;renderApproach(current);}
  prepareApproach();
 }
 addEventListener('scroll',()=>{dirty=true;schedule();},{passive:true});
 addEventListener('resize',measure,{passive:true});
 [narrow,short,reduced].forEach(media=>media.addEventListener('change',configureApproach));
 document.fonts?.ready.then(measure);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(raf);raf=0;lastTime=0;}
  else{measure();current=target=clamp((scrollY-geometry.start)/geometry.range);if(enabled){handoff=current>.001?1:0;renderApproach(current);}}
 });
 [document.querySelector('.camera-mobile img'),still].forEach(img=>img.addEventListener('error',e=>{e.currentTarget.src='assets/cameras.webp';},{once:true}));
 configureApproach();
 document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
  const color=button.dataset.color;
  document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll('[data-finish]').forEach(img=>{img.hidden=img.dataset.finish!==color;img.classList.toggle('is-active',!img.hidden);});
  document.querySelector('.color-name').textContent=color==='silver'?'Серебристый':'Графит';
 }));
})();
