import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';

export async function createViewer(host,product,color,onError){
 const canvas=host.querySelector('canvas');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#e6e9ed');
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);
 scene.environment=env.texture;room.dispose();pmrem.dispose();
 const camera=new THREE.PerspectiveCamera(34,1,.001,50),controls=new OrbitControls(camera,canvas);
 controls.enableDamping=false;controls.enablePan=false;controls.minPolarAngle=.12;controls.maxPolarAngle=Math.PI-.12;
 scene.add(new THREE.HemisphereLight(0xffffff,0x7a8595,1.7));
 let frame=0,dead=false,model,initial,lid;
 function render(){if(dead||frame||document.hidden)return;frame=requestAnimationFrame(()=>{frame=0;if(!dead)renderer.render(scene,camera);});}
 const resize=new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();render();});resize.observe(host);
 controls.addEventListener('change',render);
 const visible=()=>{if(!document.hidden)render();};document.addEventListener('visibilitychange',visible);
 const lost=e=>{e.preventDefault();onError('3D приостановлено браузером. Можно вернуться к фотографии и повторить загрузку.');};canvas.addEventListener('webglcontextlost',lost);
 function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);resize.disconnect();controls.dispose();document.removeEventListener('visibilitychange',visible);canvas.removeEventListener('webglcontextlost',lost);env.dispose();renderer.dispose();if(model){const textures=new Set(),materials=new Set(),geometries=new Set();model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m);});for(const m of materials){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose();}textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());}}
 function setColor(id){if(!model)return;model.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m.userData.originalColor)m.userData.originalColor=m.color.clone();if((m.name.includes('satin silver')||m.name==='V7 satin aluminium'))id==='graphite'?m.color.setRGB(...(m.name==='V7 satin aluminium'?[.10,.105,.115]:[.10,.12,.15])):m.color.copy(m.userData.originalColor);if(product.id==='buds'){const shades={'White polished polymer':[.045,.052,.065],'White satin interior':[.075,.085,.10],'Soft light silicone':[.055,.06,.07]};if(shades[m.name])id==='graphite'?m.color.setRGB(...shades[m.name]):m.color.copy(m.userData.originalColor);}if(m.name.includes('frosted silver'))id==='graphite'?m.color.setRGB(.07,.085,.105):m.color.copy(m.userData.originalColor);}});render();}
 function orbit(direction){const v=camera.position.clone().sub(controls.target);v.applyAxisAngle(new THREE.Vector3(0,1,0),direction*.22);camera.position.copy(controls.target).add(v);controls.update();render();}
 function zoom(factor){const v=camera.position.clone().sub(controls.target);v.setLength(THREE.MathUtils.clamp(v.length()*factor,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(v);controls.update();render();}
 const keyboard=e=>{if(['ArrowLeft','ArrowRight','+','-','=','Home'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')orbit(e.key==='ArrowLeft'?-1:1);else if(e.key==='Home'){camera.position.copy(initial);controls.update();render();}else zoom(e.key==='-'?1.15:.85);}};canvas.addEventListener('keydown',keyboard);
 try{
  const gltf=await new GLTFLoader().loadAsync(product.model);model=gltf.scene;
  if(!host.isConnected){dispose();return null;}
  if(product.id==='phone')model.rotation.x=Math.PI/2;
  scene.add(model);lid=model.getObjectByName(product.id==='book'?'Book_Lid':'Buds_Lid');
  const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),d=Math.max(size.x,size.y,size.z)*1.85;
  controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(d*.55,d*.32,d));controls.minDistance=d*.65;controls.maxDistance=d*2.5;initial=camera.position.clone();controls.update();setColor(color);render();
  return {dispose,setColor,orbit,zoom,reset(){camera.position.copy(initial);controls.update();render();},setLid(value){if(lid){lid.rotation.x=-THREE.MathUtils.degToRad(value);render();}}};
 }catch(error){dispose();throw error;}
}
