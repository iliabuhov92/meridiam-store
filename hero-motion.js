// A silent back-to-front-to-back product loop. All shopping controls remain independent.
let cleanupMotion=()=>{};
export function unmountHeroMotion(){cleanupMotion();cleanupMotion=()=>{};}
export function mountHeroMotion(root){
 unmountHeroMotion();
 if(!root)return;
 const video=root.querySelector('video'),button=root.querySelector('[data-motion-toggle]');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let disposed=false,visible=false,loaded=false,userPaused=false,failed=false;
 const blocked=()=>preference.matches||Boolean(navigator.connection?.saveData);
 const update=()=>{
  button.hidden=blocked()||failed||!loaded;
  button.textContent=video.paused?'Продолжить':'Пауза';
  button.setAttribute('aria-label',video.paused?'Продолжить анимацию телефона':'Приостановить анимацию телефона');
 };
 const play=()=>{if(disposed||blocked()||!visible||document.hidden||userPaused||failed)return;video.play()?.catch(()=>{if(!disposed){userPaused=true;update();}});};
 const start=()=>{
  if(blocked()||failed||disposed)return;
  if(!loaded){loaded=true;video.src=matchMedia('(max-width: 650px)').matches?'phone-hero-mobile-v13.mp4':'phone-hero-v13.mp4';video.load();}
  update();play();
 };
 const onPlaying=()=>{root.classList.add('motion-ready');update();};
 const onPause=()=>update();
 const onError=()=>{failed=true;root.classList.remove('motion-ready');video.pause();update();};
 const onPreference=()=>{if(blocked()){video.pause();root.classList.remove('motion-ready');}else start();update();};
 const onVisibility=()=>{if(document.hidden)video.pause();else play();};
 const onClick=()=>{if(video.paused){userPaused=false;play();}else{userPaused=true;video.pause();}update();};
 video.muted=true;video.loop=true;video.addEventListener('playing',onPlaying);video.addEventListener('pause',onPause);video.addEventListener('error',onError);video.addEventListener('canplay',play);
 button.addEventListener('click',onClick);preference.addEventListener('change',onPreference);document.addEventListener('visibilitychange',onVisibility);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)video.pause();else start();},{threshold:.2});
 observer.observe(root);
 cleanupMotion=()=>{disposed=true;observer.disconnect();video.removeEventListener('playing',onPlaying);video.removeEventListener('pause',onPause);video.removeEventListener('error',onError);video.removeEventListener('canplay',play);button.removeEventListener('click',onClick);preference.removeEventListener('change',onPreference);document.removeEventListener('visibilitychange',onVisibility);video.pause();video.removeAttribute('src');video.load();};
}
