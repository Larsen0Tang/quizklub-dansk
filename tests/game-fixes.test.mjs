import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeGame,advance,submit,tick,pause,resume,buildDeck} from '../dist/engine.js';
import {QUICK_QUESTIONS} from '../dist/quick-questions.js';
import {makeQuizmaster,quizmasterAdvance,quizmasterInput,quizmasterBuzz,quizmasterTick,quizmasterAccusations,HOST_TRICKS} from '../dist/quizmaster.js';
import {hostView} from '../dist/host-view.js';
import {TOUR_REGIONS,tourGenerated,tourMatches} from '../dist/tour-challenges.js';
import {TOUR_FLAGS,TOUR_PROVERBS} from '../dist/tour-topic-data.js';
import {makeTour,tourDeck,tourInput,tourAdvance,tourAvailable,tourQuestion} from '../dist/tour.js';
import {tourView} from '../dist/tour-view.js';
import {tourVisual} from '../dist/tour-visuals.js';
const players=['A','B','C','D'];
function trick(type,count=4){const s=makeQuizmaster({players:players.slice(0,count),questions:QUICK_QUESTIONS,seed:4,questionSeconds:0});s.plans[0]=[type,'arithmetic'];quizmasterAdvance(s,0);for(let i=0;i<count;i++)quizmasterInput(s,i,s.original.answer,10);quizmasterTick(s,s.nextEventAt);return s;}
test('Every trick has a precise selectable accusation that wins for all player counts',()=>{
 const words={wording:/instruktionen/,swap:/byttede plads/,arithmetic:/Slutsummen/,double:/dobbeltbonus/,fee:/gebyr/};
 for(const type of Object.keys(HOST_TRICKS))for(const count of [1,2,3,4]){
  const s=trick(type,count),key=HOST_TRICKS[type].accusation;assert.equal(s.plan.length,1);assert.match(quizmasterAccusations(s)[key],words[type]);
  for(let i=0;i<count;i++)quizmasterBuzz(s,i,s.event.startedAt+100);quizmasterTick(s,s.objectionDeadline);
  const labels=[...s.accusationLabels];for(let i=0;i<count;i++)quizmasterInput(s,i,key,s.accuseDeadline-1000);
  assert(s.lastRuling.success,type);assert.equal(s.lastRuling.expectedLabel,labels[key]);assert.equal(s.evidence,1);assert.equal(s.bonus,count*100);
  quizmasterAdvance(s,s.transitionDeadline);quizmasterTick(s,s.auditDeadline);assert.equal(s.phase,'reveal');assert.equal(s.result.caught.length,1);assert.equal(s.result.missed.length,0);
 }
});
test('A correct cooperative accusation survives a tied or opposing vote and unanswered teammates',()=>{
 for(const choices of [[1,1,0,0],[1,0,0,0],[1]]){
  const s=trick('swap');for(let i=0;i<4;i++)quizmasterBuzz(s,i,s.event.startedAt+10);quizmasterTick(s,s.objectionDeadline);
  choices.forEach((c,i)=>quizmasterInput(s,i,c,s.accuseDeadline-1000));quizmasterTick(s,s.accuseDeadline);
  assert(s.lastRuling.success);assert.equal(s.bonus,400);assert.equal(s.penalties,0);
 }
});
test('Question and option tricks never also steal money or change each other',()=>{
 for(const type of ['wording','swap']){const s=trick(type);assert.equal(s.claimedAward,s.earned);assert.equal(s.claimedTotal,s.bankBefore+s.earned);assert.equal(s.liveFee,0);if(type==='wording')assert.deepEqual(s.liveOptions,s.original.options);else assert.equal(s.liveQuestion,s.original.question);quizmasterTick(s,s.event.deadline);quizmasterTick(s,s.auditDeadline);assert.equal(s.result.stolen,0);}
});
test('Fallback instruction changes match the wording accusation, and late protests explain the deadline',()=>{
 const s=trick('wording');assert.equal(s.liveInstruction,'Vælg et forkert svar.');quizmasterTick(s,s.event.deadline);quizmasterBuzz(s,0,s.auditDeadline-1);quizmasterTick(s,s.objectionDeadline);quizmasterInput(s,0,0,s.accuseDeadline-1);assert.equal(s.lastRuling.reason,'late');assert.match(hostView(s),/efter reaktionsfristen/);
});
test('Saved old plans are reduced to one trick and cannot start a second after the first',()=>{
 const s=trick('swap');s.version=2;s.plan=['swap','arithmetic'];s.plans=s.plans.map(()=>['swap','fee']);quizmasterTick(s,s.event.deadline);assert(s.plans.every(p=>p.length<=1));quizmasterTick(s,s.auditDeadline);assert.equal(s.phase,'reveal');assert.deepEqual(s.result.missed,['swap']);
});
test('Potato receives a fresh fuse on every pass, including solo, but never after expiry',()=>{
 for(const count of [1,4]){const s=makeGame({game:'potato',players:players.slice(0,count),questions:QUICK_QUESTIONS});advance(s,0);assert.equal(s.fuse,15);submit(s,0,QUICK_QUESTIONS[0].answer,14999);assert.equal(s.remaining,15000);assert.equal(s.deadline,29999);pause(s,20000);resume(s,100000);assert.equal(s.remaining,9999);tick(s,109999);assert.equal(s.phase,'reveal');assert.equal(s.passes,1);}
});
test('The potato bank contains short easy questions in seven everyday categories',()=>{
 assert.equal(QUICK_QUESTIONS.length,120);assert.equal(new Set(QUICK_QUESTIONS.map(q=>q.category)).size,7);for(const q of QUICK_QUESTIONS){assert.equal(q.difficulty,1);assert(q.question.length<130);assert.equal(new Set(q.options).size,4);assert(q.answer>=0&&q.answer<4);}
});
test('An exhausted easy deck requests the full-bank retry instead of starting with no question',()=>{
 assert.throws(()=>buildDeck([],{game:'potato'}));assert.equal(buildDeck(QUICK_QUESTIONS,{game:'potato'}).length,120);
});
const bank=['general','disney','personal'].flatMap(id=>JSON.parse(fs.readFileSync(new URL('../dist/data/'+id+'.json',import.meta.url))));
test('The real World Tour deck guarantees every category, with matching questions and working paging',()=>{
 const deck=tourDeck(bank,{players:4},()=>.42);assert(deck.length<400);assert.equal(TOUR_REGIONS.length,15);
 for(const r of TOUR_REGIONS){const s=makeTour({players,questions:deck,seed:8});assert(tourAvailable(s,r.id),r.id);tourAdvance(s);const index=TOUR_REGIONS.indexOf(r);while(s.page!==Math.floor(index/3))tourInput(s,0,3);assert(tourInput(s,0,index%3));assert.equal(s.region,r.id);if(r.categories)assert(tourMatches(tourQuestion(s),r.id));assert(!tourView(s).includes('undefined'));}
 const s=makeTour({players,questions:deck});tourAdvance(s);for(let i=0;i<5;i++){assert.equal(s.page,i);const html=tourView(s);assert(html.includes((i+1)+'/5'));assert(!html.includes('undefined'));tourInput(s,0,3);}assert.equal(s.page,0);
});
test('Flag challenges have unique countries, never leak the answer in their graphic, and avoid repeats',()=>{
 const s=makeTour({players,questions:[],seed:81}),used=new Set();for(let i=0;i<24;i++){const q=tourGenerated(s,'flags');assert.equal(new Set(q.options).size,4);assert(!used.has(q.visual.id));used.add(q.visual.id);assert.equal(q.options[q.answer],TOUR_FLAGS.find(f=>f.id===q.visual.id).label);const html=tourVisual(q,'answer');assert(html.includes('<svg'));assert(!html.includes(q.options[q.answer]));}assert.equal(used.size,24);
});
test('All 40 proverb challenges are selectable, distinct and valid',()=>{
 const s=makeTour({players,questions:[],seed:9}),used=new Set();for(let i=0;i<40;i++){const q=tourGenerated(s,'proverbs');assert(!used.has(q.id));used.add(q.id);assert.equal(new Set(q.options).size,4);assert.equal(q.category,'Ordsprog');assert(TOUR_PROVERBS.some(x=>x.id===q.id));}assert.equal(used.size,40);
});
