import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expandPointlessPack } from '../dist/pointless-bank.js';
import { resolvePointlessAnswer } from '../dist/pointless-match.js';
import { matchPointlessAnswer } from '../dist/pointless.js';
import { withNumberCards } from './number-cards.mjs';

const pack=JSON.parse(fs.readFileSync(new URL('../dist/data/pointless-sand.json',import.meta.url)));
const cards=expandPointlessPack(withNumberCards(pack));
const result=(id,text)=>resolvePointlessAnswer(cards.find(q=>q.id==='sand:'+id),text);

test('Pointless number cards do not turn signs, fractions, formulas or decimals into other answers',()=>{
 const primes=cards.find(q=>q.id==='sand:number_primes_100');
 assert.equal(matchPointlessAnswer(primes,'-7').score,100);
 for(const a of ['-7','−7','2+3','2 3','2.3','2,3','3,1']) assert.notEqual(result('number_primes_100',a).status,'matched',a);
 assert.notEqual(result('number_3_table','3/6').status,'matched');
 assert.equal(result('number_primes_100','23').answer?.text,'23');
 assert.equal(result('number_primes_100','syv').answer?.text,'7');
 assert.equal(result('number_primes_100','+07').answer?.text,'7');
 assert.equal(result('number_primes_100','15').status,'incorrect');
 assert.equal(result('number_cubes','1.000').answer?.text,'1000');
 assert.equal(result('number_cubes','1 000').answer?.text,'1000');
 assert.notEqual(result('number_cubes','1,000').status,'matched');
});
