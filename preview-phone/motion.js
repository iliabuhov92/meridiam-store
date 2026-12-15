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
 function syncStory(){
  queued=false;if(narrow.matches)return;
  const target=innerHeight*.52;let best=null,distance=Infinity;
  steps.filter(el=>el.getClientRects().length).forEach(el=>{const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-target);if(d<distance){distance=d;best=el.dataset.step;}});
  if(best!==null&&best!==active){active=best;frames.forEach(f=>f.classList.toggle('is-active',f.dataset.frame===best));document.querySelector('[data-counter]').textContent=String(Number(best)+1).padStart(2,'0');}
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{syncStory();syncApproach();});}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);narrow.addEventListener('change',schedule);syncStory();
 // Decode before enabling the pinned chapter; failed loads retain the normal page.
 const approach=document.querySelector('.approach'),canvas=document.querySelector('.approach-canvas'),ctx=canvas.getContext('2d');
 const heroCopy=document.querySelector('.hero-copy');
 const hero=document.querySelector('.hero'),finish=document.querySelector('.finish'),book=document.querySelector('.book-intro');
 const finishHome=document.createComment('finish-home'),bookHome=document.createComment('book-home');
 finish.before(finishHome);book.before(bookHome);
 const finishAnchor=document.createElement('span');finishAnchor.className='finish-anchor';
 function mountChapters(enable){
  if(enable){
   finish.removeAttribute('id');finishAnchor.id='finish';approach.append(finishAnchor);
   hero.append(finish,book);finish.querySelectorAll('img').forEach(img=>img.loading='eager');book.querySelector('img').loading='eager';
  }else{
   finishAnchor.remove();finish.id='finish';finishHome.after(finish);bookHome.after(book);
   finish.inert=false;book.inert=false;finish.removeAttribute('aria-hidden');book.removeAttribute('aria-hidden');
  }
 }
 let frameCache=null,sequenceReady=false,sequenceLoading=false,lastFrame=-1;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 async function prepareApproach(){
  if(!ctx||sequenceReady||sequenceLoading||narrow.matches||short.matches||blocked()||typeof createImageBitmap!=='function')return;
  sequenceLoading=true;
  try{
   const blobs=[];
   // Keep compressed frames in memory. At most twelve full images are decoded.
   for(let base=0;base<=240;base+=6){
    const batch=await Promise.all(Array.from({length:Math.min(6,241-base)},async(_,j)=>{
     const response=await fetch(`assets/story/${String(base+j).padStart(3,'0')}.webp`);
     if(!response.ok)throw new Error('Frame unavailable');return response.blob();
    }));
    blobs.push(...batch);
   }
   frameCache=new PhoneFrameCache(blobs,schedule);await frameCache.prime();
   sequenceReady=true;configureApproach();
  }catch{sequenceLoading=false;}
 }
 function configureApproach(){
  const enable=sequenceReady&&!narrow.matches&&!short.matches&&!blocked();
  if(enable&&!approach.classList.contains('is-enhanced')&&approach.getBoundingClientRect().bottom<0)return;
  mountChapters(enable);
  approach.classList.toggle('is-enhanced',enable);
  document.documentElement.classList.toggle('has-linked-story',enable);
  syncStory();
  if(!enable){scrollPlaying=false;heroCopy.inert=false;toggle.inert=false;document.querySelector('.scroll-hint').inert=false;approach.removeAttribute('style');play();}
  syncApproach();
 }
 function syncApproach(){
  if(!approach.classList.contains('is-enhanced'))return;
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));
  const total=clamp((top-approach.getBoundingClientRect().top)/(approach.offsetHeight-(innerHeight-top)));
  const progress=clamp(total/.57);
  const color=smooth((total-.57)/.13),next=smooth((total-.80)/.15);
  approach.style.setProperty('--color-progress',color);
  approach.style.setProperty('--phone-opacity',1-color);
  approach.style.setProperty('--phone-x',`${-95*color}%`);
  approach.style.setProperty('--phone-scale',1-.12*color);
  approach.style.setProperty('--finish-opacity',color);
  approach.style.setProperty('--finish-x',`${65*(1-color)}%`);
  approach.style.setProperty('--finish-scale',1-.08*next);
  approach.style.setProperty('--finish-copy-y',`${420*(1-color)-420*next}px`);
  approach.style.setProperty('--book-opacity',next>0?1:0);
  approach.style.setProperty('--book-panel-y',`${100*(1-next)}%`);
  approach.style.setProperty('--book-content-y',`${40*(1-next)}px`);
  approach.style.setProperty('--finish-copy-opacity',1-smooth(next/.55));
  approach.style.setProperty('--book-x',`${85*(1-next)}%`);
  approach.style.setProperty('--book-copy-y',`${420*(1-next)}px`);
  approach.style.setProperty('--scene-bg',`rgb(${231+14*next},${233+12*next},${237+10*next})`);
  finish.inert=color<.85||next>.15;book.inert=next<.85;
  finish.setAttribute('aria-hidden',String(color<.05||next>.95));book.setAttribute('aria-hidden',String(next<.05));
  const p=clamp(progress/.43),handoff=smooth((progress-.46)/.155),glass=smooth((progress-.75)/.17);
  // First dissolve to the rear pose, then begin the real camera move.
  const travel=smooth((p-.12)/.7),index=progress<=.43?Math.round(travel*120):120+Math.round(smooth((progress-.43)/.49)*120);
  // Keep a single sharp pose: blending adjacent camera positions produces double edges.
  const bitmap=frameCache.show(index);
  if(bitmap&&index!==lastFrame){
   ctx.clearRect(0,0,1000,1000);ctx.drawImage(bitmap,0,0,1000,1000);
   lastFrame=index;canvas.dataset.frame=String(index);
  }
  approach.style.setProperty('--frame-opacity',smooth(p/.10));
  const bottomSpace=66+Math.max(0,(document.querySelector('.hero-product').clientHeight-film.clientHeight)/2);
  approach.style.setProperty('--product-y',`${bottomSpace*smooth((p-.4)/.3)*(1-smooth((progress-.43)/.22))}px`);
  const exchange=smooth((p-.18)/.28);
  const out=1-exchange,incoming=exchange*(1-handoff);
  approach.style.setProperty('--copy-opacity',out);approach.style.setProperty('--copy-y',`${-420*exchange}px`);
  approach.style.setProperty('--copy-events',out<.1?'none':'auto');heroCopy.inert=out<.1;
  document.querySelector('.camera-copy').setAttribute('aria-hidden',String(incoming<.1));toggle.inert=out<.1;document.querySelector('.scroll-hint').inert=out<.1;
  approach.style.setProperty('--camera-opacity',incoming);approach.style.setProperty('--camera-y',`${420*(1-exchange)-420*handoff}px`);
  approach.style.setProperty('--camera-product-opacity',1);
  approach.style.setProperty('--body-reveal',`${handoff*100}%`);
  approach.style.setProperty('--glass-reveal',`${glass*100}%`);
  approach.style.setProperty('--scene-exit-y',`${-handoff*(innerHeight-top)}px`);
  approach.style.setProperty('--body-enter-y',`${(1-handoff-glass)*(innerHeight-top)}px`);
  approach.style.setProperty('--body-opacity',handoff*(1-glass));
  approach.style.setProperty('--body-copy-y',`${420*(1-handoff-glass)}px`);
  document.querySelector('.body-copy').setAttribute('aria-hidden',String(handoff*(1-glass)<.1));
  approach.style.setProperty('--glass-opacity',glass*(1-color));
  approach.style.setProperty('--glass-y',`${(1-glass)*(innerHeight-top)}px`);
  approach.style.setProperty('--glass-copy-y',`${420*(1-glass)-420*color}px`);
  document.querySelector('.glass-copy').setAttribute('aria-hidden',String(glass*(1-color)<.1));
  scrollPlaying=p>.01;if(scrollPlaying)video.pause();else play();
 }
 narrow.addEventListener('change',()=>{configureApproach();prepareApproach();});
 short.addEventListener('change',()=>{configureApproach();prepareApproach();});
 reduced.addEventListener('change',()=>{configureApproach();prepareApproach();});
 document.querySelector('.camera-mobile img').addEventListener('error',e=>{e.currentTarget.src='assets/approach-v2/120.webp';},{once:true});
 prepareApproach();
 document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
  const color=button.dataset.color;
  document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll('[data-finish]').forEach(img=>{img.hidden=img.dataset.finish!==color;img.classList.toggle('is-active',!img.hidden);});
  document.querySelector('.color-name').textContent=color==='silver'?'Серебристый':'Графит';
 }));
})();
