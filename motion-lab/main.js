import * as THREE from 'three';
import {GLTFLoader} from '../GLTFLoader.js';
import {RoomEnvironment} from '../RoomEnvironment.js';
import {createGestureLatch} from './gestures.mjs';
import {createMotion} from './motion.mjs?v=dynamic2';
const canvas=document.querySelector('canvas'),status=document.querySelector('#status'),article=document.querySelector('article');
const motion=createMotion(),gestures=createGestureLatch(),media=matchMedia('(prefers-reduced-motion:reduce)');
let paused=media.matches,ready=false,raf=0,last=0,textTimer=0,renderer;
const copy=[['Форма в движении.','Сдержанный металл. Плавные линии. Характер с любого ракурса.'],['Пространство для идей.','Меридиам — на твоём экране. Остановись, чтобы рассмотреть.'],['Ближе к камерам.','Две линзы. Стекло, свет и точность каждой грани.']];
function select(index){if(!ready)return;motion.select(index);clearTimeout(textTimer);article.classList.add('changing');textTimer=setTimeout(()=>{const i=motion.index;article.querySelector('h1').textContent=copy[i][0];article.querySelector('p').textContent=copy[i][1];document.querySelector('#count').textContent=`0${i+1} / 03`;article.classList.remove('changing');},180);document.querySelector('#previous').disabled=motion.index===0;document.querySelector('#next').disabled=motion.index===2;}
document.querySelector('#previous').onclick=()=>select(motion.index-1);document.querySelector('#next').onclick=()=>select(motion.index+1);
const pause=document.querySelector('#pause');pause.textContent=paused?'Продолжить':'Пауза';pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Продолжить':'Пауза';};
function input(delta,freshContact=false){const step=gestures.push(delta,performance.now(),{freshContact});if(step)select(motion.index+step);}
window.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();input(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1));},{passive:false});
let y=null,fresh=false;canvas.addEventListener('touchstart',e=>{y=e.touches.length===1?e.touches[0].clientY:null;fresh=true;},{passive:true});canvas.addEventListener('touchmove',e=>{if(y===null||e.touches.length!==1)return;e.preventDefault();const delta=y-e.touches[0].clientY;y=e.touches[0].clientY;input(delta,fresh);if(Math.abs(delta)>=.5)fresh=false;},{passive:false});canvas.addEventListener('touchend',()=>y=null);
window.addEventListener('keydown',e=>{if(e.target.closest('button,a'))return;if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();select(motion.index+(e.key==='ArrowDown'||e.key==='PageDown'?1:-1));}});
try{
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#eff0f2');const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();scene.add(new THREE.HemisphereLight(0xffffff,0x7a8595,1.7));
 const model=(await new GLTFLoader().loadAsync('../phone.glb')).scene;model.rotation.x=Math.PI/2;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());model.position.sub(center);const pivot=new THREE.Group();pivot.add(model);scene.add(pivot);
 const screen=new THREE.TextureLoader().load('../preview-phone/assets/meridiam-screen.png');screen.colorSpace=THREE.SRGBColorSpace;screen.flipY=false;screen.repeat.x=-1;screen.offset.x=1;
 model.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(/display/i.test(m.name)){m.map=screen;m.emissiveMap=screen;m.emissive=new THREE.Color(0xffffff);m.emissiveIntensity=.25;m.needsUpdate=true;}}}});
 const camera=new THREE.PerspectiveCamera(34,1,.001,50);const height=size.y;
 function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(canvas);resize();
 function tick(now){raf=0;if(document.hidden)return;const dt=last?(now-last)/1000:0;last=now;const f=motion.tick(paused?0:dt),mobile=innerWidth<701;pivot.rotation.y=f.angle;pivot.rotation.z=f.tilt;pivot.position.x=height*f.x;
 const z=f.zoom;const distance=height*(mobile?3.35:2.65)*(1-z*.48);camera.position.set(0,height*.08,distance);const aim=new THREE.Vector3(mobile?0:-height*(.55-.19*z),height*(mobile?.25:-.03)+height*f.focus,0);camera.lookAt(aim);renderer.render(scene,camera);canvas.dataset.scene=String(f.index);canvas.dataset.angle=f.angle.toFixed(3);canvas.dataset.zoom=z.toFixed(3);raf=requestAnimationFrame(tick);}
 ready=true;status.textContent='';raf=requestAnimationFrame(tick);document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(!raf)raf=requestAnimationFrame(tick);});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);status.textContent='3D приостановлено браузером. Обнови страницу.';});
}catch(e){status.textContent='Не удалось открыть 3D. Обнови страницу или попробуй другой браузер.';console.error(e);}
