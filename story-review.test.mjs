import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountSlides} from './story-review.js';
import {PRODUCTS} from './products.js';
test('Slides match catalog and load without a movie',()=>{
  const html=readFileSync(new URL('scroll-review.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/<video|<canvas|orbit\/|page-story/);
  for(const p of PRODUCTS){
    assert.ok(html.includes('href="#/product/'+p.id+'"'));
    assert.ok(html.replace(/\s/g,'').includes(String(p.variants[0].price)+'₽'));
  }
});
test('Swipe, reverse, wrap and dispose without capturing vertical scrolling',()=>{
  const panels=[{hidden:false},{hidden:true},{hidden:true}];
  const buttons=panels.map(()=>({setAttribute(){},focus(){}}));
  const root=Object.assign(new EventTarget(),{querySelectorAll:s=>s==='.panel'?panels:buttons,style:{setProperty(){}},closest:()=>null});
  const dispose=mountSlides(root);
  const send=(type,data)=>root.dispatchEvent(Object.assign(new Event(type),data));
  function swipe(clientX,clientY){
    send('touchstart',{touches:[{clientX:0,clientY:0}]});
    send('touchend',{changedTouches:[{clientX,clientY}]});
  }
  const visible=()=>panels.flatMap((p,i)=>p.hidden?[]:[i]);
  swipe(-55,200);assert.deepEqual(visible(),[0]);
  swipe(90,0);assert.deepEqual(visible(),[2]);
  swipe(-90,0);assert.deepEqual(visible(),[0]);
  send('keydown',{key:'ArrowRight'});assert.deepEqual(visible(),[1]);
  dispose();swipe(-90,0);assert.deepEqual(visible(),[1]);
});
