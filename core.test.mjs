import assert from 'node:assert/strict';
import {total,cleanCart,addItem,cleanComparison,toggleComparison,filterProducts,loadState,resolve} from './core.js';
let passed=0;const test=(name,fn)=>{fn();passed++;console.log('PASS',name);};
const phone={id:'phone',variant:'256',color:'silver'},phone512={...phone,variant:'512'},book={id:'book',variant:'16-512',color:'graphite'},buds={id:'buds',variant:'standard',color:'silver'};
test('Explicit configuration prices',()=>{assert.equal(resolve(phone).price,64990);assert.equal(resolve(phone512).price,79990);assert.equal(resolve(book).price,109990);});
test('Basket uses catalog price, ignoring stored price',()=>assert.equal(total([{...phone,qty:2,price:1}]),129980));
test('Bundle total',()=>assert.equal(total([{...phone512,qty:1},{...buds,qty:1}]),94980));
test('Reject missing products, configurations and colors',()=>assert.deepEqual(cleanCart([{...phone,id:'old-apple',qty:1},{...phone,variant:'unknown',qty:1},{...phone,color:'red',qty:1}]),[]));
test('Reject invalid quantities',()=>assert.deepEqual(cleanCart([0,-1,NaN,1.5,'2',null].map(qty=>({...phone,qty}))),[]));
test('Clamp quantity and merge duplicate rows',()=>assert.deepEqual(cleanCart([{...phone,qty:95},{...phone,qty:20}]),[{...phone,qty:99}]));
test('Different variants remain separate',()=>assert.equal(addItem(addItem([],phone),phone512).length,2));
test('Repeated add increments quantity',()=>assert.equal(addItem(addItem([],phone),phone)[0].qty,2));
test('Comparison rejects different categories',()=>assert.ok(toggleComparison([phone],book).error));
test('Comparison allows same-model variants',()=>assert.equal(toggleComparison([phone],phone512).rows.length,2));
test('Comparison toggles existing item',()=>assert.equal(toggleComparison([phone],phone).rows.length,0));
test('Comparison limit',()=>assert.ok(toggleComparison([phone,phone512,{...phone,color:'graphite'}],{...phone512,color:'graphite'}).error));
test('Restore comparison cleans duplicates and category',()=>assert.deepEqual(cleanComparison([phone,phone,book,phone512]),[phone,phone512]));
test('Russian category search',()=>assert.equal(filterProducts({query:' НОУТБУК '})[0].id,'book'));
test('Budget empty state',()=>assert.equal(filterProducts({budget:1000}).length,0));
test('Price ordering',()=>assert.deepEqual(filterProducts({sort:'low'}).map(p=>p.id),['buds','phone','book']));
test('Broken storage',()=>assert.deepEqual(loadState({getItem:()=>'{broken'}),{cart:[],favorites:[],comparison:[]}));
test('Unavailable storage',()=>assert.deepEqual(loadState({getItem:()=>{throw Error();}}),{cart:[],favorites:[],comparison:[]}));
test('Corrupt stored collections',()=>assert.deepEqual(loadState({getItem:()=>JSON.stringify({cart:'bad',favorites:['phone','phone','old'],comparison:[phone,book]})}),{cart:[],favorites:['phone'],comparison:[phone]}));


test('Buds white finish preserves legacy saved configuration',()=>{assert.equal(resolve(buds).finish.name,'Белый');assert.equal(resolve(phone).finish.name,'Серебристый');assert.equal(cleanCart([{...buds,qty:1}])[0].color,'silver');});

console.log(`${passed} core tests passed`);
