import {installGestures} from './gestures.mjs?v=gesture2';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const part=(p,a,b)=>ease((p-a)/(b-a));
const story=document.querySelector('.lite-story'),stage=document.querySelector('.lite-stage');
const silver=document.querySelector('.silver-phone'),graphite=document.querySelector('.graphite-phone');
const title=document.querySelector('.lineup-copy'),details=document.querySelector('.lite-benefits');
const labels=[...document.querySelectorAll('.lite-phone p')],items=[...details.querySelectorAll('li')];
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:700px)'),compact=matchMedia('(max-height:500px)');
const video=document.querySelector('video'),media=document.querySelector('.hero-media'),pause=document.querySelector('.video-pause');
let pending=0,enabled=false,paused=false,inHero=false,metrics,gestures;
function alpha(el,value){el.style.opacity=value;el.inert=value<.01;el.setAttribute('aria-hidden',String(value<.01));}
function measure(){const rect=story.getBoundingClientRect();metrics={start:rect.top+scrollY-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header')),travel:Math.max(1,story.offsetHeight-stage.offsetHeight),w:stage.clientWidth,h:stage.clientHeight};}
function render(){pending=0;if(!enabled)return;
 const p=clamp((scrollY-metrics.start)/metrics.travel),m=mobile.matches;
 const leave=part(p,.22,.34),move=part(p,.36,.58),copy=part(p,.60,.68);
 const x=(m?.27:.35)+((m?.5:.70)-(m?.27:.35))*move;
 const y=m?.60+.05*move:.54-.04*move;
 // Only transforms and opacity change. No frame requests, timers or inertial catch-up.
 silver.style.transform=`translate3d(${x*metrics.w}px,${y*metrics.h}px,0) translate(-50%,-50%) scale(${m?.76+.24*move:1})`;
 graphite.style.transform=`translate3d(${((m?.73:.65)+leave*1.2)*metrics.w}px,${(m?.60:.54)*metrics.h}px,0) translate(-50%,-50%) scale(${m?.76:1})`;
 alpha(graphite,p>=.34?0:1);alpha(title,1-part(p,.14,.21));labels.forEach(el=>alpha(el,1-part(p,.14,.21)));alpha(details,copy);
 items.forEach((el,i)=>{const a=part(p,.66+i*.075,.71+i*.075);const next=i<3?part(p,.66+(i+1)*.075,.71+(i+1)*.075):0;alpha(el,m?a*(1-next):a);el.style.transform=`translateY(${10*(1-a)}px)`;});
 stage.dataset.progress=p.toFixed(4);
}
function schedule(){if(enabled&&!pending)pending=requestAnimationFrame(render);}
function play(){if(inHero&&!paused&&!reduced.matches&&!navigator.connection?.saveData&&!document.hidden){if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{});}else video.pause();}
function configure(){gestures?.cancel();enabled=!reduced.matches&&!compact.matches;document.documentElement.classList.toggle('motion-lite',enabled);
 if(enabled){measure();render();}else{cancelAnimationFrame(pending);pending=0;[silver,graphite,title,details,...labels,...items].forEach(el=>{el.removeAttribute('style');el.removeAttribute('aria-hidden');el.inert=false;});}play();}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{measure();schedule();},{passive:true});
reduced.addEventListener('change',configure);compact.addEventListener('change',configure);mobile.addEventListener('change',()=>{measure();schedule();});
new IntersectionObserver(([entry])=>{inHero=entry.isIntersecting;play();},{threshold:.05}).observe(document.querySelector('.lite-hero'));
video.addEventListener('playing',()=>{media.classList.add('playing');pause.hidden=false;});video.addEventListener('error',()=>{media.classList.remove('playing');pause.hidden=true;});
pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'▶ Продолжить':'Ⅱ Пауза';pause.setAttribute('aria-label',paused?'Продолжить вращение':'Приостановить вращение');play();});
document.addEventListener('visibilitychange',play);addEventListener('pagehide',()=>video.pause());addEventListener('pageshow',()=>{measure();schedule();play();});
configure();
gestures=installGestures({story,stage,isEnabled:()=>enabled,measure,getMetrics:()=>metrics,render});
const lazy=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.src=entry.target.dataset.src;lazy.unobserve(entry.target);}},{rootMargin:'400px'});
document.querySelectorAll('img[data-src]').forEach(img=>lazy.observe(img));

