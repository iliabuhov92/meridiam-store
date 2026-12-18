import {createSceneController} from './review-scenes.mjs?v=settled3';
import {createMotion} from './motion-lab/motion.mjs?v=dynamic2';
export function mountCinema(root,seed){
if(!root)return ()=>{};if(seed){seed.pause();seed.removeAttribute('src');seed.remove();}
const events=new AbortController(),signal=events.signal;
const listen=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal});
let dead=false,resizeObserver,env,model,screen;
const poster=root.querySelector('.story-poster');
const startedAt=performance.now();
const metrics={};root.dataset.loading='fetching';
const compressed=typeof DecompressionStream!=='undefined';
const bufferPromise=fetch(compressed?'phone.glb.gz':'phone.glb',{signal,priority:'low'}).then(async response=>{if(!response.ok)throw Error('Model HTTP '+response.status);const buffer=await (compressed?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():response.arrayBuffer());metrics.modelMs=Math.round(performance.now()-startedAt);root.dataset.modelMs=metrics.modelMs;return buffer;});
bufferPromise.catch(()=>{});
const canvas=root.querySelector('canvas'),status=root.querySelector('#status'),article=root.querySelector('article');
const motion=createMotion(),media=matchMedia('(prefers-reduced-motion:reduce)');
let sceneIndex=0;
let paused=media.matches,ready=false,raf=0,last=0,renderer;
const copy=[['Форма в движении.','Сдержанный металл. Плавные линии. Характер с любого ракурса.'],['Пространство для идей.','Меридиам — на твоём экране. Остановись, чтобы рассмотреть.'],['Ближе к камерам.','Две линзы. Стекло, свет и точность каждой грани.'],['Два оттенка характера.','Серебристый и графит. Выбери свой.'],['Пространство для больших идей.','Meridiam Book — для работы, учёбы и творчества.'],['Твой ритм. Твоё пространство.','Meridiam Buds — музыка и разговоры рядом с тобой.']];
const textRail=document.createElement('div');textRail.className='story-text-rail';
const textPanels=copy.map((words,i)=>{const panel=article.cloneNode(true);panel.removeAttribute('id');panel.classList.remove('changing');panel.querySelector('h2').textContent=words[0];panel.querySelector('p').textContent=words[1];const count=panel.querySelector('#count');count.removeAttribute('id');count.textContent=`0${i+1} / 06 · ${i<4?'PHONE':i===4?'BOOK':'BUDS'}`;const link=panel.querySelector('.story-buy'),id=i<4?'phone':i===4?'book':'buds';link.href='#/product/'+id;link.textContent='Выбрать '+(i<4?'Phone':i===4?'Book':'Buds')+' ↗';textRail.append(panel);return panel;});
article.replaceWith(textRail);
const controller=createSceneController();
let sceneTimer=0,textAnimations=[],stageVisible=false,wake3D=()=>{};
function updateText(next,previous=next){
 textAnimations.forEach(a=>a.cancel());textAnimations=[];
 textPanels.forEach((panel,i)=>{panel.style.opacity=i===next?'1':'0';panel.style.transform='translate3d(0,-50%,0)';panel.style.visibility=i===next?'visible':'hidden';panel.inert=i!==next;panel.setAttribute('aria-hidden',String(i!==next));});
 if(previous===next||media.matches){root.dataset.textState='settled';return;}
 const direction=Math.sign(next-previous),outgoing=textPanels[previous],incoming=textPanels[next];
 outgoing.style.visibility='visible';root.dataset.textState='moving';
 textAnimations.push(outgoing.animate([{opacity:1,transform:'translate3d(0,-50%,0)'},{opacity:0,transform:`translate3d(0,calc(-50% - ${direction*80}px),0)`}],{duration:260,easing:'ease-in'}));
 const arrival=incoming.animate([{opacity:0,transform:`translate3d(0,calc(-50% + ${direction*100}px),0)`},{opacity:1,transform:'translate3d(0,-50%,0)'}],{duration:680,delay:240,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});textAnimations.push(arrival);
 arrival.onfinish=()=>{outgoing.style.visibility='hidden';root.dataset.textState='settled';};
}
function scheduleScene(){clearTimeout(sceneTimer);if(controller.pending)sceneTimer=setTimeout(()=>{if(dead)return;const next=controller.tick(performance.now());if(next!==null)select(next);scheduleScene();},Math.max(16,controller.deadline-performance.now()+1));}
function requestScene(index,direct=false){const next=controller.request(index,performance.now(),{direct});if(next!==null)select(next);scheduleScene();}
function exitStory(){document.querySelector('#catalog')?.scrollIntoView({behavior:media.matches?'instant':'smooth'});}
function select(index){
 if(index>5){exitStory();return;}const next=Math.max(0,index);if(next===sceneIndex)return;const previous=sceneIndex;sceneIndex=next;updateText(next,previous);wake3D();
 motion.select(Math.min(2,next));if(poster){poster.src=next===1?'preview-phone/assets/glass.webp':next===2?'preview-phone/assets/cameras.webp':'preview-phone/assets/orbit/000.webp';}root.dataset.scene=String(next);root.querySelectorAll('.story-colors,.story-book,.story-buds').forEach((el,i)=>el.setAttribute('aria-hidden',String(next!==i+3)));

 root.querySelector('#previous').disabled=next===0;root.querySelector('#next').textContent=next===5?'В каталог ↓':'Далее →';root.querySelector('#pause').hidden=next>2;
}
root.querySelector('#skip').onclick=exitStory;

