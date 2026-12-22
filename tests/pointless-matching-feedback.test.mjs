import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {expandPointlessPack} from '../dist/pointless-bank.js';
import {resolvePointlessAnswer as resolve} from '../dist/pointless-match.js';
import {matchPointlessAnswer} from '../dist/pointless.js';
import {withNumberCards} from './number-cards.mjs';

const json=name=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+name+'.json',import.meta.url)));
const sand=expandPointlessPack(withNumberCards(json('pointless-sand')));
const card=id=>sand.find(q=>q.id==='sand:'+id);
const scored=(id,text)=>matchPointlessAnswer(card(id),text);

test('General film aliases share identity without making another studio or sequel eligible',()=>{
 for(const [text,answer] of [['Rød','pixar:rødglødende'],['Turning Red','pixar:rødglødende'],['Toy Story II','pixar:toy-story-2'],['Toy Story III','pixar:toy-story-3'],['Toy Story','pixar:toy-story']]){
  assert.equal(scored('pixar_films',text).matchedId,answer,text);
 }
 for(const text of ['Toy Story VI','Mulan II','Moana'])assert.equal(scored('pixar_films',text).score,100,text);
 assert.equal(scored('disney_films','Mulan').matchedId,'disney:mulan');
 assert.equal(scored('disney_films','Mulan II').score,100);
 assert.equal(scored('disney_films','Finding Nemo').score,100);
 assert.equal(scored('disney_films','Wreck-It Ralph').matchedId,'disney:vilde-rolf');
});

test('Aliases identify the answer but do not grant eligibility via a translated initial',()=>{
 assert.equal(scored('country_start_s','Sweden').matchedId,'country:SWE');
 assert.equal(scored('country_start_s','Germany').score,100);
 assert.equal(scored('country_start_g','Germany').score,100);
});

test('Literal spelling beats lossy normalization but true alias collisions require review',()=>{
 for(const [input,letter] of [['å','å'],['ø','ø'],['æ','æ'],['a','a'],['o','o'],['aa','å'],['oe','ø'],['ae','æ']]){
  assert.equal(scored('danish_vowels',input).matchedId,'letter:'+letter,input);
 }
 assert.equal(scored('danish_vowels','the a').score,100);
 assert.equal(resolve(card('country_africa'),'Congo').status,'ambiguous');
 const distinct={answers:[{id:'one',text:'Rate'}],others:[{id:'two',text:'Råte'}]};
 assert.equal(resolve(distinct,'Rate').answer?.id,'one');
 assert.equal(resolve(distinct,'Råte').status,'incorrect');
});

test('Clearly known wrong, speculative multi-edit and numeric near misses are not rewarded',()=>{
 assert.notEqual(resolve(card('country_africa'),'Greenland').status,'matched');
 assert.equal(scored('fish_all','girafe').score,100);
 assert.equal(scored('fish_all','delfin').score,100);
 assert.equal(scored('number_primes_100','five').matchedId,'n:5');
 for(const text of ['eight','four','fiv','two or three','-five','-syv','−syv','7*'])assert.equal(scored('number_primes_100',text).score,100,text);
 assert.equal(scored('number_primes_100','twenty-three').matchedId,'n:23');
 assert.equal(scored('number_primes_100','syv').matchedId,'n:7');
 assert.equal(scored('numword_pre_fi','-24').score,100);
 assert.equal(scored('numword_pre_fi','24').matchedId,'n:24');
 assert.equal(scored('number_cubes','one thousand').matchedId,'n:1000');
 assert.equal(scored('country_africa','Gambai').matchedId,'country:GMB');
});

test('Language tags on exact verified aliases work without inferring translations',()=>{
 const q={answers:[{id:'single',text:'Titel',aliases_da:['Dansk navn'],aliases_en:['Known title']}],others:[{id:'other',text:'Other title'}]};
 for(const value of ['Dansk navn','Known title'])assert.equal(resolve(q,value).answer?.id,'single',value);
 assert.equal(resolve(q,'Different title').status,'unknown');
 assert.equal(resolve(q,'Other title').status,'incorrect');
});
