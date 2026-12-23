import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makePointless, pointlessStartTurn, pointlessSubmit, pointlessTick } from '../dist/pointless.js';

import {expandPointlessPack} from '../dist/pointless-bank.js';
const load = name => JSON.parse(fs.readFileSync(new URL('../dist/data/'+name+'.json',import.meta.url)));
const disney = load('birthday-pointless'), dreamworks = load('dreamworks-pointless');
const characters = ['disney-characters','dreamworks-characters'].map(n=>expandPointlessPack(load(n)));
const packs = load('manifest').packs;
function play(bank,id,answer){
 const q=bank.find(x=>x.id===id);
 assert(q,id);
 const game=makePointless({players:['Hold'],questions:[q]});
 assert(pointlessStartTurn(game,0));
 assert(pointlessSubmit(game,answer,1));
 assert(pointlessTick(game,game.revealDeadline));
 assert.equal(game.phase,'pointless-feedback');
 return [game.answers[0].canonical,game.answers[0].score,game.players[0].score];
}
test('A small catalog-trivia reserve cannot outnumber song and character cards',()=>{
 assert([...disney,...characters[0]].filter(q=>['sange','figurer','figurtræk'].includes(q.theme)).length>(disney.length+characters[0].length)*.8);
 assert(disney.filter(q=>q.id.startsWith('disney-pool-')).length<=10);
 assert(packs.find(p=>p.id==='pointless-animation').count===disney.length+dreamworks.length+characters.flat().length);
});
test('Official alternate soundtrack, character and remake boundaries survive the full game score path',()=>{
 const pref='disney-broad:';
 assert.deepEqual(play(disney,pref+'sange-vaiana-2','Beyond (Reprise)'),play(disney,pref+'sange-vaiana-2','Det fjerne sted'));
 assert.equal(play(disney,pref+'sange-vaiana-2','How Far I’ll Go')[1],100);
 assert.match(disney.find(q=>q.id===pref+'sange-loever-aladdin').question,/enten .*Aladdin eller .*Løvernes konge/);
 assert.equal(play(disney,pref+'sange-loever-aladdin','Arabiens Nat')[0],'Arabiens nat');
 assert.equal(play(disney,pref+'sange-loever-aladdin','En verden af liv')[0],'En verden af liv');
 assert.equal(play(disney,pref+'sange-loever-aladdin','The Morning Report')[0],'Dagens rapport');
 assert.equal(play(disney,pref+'sange-loever-aladdin','Speechless')[1],100);
 assert.equal(play(disney,pref+'figurer-foelelser-inderst-inde-2','Embarrassment')[0],'Flove');
 assert.equal(play(disney,pref+'figurer-foelelser-inderst-inde-2','Nostalgia')[1],100);
 assert.equal(play(disney,pref+'figurer-syv-dvaerge','Grumpy')[0],'Gnavpot');
 assert.equal(play(characters[1],'sand:dwchar_puss','Kitty Softpaws')[0],'Kitty Fløjlspote');
 assert.equal(play(characters[1],'sand:dwchar_puss','Barry B. Benson')[1],100);
 assert.equal(play(characters[1],'sand:dwchar_wildrobot','Brightbill')[0],'Blanknæb');
 assert.equal(play(characters[1],'sand:dwchar_wildrobot','Toothless')[1],100);
});
