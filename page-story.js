import {storyOwnsInput,inputBlocked} from './story-input.mjs?v=full2';
import {createGestureLatch} from './motion-lab/gestures.mjs';
import {createMotion} from './motion-lab/motion.mjs?v=dynamic2';
export function mountCinema(root,seed){
if(!root)return ()=>{};if(seed){seed.pause();seed.removeAttribute('src');seed.remove();}
const events=new AbortController(),signal=events.signal;
const listen=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal});
let dead=false,resizeObserver,env,model,screen,departed=false;
const poster=root.querySelector('.story-poster');
const compressed=typeof DecompressionStream!=='undefined';
const bufferPromise=fetch(compressed?'phone.glb.gz':'phone.glb',{signal}).then(async response=>{if(!response.ok)throw Error('Model HTTP '+response.status);return compressed?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():response.arrayBuffer();});
bufferPromise.catch(()=>{});
const motionObjects=[];
const canvas=root.querySelector('canvas'),status=root.querySelector('#status'),article=root.querySelector('article');
const motion=createMotion(),gestures=createGestureLatch(),media=matchMedia('(prefers-reduced-motion:reduce)');
let sceneIndex=0;
let paused=media.matches,ready=false,raf=0,last=0,textTimer=0,renderer;
const copy=[['Форма в движении.','Сдержанный металл. Плавные линии. Характер с любого ракурса.'],['Пространство для идей.','Меридиам — на твоём экране. Остановись, чтобы рассмотреть.'],['Ближе к камерам.','Две линзы. Стекло, свет и точность каждой грани.'],['Два оттенка характера.','Серебристый и графит. Выбери свой.'],['Пространство для больших идей.','Meridiam Book — для работы, учёбы и творчества.'],['Твой ритм. Твоё пространство.','Meridiam Buds — музыка и разговоры рядом с тобой.']];
function exitStory(){departed=true;document.querySelector('#catalog')?.scrollIntoView({behavior:media.matches?'instant':'smooth'});}
function select(index){
 if(index>5){exitStory();return;}const next=Math.max(0,index);if(next===sceneIndex)return;sceneIndex=next;root.scrollIntoView({block:'start',behavior:'instant'});
 motion.select(Math.min(2,next));if(poster){poster.src=next===1?'preview-phone/assets/glass.webp':next===2?'preview-phone/assets/cameras.webp':'preview-phone/assets/orbit/000.webp';}root.dataset.scene=String(next);root.querySelectorAll('.story-colors,.story-book,.story-buds').forEach((el,i)=>el.setAttribute('aria-hidden',String(next!==i+3)));canvas.style.touchAction='pan-x';
 clearTimeout(textTimer);article.classList.add('changing');textTimer=setTimeout(()=>{if(dead)return;article.querySelector('h2').textContent=copy[next][0];article.querySelector('p').textContent=copy[next][1];root.querySelector('#count').textContent=`0${next+1} / 06 · ${next<4?'PHONE':next===4?'BOOK':'BUDS'}`;const id=next<4?'phone':next===4?'book':'buds';root.querySelector('.story-buy').href='#/product/'+id;root.querySelector('.story-buy').textContent='Выбрать '+(next<4?'Phone':next===4?'Book':'Buds')+' ↗';article.classList.remove('changing');},180);
 root.querySelector('#previous').disabled=next===0;root.querySelector('#next').textContent=next===5?'В каталог ↓':'Далее →';root.querySelector('#pause').hidden=next>2;
}
root.querySelector('#skip').onclick=exitStory;

