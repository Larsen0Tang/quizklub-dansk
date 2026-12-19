import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';
import {birthdayFilms} from '../dist/birthday-film-index.js';
const get=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const bank=get('../dist/data/birthday-pointless.json');
const catalog=get('../quiz-data/pointless-film-catalog.json');
const videos=get('../quiz-data/numbered-videos.json');
const facts=new Map(get('../quiz-data/pointless-featured-facts.json').map(f=>[f.id,f]));
const factAnswers=q=>{const f=facts.get(q.factKey);return f.filmTitles||f.answers.split(';').map(x=>x.split('~')[0]);};
const slug=q=>q.id.split(':').at(-1);
const sorted=xs=>[...xs].sort();
const princessNames=['Snehvide','Askepot','Aurora','Ariel','Belle','Jasmin','Pocahontas','Mulan','Tiana','Rapunzel','Merida','Vaiana','Raya'];
const princessMovies=['Snehvide og de syv små dværge','Askepot','Tornerose','Den lille havfrue','Skønheden og Udyret','Aladdin','Pocahontas','Mulan','Prinsessen og frøen','To på flugt','Modig','Vaiana','Raya og den sidste drage'];
function solve(prompt,film){
 const label=prompt.split('. Kun ')[1];
 if(label?.startsWith('Pixar')&&film.studio!=='Pixar'||label?.startsWith('Disney')&&film.studio!=='Disney Animation')return false;
 const years=[...prompt.matchAll(/\b(\d{4})/g)].map(m=>Number(m[1]));
 if(prompt.includes('før 2000')&&film.year>=2000)return false;
 if(prompt.includes('’erne')){
  if(!years.some(y=>film.year>=y&&film.year<y+10))return false;
 }else if(years.length===2&&(film.year<years[0]||film.year>years[1]))return false;
 if(prompt.includes('et lige år')&&film.year%2!==0||prompt.includes('et ulige år')&&film.year%2!==1)return false;
 if(!/danske titel/.test(prompt))return true;
 const words=film.title.toLowerCase().replaceAll('&',' og ').match(/[a-zæøå0-9]+(?:['’-][a-zæøå0-9]+)*/g);
 const letters=film.title.toUpperCase().replace(/[^A-ZÆØÅ]/g,'');
 const az='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
 const letterRange=prompt.match(/fra ([A-ZÆØÅ]) til ([A-ZÆØÅ])\./);
 if(letterRange){const edge=prompt.includes('sidste bogstav')?letters.at(-1):letters[0];return az.slice(az.indexOf(letterRange[1]),az.indexOf(letterRange[2])+1).includes(edge);}
 const lettersPair=prompt.match(/indeholder både ([A-ZÆØÅ]) og ([A-ZÆØÅ])/);
 if(lettersPair)return letters.includes(lettersPair[1])&&letters.includes(lettersPair[2]);
 const single=prompt.match(/indeholder bogstavet ([A-ZÆØÅ])/);
 if(single)return letters.includes(single[1]);
 const length=prompt.match(/mellem (\d+) og (\d+) bogstaver/);
 if(length)return letters.length>=Number(length[1])&&letters.length<=Number(length[2]);
 if(prompt.includes('en vokal')||prompt.includes('en konsonant')){
  const edge=prompt.includes('slutter')?letters.at(-1):letters[0];
  return 'AEIOUYÆØÅ'.includes(edge)===prompt.includes('en vokal');
 }
 const exact=prompt.match(/præcis (\d+) ord/);
 if(exact)return words.length===Number(exact[1]);
 const either=prompt.match(/har (\d+) eller (\d+) ord/);
 if(either)return [Number(either[1]),Number(either[2])].includes(words.length);
 const min=prompt.match(/mindst (\d+|to) ord/);
 if(min)return words.length>=(min[1]==='to'?2:Number(min[1]));
 if(prompt.includes('er ét ord'))return words.length===1;
 throw new Error('Rule not audited: '+prompt);
}
test('Every published answer set equals the independent reading of its visible question and official lists',()=>{
 assert(bank.length>=200);
 assert(!bank.some(q=>['ord og år','årstal'].includes(q.theme)));
 for(const q of bank){
  assert.equal(q.closedSet,true);
  const expected=q.factKey?factAnswers(q):slug(q)==='princess'?princessNames:slug(q)==='princess-film'?princessMovies:slug(q)==='videofilm'?videos.map(f=>f.title):[...catalog,...(q.includesNumberedVideos?videos:[])].filter(f=>solve(q.question,f)).map(f=>f.title);
  assert.deepEqual(sorted(q.answers.map(a=>a.text)),sorted(expected),q.question);
  assert.equal(q.answers.length,q.answer_count);
  for(const a of q.answers)assert(a.score>=0&&a.score<100&&a.aliases.every(x=>typeof x==='string'));
 }
});
test('Every eligible title and alias is accepted; catalog titles outside the facit are never treated as typos for a valid answer',()=>{
 for(const q of bank){
  for(const a of q.answers)for(const variant of [a.text,...a.aliases])assert.equal(resolvePointlessAnswer(q,variant).answer?.id,a.id,q.id+': '+variant);
  if(q.catalogUniverse!=='film')continue;
  const valid=new Set(q.answers.map(a=>a.text));
  for(const f of birthdayFilms.filter(f=>!valid.has(f.text))){
   for(const variant of [f.text,...f.aliases])assert.notEqual(resolvePointlessAnswer(q,variant).status,'matched',q.id+': '+variant);
  }
 }
});
test('Rød remains valid; Fantasia 2000 follows the studio catalog; the 2024 sequel cannot count',()=>{
 const pre=bank.find(q=>slug(q)==='pre2000'),after=bank.find(q=>slug(q)==='new2000');
 assert.equal(resolvePointlessAnswer(after,'Fantasia 2000').status,'matched');
 assert.equal(resolvePointlessAnswer(pre,'Fantasia 2000').status,'incorrect');
 assert.equal(resolvePointlessAnswer(after,'Rød').answer.text,'Rød');
 assert.equal(resolvePointlessAnswer(after,'Inside Out 2').status,'incorrect');
 assert.equal(resolvePointlessAnswer(bank.find(q=>slug(q)==='princess'),'Elsa').status,'unknown');
});

test('Danish clue uses Vaiana as V, although Moana still matches the same film',()=>{
 const v=bank.find(q=>slug(q)==='letters-Q'),m=bank.find(q=>slug(q)==='letters-G');
 const answer=resolvePointlessAnswer(v,'Vaiana').answer;
 assert.equal(answer?.text,'Vaiana');
 assert.equal(resolvePointlessAnswer(v,'Moana').answer?.id,answer.id);
 assert.equal(resolvePointlessAnswer(m,'Moana').status,'incorrect');
 assert.equal(resolvePointlessAnswer(bank.find(q=>slug(q)==='letters-A'),'Frozen').answer?.text,'Frost');
});

test('Mulan II and Mulan 2 are the same sequel, independent of the original Mulan',()=>{
 const first=bank.find(q=>slug(q)==='pre2000'),after=bank.find(q=>slug(q)==='new2000');
 assert.equal(resolvePointlessAnswer(after,'Mulan 2').answer?.text,'Mulan 2');
 assert.equal(resolvePointlessAnswer(after,'Mulan II').answer?.text,'Mulan 2');
 assert.equal(resolvePointlessAnswer(after,'Mulan').status,'incorrect');
 assert.equal(resolvePointlessAnswer(first,'Mulan 2').status,'incorrect');
 assert.equal(resolvePointlessAnswer(first,'Mulan').answer?.text,'Mulan');
});

test('Danish movie songs and characters are playable; soundtrack rules exclude other films',()=>{
 const frost=bank.find(q=>q.factKey==='sange-frost'),vaiana=bank.find(q=>q.factKey==='sange-vaiana-encanto');
 assert.equal(resolvePointlessAnswer(frost,'Lad det ske').answer?.text,'Lad det ske');
 assert.notEqual(resolvePointlessAnswer(vaiana,'Lad det ske').status,'matched');
 assert.equal(resolvePointlessAnswer(vaiana,'Vi snakker ikke om Bruno').answer?.text,'Vi taler ikke om Bruno');
 assert.equal(resolvePointlessAnswer(bank.find(q=>q.factKey==='figurer-woody-riley'),'Glæde').answer?.text,'Glæde');
});

test('Manual title checks use the Danish catalog names and preserve short spellings',()=>{
 const pre=bank.find(q=>q.id==='disney-broad:pre2000');
 const newer=bank.find(q=>q.id==='disney-broad:new2000');
 assert.equal(resolvePointlessAnswer(pre,'Pocahontas 2: Rejsen til England').answer?.text,'Pocahontas 2: Rejsen til England');
 assert.equal(resolvePointlessAnswer(pre,'Pocahontas II').answer?.text,'Pocahontas 2: Rejsen til England');
 assert.equal(resolvePointlessAnswer(newer,'Peter Plys').answer?.text,'Peter Plys: Nye eventyr i Hundredemeterskoven');
 assert.equal(resolvePointlessAnswer(newer,'Nye eventyr i Hundredemeterskoven').answer?.text,'Peter Plys: Nye eventyr i Hundredemeterskoven');
 assert.equal(resolvePointlessAnswer(newer,'Lilo og Stitch 2').answer?.text,'Lilo & Stitch 2');
 assert.match(pre.question,/Disney Animation eller Pixar.*D23/);
 assert.notEqual(resolvePointlessAnswer(pre,'Jafars tilbagekomst').status,'matched');
});