function scrollToScene(index){if(index>5){exitStory();return;}const start=root.getBoundingClientRect().top+scrollY;const travel=root.offsetHeight-root.querySelector('.page-stage').offsetHeight;window.scrollTo({top:start+Math.max(0,index)/6*travel+2,behavior:media.matches?'instant':'smooth'});}
root.querySelector('#previous').onclick=()=>scrollToScene(sceneIndex-1);root.querySelector('#next').onclick=()=>scrollToScene(sceneIndex+1);
const pause=root.querySelector('#pause');pause.textContent=paused?'Продолжить':'Пауза';pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Продолжить':'Пауза';wake3D();};
function syncScroll(){const rect=root.getBoundingClientRect(),travel=root.offsetHeight-root.querySelector('.page-stage').offsetHeight;const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,travel)));const next=Math.min(5,Math.floor(progress*6));if(rect.bottom<=0||rect.top>=innerHeight){controller.reset(next);select(next);}else requestScene(next);root.dataset.progress=progress.toFixed(3);}
listen(window,'scroll',syncScroll,{passive:true});listen(window,'resize',syncScroll,{passive:true});
root.dataset.scene='0';root.querySelectorAll('.story-colors,.story-book,.story-buds').forEach(el=>el.setAttribute('aria-hidden','true'));
const stageObserver=new IntersectionObserver(entries=>{stageVisible=entries[0].isIntersecting;if(stageVisible)wake3D();else{cancelAnimationFrame(raf);raf=0;}},{threshold:0});stageObserver.observe(root.querySelector('.page-stage'));
updateText(0);syncScroll();
(async()=>{try{
 const [THREE,{GLTFLoader},{RoomEnvironment},buffer]=await Promise.all([import('three'),import('./GLTFLoader.js'),import('./RoomEnvironment.js'),bufferPromise]);if(dead)return;root.dataset.modulesMs=String(Math.round(performance.now()-startedAt));const setupAt=performance.now();
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<701?1.25:1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#eff0f2');const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.04);env=environment;scene.environment=env.texture;room.dispose();pmrem.dispose();scene.add(new THREE.HemisphereLight(0xffffff,0x7a8595,1.7));
 const parseAt=performance.now();model=(await new GLTFLoader().parseAsync(buffer,new URL('.',location.href).href)).scene;root.dataset.parseMs=String(Math.round(performance.now()-parseAt));if(dead){disposeResources();return;}model.rotation.x=Math.PI/2;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());model.position.sub(center);const pivot=new THREE.Group();pivot.add(model);scene.add(pivot);
 screen=new THREE.TextureLoader().load('preview-phone/assets/meridiam-screen.png',()=>wake3D());screen.colorSpace=THREE.SRGBColorSpace;screen.flipY=false;screen.repeat.x=-1;screen.offset.x=1;
 model.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(/display/i.test(m.name)){m.map=screen;m.emissiveMap=screen;m.emissive=new THREE.Color(0xffffff);m.emissiveIntensity=.25;m.needsUpdate=true;}}}});
 const camera=new THREE.PerspectiveCamera(34,1,.001,50);const height=size.y;
 function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();wake3D();}resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
 function tick(now){raf=0;if(dead||document.hidden||!stageVisible||sceneIndex>2)return;const dt=last?(now-last)/1000:0;last=now;const f=motion.tick(paused?0:dt),mobile=innerWidth<701;pivot.rotation.y=f.angle;pivot.rotation.z=f.tilt;pivot.position.x=height*f.x;
 const z=f.zoom;const distance=height*(mobile?3.35:2.65)*(1-z*.48);camera.position.set(0,height*.08,distance);const aim=new THREE.Vector3(mobile?0:-height*(.55-.19*z),height*(mobile?.25:-.03)+height*f.focus,0);camera.lookAt(aim);if(stageVisible){renderer.render(scene,camera);root.classList.add('has-3d');if(!root.dataset.firstFrameMs){root.dataset.firstFrameMs=String(Math.round(performance.now()-startedAt));root.dataset.loading='ready';}}canvas.dataset.scene=String(f.index);canvas.dataset.angle=f.angle.toFixed(3);canvas.dataset.zoom=z.toFixed(3);if(!paused&&f.moving)raf=requestAnimationFrame(tick);}
 wake3D=()=>{if(!dead&&!document.hidden&&stageVisible&&sceneIndex<3&&!raf){last=0;raf=requestAnimationFrame(tick);}};ready=true;status.textContent='';wake3D();listen(document,'visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake3D();});listen(canvas,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);root.classList.remove('has-3d');status.textContent='3D приостановлено. Показываем изображения.';});
}catch(e){status.textContent='Показываем изображения. Все сцены и каталог доступны.';console.error(e);}
})();
function disposeResources(){const textures=new Set(),materials=new Set(),geometries=new Set();model?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m);});materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});m.dispose();});textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());screen?.dispose();env?.dispose();renderer?.dispose();}
const reveals=[...document.querySelectorAll('.store-intro,#catalog .card,.collection,.service-links,.project-cta')];const revealObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('story-revealed');revealObserver.unobserve(e.target);}});},{threshold:.08});reveals.forEach(el=>{el.classList.add('story-reveal');revealObserver.observe(el);});
return ()=>{dead=true;events.abort();clearTimeout(sceneTimer);textAnimations.forEach(a=>a.cancel());cancelAnimationFrame(raf);resizeObserver?.disconnect();stageObserver.disconnect();revealObserver.disconnect();disposeResources();};
}
