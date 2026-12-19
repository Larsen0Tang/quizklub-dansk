import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expandPointlessPack } from '../dist/pointless-bank.js';
import { resolvePointlessAnswer } from '../dist/pointless-match.js';

const pack=JSON.parse(fs.readFileSync(new URL('../dist/data/pointless-sand.json',import.meta.url)));
const cards=expandPointlessPack(pack);
const result=(id,text)=>resolvePointlessAnswer(cards.find(q=>q.id==='sand:'+id),text);
test('country letter cards use the Danish display name, not unrelated spellings of aliases',()=>{
 assert.equal(result('country_start_s','Eswatini').status,'incorrect');
 assert.equal(result('country_start_s','Swaziland').status,'incorrect');
 assert.equal(result('country_start_n','Nederlandene').status,'matched');
 assert.equal(result('country_start_n','Holland').answer?.text,'Nederlandene');
 assert.equal(result('country_start_e','Emiraterne').status,'incorrect');
 assert.equal(result('country_start_d','Emiraterne').answer?.text,'De Forenede Arabiske Emirater');
 assert.ok(cards.find(q=>q.id==='sand:country_start_n').scope.includes('landets danske navn i facit'));
 for(const q of cards) assert.ok(q.answers.length>=2,q.id);
});
test('England does not count as a sovereign country except in expressly scoped football cards',()=>{
 assert.equal(result('country_europe','England').status,'incorrect');
 assert.equal(result('country_europe','UK').answer?.text,'Storbritannien');
 assert.equal(result('country_europe','Det Forenede Kongerige').answer?.text,'Storbritannien');
 assert.equal(result('football_wc_winners','England').answer?.text,'Storbritannien');
 assert.equal(result('country_wc_host','England').answer?.text,'Storbritannien');
});

test('Accented letters count as letters when calculating the length of a country name',()=>{
 const fixture={
  format:'pointless-sand-3',universes:{country:[{id:'country:STP',text:'São Tomé og Príncipe',aliases:[]}]},
  categories:['Lande'],scopes:['Det er stavningen af det danske navn, der tæller.'],
  questions:[{i:'country_len_17',f:'country',u:'country',c:0,q:'Nævn et land med 17 bogstaver i navnet.',s:0,n:1,d:4,a:[0,14]}]
 };
 assert.equal(expandPointlessPack(fixture)[0].answers[0].id,'country:STP');
});
