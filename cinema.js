import {advance} from './preview-cinema/advance.mjs';
export function mountCinema(root,seed=null){
if(!root)return ()=>{};
if(seed){root.querySelector('video').replaceWith(seed);seed.removeAttribute('id');seed.removeAttribute('aria-hidden');seed.setAttribute('aria-label','Два цвета, полный оборот телефона и приближение к камерам');}
const events=new AbortController();
const listen=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:events.signal});
const video=root.querySelector('video'),story=root.querySelector('.story'),stage=root.querySelector('.stage'),play=root.querySelector('#play');
const lineup=root.querySelector('.lineup'),labels=root.querySelector('.labels'),benefits=root.querySelector('.benefits'),camera=root.querySelector('.camera'),bar=root.querySelector('.progress span'),chapter=root.querySelector('#chapter');
const status=root.querySelector('#load-status');
const bridge=root.querySelector('.bridge');
const parts=[...root.querySelectorAll('[data-benefit]')],reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:700px)');
const clamp=v=>Math.max(0,Math.min(1,v));const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
let target=0,position=0,preview=false,raf=0,last=0,frameCallback=0,loaded=false,retryTimer=0,retried=false,disposed=false,loadGeneration=0;
function alpha(el,a,offset=0){el.style.opacity=a;el.style.transform=`translateY(${offset}px)`;const hidden=a<.02;if(el.inert!==hidden)el.inert=hidden;if(el.getAttribute('aria-hidden')!==String(hidden))el.setAttribute('aria-hidden',String(hidden));}
function windowAt(t,a,b,c,d){return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));}
function paint(t){
 alpha(lineup,1-ease((t-.7)/.55));alpha(labels,1-ease((t-.7)/.4));
 const intro=windowAt(t,1.6,2.4,6.35,6.95);alpha(benefits,intro,(1-intro)*12);
 [[2.25,2.8,3.35,3.65],[3.65,4.05,4.65,4.95],[4.95,5.35,6.35,6.8]].forEach((w,i)=>{const a=windowAt(t,...w);alpha(parts[i],a,(1-a)*8);});
 alpha(bridge,windowAt(t,6.7,7.15,9.05,9.45));
 const detail=ease((t-(mobile.matches?8:9.05))/.65);alpha(camera,detail,(1-detail)*12);
 const label=t<1.6?'01 / ЦВЕТ':t<7.2?'02 / ДЕТАЛИ':'03 / КАМЕРЫ';if(chapter.textContent!==label)chapter.textContent=label;
 bar.style.transform=`scaleX(${t/12})`;stage.dataset.displayedTime=t.toFixed(3);stage.dataset.targetTime=target.toFixed(3);
}
const inspect=new URLSearchParams(location.search).has('motion-check');let seekStart=0,seekCount=0,seekTotal=0,seekMax=0;
if(inspect){listen(video,'seeking',()=>{seekStart=performance.now();});listen(video,'seeked',()=>{const ms=performance.now()-seekStart;seekCount++;seekTotal+=ms;seekMax=Math.max(seekMax,ms);stage.dataset.seekCount=seekCount;stage.dataset.seekMeanMs=(seekTotal/seekCount).toFixed(1);stage.dataset.seekMaxMs=seekMax.toFixed(1);stage.dataset.bufferedEnd=video.buffered.length?video.buffered.end(video.buffered.length-1).toFixed(2):'0';});}
function stopPreview(){preview=false;video.pause();if(frameCallback){video.cancelVideoFrameCallback?.(frameCallback);frameCallback=0;}play.textContent='Посмотреть историю ↗';position=video.currentTime;}
let storyStart=0,storyTravel=1;
function geometry(){storyStart=story.getBoundingClientRect().top+window.scrollY;storyTravel=Math.max(1,story.offsetHeight-stage.offsetHeight);measure();}
function measure(){if(reduced.matches)return;target=clamp((window.scrollY-storyStart)/storyTravel)*Math.max(0,(video.duration||12)-1/30);wake();}
function wake(){if(!raf&&!preview&&loaded&&!document.hidden&&!reduced.matches){last=performance.now();raf=requestAnimationFrame(tick);}}
function tick(now){raf=0;if(preview||!loaded||document.hidden)return;const dt=(now-last)/1000;last=now;
 // Advance the clock even while the decoder works; never queue old seeks.
 position=advance(position,target,dt);
 if(!video.seeking&&Math.abs(video.currentTime-position)>1/60)video.currentTime=position;
 if(Math.abs(position-target)>1/60||video.seeking)raf=requestAnimationFrame(tick);
}
function watchPlayback(){if(!video.requestVideoFrameCallback||!preview)return;frameCallback=video.requestVideoFrameCallback((_,m)=>{frameCallback=0;paint(m.mediaTime);watchPlayback();});}
function showReady(){play.disabled=false;if(!preview&&play.textContent!=='Посмотреть историю ↗')play.textContent='Посмотреть историю ↗';if(status.textContent!=='Листай, чтобы рассмотреть ↓')status.textContent='Листай, чтобы рассмотреть ↓';}
function clearRetry(){clearTimeout(retryTimer);retryTimer=0;}
function offerStart(message='Нажми, чтобы запустить анимацию.'){play.disabled=false;play.textContent='Запустить анимацию ↗';status.textContent=message;}
function scheduleRetry(){
 clearRetry();
 retryTimer=setTimeout(()=>{
  if(disposed||loaded)return;
  offerStart();
  if(!retried){retried=true;video.load();scheduleRetry();}
 },6000);
}
function startFromTouch(){
 // play must run synchronously inside the user gesture, even before loadeddata.
 if(video.error||video.networkState===3){video.load();}
 video.muted=true;video.playsInline=true;
 const generation=loadGeneration;
 offerStart('Запускаем анимацию…');
 const attempt=video.play();
 Promise.resolve(attempt).then(()=>{
  if(disposed||generation!==loadGeneration)return;
  if(!preview)video.pause();
  mediaReady();
 }).catch(()=>{if(!disposed&&generation===loadGeneration&&!loaded)offerStart('Не удалось запустить. Нажми, чтобы попробовать ещё раз.');});
 scheduleRetry();
}
function load(){
 loadGeneration++;clearRetry();retried=false;
 video.preload="auto";
 stopPreview();if(raf)cancelAnimationFrame(raf);raf=0;loaded=false;position=0;paint(0);
 const layout=mobile.matches?'mobile':'desktop';
 offerStart('Загружаем анимацию. Можно запустить касанием.');
 root.classList.toggle('is-static',reduced.matches);
 // The parser already requested the first source. Never restart that download.
 if(video.dataset.layout!==layout){
  video.dataset.layout=layout;video.poster=`preview-cinema/assets/${layout}-poster.webp`;video.src=`preview-cinema/assets/${layout}-fast.mp4`;
 }
 if(video.readyState>=2)mediaReady();else scheduleRetry();
}
function mediaReady(){
 if(video.readyState<2||loaded)return;
 loaded=true;clearRetry();
 if(!stage.dataset.readyMs)stage.dataset.readyMs=performance.now().toFixed(1);
 showReady();geometry();
}
listen(video,'loadeddata',mediaReady);listen(video,'canplay',mediaReady);
listen(video,'waiting',()=>{if(loaded)status.textContent='Подгружаем кадр…';});
listen(video,'seeked',()=>{if(!preview)paint(video.currentTime);if(loaded)showReady();});
listen(video,'timeupdate',()=>{if(preview&&!video.requestVideoFrameCallback)paint(video.currentTime);});
listen(video,'ended',()=>{paint(video.currentTime);stopPreview();});
listen(video,'error',()=>{stopPreview();loaded=false;clearRetry();offerStart('Не удалось загрузить анимацию. Нажми, чтобы повторить.');});
listen(play,'click',()=>{if(!loaded){startFromTouch();return;}if(preview){stopPreview();return;}preview=true;if(raf)cancelAnimationFrame(raf);raf=0;video.currentTime=0;watchPlayback();video.play().then(()=>{play.textContent='Ⅱ Пауза';}).catch(()=>stopPreview());});
listen(window,'scroll',()=>{if(preview)stopPreview();measure();},{passive:true});listen(window,'resize',geometry,{passive:true});
listen(mobile,'change',load);listen(reduced,'change',load);
listen(document,'visibilitychange',()=>{if(document.hidden){stopPreview();if(raf)cancelAnimationFrame(raf);raf=0;}else measure();});
paint(0);video.poster=`preview-cinema/assets/${mobile.matches?'mobile':'desktop'}-poster.webp`;
geometry();
const sizeObserver=new ResizeObserver(geometry);sizeObserver.observe(story);sizeObserver.observe(stage);
// The scene is the first content: request media as soon as it is mounted.
load();
return ()=>{disposed=true;loadGeneration++;clearRetry();events.abort();sizeObserver.disconnect();if(raf)cancelAnimationFrame(raf);stopPreview();video.removeAttribute('src');video.load();};
}