root.querySelector('#previous').onclick=()=>select(sceneIndex-1);root.querySelector('#next').onclick=()=>select(sceneIndex+1);
const pause=root.querySelector('#pause');pause.textContent=paused?'Продолжить':'Пауза';pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Продолжить':'Пауза';};
function input(delta,freshContact=false){const step=gestures.push(delta,performance.now(),{freshContact});if(step)select(sceneIndex+step);}
listen(window,'wheel',e=>{if(!active()||inputBlocked(e.target)||document.querySelector('dialog[open]'))return;if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(sceneIndex===0&&e.deltaY<0)return;e.preventDefault();input(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1));},{passive:false});
let y=null,fresh=false;listen(window,'touchstart',e=>{y=!inputBlocked(e.target)&&!document.querySelector('dialog[open]')&&e.touches.length===1?e.touches[0].clientY:null;fresh=true;},{passive:true});listen(window,'touchmove',e=>{if(y===null||e.touches.length!==1||!active())return;if(sceneIndex===0&&y<e.touches[0].clientY)return;e.preventDefault();const delta=y-e.touches[0].clientY;y=e.touches[0].clientY;input(delta,fresh);if(Math.abs(delta)>=.5)fresh=false;},{passive:false});listen(window,'touchend',()=>y=null);
listen(window,'keydown',e=>{if(!active()||e.target.closest('button,a,dialog,input,textarea,select'))return;if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();select(sceneIndex+(e.key==='ArrowDown'||e.key==='PageDown'?1:-1));}});
function active(){return storyOwnsInput(root.getBoundingClientRect(),innerHeight,departed,false);}
let previousScroll=scrollY;listen(window,'scroll',()=>{if(scrollY<previousScroll&&root.getBoundingClientRect().bottom>innerHeight*.6)departed=false;previousScroll=scrollY;},{passive:true});
root.dataset.scene='0';root.querySelectorAll('.story-colors,.story-book,.story-buds').forEach(el=>el.setAttribute('aria-hidden','true'));
(async()=>{try{
 const [THREE,{GLTFLoader},{RoomEnvironment},buffer]=await Promise.all([import('three'),import('./GLTFLoader.js'),import('./RoomEnvironment.js'),bufferPromise]);if(dead)return;
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#eff0f2');const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.04);env=environment;scene.environment=env.texture;room.dispose();pmrem.dispose();scene.add(new THREE.HemisphereLight(0xffffff,0x7a8595,1.7));
 model=(await new GLTFLoader().parseAsync(buffer,new URL('.',location.href).href)).scene;if(dead){disposeResources();return;}model.rotation.x=Math.PI/2;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());model.position.sub(center);const pivot=new THREE.Group();pivot.add(model);scene.add(pivot);
 screen=new THREE.TextureLoader().load('preview-phone/assets/meridiam-screen.png');screen.colorSpace=THREE.SRGBColorSpace;screen.flipY=false;screen.repeat.x=-1;screen.offset.x=1;
 model.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(/display/i.test(m.name)){m.map=screen;m.emissiveMap=screen;m.emissive=new THREE.Color(0xffffff);m.emissiveIntensity=.25;m.needsUpdate=true;}}}});
 const camera=new THREE.PerspectiveCamera(34,1,.001,50);const height=size.y;
 function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
 function tick(now){raf=0;if(dead||document.hidden)return;const dt=last?(now-last)/1000:0;last=now;const f=motion.tick(paused||root.getBoundingClientRect().bottom<=0?0:dt),mobile=innerWidth<701;pivot.rotation.y=f.angle;pivot.rotation.z=f.tilt;pivot.position.x=height*f.x;
 const z=f.zoom;const distance=height*(mobile?3.35:2.65)*(1-z*.48);camera.position.set(0,height*.08,distance);const aim=new THREE.Vector3(mobile?0:-height*(.55-.19*z),height*(mobile?.25:-.03)+height*f.focus,0);camera.lookAt(aim);if(root.getBoundingClientRect().bottom>0&&root.getBoundingClientRect().top<innerHeight&&sceneIndex<3){renderer.render(scene,camera);root.classList.add('has-3d');}canvas.dataset.scene=String(f.index);canvas.dataset.angle=f.angle.toFixed(3);canvas.dataset.zoom=z.toFixed(3);raf=requestAnimationFrame(tick);}
 ready=true;status.textContent='';raf=requestAnimationFrame(tick);listen(document,'visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(!raf)raf=requestAnimationFrame(tick);});listen(canvas,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);root.classList.remove('has-3d');status.textContent='3D приостановлено. Показываем изображения.';});
}catch(e){status.textContent='Показываем изображения. Все сцены и каталог доступны.';console.error(e);}
})();
function disposeResources(){const textures=new Set(),materials=new Set(),geometries=new Set();model?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m);});materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});m.dispose();});textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());screen?.dispose();env?.dispose();renderer?.dispose();}
const reveals=[...document.querySelectorAll('.store-intro,#catalog .card,.collection,.service-links,.project-cta')];const revealObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('story-revealed');revealObserver.unobserve(e.target);}});},{threshold:.08});reveals.forEach(el=>{el.classList.add('story-reveal');revealObserver.observe(el);});
return ()=>{dead=true;events.abort();clearTimeout(textTimer);cancelAnimationFrame(raf);resizeObserver?.disconnect();revealObserver.disconnect();disposeResources();};
}
