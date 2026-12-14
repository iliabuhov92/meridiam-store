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
 const steps=[...document.querySelectorAll('[data-step]')],frames=[...document.querySelectorAll('[data-frame]')];let active=-1,queued=false;
 function syncStory(){queued=false;if(narrow.matches)return;const target=innerHeight*.52;let best=0,distance=Infinity;steps.forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-target);if(d<distance){distance=d;best=i;}});if(best!==active){active=best;frames.forEach((f,i)=>f.classList.toggle('is-active',i===best));document.querySelector('[data-counter]').textContent=String(best+2).padStart(2,'0');}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{syncStory();syncApproach();});}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);narrow.addEventListener('change',schedule);syncStory();
 // Decode before enabling the pinned chapter; failed loads retain the normal page.
 const approach=document.querySelector('.approach'),canvas=document.querySelector('.approach-canvas'),ctx=canvas.getContext('2d');
 const heroCopy=document.querySelector('.hero-copy');
 let sequence=[],sequenceReady=false,sequenceLoading=false,lastFrame=-1;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 async function prepareApproach(){
  if(!ctx||sequenceReady||sequenceLoading||narrow.matches||short.matches||blocked())return;
  sequenceLoading=true;
  try{
   const frames=[];
   // Small batches avoid monopolising network connections needed by the store.
   for(let base=0;base<=40;base+=6){
    const batch=await Promise.all(Array.from({length:Math.min(6,41-base)},(_,j)=>new Promise((resolve,reject)=>{
     const img=new Image();img.decoding='async';img.onload=()=>img.decode().then(()=>resolve(img),reject);img.onerror=reject;img.src=`assets/approach/${String(base+j).padStart(3,'0')}.webp`;
    })));
    frames.push(...batch);
   }
   sequence=frames;sequenceReady=true;configureApproach();
  }catch{sequenceLoading=false;}
 }
 function configureApproach(){
  const enable=sequenceReady&&!narrow.matches&&!short.matches&&!blocked();
  if(enable&&!approach.classList.contains('is-enhanced')&&approach.getBoundingClientRect().bottom<0)return;
  approach.classList.toggle('is-enhanced',enable);
  if(!enable){scrollPlaying=false;heroCopy.inert=false;toggle.inert=false;document.querySelector('.scroll-hint').inert=false;approach.removeAttribute('style');play();}
  syncApproach();
 }
 function syncApproach(){
  if(!approach.classList.contains('is-enhanced'))return;
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));
  const p=clamp((top-approach.getBoundingClientRect().top)/(approach.offsetHeight-(innerHeight-top)));
  // First dissolve to the rear pose, then begin the real camera move.
  const travel=smooth((p-.12)/.7),position=travel*40,index=Math.floor(position);
  if(position!==lastFrame){
   const mix=position-index;ctx.clearRect(0,0,800,1000);ctx.globalAlpha=1-mix;ctx.drawImage(sequence[index],0,0,800,1000);
   if(mix>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=mix;ctx.drawImage(sequence[Math.min(40,index+1)],0,0,800,1000);}
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';lastFrame=position;canvas.dataset.frame=String(index);
  }
  approach.style.setProperty('--frame-opacity',smooth(p/.10));
  const bottomSpace=66+Math.max(0,(document.querySelector('.hero-product').clientHeight-film.clientHeight)/2);
  approach.style.setProperty('--product-y',`${bottomSpace*smooth((p-.4)/.3)}px`);
  const out=1-smooth(p/.25),incoming=smooth((p-.48)/.24);
  approach.style.setProperty('--copy-opacity',out);approach.style.setProperty('--copy-y',`${-24*(1-out)}px`);
  approach.style.setProperty('--copy-events',out<.1?'none':'auto');heroCopy.inert=out<.1;
  document.querySelector('.camera-copy').setAttribute('aria-hidden',String(incoming<.1));toggle.inert=out<.1;document.querySelector('.scroll-hint').inert=out<.1;
  approach.style.setProperty('--camera-opacity',incoming);approach.style.setProperty('--camera-y',`${20*(1-incoming)}px`);
  scrollPlaying=p>.01;if(scrollPlaying)video.pause();else play();
 }
 narrow.addEventListener('change',()=>{configureApproach();prepareApproach();});
 short.addEventListener('change',()=>{configureApproach();prepareApproach();});
 reduced.addEventListener('change',()=>{configureApproach();prepareApproach();});
 document.querySelector('.camera-mobile img').addEventListener('error',e=>{e.currentTarget.src='assets/cameras.webp';},{once:true});
 prepareApproach();
 document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
  const color=button.dataset.color;
  document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll('[data-finish]').forEach(img=>{img.hidden=img.dataset.finish!==color;img.classList.toggle('is-active',!img.hidden);});
  document.querySelector('.color-name').textContent=color==='silver'?'Серебристый':'Графит';
 }));
})();
