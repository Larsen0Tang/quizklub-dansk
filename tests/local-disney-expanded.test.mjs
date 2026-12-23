import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {matchPointlessAnswer,pointlessDeck} from '../dist/pointless.js';
import {expandPointlessPack} from '../dist/pointless-bank.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+f,import.meta.url)));
const all=[...read('birthday-pointless.json'),...expandPointlessPack(read('disney-characters.json'))];
const bank=JSON.parse(fs.readFileSync(new URL('../dist/data/birthday-pointless.json',import.meta.url)));
test('Disney Pointless: curated bounded, labeled answer sets, all aliases resolve',()=>{
 const disney=bank.filter(x=>x.category==='Disney');
 assert(disney.length>=20);assert(all.length>=150);
 assert.equal(new Set(disney.map(q=>q.answers.map(a=>a.text).sort().join('|'))).size,disney.length);
 for(const q of disney){
  assert(q.studioLabel&&q.answers.length>=(q.factKey?6:10)&&q.closedSet);
  for(const a of q.answers)for(const v of [a.text,...a.aliases])assert.equal(matchPointlessAnswer(q,v).matchedId,a.id,q.id+': '+v);
 }
});
test('Opening varies and a round mixes films, traits and a little of the rest, not repeated title puzzles',()=>{
 const disney=all;const starts=new Set();
 for(let seed=1;seed<34;seed++){
  let s=seed;
  const rng=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
  const deck=pointlessDeck(disney,{pointlessRounds:12,pointlessLevel:'alle'},rng);
  starts.add(deck[0].id);assert.equal(new Set(deck.map(q=>q.id)).size,12);assert(deck.some(q=>q.theme==='figurtræk'));assert(deck.some(q=>q.theme==='figurer'));assert(deck.filter(q=>/bogstav|titel|titlen|ord og år/.test(q.theme)).length<=2);
 }
 assert(starts.size>=10);
});
