import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pointlessDeck} from '../dist/pointless.js';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';
const bank=JSON.parse(fs.readFileSync(new URL('../dist/data/birthday-pointless.json',import.meta.url)));
test('Characters and songs persist as successive Pointless rounds use more questions',()=>{
 let history=[];
 let seed=5;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<8;i++){
  const deck=pointlessDeck(bank,{pointlessRounds:6,pointlessHistory:history},rng);
  assert(deck.some(q=>q.theme==='sange')&&deck.some(q=>q.theme==='figurer'));
  assert(new Set(deck.map(q=>q.id)).size===6);
  assert(deck.filter(q=>/bogstav|titel|titlen|ord og år/.test(q.theme)).length<=1);
  for(const q of deck)history=[...history.filter(id=>id!==q.id),q.id];
 }
});
test('Safe typo recognition protects short film names and keeps numbered films distinct',()=>{
 const pixar=bank.find(q=>q.id==='disney-broad:pixar');
 const mix=bank.find(q=>q.id==='disney-broad:new2000');
 assert.equal(resolvePointlessAnswer(pixar,'Coko').answer?.text,'Coco');
 assert.equal(resolvePointlessAnswer(mix,'Mulan II').answer?.text,'Mulan 2');
 assert.equal(resolvePointlessAnswer(mix,'Mulan').status,'incorrect');
});
