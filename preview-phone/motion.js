(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width: 650px)');
 const video=document.querySelector('video'),film=document.querySelector('.film'),toggle=document.querySelector('.motion-toggle');
 let inView=false,userPaused=false,failed=false,loaded=false;
 const blocked=()=>reduced.matches||Boolean(navigator.connection?.saveData);
 function updateButton(){toggle.hidden=blocked()||failed||!loaded;toggle.innerHTML=video.paused?'▶ <span>Продолжить</span>':'Ⅱ <span>Пауза</span>';toggle.setAttribute('aria-label',video.paused?'Продолжить анимацию':'Приостановить анимацию');}
 function play(){if(blocked()||failed||userPaused||!inView||document.hidden)return;video.play()?.catch(()=>{userPaused=true;updateButton();});}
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
 function syncStory(){queued=false;if(narrow.matches)return;const target=innerHeight*.52;let best=0,distance=Infinity;steps.forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-target);if(d<distance){distance=d;best=i;}});if(best!==active){active=best;frames.forEach((f,i)=>f.classList.toggle('is-active',i===best));document.querySelector('[data-counter]').textContent=String(best+1).padStart(2,'0');}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(syncStory);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);narrow.addEventListener('change',schedule);syncStory();
 document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
  const color=button.dataset.color;
  document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll('[data-finish]').forEach(img=>{img.hidden=img.dataset.finish!==color;img.classList.toggle('is-active',!img.hidden);});
  document.querySelector('.color-name').textContent=color==='silver'?'Серебристый':'Графит';
 }));
})();
