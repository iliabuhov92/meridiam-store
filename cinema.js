import {SCENE_STOPS,createGestureLatch} from './cinema-scenes.mjs?v=orbit22';
export function mountCinema(root,seed=null){
if(!root)return ()=>{};
if(seed){root.querySelector('video').replaceWith(seed);seed.removeAttribute('id');seed.removeAttribute('aria-hidden');seed.setAttribute('aria-label','Два цвета, полный оборот телефона и приближение к камерам');}
const orbit=document.createElement('video');
orbit.className='continuous-orbit';orbit.muted=true;orbit.defaultMuted=true;orbit.playsInline=true;orbit.loop=true;orbit.preload='auto';orbit.src='preview-phone/assets/hero-orbit.mp4';orbit.setAttribute('aria-label','Непрерывное вращение Meridiam Phone');
root.querySelector('.frame').append(orbit);
root.querySelector('.lineup h2').textContent='Продуман в каждом повороте.';
const events=new AbortController();
const listen=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:events.signal});
const video=root.querySelector('video'),story=root.querySelector('.story'),stage=root.querySelector('.stage'),play=root.querySelector('#play');
const lineup=root.querySelector('.lineup'),labels=root.querySelector('.labels'),benefits=root.querySelector('.benefits'),camera=root.querySelector('.camera'),bar=root.querySelector('.progress span'),chapter=root.querySelector('#chapter');
const status=root.querySelector('#load-status');
const bridge=root.querySelector('.bridge');
const parts=[...root.querySelectorAll('[data-benefit]')],reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:700px)');
const clamp=v=>Math.max(0,Math.min(1,v));const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
let sceneIndex=0,scenePlaying=false,selection=0,pendingStart=null,touchY=null,freshTouch=false;
const gestures=createGestureLatch();
let target=0,position=0,preview=false,raf=0,frameCallback=0,loaded=false,retryTimer=0,retried=false,disposed=false,loadGeneration=0;
function alpha(el,a,offset=0){el.style.opacity=a;el.style.transform=`translateY(${offset}px)`;const hidden=a<.02;if(el.inert!==hidden)el.inert=hidden;if(el.getAttribute('aria-hidden')!==String(hidden))el.setAttribute('aria-hidden',String(hidden));}
function windowAt(t,a,b,c,d){return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));}
function paint(t){
 if(sceneIndex<4&&!preview)t=[0,3.15,4.4,6.05][sceneIndex];

 alpha(lineup,1-ease((t-.7)/.55));alpha(labels,1-ease((t-.7)/.4));
 const intro=windowAt(t,1.6,2.4,6.35,6.95);alpha(benefits,intro,(1-intro)*12);
 [[2.25,2.8,3.35,3.65],[3.65,4.05,4.65,4.95],[4.95,5.35,6.35,6.8]].forEach((w,i)=>{const a=windowAt(t,...w);alpha(parts[i],a,(1-a)*8);});
 alpha(bridge,windowAt(t,6.7,7.15,9.05,9.45));
 const detail=ease((t-(mobile.matches?8:9.05))/.65);alpha(camera,detail,(1-detail)*12);
 const label=t<1.6?'01 / ЦВЕТ':t<7.2?'02 / ДЕТАЛИ':'03 / КАМЕРЫ';if(chapter.textContent!==label)chapter.textContent=label;
 bar.style.transform=`scaleX(${t/12})`;stage.dataset.displayedTime=t.toFixed(3);stage.dataset.targetTime=target.toFixed(3);stage.dataset.scene=String(sceneIndex);stage.dataset.phase=scenePlaying?'playing':pendingStart?'seeking':'settled';
}
const inspect=new URLSearchParams(location.search).has('motion-check');let seekStart=0,seekCount=0,seekTotal=0,seekMax=0;
if(inspect){listen(video,'seeking',()=>{seekStart=performance.now();});listen(video,'seeked',()=>{const ms=performance.now()-seekStart;seekCount++;seekTotal+=ms;seekMax=Math.max(seekMax,ms);stage.dataset.seekCount=seekCount;stage.dataset.seekMeanMs=(seekTotal/seekCount).toFixed(1);stage.dataset.seekMaxMs=seekMax.toFixed(1);stage.dataset.bufferedEnd=video.buffered.length?video.buffered.end(video.buffered.length-1).toFixed(2):'0';});}
function stopPreview(){stage.querySelector('.frame').style.opacity='1';selection++;pendingStart=null;scenePlaying=false;preview=false;video.pause();if(raf)cancelAnimationFrame(raf);raf=0;if(frameCallback){video.cancelVideoFrameCallback?.(frameCallback);frameCallback=0;}play.textContent='Посмотреть историю ↗';position=video.currentTime;}
let storyStart=0,storyTravel=1,pinnedY=null;
function geometry(){storyStart=story.getBoundingClientRect().top+window.scrollY;storyTravel=Math.max(1,story.offsetHeight-stage.offsetHeight);if(pinnedY!==null)pinScene();}
function inStory(){return scrollY>=storyStart-2&&scrollY<=storyStart+storyTravel+2;}
function pinScene(){pinnedY=storyStart+sceneIndex/(SCENE_STOPS.length-1)*storyTravel;if(Math.abs(scrollY-pinnedY)>.5)scrollTo({top:pinnedY,behavior:'instant'});}
function endTime(index){return Math.min(SCENE_STOPS[index],Math.max(0,(video.duration||12)-.04));}
function orbitMode(){return sceneIndex<4&&!preview&&!reduced.matches;}
function startOrbit(){
 const active=orbitMode();root.classList.toggle('orbit-active',active);
 if(!active){orbit.pause();return;}
 video.pause();scenePlaying=false;
 Promise.resolve(orbit.play()).then(()=>{if(!disposed&&orbitMode()){play.textContent='Ⅱ Пауза';status.textContent='Листай — меняются детали, движение продолжается';}}).catch(()=>{if(!disposed)offerStart('Нажми, чтобы включить движение');});
}
function showReady(){
 play.disabled=false;play.textContent=scenePlaying||preview?'Ⅱ Пауза':sceneIndex?'Повторить сцену ↗':'Посмотреть историю ↗';
 status.textContent=scenePlaying?'Действие выполняется · новый жест переключит сцену':preview?'История воспроизводится':'Один жест — следующая сцена ↓';
}
function finishScene(){scenePlaying=false;video.pause();position=target;if(Math.abs(video.currentTime-target)>.015)video.currentTime=target;paint(target);showReady();}
function tick(){raf=0;if(disposed||document.hidden||!scenePlaying)return;if(video.currentTime>=target-.012){finishScene();return;}paint(video.currentTime);raf=requestAnimationFrame(tick);}
function launchPending(){
 const pending=pendingStart;if(!pending||pending.id!==selection||!loaded||video.seeking||Math.abs(video.currentTime-pending.from)>.08)return;
 pendingStart=null;root.classList.remove('orbit-active');stage.querySelector('.frame').style.opacity='1';
 if(sceneIndex===0||reduced.matches){paint(pending.from);showReady();return;}
 scenePlaying=true;video.playbackRate=1;const id=selection;showReady();
 Promise.resolve(video.play()).then(()=>{if(disposed||id!==selection)return;raf=requestAnimationFrame(tick);}).catch(()=>{if(id!==selection)return;scenePlaying=false;play.textContent='Продолжить сцену ↗';status.textContent='Нажми для воспроизведения';});
}
function selectScene(next){
 const previous=sceneIndex;
 stopPreview();sceneIndex=Math.max(0,Math.min(SCENE_STOPS.length-1,next));target=endTime(sceneIndex);
 pinScene();paint(target);
 if(orbitMode()){startOrbit();return;}
 orbit.pause();
 // Start the camera move immediately; no wait for the orbit to finish.
 const from=sceneIndex===4?6.9:sceneIndex===5?(previous===4?Math.min(video.currentTime,8.3):8.3):0;
 pendingStart={id:selection,from};
 if(loaded){video.currentTime=from;launchPending();}
}

