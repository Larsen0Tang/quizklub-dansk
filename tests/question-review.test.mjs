import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {reviewedQuestion,QUESTION_REVIEW} from '../dist/question-review.js';
const bank=JSON.parse(fs.readFileSync(new URL('../dist/data/general.json',import.meta.url)));
test('The review preserves originals and IDs while quarantining unusable prompts in play',()=>{
 const raw=bank.find(q=>q.id==='GENERAL-676');
 assert.equal(raw.needsReview,false);
 const q=reviewedQuestion(raw);
 assert.equal(q.id,raw.id);
 assert.equal(q.needsReview,true);
 assert.match(q.reviewNotes.at(-1),/beskrivelse eller billede/);
 assert.equal(raw.needsReview,false);
 const affected=bank.filter(q=>QUESTION_REVIEW[q.id]).map(reviewedQuestion);
 assert.equal(affected.length,20);
 assert.equal(affected.filter(q=>q.needsReview).length,10);
});
test('Repaired answer and alternatives match their new sourced question',()=>{
 const raw=bank.find(q=>q.id==='GENERAL-33997');
 const q=reviewedQuestion(raw);
 assert.match(q.question,/nummer seks/);
 assert.equal(q.options[q.answer],'Saturn');
 assert.match(q.sourceUrl,/science\.nasa\.gov/);
 assert.equal(new Set(q.options).size,4);
});
