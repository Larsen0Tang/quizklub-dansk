import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {categoryView} from '../dist/category-view.js';
import {CATEGORY_STORAGE_KEY,filterQuestions,loadCategories,saveCategories,sessionCategoriesAllowed,toggleCategory} from '../dist/categories.js';
import {pointlessDeck} from '../dist/pointless.js';

import {expandPointlessPack} from '../dist/pointless-bank.js';
const read=name=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+name+'.json',import.meta.url)));
const disney=[...read('birthday-pointless'),...expandPointlessPack(read('disney-characters'))],dream=[...read('dreamworks-pointless'),...expandPointlessPack(read('dreamworks-characters'))],manifest=read('manifest');
const all=[...disney,...dream], opts={pack:'pointless-animation',pointlessRounds:11};
const isDream=q=>q.category==='DreamWorks';

test('category buttons persist independently and both respect pop culture',()=>{
 let data={};const storage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};
 assert.match(categoryView([],manifest), /data-category="dreamworks" aria-pressed="true"/);
 const off=toggleCategory([], 'dreamworks');
 saveCategories(storage,off);assert.equal(data[CATEGORY_STORAGE_KEY],'["dreamworks"]');
 assert.deepEqual(loadCategories(storage),off);
 assert.match(categoryView(off,manifest), /data-category="dreamworks" aria-pressed="false"/);
 assert.deepEqual(filterQuestions(all,off),disney);
 assert.deepEqual(filterQuestions(all,['disney']),dream);
 assert.deepEqual(filterQuestions(all,['popculture']),[]);
 assert.equal(sessionCategoriesAllowed({game:'pointless',questions:[dream[0]]},off),false);
 assert.equal(sessionCategoriesAllowed({game:'pointless',questions:[disney[0]]},off),true);
 assert.equal(sessionCategoriesAllowed({game:'pointless',questions:[disney[0]]},['disney']),false);
});
test('mixed game alternates when both studios are enabled and uses the one remaining when filtered',()=>{
 for(const r of [.22,.72]){
  const mixed=pointlessDeck(all,opts,()=>r);
  assert.equal(mixed.length,11);assert.deepEqual(mixed.map(isDream),Array.from({length:11},(_,i)=>(i%2===0)===(r<.5)));
 }
 for(const off of ['dreamworks','disney']){
  const deck=pointlessDeck(filterQuestions(all,[off]),opts,()=>.42);
  assert.equal(deck.length,11);assert(deck.every(q=>isDream(q)===(off==='disney')));
 }
 assert.throws(()=>pointlessDeck(filterQuestions(all,['dreamworks','disney']),opts),/ikke nok Pointless-spørgsmål/);
});

test('Turning off music removes new soundtrack questions in both studio packs',()=>{
 const musical=all.filter(q=>['sange','filmmusik','stemmer'].includes(q.theme));
 assert(musical.some(isDream)&&musical.some(q=>!isDream(q)));
 assert.deepEqual(filterQuestions(musical,['music']),[]);
});
