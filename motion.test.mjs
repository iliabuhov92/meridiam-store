import {Window} from 'happy-dom';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('./hero-motion.js',import.meta.url),'utf8').replaceAll('export ','');
let passed=0;
async function fixture({reduced=false,saveData=false,denied=false,mobile=false}={}){
 const w=new Window({url:'http://localhost/'});let notify;const preference={matches:reduced,addEventListener:(t,f)=>notify=f,removeEventListener:()=>{}};
 w.matchMedia=q=>q.includes('reduced')?preference:{matches:mobile};
 Object.defineProperty(w.navigator,'connection',{value:{saveData}});
 w.IntersectionObserver=class{constructor(cb){this.cb=cb;w.observer=this;}observe(){}disconnect(){}};
 w.document.body.innerHTML='<div id="film"><video muted playsinline preload="none"></video><button data-motion-toggle hidden></button></div>';
 const root=w.document.querySelector('#film'),video=root.querySelector('video'),button=root.querySelector('button');let paused=true,plays=0;
 Object.defineProperty(video,'paused',{get:()=>paused});video.load=()=>{};video.pause=()=>{paused=true;video.dispatchEvent(new w.Event('pause'));};video.play=()=>{plays++;if(denied)return Promise.reject(Error('Autoplay denied'));paused=false;video.dispatchEvent(new w.Event('playing'));return Promise.resolve();};
 w.eval(source+';window.mount=mountHeroMotion;window.unmount=unmountHeroMotion;');w.mount(root);
 return {w,root,video,button,plays:()=>plays,view:value=>w.observer.cb([{isIntersecting:value}]),reduce:value=>{preference.matches=value;notify();},close:()=>w.happyDOM.close()};
}
async function test(name,run){await run();passed++;console.log('PASS '+name);}
await test('No download before visibility, then muted one-shot playback',async()=>{const f=await fixture();assert(!f.video.hasAttribute('src'));f.view(true);assert(f.video.src.includes('phone-hero-v11.mp4'));assert(f.video.muted&&!f.video.loop);assert(f.root.classList.contains('motion-ready'));await f.close();});
await test('Mobile source and visibility pause/resume',async()=>{const f=await fixture({mobile:true});f.view(true);assert(f.video.src.includes('mobile'));f.view(false);assert(f.video.paused);f.view(true);assert(!f.video.paused);await f.close();});
await test('User pause survives visibility changes',async()=>{const f=await fixture();f.view(true);f.button.click();f.view(false);f.view(true);assert(f.video.paused);f.button.click();assert(!f.video.paused);await f.close();});
await test('End remains still; explicit replay restarts',async()=>{const f=await fixture();f.view(true);f.video.pause();f.video.dispatchEvent(new f.w.Event('ended'));const count=f.plays();f.view(false);f.view(true);assert.equal(f.plays(),count);assert(f.button.textContent.includes('Повторить'));f.button.click();assert(f.plays()>count);await f.close();});
await test('Reduced motion prevents loading and hides controls',async()=>{const f=await fixture({reduced:true});f.view(true);assert(!f.video.hasAttribute('src'));assert(f.button.hidden);await f.close();});
await test('Save-data prevents loading',async()=>{const f=await fixture({saveData:true});f.view(true);assert(!f.video.hasAttribute('src'));await f.close();});
await test('Preference change pauses and restores static poster',async()=>{const f=await fixture();f.view(true);f.reduce(true);assert(f.video.paused);assert(!f.root.classList.contains('motion-ready'));await f.close();});
await test('Autoplay refusal preserves poster and manual play',async()=>{const f=await fixture({denied:true});f.view(true);await Promise.resolve();await Promise.resolve();assert(!f.root.classList.contains('motion-ready'));assert(!f.button.hidden);await f.close();});
await test('Media error falls back; unmount releases source',async()=>{const f=await fixture();f.view(true);f.video.dispatchEvent(new f.w.Event('error'));assert(!f.root.classList.contains('motion-ready'));assert(f.button.hidden);f.w.unmount();assert(!f.video.hasAttribute('src'));await f.close();});
console.log(`${passed} motion lifecycle checks passed`);
