import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {expandPointlessPack} from '../dist/pointless-bank.js';
import {reviewedQuestion} from '../dist/question-review.js';
import {pointlessDeck,makePointless,pointlessStartTurn,pointlessSubmit,pointlessTick} from '../dist/pointless.js';
import {pointlessView,pointlessFallMs} from '../dist/pointless-view.js';

const bank=expandPointlessPack(JSON.parse(fs.readFileSync(new URL('../dist/data/pointless-sand.json',import.meta.url),'utf8'))).map(reviewedQuestion).filter(q=>!q.needsReview);
const hand=q=>!q.family.includes(':');

test('fun closed party questions are in the bank with complete answer lists',()=>{
 const fun=bank.filter(q=>q.id.startsWith('sand:fun_'));
 assert(fun.length>=20,'expected the new party questions, got '+fun.length);
 const olsen=fun.find(q=>q.id==='sand:fun_olsen');assert.equal(olsen.answers.length,14);
 const simpson=fun.find(q=>q.id==='sand:fun_simpson');assert.deepEqual(simpson.answers.map(a=>a.text).sort(),['Bart','Homer','Lisa','Maggie','Marge']);
});

test('a standard game mixes in hand-made questions instead of only letter puzzles',()=>{
 for(let seed=1;seed<=8;seed++){
  let x=seed;const rng=()=>(x=(x*16807)%2147483647)/2147483647;
  const deck=pointlessDeck(bank,{pointlessRounds:10},rng);
  assert(deck.filter(hand).length>=6,'seed '+seed+': only '+deck.filter(hand).length+' hand-made questions');
  assert.equal(new Set(deck.map(q=>q.family)).size,deck.length);
 }
});

test('the sand is the stage: the question floats over it and the buddy reacts when it lands',()=>{
 const q=bank.find(q=>q.id==='sand:fun_rainbow');
 const s=makePointless({players:['Rød','Blå'],questions:[q],pointlessRounds:1});
 let html=pointlessView(s);
 assert.match(html,/class="pl-stage phase-handoff/);
 assert(html.indexOf('pl-overlay')<html.indexOf('sand-pit'),'question card sits on top of the pit');
 pointlessStartTurn(s,0);html=pointlessView(s);
 assert.match(html,/pl-overlay[\s\S]*id="pointless-form"[\s\S]*sand-pit/);
 pointlessSubmit(s,'indigo',0);pointlessTick(s,s.revealDeadline);
 html=pointlessView(s);
 assert.match(html,/sand-buddy nerves-\d landing react-/);
 assert.match(html,/pl-face pl-fall[\s\S]*pl-face pl-land/);
 assert.match(html,/class="pl-bubble"/);
 assert.equal(pointlessFallMs(40),0,'the fall is over when the points land; it is not played twice');
 assert(pointlessFallMs(-50)>0,'a zero launches the buddy back up');
});
