import {PRODUCTS} from './products.js?v=20261214-v13';
import {money,resolve,escapeHTML as esc} from './core.js?v=20261214-v13';

const phone=PRODUCTS.find(p=>p.id==='phone');
const sectors=[
 {label:'Электроника',name:phone.name,field:'Память',picture:'Серебристый телефон Меридиам',
  why:'Объясняем разницу между версиями прямо у цены. Покупателю проще решить, стоит ли доплачивать за память.',
  options:phone.variants.map((v,i)=>[v.label,v.price,i?'Для тех, кто часто снимает видео и хранит оригиналы на телефоне.':'Для приложений, музыки и фотографий с копией в облаке.'])},
 {label:'Мебель',name:'Кресло «Контур»',field:'Обивка',picture:'Оливковое кресло с округлыми подлокотниками',
  why:'Показываем, как материал влияет на стоимость и срок изготовления. Покупатель может оценить оба условия до разговора с менеджером.',
  options:[['Букле',69000,'Рельефное плетение. Изготовим за 14 дней.'],['Велюр',74500,'Мягкий короткий ворс. Изготовим за 21 день.']]},
 {label:'Одежда',name:'Жакет № 01',field:'Размер, RU',picture:'Чёрный двубортный жакет',
  why:'Показываем замеры самого изделия рядом с размером. Их можно сравнить с любимым жакетом и оценить посадку.',
  options:[42,44,46,48].map((n,i)=>[String(n),23900,'Обхват жакета по груди '+(96+i*4)+' см. Длина по спинке '+(70+i)+' см.'])},
 {label:'Косметика',name:'Сыворотка «Роса»',field:'Объём',picture:'Флакон сыворотки из зелёного матового стекла',
  why:'Пересчитываем цену за миллилитр. Покупатель сразу видит, какой объём выгоднее и сколько стоит попробовать средство.',
  options:[[15,2100],[30,3600],[50,5200]].map(([ml,p])=>[ml+' мл',p,money(p/ml)+' за 1 мл. '+(ml===15?'Удобный формат для знакомства.':ml===30?'Для повседневного ухода.':'Самая низкая цена за миллилитр.')])},
 {label:'Украшения',name:'Кольцо «Волна»',field:'Металл',picture:'Скульптурное кольцо на тёмном камне',
  why:'Собираем параметры индивидуального заказа до обращения к ювелиру. Менеджер сразу видит выбранный металл и размер.',
  options:[['Серебро',12500,'Серебро 925 пробы. Полированная поверхность.'],['Белое золото',84500,'Белое золото 585 пробы. Изготовление на заказ.']]}
];
const slugs=['tech','furniture','fashion','beauty','jewelry'];
const phrases={
 phone:'Цена, которая на связи',
 book:'Окупится в работе',
 buds:'Звучит выгодно',
 furniture:'Комфортная цена',
 fashion:'Цена по фигуре',
 beauty:'Цена гладкой кожи',
 jewelry:'Её улыбка того стоит'
};
export function priceLine(key,amount,from=false){
 const label=phrases[key];
 if(!label)return money(amount);
 return `<span class="price-line"><span class="demo-price" aria-label="Демоцена ${from?'от ':''}${money(amount)}">${from?'от ':''}${money(amount)}</span><span class="price-caption">${label}&nbsp;₽</span></span>`;
}
const initial=slugs.indexOf(new URLSearchParams(location.search).get('example'));
let sector=initial<0?1:initial,ring='17';
const choices=sectors.map(()=>0);
const orders=[];
const segments=(values,active,key)=>values.map((label,i)=>`<button type="button" data-${key}="${i}" aria-pressed="${i===active}">${label}</button>`).join('');
export function examples(){
 return `<section class="examples" aria-labelledby="examples-title">
 <h2 id="examples-title">А если это ваш бизнес?</h2>
 <p>Выберите направление и попробуйте настроить товар.</p>
 <div role="group" class="sectors" aria-label="Направление бизнеса">${segments(sectors.map(x=>x.label),sector,'sector')}</div>
 <div id="sample"></div>
 <details class="decisions"><summary>Как устроен путь к заказу</summary>
 <div class="routes"><div><h3>Выбор</h3><p>В карточке mPhone можно сравнить две версии и увидеть только различия.</p><a href="#/product/phone">Выбрать версию ↗</a></div>
 <div><h3>Комплект</h3><p>К ноутбуку можно добавить наушники и сразу увидеть общую стоимость.</p><a href="#/product/book">Собрать комплект ↗</a></div>
 <div><h3>Обработка</h3><p>Оформите тестовый заказ и посмотрите, каким его увидит менеджер.</p><button data-desk="open">Панель заказов ↗</button></div></div></details>
 </section>`;
}
const variants={
 1:[['chair-boucle','Кресло «Контур» в оливковом букле'],['chair-velour','Кресло «Контур» в изумрудном велюре']],
 3:[15,30,50].map(ml=>['serum-'+ml,'Сыворотка «Роса», '+ml+' мл']),
 4:[['ring-silver','Кольцо «Волна» из серебра'],['ring-white','Кольцо «Волна» из белого золота']]
};
function portrait(s,choice){
 const photos=variants[sector];
 if(!photos)return `<div class="portrait"><img loading="lazy" decoding="async" alt="${s.picture}" src="${sector?'showcase/industries.jpg':'phone-silver.png'}"></div>`;
 return `<div class="portrait variants">${photos.map(([file,label],i)=>
  `<img src="showcase/${file}.webp" loading="lazy" decoding="async" alt="${label}" aria-hidden="${i!==choice}" class="${i===choice?'current':''}">`).join('')}</div>`;
}
async function switchPhoto(i){
 const frame=document.querySelector('#sample .variants');
 if(!frame)return;
 const target=frame.children[i];
 frame.dataset.choice=i;
 if(target.classList.contains('current')){target.hidden=false;delete frame.dataset.error;frame.removeAttribute('role');return}
 target.loading='eager';
 try{await target.decode()}catch{
  if(frame.isConnected&&frame.dataset.choice===String(i)){
   frame.querySelector('.current').hidden=true;
   frame.setAttribute('role','status');
   frame.dataset.error='Фото не загрузилось. Нажмите на вариант ещё раз.';
  }
  return;
 }
 if(!frame.isConnected||frame.dataset.choice!==String(i))return;
 delete frame.dataset.error;
 frame.removeAttribute('role');
 for(const photo of frame.children){
  photo.hidden=false;
  photo.classList.toggle('current',photo===target);
  photo.setAttribute('aria-hidden',photo!==target);
 }
 if(sector===4&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  frame.classList.remove('glint');
  void frame.offsetWidth;
  frame.classList.add('glint');
 }
}
const sizes=['16','16,5','17','17,5','18'];
export function drawSample(){
 const area=document.querySelector('#sample');
 if(!area)return;
 const s=sectors[sector],choice=choices[sector];
 area.innerHTML=`<article class="industry theme-${sector}">
 ${portrait(s,choice)}
 <div class="sample-copy"><small>Пример витрины · ${s.label}</small><h3>${s.name}</h3>
 <div class="sample-options" role="group" aria-label="${s.field}"><span>${s.field}</span>${segments(s.options.map(x=>x[0]),choice,'sampleopt')}</div>
 ${sector===4?`<label>Размер <select id="ring-size">${sizes.map(x=>`<option ${x===ring?'selected':''}>${x}</option>`).join('')}</select></label>`:''}
 <div class="sample-total" aria-live="polite"></div>
 <button class="request-example" data-example-brief>Обсудить такую витрину ↗</button></div></article>
 <div class="purpose"><div><strong>Зачем это покупателю</strong><button type="button" class="copy-example" data-copy-example>Скопировать ссылку ↗</button></div><p>${s.why}</p></div>`;
 updateOption();
}
function updateOption(){
 const i=choices[sector], [,price,description]=sectors[sector].options[i];
 switchPhoto(i);
 document.querySelectorAll('[data-sampleopt]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 document.querySelector('.sample-total').innerHTML=`<p>${description}</p>${priceLine(sector===0?"phone":slugs[sector],price)}`;
}
function linkForExample(){
 const url=new URL(location.href);
 url.searchParams.set('example',slugs[sector]);
 url.hash='';
 return url.href;
}
function request(){
 const s=sectors[sector];
 return `${s.label}. Пример витрины — ${s.name}. ${s.field}: ${s.options[choices[sector]][0]}${sector===4?', размер '+ring:''}.`;
}
export function recordOrder(receipt){
 // Deliberately exclude contacts and address. The demo lives only in this tab's memory.
 orders.unshift({number:receipt.number,delivery:receipt.delivery,total:receipt.total,status:0,
 items:receipt.rows.map(row=>{
  const {product,config,finish,price}=resolve(row);
  return {title:product.name,info:finish.name+' · '+config.label,qty:row.qty,value:price*row.qty};
 })});
}
export function resetOrders(){orders.length=0}
const stages=['Новый','В работе','Готов к выдаче','Завершён'];
export function setupExamples({show,brief,close,goShop}){
 const header=()=>{
  const section=document.querySelector('.examples');
  document.body.classList.toggle('at-examples',!!section&&section.getBoundingClientRect().top<130);
 };
 window.addEventListener('scroll',header,{passive:true});
 window.addEventListener('hashchange',header);
 window.addEventListener('resize',header);
 if(initial>=0)requestAnimationFrame(()=>{
  const section=document.querySelector('.examples');
  if(!section)return;
  goShop();
  section.scrollIntoView({block:'start',behavior:'instant'});
  header();
 });
 const observer=new ResizeObserver(()=>window.ScrollTrigger?.refresh());
 let observed;
 const watch=()=>{
  const section=document.querySelector('.examples');
  if(observed===section)return;
  observer.disconnect();observed=section;
  if(section)observer.observe(section);
 };
 new MutationObserver(watch).observe(document.getElementById('main'),{childList:true});
 watch();
 function desk(i=0){
  const entry=orders[i];
  if(!entry){
   show('Панель заказов',`<p>Здесь появится ваш первый тестовый заказ. Выберите товар и пройдите оформление без оплаты.</p><button class="primary" data-desk="catalog">Перейти в магазин ↓</button>`);return
  }
  const status=stages.map((x,k)=>k===2&&entry.delivery==='Доставка'?'Готов к отправке':x);
  show('Панель заказов',`<section class="desk">
  <p>Деморежим · Только заказы этой вкладки до перезагрузки. Уведомления не отправляются.</p>
  <div class="ledger"><nav aria-label="Тестовые заказы">${orders.map((o,k)=>`<button data-order-index="${k}" aria-pressed="${i===k}">${o.number}<strong>${money(o.total)}</strong></button>`).join('')}</nav>
  <div><h3>${entry.number}</h3><p>${esc(entry.delivery)}</p>
  ${entry.items.map(x=>`<div class="order-row"><div>${x.title} × ${x.qty}<small>${x.info}</small></div><strong>${money(x.value)}</strong></div>`).join('')}
  <div class="cart-total"><span>Итого</span><strong>${money(entry.total)}</strong></div>
  <label>Статус <select id="desk-status" data-index="${i}">${status.map((s,k)=>`<option value="${k}" ${entry.status===k?'selected':''}>${s}</option>`).join('')}</select></label>
  <p id="desk-feedback" role="status"></p><button class="primary" data-studio="brief">Обсудить мой интернет-магазин ↗</button></div></div></section>`);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.sector!==undefined&&sector!==Number(d.sector)){
   sector=Number(d.sector);
   document.querySelectorAll('[data-sector]').forEach((el,k)=>el.setAttribute('aria-pressed',k===sector));
   drawSample();
  }
  if(d.sampleopt!==undefined){choices[sector]=Number(d.sampleopt);updateOption()}
  if(d.exampleBrief!==undefined)brief(request());
  if(d.copyExample!==undefined){
   const link=linkForExample();
   const fallback=()=>show('Ссылка на пример',`<input type="text" readonly style="width:100%" value="${esc(link)}">`);
   if(!navigator.clipboard)fallback();
   else navigator.clipboard.writeText(link).then(()=>{b.textContent='Ссылка скопирована';setTimeout(()=>b.textContent='Скопировать ссылку ↗',2200)},fallback);
  }
  if(d.desk==='open')desk();
  if(d.orderIndex!==undefined){desk(Number(d.orderIndex));document.querySelector('[data-order-index][aria-pressed=true]').focus()}
  if(d.desk==='catalog'){close();goShop()}
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='ring-size')ring=e.target.value;
  if(e.target.id==='desk-status'){
   orders[Number(e.target.dataset.index)].status=Number(e.target.value);
   document.getElementById('desk-feedback').textContent='Статус обновлён в демопанели.';
  }
 });
}
