import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {expandPointlessPack} from '../dist/pointless-bank.js';
import {matchPointlessAnswer,pointlessDeck} from '../dist/pointless.js';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+f+'.json',import.meta.url)));
const disney=expandPointlessPack(read('disney-characters')),dream=expandPointlessPack(read('dreamworks-characters')),story=expandPointlessPack(read('story-characters'));
const card=id=>[...disney,...dream,...story].find(q=>q.id==='sand:'+id);
const right=(id,...names)=>{for(const n of names)assert(['matched','ambiguous'].includes(resolvePointlessAnswer(card(id),n).status),id+': '+n);};
const wrong=(id,...names)=>{for(const n of names)assert.equal(matchPointlessAnswer(card(id),n).score,100,id+': '+n);};

test('Every film gets its own »Nævn en figur fra …«, and there are many questions across the films',()=>{
 for(const film of ['frozen','aladdin','lionking','moana','encanto','stitch','snow','cinderella','toystory','nemo','cars','insideout','coco','luca','walle'])assert.match(card('film_'+film).question,/^Nævn en figur fra /);
 assert(disney.filter(q=>q.theme==='figurer').length>=70);
 assert(disney.filter(q=>q.theme==='figurtræk').length>=60);
 for(const q of [...disney,...dream,...story]){
  assert(q.answers.length>=9,q.id);assert(Math.max(...q.answers.map(a=>a.score))>=(q.theme==='figurer'?70:25),q.id);
  assert.equal(new Set(q.answers.map(a=>a.id)).size,q.answers.length,q.id);
 }
});
test('Film questions take Danish and English names, big and small parts, and nobody from other films',()=>{
 right('film_frozen','Elsa','Anna','Olaf','Kristoffer','Kristoff','Sven','Marshmallow','Bruni');wrong('film_frozen','Simba','Rapunzel','Buzz Lightyear');
 right('film_aladdin','Aladdin','Jasmin','Jasmine','Jafar','Jago','Iago','Abu','Genie','Ånden','Rajah');wrong('film_aladdin','Mulan','Hercules');
 assert(matchPointlessAnswer(card('film_frozen'),'Elsa').score>matchPointlessAnswer(card('film_frozen'),'Marshmallow').score);
 right('dwchar_shrek','Æsel','Donkey','Fiona');right('story_hp','Hermione','Dumbledore','Hedvig');right('story_simpsons','Milhouse','Hr. Burns');
});
test('Trait questions: blue eyes, royalty, magic and the rest',()=>{
 right('trait_blue-eyes','Elsa','Ariel','Buzz Lightyear','Askepot');wrong('trait_blue-eyes','Mulan','Simba');
 right('trait_royal','Simba','Elsa','Ariel','Prins John','Vaiana');wrong('trait_royal','Woody','Gaston','Olaf');
 right('trait_magic','Elsa','Genie','Ursula','Maui');wrong('trait_magic','Woody','Nemo','Gaston');
 right('trait_dog','Pluto','Dug','Pongo','Bolt','Lady');wrong('trait_dog','Simba','Marie');
 right('trait_princess','Mulan','Vaiana','Snehvide','Elsa');wrong('trait_princess','Ursula','Megara');
});
test('A name shared by several characters is never a wrong answer when one of them fits',()=>{
 for(const q of [...disney,...dream,...story])for(const a of q.answers.slice(0,40)){const r=resolvePointlessAnswer(q,a.text.replace(/ \([^)]*\)$/,''));assert(['matched','ambiguous'].includes(r.status),q.id+': '+a.text);}
});
test('Twenty-five Disney games in a row: always new questions, never the same opening set',()=>{
 let seed=11;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const bank=[...read('birthday-pointless'),...disney],used=[],seen=new Set();
 for(let g=0;g<25;g++)for(const q of pointlessDeck(bank,{pack:'birthday-pointless',pointlessRounds:6,pointlessHistory:used},rng)){assert(!seen.has(q.id),'game '+(g+1)+': '+q.question);seen.add(q.id);used.push(q.id);}
 const first={};for(let i=0;i<300;i++)for(const q of pointlessDeck(bank,{pack:'birthday-pointless',pointlessRounds:6},rng))first[q.id]=(first[q.id]||0)+1;
 assert(Math.max(...Object.values(first))/300<.3,'no question dominates new games');
});
