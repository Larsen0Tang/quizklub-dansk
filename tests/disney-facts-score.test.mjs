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
test('Disney/Pixar points follow how well known a film is, not its release year',()=>{
  const points=new Map();
  for(const q of bank) for(const a of q.answers){
    assert.ok(Number.isInteger(a.score)&&a.score>=0&&a.score<=97);
    assert.equal(a.score,a.estimated_score);
    if(!/sange|figurer|stemmer/.test(q.theme))points.set(q.id+a.text,a.score);
  }
  // A better known film beats a lesser known one in every question that holds both.
  for(const q of bank){const s=t=>q.answers.find(a=>a.text===t)?.score;if(s('Toy Story')!==undefined&&s('Elementært')!==undefined)assert.ok(s('Toy Story')>s('Elementært'),q.id);}
});
test('Answers in a Disney or DreamWorks question practically never share a number',()=>{
  const dream=JSON.parse(fs.readFileSync(new URL('../dist/data/dreamworks-pointless.json',import.meta.url)));
  for(const q of [...bank,...dream]){
    const seen=new Map();for(const a of q.answers)seen.set(a.score,(seen.get(a.score)||0)+1);
    for(const [score,n] of seen)if(n>1)assert.ok(score<=3||(q.answers.length>=25&&score<=12),q.id+': '+n+' answers at '+score);
  }
  const princess=bank.find(q=>q.id==='disney-broad:princess'),pts=n=>princess.answers.find(a=>a.text===n).score;
  assert.ok(pts('Jasmin')>=pts('Merida')*2,'Jasmin is much better known than Merida');
  assert.ok(pts('Ariel')>pts('Pocahontas')&&pts('Askepot')>pts('Tiana'));
});

test('New film-knowledge cards offer several scarcity tiers',()=>{
 const ids=['figurer-nemo','figurer-ratatouille','sange-fire-klassikere','stemmer-fire-klassikere'];
 for(const id of ids){
  const q=bank.find(q=>q.factKey===id);
  assert(q, id);
  assert(new Set(q.answers.map(a=>a.score)).size>=3,id);
 }
});
