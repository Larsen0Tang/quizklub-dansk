import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';
const bank=JSON.parse(fs.readFileSync(new URL('../dist/data/birthday-pointless.json',import.meta.url)));
test('short sequel names resolve to the intended film, not the original or the wrong number',()=>{
  const q=bank.find(q=>q.id==='disney-broad:videofilm');
  const get=(q,name)=>resolvePointlessAnswer(q,name).answer?.text;
  assert.equal(get(q,'Kvik på eventyr i London'),'101 dalmatinere 2: Kvik på eventyr i London');
  assert.equal(get(q,'Cinderella III'),'Askepot 3: Den magiske tryllestav');
  assert.equal(get(q,'Cinderella II'),'Askepot 2: Drømmen bliver til virkelighed');
  assert.equal(get(q,'Cinderella'),undefined);
  assert.equal(get(q,'Askepot'),undefined);
  assert.equal(get(q,'Askepot 4'),undefined);
  assert.equal(get(q,'101 dalmatinere'),undefined);
});
test('Frost reprise and original share one answer ID',()=>{
  const q=bank.find(q=>q.id==='disney-broad:sange-frost');
  const original=resolvePointlessAnswer(q,'Rensdyr er bedre end mennesker').answer?.id;
  assert.ok(original);
  assert.equal(resolvePointlessAnswer(q,'Rensdyr er bedre end mennesker (forts.)').answer?.id,original);
});
test('Disney/Pixar editor tiers are stable across questions and are not release-year ranks',()=>{
  const points=new Map();
  for(const q of bank) for(const a of q.answers){
    assert.ok([18,37,61,82].includes(a.score));
    if(points.has(a.text))assert.equal(a.score,points.get(a.text),a.text);
    points.set(a.text,a.score);
  }
  assert.equal(points.get('Elementært'),points.get('Sjæl'));
  assert.ok(points.get('Toy Story')>points.get('Elementært'));
});

test('New film-knowledge cards offer several scarcity tiers',()=>{
 const ids=['figurer-nemo','figurer-ratatouille','sange-fire-klassikere','stemmer-fire-klassikere'];
 for(const id of ids){
  const q=bank.find(q=>q.factKey===id);
  assert(q, id);
  assert(new Set(q.answers.map(a=>a.score)).size>=3,id);
 }
});
