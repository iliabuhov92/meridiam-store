const video=document.querySelector('video'),story=document.querySelector('.story'),stage=document.querySelector('.stage'),play=document.querySelector('#play');
const lineup=document.querySelector('.lineup'),labels=document.querySelector('.labels'),features=document.querySelector('.features'),bar=document.querySelector('.progress span');
const featureParts=[...features.children];
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:700px)');
let desired=0,preview=false,raf=0,visible=true,frameCallback=0;
const clamp=v=>Math.max(0,Math.min(1,v));const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
function alpha(el,a){el.style.opacity=a;el.inert=a<.01;el.setAttribute('aria-hidden',String(a<.01));}
function paint(time){
 const p=clamp(time/8);
 alpha(lineup,1-ease((time-.8)/.6));
 alpha(labels,1-ease((time-.8)/.45));
 alpha(features,1);
 // Stagger copy as the phone clears its space, while rotation is still underway.
 featureParts.forEach((el,i)=>{
  const start=[1.65,1.85,2.65,4.1][i];
  const a=ease((time-start)/.75);
  alpha(el,a);
  el.style.transform=`translateY(${(1-a)*14}px)`;
 });
 bar.style.transform=`scaleX(${p})`;
 stage.dataset.displayedTime=time.toFixed(3);
}
// Copy follows decoded video frames, not a separate animation clock.
function observeFrame(){if(!video.requestVideoFrameCallback||frameCallback)return;frameCallback=video.requestVideoFrameCallback((now,meta)=>{frameCallback=0;paint(meta.mediaTime);if(preview)observeFrame();});}
function seek(){if(preview||video.readyState<2||video.seeking||!visible||document.hidden)return;const t=Math.min(desired,Math.max(0,video.duration-1/30));if(Math.abs(video.currentTime-t)>1/60){observeFrame();video.currentTime=t;}}
function measure(){raf=0;if(reduced.matches)return;const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'));desired=clamp((header-story.getBoundingClientRect().top)/Math.max(1,story.offsetHeight-stage.offsetHeight))*8;seek();}
function schedule(){if(!raf)raf=requestAnimationFrame(measure);}
function load(){if(raf){cancelAnimationFrame(raf);raf=0;}if(frameCallback&&video.cancelVideoFrameCallback){video.cancelVideoFrameCallback(frameCallback);frameCallback=0;}preview=false;video.pause();video.poster=`assets/${mobile.matches?'mobile':'desktop'}-poster.webp?v=film2`;video.src=`assets/${mobile.matches?'mobile':'desktop'}.mp4?v=film2`;paint(0);document.documentElement.classList.toggle('static',reduced.matches);schedule();}
video.addEventListener('canplay',schedule);
video.addEventListener('loadeddata',()=>{paint(video.currentTime);measure();});
video.addEventListener('seeked',()=>{paint(video.currentTime);seek();});
video.addEventListener('timeupdate',()=>{if(preview&&!video.requestVideoFrameCallback)paint(video.currentTime);});
video.addEventListener('ended',()=>{preview=false;paint(video.currentTime);play.textContent='Посмотреть движение ↗';});
video.addEventListener('error',()=>{preview=false;document.documentElement.classList.add('static');play.disabled=true;play.textContent='Видео недоступно';});
play.addEventListener('click',()=>{if(preview){video.pause();preview=false;play.textContent='Посмотреть движение ↗';return;}preview=true;video.currentTime=0;observeFrame();video.play().then(()=>{play.textContent='Ⅱ Пауза';}).catch(()=>{preview=false;play.textContent='Посмотреть движение ↗';});});
addEventListener('scroll',()=>{if(preview){video.pause();preview=false;play.textContent='Посмотреть движение ↗';}schedule();},{passive:true});addEventListener('resize',schedule,{passive:true});
mobile.addEventListener('change',load);reduced.addEventListener('change',load);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){video.pause();preview=false;play.textContent='Посмотреть движение ↗';}else schedule();}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();preview=false;play.textContent='Посмотреть движение ↗';}else schedule();});
load();
