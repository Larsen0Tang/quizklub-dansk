import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makePointless,pointlessAdvance,pointlessDeck,pointlessStartTurn,pointlessSubmit,pointlessTick} from '../dist/pointless.js';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';
import {pointlessSetup} from '../dist/pointless-view.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+f,import.meta.url)));
const dreamworks=get('dreamworks-pointless.json'),disney=get('birthday-pointless.json'),manifest=get('manifest.json');
test('Both new packs are registered and merge without duplicate ids; all DreamWorks facit variants resolve',()=>{
 const single=manifest.packs.find(p=>p.id==='dreamworks-pointless'),both=manifest.packs.find(p=>p.id==='pointless-animation');
 assert.equal(single.count,dreamworks.length);
 assert.equal(both.count,disney.length+dreamworks.length);
 assert.equal(new Set([...disney,...dreamworks].map(q=>q.id)).size,both.count);
 for(const q of dreamworks){
  assert(q.sourceUrls.length&&q.closedSet&&q.broad&&q.answer_count===q.answers.length);
  for(const a of q.answers)for(const variant of [a.text,...a.aliases])assert.equal(resolvePointlessAnswer(q,variant).answer?.id,a.id,`${q.id}: ${variant}`);
 }
 const view=pointlessSetup({count:1,names:['Hold'],form:{},selectedPack:'dreamworks-pointless',pack:single});
 assert(view.includes('dreamworks-pointless" selected')&&view.includes('Disney/Pixar + DreamWorks'));
});
test('Combined mode alternates studios fairly; DreamWorks-only keeps both popular topic types',()=>{
 const deck=pointlessDeck(dreamworks,{pointlessRounds:12},()=>0.42);
 assert.equal(deck.length,12);
 assert(deck.every(q=>q.category==='DreamWorks')&&deck.some(q=>q.theme==='sange')&&deck.some(q=>q.theme==='figurer'));
 for(const rounds of [4,6,8,10,12]){
  const both=pointlessDeck([...disney,...dreamworks],{pointlessRounds:rounds,pack:'pointless-animation'},()=>0.42);
  assert.equal(both.length,rounds);
  assert.equal(both.filter(q=>q.category==='DreamWorks').length,rounds/2);
  assert(both.every((q,i)=>i===0||((q.category==='DreamWorks')!==(both[i-1].category==='DreamWorks'))));
 }
});

test('Official Danish titles and known alternate names share one answer',()=>{
 const shrek=dreamworks.find(q=>q.id==='dreamworks:shrek-movies');
 const canonical=resolvePointlessAnswer(shrek,'Den bestøvlede kat og ønskestjernen').answer;
 assert.equal(canonical?.text,'Den bestøvlede kat og ønskestjernen');
 assert.equal(resolvePointlessAnswer(shrek,'Puss in Boots: The Last Wish').answer?.id,canonical.id);
 assert.notEqual(resolvePointlessAnswer(shrek,'Den bestøvlede kat').answer?.id,canonical.id);
});

test('Printed reprise and album-version titles count as the same song, not new answers',()=>{
 const variants=[
  ['shrek-songs',"I'm a Believer","I'm a Believer (Reprise)"],
  ['trolls-world-tour-songs','Just Sing','Just Sing (Trolls World Tour)'],
  ['trolls-band-songs','Better Place','Better Place (from Trolls Band Together)'],
  ['trolls-band-songs','Better Place','Better Place (Family Harmony)'],
  ['trolls-band-songs','Better Place','Better Place (Reunion)'],
  ['egypt-album','I Will Get There','I Will Get There (A Cappella)'],
 ];
 for(const [id,title,variant] of variants){
  const q=dreamworks.find(x=>x.id==='dreamworks:'+id);
  const a=resolvePointlessAnswer(q,title).answer;
  assert.equal(a?.text,title);
  assert.equal(resolvePointlessAnswer(q,variant).answer?.id,a.id,variant);
 }
 assert.notEqual(resolvePointlessAnswer(dreamworks.find(q=>q.id==='dreamworks:shrek-songs'),"True Love's First Kiss").status,'matched');
});

test('The Danish distributor title for Bad Guys 2 and its short form identify one film',()=>{
 const q=dreamworks.find(x=>x.id==='dreamworks:family-duologies');
 const a=resolvePointlessAnswer(q,'Bad Guys 2: De er super barske').answer;
 assert.equal(a?.text,'Bad Guys 2: De er super barske');
 assert.equal(resolvePointlessAnswer(q,'Bad Guys 2').answer?.id,a.id);
 assert.notEqual(resolvePointlessAnswer(q,'Bad Guys').answer?.id,a.id);
});

test('Rekrut, Menig and Private are the same Madagascar penguin with one score',()=>{
 const q=dreamworks.find(x=>x.id==='dreamworks:madagascar-animals');
 assert.equal(q.answers.length,8);
 for(const text of ['Rekrut','Menig','Private','pingvin']){
  const s=makePointless({players:['Hold'],questions:[q]});
  assert(pointlessStartTurn(s,0));
  assert(pointlessSubmit(s,text,1));
  assert(pointlessTick(s,s.revealDeadline));
  const answer=s.answers[0];
  if(text==='pingvin'){
   assert.equal(answer.matchedId,null);
   assert.equal(s.players[0].score,100);
  }else{
   assert.equal(answer.matchedId,'dreamworks:madagascar-animals:8');
   assert.equal(answer.canonical,'Menig');
   assert.equal(s.players[0].score,q.answers.find(a=>a.text==='Menig').score);
  }
 }
 const s=makePointless({players:['Hold 1','Hold 2'],questions:[q]});
 assert(pointlessStartTurn(s,0) && pointlessSubmit(s,'Rekrut',1));
 assert(pointlessTick(s,s.revealDeadline));
 pointlessAdvance(s);
 assert(pointlessStartTurn(s,s.revealDeadline+1));
 assert.equal(pointlessSubmit(s,'Private',s.revealDeadline+2),false);
 assert.match(s.error,/allerede brugt/);
});
