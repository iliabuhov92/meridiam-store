// A single, silent product film. All shopping controls remain independent.
let cleanupMotion=()=>{};
let introduced=false;
export function unmountHeroMotion(){cleanupMotion();cleanupMotion=()=>{};}
export function mountHeroMotion(root){
 unmountHeroMotion();
 if(!root)return;
 const video=root.querySelector('video'),button=root.querySelector('[data-motion-toggle]');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let disposed=false,visible=false,loaded=false,userPaused=false,finished=introduced,failed=false;
 const blocked=()=>preference.matches||Boolean(navigator.connection?.saveData);
 const update=()=>{
  button.hidden=blocked()||failed||(!loaded&&!finished);
  button.textContent=finished?'Повторить анимацию':video.paused?'Продолжить':'Пауза';
  button.setAttribute('aria-label',finished?'Повторить анимацию телефона':video.paused?'Продолжить анимацию телефона':'Приостановить анимацию телефона');
 };
 const play=()=>{if(disposed||blocked()||!visible||document.hidden||userPaused||finished||failed)return;video.play()?.catch(()=>{if(!disposed){userPaused=true;update();}});};
 const start=()=>{
  if(blocked()||failed||disposed)return;
  if(!loaded){loaded=true;video.src=matchMedia('(max-width: 650px)').matches?'phone-hero-mobile-v11.mp4?v=3':'phone-hero-v11.mp4?v=3';video.load();}
  update();play();
 };
 const onPlaying=()=>{introduced=true;root.classList.add('motion-ready');update();};
 const onPause=()=>update();
 const onEnded=()=>{finished=true;update();};
 const onError=()=>{failed=true;root.classList.remove('motion-ready');video.pause();update();};
 const onPreference=()=>{if(blocked()){video.pause();root.classList.remove('motion-ready');}else if(!introduced)start();update();};
 const onVisibility=()=>{if(document.hidden)video.pause();else play();};
 const onClick=()=>{if(finished){finished=false;userPaused=false;video.currentTime=0;start();}else if(video.paused){userPaused=false;play();}else{userPaused=true;video.pause();}update();};
 video.muted=true;video.addEventListener('playing',onPlaying);video.addEventListener('pause',onPause);video.addEventListener('ended',onEnded);video.addEventListener('error',onError);video.addEventListener('canplay',play);
 button.addEventListener('click',onClick);preference.addEventListener('change',onPreference);document.addEventListener('visibilitychange',onVisibility);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)video.pause();else if(!finished)start();},{threshold:.2});
 observer.observe(root);
 // Returning to the catalogue keeps the quiet poster; replay is an explicit choice.
 if(finished&&!blocked()){button.hidden=false;button.textContent='Повторить анимацию';}
 cleanupMotion=()=>{disposed=true;observer.disconnect();video.removeEventListener('playing',onPlaying);video.removeEventListener('pause',onPause);video.removeEventListener('ended',onEnded);video.removeEventListener('error',onError);video.removeEventListener('canplay',play);button.removeEventListener('click',onClick);preference.removeEventListener('change',onPreference);document.removeEventListener('visibilitychange',onVisibility);video.pause();video.removeAttribute('src');video.load();};
}