function syncPreviewScene(){if(preview)sceneIndex=Math.min(SCENE_STOPS.length-1,Math.max(0,SCENE_STOPS.findIndex(t=>t>=video.currentTime)));}
function gesture(delta,options){
 if(reduced.matches||!loaded)return false;
 const entering=delta>0&&scrollY<storyStart&&scrollY+delta>=storyStart||delta<0&&scrollY>storyStart+storyTravel&&scrollY+delta<=storyStart+storyTravel;
 if(!inStory()&&!entering)return false;
 const step=gestures.push(delta,performance.now(),options);if(!step)return true;
 syncPreviewScene();
 if(sceneIndex===0&&step<0||sceneIndex===SCENE_STOPS.length-1&&step>0){stopPreview();pinnedY=null;return false;}
 selectScene(sceneIndex+step);return true;
}
function watchPlayback(){if(!video.requestVideoFrameCallback||!preview)return;frameCallback=video.requestVideoFrameCallback((_,m)=>{frameCallback=0;if(!preview||disposed)return;paint(m.mediaTime);watchPlayback();});}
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
  if(!preview)video.pause();startOrbit();
  mediaReady();
 }).catch(()=>{if(!disposed&&generation===loadGeneration&&!loaded)offerStart('Не удалось запустить. Нажми, чтобы попробовать ещё раз.');});
 scheduleRetry();
}
function load(){
 loadGeneration++;clearRetry();retried=false;sceneIndex=0;target=0;pinnedY=null;gestures.reset();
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
 showReady();geometry();if(orbitMode())startOrbit();if(pendingStart){video.currentTime=pendingStart.from;launchPending();}
}
listen(video,'loadeddata',mediaReady);listen(video,'canplay',mediaReady);
listen(video,'waiting',()=>{if(loaded)status.textContent='Подгружаем кадр…';});
listen(video,'seeked',()=>{if(pendingStart){launchPending();return;}if(!preview)paint(video.currentTime);if(loaded)showReady();});
listen(video,'timeupdate',()=>{if(preview&&!video.requestVideoFrameCallback)paint(video.currentTime);});
listen(video,'ended',()=>{const wasPreview=preview;stopPreview();if(wasPreview){sceneIndex=SCENE_STOPS.length-1;target=endTime(sceneIndex);pinScene();}paint(video.currentTime);showReady();});
listen(video,'error',()=>{stopPreview();loaded=false;clearRetry();offerStart('Не удалось загрузить анимацию. Нажми, чтобы повторить.');});
listen(play,'click',()=>{
 if(orbitMode()){if(!orbit.paused){orbit.pause();play.textContent='Продолжить вращение ↗';}else{startOrbit();if(!loaded)startFromTouch();}return;}
 if(!loaded){startFromTouch();return;}
 if(scenePlaying||preview){syncPreviewScene();stopPreview();paint(video.currentTime);showReady();return;}
 if(sceneIndex>0){selectScene(sceneIndex);return;}
 stopPreview();preview=true;const id=selection;video.currentTime=0;video.playbackRate=1;watchPlayback();
 Promise.resolve(video.play()).then(()=>{if(id===selection&&!disposed)showReady();}).catch(()=>{if(id===selection)stopPreview();});
});
listen(window,'wheel',event=>{
 if(event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.cancelable||event.target.closest('input,textarea,select,dialog,[contenteditable]'))return;
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
 if(gesture(delta))event.preventDefault();
},{passive:false});
listen(window,'keydown',event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,textarea,select,button,a,dialog,[contenteditable]'))return;
 const delta={ArrowDown:60,PageDown:innerHeight,ArrowUp:-60,PageUp:-innerHeight,' ':event.shiftKey?-60:60}[event.key];
 if(delta&&gesture(delta))event.preventDefault();
});
listen(window,'touchstart',event=>{touchY=event.touches.length===1?event.touches[0].clientY:null;freshTouch=true;},{passive:true});
listen(window,'touchmove',event=>{if(touchY===null||event.touches.length!==1||event.target.closest('input,textarea,select,dialog'))return;const y=event.touches[0].clientY,delta=touchY-y;touchY=y;if(gesture(delta,{freshContact:freshTouch}))event.preventDefault();if(Math.abs(delta)>=.5)freshTouch=false;},{passive:false});
listen(window,'touchend',()=>touchY=null,{passive:true});listen(window,'touchcancel',()=>touchY=null,{passive:true});
listen(window,'scroll',()=>{
 if(pinnedY!==null&&Math.abs(scrollY-pinnedY)<2)return;
 if(!inStory()){orbit.pause();if(scenePlaying||preview)stopPreview();pinnedY=null;}else if(orbitMode()&&orbit.paused)startOrbit();
},{passive:true});listen(window,'resize',geometry,{passive:true});
listen(mobile,'change',load);listen(reduced,'change',load);
listen(document,'visibilitychange',()=>{if(document.hidden){orbit.pause();const finish=scenePlaying||pendingStart;stopPreview();if(finish){video.currentTime=target;paint(target);}}else if(loaded){showReady();startOrbit();}});
paint(0);video.poster=`preview-cinema/assets/${mobile.matches?'mobile':'desktop'}-poster.webp`;
geometry();
const sizeObserver=new ResizeObserver(geometry);sizeObserver.observe(story);sizeObserver.observe(stage);
// The scene is the first content: request media as soon as it is mounted.
load();if(!reduced.matches)startOrbit();
return ()=>{disposed=true;orbit.pause();orbit.removeAttribute('src');orbit.load();orbit.remove();loadGeneration++;clearRetry();events.abort();sizeObserver.disconnect();if(raf)cancelAnimationFrame(raf);stopPreview();video.removeAttribute('src');video.load();};
}
