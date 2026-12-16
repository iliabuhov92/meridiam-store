import {advance} from './advance.mjs';
const video=document.querySelector('video'),story=document.querySelector('.story'),stage=document.querySelector('.stage'),play=document.querySelector('#play');
const lineup=document.querySelector('.lineup'),labels=document.querySelector('.labels'),benefits=document.querySelector('.benefits'),camera=document.querySelector('.camera'),bar=document.querySelector('.progress span'),chapter=document.querySelector('#chapter');
const status=document.querySelector('#load-status');
const bridge=document.querySelector('.bridge');
const parts=[...document.querySelectorAll('[data-benefit]')],reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:700px)');
const clamp=v=>Math.max(0,Math.min(1,v));const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
let target=0,position=0,preview=false,raf=0,last=0,frameCallback=0,loaded=false;
function alpha(el,a,offset=0){el.style.opacity=a;el.style.transform=`translateY(${offset}px)`;el.inert=a<.02;el.setAttribute('aria-hidden',String(a<.02));}
function windowAt(t,a,b,c,d){return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));}
function paint(t){
 alpha(lineup,1-ease((t-.7)/.55));alpha(labels,1-ease((t-.7)/.4));
 const intro=windowAt(t,1.6,2.4,6.35,6.95);alpha(benefits,intro,(1-intro)*12);
 [[2.25,2.8,3.35,3.65],[3.65,4.05,4.65,4.95],[4.95,5.35,6.35,6.8]].forEach((w,i)=>{const a=windowAt(t,...w);alpha(parts[i],a,(1-a)*8);});
 alpha(bridge,windowAt(t,6.7,7.15,9.05,9.45));
 const detail=ease((t-(mobile.matches?8:9.05))/.65);alpha(camera,detail,(1-detail)*12);
 chapter.textContent=t<1.6?'01 / ЦВЕТ':t<7.2?'02 / ДЕТАЛИ':'03 / КАМЕРЫ';
 bar.style.transform=`scaleX(${t/12})`;stage.dataset.displayedTime=t.toFixed(3);stage.dataset.targetTime=target.toFixed(3);
}
function stopPreview(){preview=false;video.pause();if(frameCallback){video.cancelVideoFrameCallback?.(frameCallback);frameCallback=0;}play.textContent='Посмотреть историю ↗';position=video.currentTime;}
function measure(){if(reduced.matches)return;const h=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));target=clamp((h-story.getBoundingClientRect().top)/Math.max(1,story.offsetHeight-stage.offsetHeight))*Math.max(0,(video.duration||12)-1/30);wake();}
function wake(){if(!raf&&!preview&&loaded&&!document.hidden&&!reduced.matches){last=performance.now();raf=requestAnimationFrame(tick);}}
function tick(now){raf=0;if(preview||!loaded||document.hidden)return;const dt=(now-last)/1000;last=now;
 if(!video.seeking){position=advance(position,target,dt);if(Math.abs(video.currentTime-position)>1/60)video.currentTime=position;}
 if(Math.abs(position-target)>1/60||video.seeking)raf=requestAnimationFrame(tick);
}
function watchPlayback(){if(!video.requestVideoFrameCallback||!preview)return;frameCallback=video.requestVideoFrameCallback((_,m)=>{frameCallback=0;paint(m.mediaTime);watchPlayback();});}
function showReady(){play.disabled=false;if(!preview&&play.textContent!=='Посмотреть историю ↗')play.textContent='Посмотреть историю ↗';if(status.textContent!=='Листай, чтобы рассмотреть ↓')status.textContent='Листай, чтобы рассмотреть ↓';}
function load(){
 stopPreview();if(raf)cancelAnimationFrame(raf);raf=0;loaded=false;position=0;paint(0);
 const layout=mobile.matches?'mobile':'desktop';
 play.disabled=true;play.textContent='Готовим анимацию…';status.textContent='Готовим анимацию…';
 document.documentElement.classList.toggle('static',reduced.matches);
 // The parser already requested the first source. Never restart that download.
 if(video.dataset.layout!==layout){
  video.dataset.layout=layout;video.poster=`assets/${layout}-poster.webp`;video.src=`assets/${layout}-fast.mp4`;
 }
 if(video.readyState>=2)mediaReady();
}
function mediaReady(){
 if(video.readyState<2)return;
 loaded=true;
 if(!stage.dataset.readyMs)stage.dataset.readyMs=performance.now().toFixed(1);
 showReady();measure();
}
video.addEventListener('loadeddata',mediaReady);video.addEventListener('canplay',mediaReady);
video.addEventListener('waiting',()=>{if(loaded)status.textContent='Подгружаем кадр…';});
video.addEventListener('seeked',()=>{if(!preview)paint(video.currentTime);if(loaded)showReady();});
video.addEventListener('timeupdate',()=>{if(preview&&!video.requestVideoFrameCallback)paint(video.currentTime);});
video.addEventListener('ended',()=>{paint(video.currentTime);stopPreview();});
video.addEventListener('error',()=>{stopPreview();loaded=false;document.documentElement.classList.add('static');play.disabled=true;play.textContent='Видео недоступно';status.textContent='Не удалось загрузить анимацию. Обнови страницу.';});
play.addEventListener('click',()=>{if(preview){stopPreview();return;}preview=true;if(raf)cancelAnimationFrame(raf);raf=0;video.currentTime=0;watchPlayback();video.play().then(()=>{play.textContent='Ⅱ Пауза';}).catch(()=>stopPreview());});
addEventListener('scroll',()=>{if(preview)stopPreview();measure();},{passive:true});addEventListener('resize',measure,{passive:true});
mobile.addEventListener('change',load);reduced.addEventListener('change',load);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPreview();if(raf)cancelAnimationFrame(raf);raf=0;}else measure();});
load();
