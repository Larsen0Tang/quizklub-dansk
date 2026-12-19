import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expandPointlessPack } from '../dist/pointless-bank.js';
import { resolvePointlessAnswer } from '../dist/pointless-match.js';
const pack=JSON.parse(fs.readFileSync(new URL('../dist/data/pointless-sand.json',import.meta.url)));
const cards=expandPointlessPack(pack);
const result=(id,text)=>resolvePointlessAnswer(cards.find(q=>q.id==='sand:'+id),text);
test('overseas France borders include Netherlands, but not Caribbean countries generally',()=>{
 for(const a of ['Nederlandene','Holland','Brasilien','Surinam']) assert.equal(result('country_border_fra',a).status,'matched',a);
 assert.equal(result('country_border_fra','Jamaica').status,'incorrect');
});
test('Myanmar’s alternate name is not a second word of a country name',()=>{
 for(const a of ['Myanmar','Burma','Myanmar (Burma)']) assert.equal(result('country_words',a).status,'incorrect',a);
 assert.equal(result('country_asia','Burma').answer?.text,'Myanmar');
 assert.equal(result('country_words','Costa Rica').status,'matched');
});
