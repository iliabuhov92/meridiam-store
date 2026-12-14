import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const code=readFileSync(new URL('./motion.js',import.meta.url),'utf8');
function harness({mobile=false,reduced=false,fail=false}={}){
 let reads=0,id=0,time=1;const queue=new Map(),events={},requests=[];
 const classes=()=>{const set=new Set();return {add:x=>set.add(x),remove:x=>set.delete(x),contains:x=>set.has(x),toggle:(x,on)=>on?set.add(x):set.delete(x)};};
 const element=(top=0,height=600)=>({classList:classes(),dataset:{},attrs:{},style:{values:{},setProperty(k,v){this.values[k]=v;}},offsetHeight:height,clientHeight:height,
 addEventListener(){},setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k]??null;},removeAttribute(k){if(k==='style')this.style.values={};delete this.attrs[k];},
 getBoundingClientRect(){reads++;return {top:top-context.scrollY,height};}});
 const selectors=new Map();for(const s of ['video','.film','.motion-toggle','.hero-copy','.camera-copy','.scroll-hint','.hero-product','.approach-still','.camera-mobile img','[data-counter]'])selectors.set(s,element());
 const approach=element(104,1800),canvas=element();selectors.set('.approach',approach);selectors.set('.approach-canvas',canvas);
 canvas.getContext=()=>({clearRect(){},drawImage(){}});
 selectors.get('.hero-product').clientHeight=638;
 const video=selectors.get('video');video.paused=true;video.pause=()=>{video.paused=true;};video.play=()=>{video.paused=false;return Promise.resolve();};video.load=()=>{};
 const document={hidden:false,documentElement:element(),fonts:{ready:Promise.resolve()},querySelector:s=>selectors.get(s),querySelectorAll:s=>s==='[data-step]'?[element(2400),element(3100)]:s==='[data-frame]'?[element(),element()]:[],addEventListener:(n,f)=>{(events['doc:'+n]??=[]).push(f);}};
 const context={document,navigator:{},innerHeight:800,scrollY:0,Math,Promise,
 matchMedia:q=>({matches:q.includes('max-width')?mobile:q.includes('reduced-motion')?reduced:false,addEventListener(){}}),
 getComputedStyle:()=>({getPropertyValue:()=>{reads++;return '76';}}),
 requestAnimationFrame:f=>{queue.set(++id,f);return id;},cancelAnimationFrame:i=>queue.delete(i),
 addEventListener:(n,f)=>{(events[n]??=[]).push(f);},
 Image:class{set src(v){requests.push(v);queueMicrotask(()=>fail?this.onerror():this.onload());}decode(){return Promise.resolve();}}};
 context.window=context;vm.runInNewContext(code,context);
 return {approach,canvas,document,requests,queue,context,reads:()=>reads,
 flush:async()=>{for(let i=0;i<100;i++)await Promise.resolve();},
 step(dt=16.6667){time+=dt;const callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f(time));},
 scroll(y){context.scrollY=y;(events.scroll??[]).forEach(f=>f());},
 visibility(hidden){document.hidden=hidden;(events['doc:visibilitychange']??[]).forEach(f=>f());},
 value:k=>parseFloat(approach.style.values[k]??0)};
}
test('reserves scene before decoding; no layout reads during scroll; settles and reverses',async()=>{
 const h=harness();assert(h.approach.classList.contains('is-enhanced'));
 await h.flush();h.step();const reads=h.reads();h.scroll(850);h.step();
 assert(Number(h.canvas.dataset.frame)<39,'large wheel delta must not snap to final frame');
 for(let i=0;i<90;i++)h.step();assert(Number(h.canvas.dataset.frame)>=39);assert.equal(h.queue.size,0);assert.equal(h.reads(),reads);
 h.scroll(0);for(let i=0;i<90;i++)h.step();assert.equal(h.canvas.dataset.frame,'0');assert.equal(h.value('--copy-opacity'),1);assert.equal(h.queue.size,0);
});
test('handoff never overlays rotating and rear phone poses',async()=>{
 const h=harness();await h.flush();h.step();h.scroll(850);
 for(let i=0;i<100;i++){h.step();assert(h.value('--film-opacity')===0||h.value('--frame-opacity')===0);}
 h.scroll(0);for(let i=0;i<100;i++){h.step();assert(h.value('--film-opacity')===0||h.value('--frame-opacity')===0);}
});
test('failed image sequence preserves layout and uses a still',async()=>{
 const h=harness({fail:true});await h.flush();h.step();h.scroll(850);for(let i=0;i<90;i++)h.step();
 assert(h.approach.classList.contains('is-enhanced'));assert.equal(h.value('--frame-opacity'),0);assert.equal(h.value('--still-opacity'),1);assert.equal(h.queue.size,0);
});
test('mobile and reduced motion skip the sequence',async()=>{
 for(const options of [{mobile:true},{reduced:true}]){const h=harness(options);await h.flush();h.step();assert.equal(h.requests.length,0);assert(!h.approach.classList.contains('is-enhanced'));assert.equal(h.queue.size,0);}
});
test('hidden tabs cancel the animation loop',async()=>{
 const h=harness();await h.flush();h.step();h.scroll(850);h.step();assert(h.queue.size>0);h.visibility(true);assert.equal(h.queue.size,0);h.visibility(false);h.step();assert.equal(h.queue.size,0);
});
test('60 and 120 Hz reach equivalent positions over the same elapsed time',async()=>{
 const values=[];for(const hz of [60,120]){const h=harness();await h.flush();h.step();h.scroll(500);h.step();for(let i=0;i<hz/5;i++)h.step(1000/hz);values.push(h.value('--product-y'));}
 assert(Math.abs(values[0]-values[1])<.001);
});

test('stopping at the handoff boundary cannot leave the phone invisible',async()=>{
 const h=harness();await h.flush();h.step();h.scroll(28+1076*.055);
 for(let i=0;i<100;i++)h.step();
 assert.equal(h.value('--frame-opacity'),1);assert.equal(h.queue.size,0);
});
