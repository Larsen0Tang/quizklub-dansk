import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makePointless,pointlessSubmit,pointlessStartTurn,pointlessTick,POINTLESS_ZERO_BONUS} from '../dist/pointless.js';

test('Every Disney/Pixar and DreamWorks facit name and alias scores as authored after submit and reveal',()=>{
 for(const file of ['birthday-pointless.json','dreamworks-pointless.json']){
  const cards=JSON.parse(fs.readFileSync(new URL('../dist/data/'+file,import.meta.url)));
  for(const q of cards)for(const answer of q.answers)for(const typed of new Set([answer.text,...(answer.aliases||[])])){
   const message=q.id+' / '+typed;
   const s=makePointless({players:['Test'],questions:[q],pointlessRounds:1});
   assert(pointlessStartTurn(s,0),message);
   assert(pointlessSubmit(s,typed,1),message);
   assert.equal(s.phase,'pointless-reveal',message);
   assert(pointlessTick(s,s.revealDeadline),message);
   const expected=answer.estimated_score??answer.score;
   assert.equal(s.answers[0].matchedId,answer.id,message);
   assert.equal(s.answers[0].score,expected,message);
   assert.equal(s.players[0].rawScore,expected,message);
   assert.equal(s.players[0].score,expected-(expected===0?POINTLESS_ZERO_BONUS:0),message);
  }
 }
});
