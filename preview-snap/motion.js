// No wheel/touch/scroll listeners, scrollTo calls, animation loops or frame loading.
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const video=document.querySelector('video'),media=document.querySelector('.hero-media'),button=document.querySelector('.pause');
let paused=false,heroVisible=false;
function playback(){
 document.documentElement.classList.toggle('motion',!reduced.matches);
 if(heroVisible&&!paused&&!reduced.matches&&!navigator.connection?.saveData&&!document.hidden){if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{});}else video.pause();
}
const ratios=new Map();
const scenes=new IntersectionObserver(entries=>{
 for(const entry of entries){ratios.set(entry.target.id,entry.intersectionRatio);entry.target.classList.toggle('in-view',entry.isIntersecting);if(entry.target.id==='design')heroVisible=entry.isIntersecting;}
 const active=[...ratios].sort((a,b)=>b[1]-a[1])[0]?.[0];
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 playback();
},{threshold:[0,.25,.5,.75]});
document.querySelectorAll('.scene').forEach(section=>scenes.observe(section));
video.addEventListener('playing',()=>{media.classList.add('playing');button.hidden=false;});
video.addEventListener('error',()=>{media.classList.remove('playing');button.hidden=true;});
button.addEventListener('click',()=>{paused=!paused;button.textContent=paused?'▶ Продолжить':'Ⅱ Пауза';button.setAttribute('aria-label',paused?'Продолжить вращение':'Приостановить вращение');playback();});
reduced.addEventListener('change',playback);document.addEventListener('visibilitychange',playback);addEventListener('pagehide',()=>video.pause());addEventListener('pageshow',playback);
playback();

