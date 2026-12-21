import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pointlessDeck,matchPointlessAnswer} from '../dist/pointless.js';

const bank=slug=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+slug+'.json',import.meta.url)));
const disney=bank('birthday-pointless'), dreamworks=bank('dreamworks-pointless');
const formula=q=>/bogstav|titel|årtier|årstal|udgivelsesår|filmår|klassikere|nyere film/.test(q.theme);

test('usual animation games offer character and song rounds in both studios without formulaic prompts',()=>{
 for(let seed=1;seed<=20;seed++){
  let n=seed;
  const rng=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
  const cards=pointlessDeck([...disney,...dreamworks],{pack:'pointless-animation',pointlessRounds:6},rng);
  for(const category of ['Disney/Pixar','DreamWorks']){
   const group=cards.filter(q=>(q.category==='DreamWorks')===(category==='DreamWorks'));
   assert.equal(group.length,3,category);
   assert(group.some(q=>q.theme==='figurer'),category);
   assert(group.some(q=>q.theme==='sange'),category);
   assert(group.every(q=>!formula(q)),category);
  }
  assert(pointlessDeck(disney,{pointlessRounds:12},rng).filter(formula).length<=1);
  assert(pointlessDeck(dreamworks,{pointlessRounds:12},rng).filter(formula).length<=1);
 }
});

test('Vaiana, Moana and Encanto get the same calibrated points on a shared question',()=>{
 const cards=disney.filter(q=>q.answers.some(a=>a.text==='Vaiana')&&q.answers.some(a=>a.text==='Encanto'));
 assert(cards.length>0);
 for(const q of cards){
  for(const a of ['Vaiana','Moana','Encanto']){
   const answer=matchPointlessAnswer(q,a);
   assert.equal(answer.status,'matched',q.id+': '+a);
   assert.equal(answer.score,82,q.id+': '+a);
  }
 }
});

test('standard Pointless starts with facts rather than sampling spelling prompts by volume',async()=>{
 const {expandPointlessPack}=await import('../dist/pointless-bank.js');
 const cards=expandPointlessPack(bank('pointless-sand'));
 const deck=pointlessDeck(cards,{pointlessRounds:12},()=>0.42);
 assert.equal(deck.length,12);
 assert(deck.filter(q=>q.name_based).length<=2);
 assert(new Set(deck.map(q=>q.category)).size>=6);
});

test('ambiguous legacy Disney title-spelling cards are quarantined and Pixar shows the official Danish title',async()=>{
 const {expandPointlessPack}=await import('../dist/pointless-bank.js');
 const cards=expandPointlessPack(bank('pointless-sand'));
 const quarantine=cards.filter(q=>q.needsReview);
 assert(quarantine.length>0);
 assert(cards.filter(q=>q.name_based&&/^sand:disney_/.test(q.id)).every(q=>q.needsReview));
 assert(quarantine.every(q=>q.name_based&&q.category==='Film og tv'));
 assert.throws(()=>pointlessDeck(quarantine,{pointlessRounds:1}),/ikke nok/);
 const pixar=cards.find(q=>q.id==='sand:pixar_films');
 for(const name of ['Rød','Turning Red']) assert.equal(matchPointlessAnswer(pixar,name).canonical,'Rød');
 const standard=cards.find(q=>q.id==='sand:disney_films');
 for(const name of ['Vaiana','Moana','Encanto']) assert.equal(matchPointlessAnswer(standard,name).score,60);
});
