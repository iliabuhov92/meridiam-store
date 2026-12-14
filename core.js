import {PRODUCTS,COLORS,colorsFor} from './products.js?v=20261214-v11';
export const findProduct=id=>PRODUCTS.find(p=>p.id===id);
export const money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n)+' ₽';
export const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const keyOf=x=>[x.id,x.variant,x.color].join(':');
export function resolve(x){
 const p=findProduct(x?.id),v=p?.variants.find(v=>v.id===x.variant),c=colorsFor(p).find(c=>c.id===x.color);
 return p&&v&&c?{...x,product:p,config:v,finish:c,price:v.price,key:keyOf(x)}:null;
}
export function cleanCart(raw){
 if(!Array.isArray(raw))return [];
 const merged=new Map();
 for(const x of raw.slice(0,100)){
  if(!resolve(x)||!Number.isInteger(x.qty)||x.qty<1)continue;
  const row={id:x.id,variant:x.variant,color:x.color,qty:Math.min(99,x.qty)},key=keyOf(row);
  if(merged.has(key))merged.get(key).qty=Math.min(99,merged.get(key).qty+row.qty);else merged.set(key,row);
 }
 return [...merged.values()];
}
export const total=rows=>cleanCart(rows).reduce((n,x)=>n+resolve(x).price*x.qty,0);
export function addItem(rows,item,qty=1){return cleanCart([...rows,{...item,qty}]);}
export function cleanComparison(raw){
 const out=[];
 for(const x of Array.isArray(raw)?raw:[]){
  if(!resolve(x)||out.length>=3||out.some(y=>keyOf(y)===keyOf(x))||(out.length&&out[0].id!==x.id))continue;
  out.push({id:x.id,variant:x.variant,color:x.color});
 }
 return out;
}
export function toggleComparison(rows,item){
 if(!resolve(item))return {rows,error:'Выбери конфигурацию товара.'};
 if(rows.some(x=>keyOf(x)===keyOf(item)))return {rows:rows.filter(x=>keyOf(x)!==keyOf(item))};
 if(rows.length&&rows[0].id!==item.id)return {rows,error:'Сравнение уже содержит другой тип устройства. Очисти его, чтобы начать новое.'};
 if(rows.length>=3)return {rows,error:'Можно сравнить до трёх конфигураций.'};
 return {rows:[...rows,{...item}]};
}
export function filterProducts({category='all',query='',budget=Infinity,sort='default'}={}){
 const q=query.trim().toLocaleLowerCase('ru');
 const list=PRODUCTS.filter(p=>(category==='all'||p.id===category)&&`${p.name} ${p.category}`.toLocaleLowerCase('ru').includes(q)&&p.variants[0].price<=budget);
 return sort==='low'?list.sort((a,b)=>a.variants[0].price-b.variants[0].price):sort==='high'?list.sort((a,b)=>b.variants[0].price-a.variants[0].price):list;
}
export function loadState(storage){
 try{const raw=JSON.parse(storage.getItem('meridiam-demo-v1')||'{}');return {cart:cleanCart(raw.cart),favorites:[...new Set(Array.isArray(raw.favorites)?raw.favorites:[])].filter(findProduct),comparison:cleanComparison(raw.comparison)};}
 catch{return {cart:[],favorites:[],comparison:[]};}
}
