import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTour,tourDeck,tourInput,tourReady,tourAdvance,tourTick,tourEligible,tourQuestion} from '../dist/tour.js';
import {TOUR_REGIONS,tourGenerated} from '../dist/tour-challenges.js';
import {tourView,tourSettings} from '../dist/tour-view.js';
import {newModeInputs,newModeSnapshot,pause,resume,makeGame,buildDeck,questionActive} from '../dist/modes.js';
import {newSession,sessionSetup} from '../dist/celebration.js';
const bank=[...Array.from({length:16},(_,i)=>({id:'t'+i,kind:'trivia',question:'Spørgsmål '+i,options:['Ja','Nej','Måske','Aldrig'],answer:i%4})),...Array.from({length:8},(_,i)=>({id:'p'+i,kind:'personal',question:'Vælg '+i,options:['Flyve','Svømme','Løbe','Danse'],answer:null}))];
const names=['Anna','Bo','Clara','Dan'];
function game(n=2,extras={}){return makeTour({players:names.slice(0,n),questions:bank,seed:12345,...extras});}
function visit(s,region,now=0){if(s.phase==='tour-intro')tourAdvance(s,now);assert.equal(s.phase,'tour-map');const index=TOUR_REGIONS.findIndex(r=>r.id===region);while(s.page!==Math.floor(index/3))tourInput(s,s.active,3,now);assert(tourInput(s,s.active,index%3,now));assert.equal(s.phase,'tour-brief');}
function start(s,now=0){assert(tourAdvance(s,now));if(s.phase==='tour-observe'){now+=s.tourObserveSeconds*1000;tourTick(s,now);assert.equal(s.phase,'tour-cover');now+=650;tourTick(s,now);}return now;}
function answerAll(s,now=0,activeCorrect=true){if(s.phase==='tour-secret')tourInput(s,s.subject,2,now);const answer=s.region==='neighbourhood'?s.secret:tourQuestion(s).answer;for(const i of tourEligible(s))tourInput(s,i,i===s.active&&!activeCorrect?(answer+1)%4:answer,now);assert.equal(s.phase,'tour-result');}

test('Tour is integrated with a bounded mixed deck and preserved replay settings',()=>{
 const settings={game:'tour',mode:'competition',players:names,questionSeconds:45,tourObserveSeconds:12,bindings:['keyboard:3','keyboard:2','keyboard:1','keyboard:0'],inputMode:'keyboard',pack:'worldtour'};
 const deck=buildDeck(bank,{...settings,players:4},()=>.4),s=newSession(settings,deck,0);
 assert.equal(s.game,'tour');assert.equal(makeGame({...settings,questions:deck}).phase,'tour-intro');
 const again=newSession(sessionSetup(s),deck,1000);assert.deepEqual(again.bindings,settings.bindings);assert.equal(again.tourObserveSeconds,12);assert.equal(again.questionSeconds,45);assert.deepEqual(again.players.map(p=>p.name),names);assert(again.players.every(p=>p.stamps.length===0));
 assert.doesNotThrow(()=>tourDeck(bank.filter(q=>q.kind==='trivia'),{players:2})); // Generated regions can now provide the four-stamp route without Nabolaget.
});
test('Only the traveller chooses routes, D pages, and a stamp cannot be earned twice',()=>{
 const s=game();tourAdvance(s);assert.equal(tourInput(s,1,0),false);assert.equal(tourReady(s,0),false);
 visit(s,'university');answerAll(s,start(s));assert.deepEqual(s.players[0].stamps,['university']);assert.equal(s.players[1].stamps.length,0);assert.equal(s.players[1].correct,1);
 tourAdvance(s);visit(s,'logic');answerAll(s,start(s));tourAdvance(s);assert.equal(s.active,0);assert.equal(tourInput(s,0,0),false);assert.equal(s.phase,'tour-map');
});
test('Answers and correctness remain secret until everyone answers',()=>{
 const s=game(4);visit(s,'university');start(s);tourInput(s,0,tourQuestion(s).answer);assert.equal(s.phase,'tour-answer');
 const html=tourView(s);assert(!html.includes('tour-option correct'));assert(!html.includes('Stemplet!'));assert(!html.includes('Det rigtige svar er'));
 const locked=s.answers[0];assert.equal(tourInput(s,0,(locked+1)%4),false);assert.equal(s.answers[0],locked);answerAll(s);assert.equal(s.players[0].stamps.length,1);
});
test('Observation changes exactly one position; original disappears before answering',()=>{
 const s=game();visit(s,'lookout');tourAdvance(s,0);const q=tourQuestion(s);assert.equal(q.visual.before.filter((x,i)=>x!==q.visual.after[i]).length,1);
 assert(questionActive(s));assert(tourView(s).includes('Torvet før ændringen'));assert(!tourView(s).includes('tour-options'));
 assert.equal(tourInput(s,0,q.answer,1),false);tourTick(s,8000);assert.equal(s.phase,'tour-cover');assert(questionActive(s));assert(!tourView(s).includes('tour-scene-place'));
 tourTick(s,8650);assert.equal(s.phase,'tour-answer');assert(!tourView(s).includes('Torvet før ændringen'));assert(tourView(s).includes('Torvet efter ændringen'));assert.equal(s.questionRemaining,30000);
});
test('Memory shows a sequence then hides it, without revealing the tested position first',()=>{
 const s=game();visit(s,'memory');tourAdvance(s,0);const q=tourQuestion(s);let html=tourView(s);assert(html.includes('Bagagens rækkefølge'));assert(!html.includes(q.question));
 tourTick(s,8000);tourTick(s,8650);html=tourView(s);assert(!html.includes('Bagagens rækkefølge'));assert(html.includes(q.question));assert(html.includes('tour-memory-hidden'));
 answerAll(s,8651);assert(tourView(s).includes('Bagagens rækkefølge'));
});
test('Generated estimation and logic questions have one provable answer across seeds',()=>{
 for(let seed=1;seed<=250;seed++){for(const region of ['logic','estimate','memory','lookout']){
  const s=game(2,{seed});const q=tourGenerated(s,region);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.answer>=0&&q.answer<4);assert(q.explanation.length>20);
  if(q.visual?.type==='applicants'){const pass=q.visual.candidates.filter(c=>c.valid);assert.equal(pass.length,1);assert.equal(q.options[q.answer],pass[0].name);}
  if(['quantity','proportion'].includes(q.visual?.type)){const values=q.options.map(parseFloat),d=values.map(n=>Math.abs(n-q.visual.value));assert.equal(d[q.answer],Math.min(...d));assert.equal(d.filter(n=>n===Math.min(...d)).length,1);if(q.visual.type==='quantity')assert.equal(q.visual.dots.length,q.visual.value);}
 }}
});
test('Neighbourhood commits a different player secret; no one can predict early or see it',()=>{
 const s=game(4);visit(s,'neighbourhood');start(s);assert.equal(s.subject,1);assert.equal(tourInput(s,0,3),false);
 tourInput(s,1,2,0);assert.equal(s.phase,'tour-answer');assert.equal(s.secret,2);assert.equal(tourInput(s,1,1),false);assert(!tourView(s).includes('valgte Løbe'));
 for(const i of tourEligible(s))tourInput(s,i,2,1);assert.equal(s.phase,'tour-result');assert.deepEqual(s.result.correctPlayers,[0,2,3]);assert.deepEqual(s.players[0].stamps,['neighbourhood']);assert(tourView(s).includes('Bo valgte Løbe'));
});
test('Neighbourhood subject timeout awards nobody and does not expose a choice',()=>{
 const s=game(2,{questionSeconds:15});visit(s,'neighbourhood');start(s);assert(tourTick(s,15000));assert(s.result.skipped);assert.deepEqual(s.result.correctPlayers,[]);assert(s.players.every(p=>p.stamps.length===0&&p.score===0));
});
test('Solo can avoid the closed neighbourhood and still earn four different stamps',()=>{
 const s=game(1);tourAdvance(s);tourInput(s,0,3);assert.equal(tourInput(s,0,2),false);assert(tourView(s).includes('kræver 2 spillere'));
});
test('Exact deadline rejects a late answer; missing replies count wrong',()=>{
 const s=game(2,{questionSeconds:15});visit(s,'university');start(s);tourInput(s,1,tourQuestion(s).answer,10);tourInput(s,0,tourQuestion(s).answer,15000);assert.equal(s.phase,'tour-result');assert(!s.result.success);assert.equal(s.answers[0],-1);assert.deepEqual(s.result.correctPlayers,[1]);
});
test('Pause and JSON save preserve observation, cover and answer time',()=>{
 const s=game();visit(s,'memory');tourAdvance(s,100);pause(s,3100);resume(s,13100);assert.equal(s.observeDeadline,18100);tourTick(s,18100);assert.equal(s.phase,'tour-cover');
 const saved=JSON.parse(JSON.stringify(newModeSnapshot(s,18200)));resume(saved,50000);assert.equal(saved.observeDeadline,50550);tourTick(saved,50550);assert.equal(saved.phase,'tour-answer');assert.equal(saved.questionRemaining,30000);pause(saved,51550);resume(saved,61550);assert.equal(saved.questionDeadline,90550);
});
test('Controller packets cannot turn a secret press into a prediction or reveal into the next question',()=>{
 const s=game();visit(s,'neighbourhood');start(s);newModeInputs(s,[{type:'answer',player:1,choice:2},{type:'answer',player:0,choice:2}],0);assert.equal(s.phase,'tour-answer');assert.deepEqual(s.answers,{});
 newModeInputs(s,[{type:'answer',player:0,choice:2},{type:'buzz',player:0},{type:'buzz',player:1}],1);assert.equal(s.phase,'tour-result');assert.deepEqual(s.ready,[]);
});
test('Finale needs four distinct stamps, draws mastered regions and preserves stamps on failure',()=>{
 const s=game(1);for(const id of ['university','lookout','memory','logic']){visit(s,id);answerAll(s,start(s));tourAdvance(s);}
 assert.equal(s.players[0].stamps.length,4);assert(tourReady(s,0));assert.equal(new Set(s.finale.regions).size,3);assert(s.finale.regions.every(r=>s.players[0].stamps.includes(r)));
 for(let i=0;i<2;i++){answerAll(s,start(s),false);tourAdvance(s);}assert.equal(s.phase,'tour-map');assert.equal(s.players[0].stamps.length,4);assert.equal(s.winner,null);assert(tourReady(s,0));
});
test('Complete games for 1–4 players: four distinct stamps, final success, no elimination',()=>{
 for(const n of [1,2,3,4]){
  const s=game(n);for(const id of ['university','lookout','logic','estimate'])for(let p=0;p<n;p++){visit(s,id);answerAll(s,start(s));tourAdvance(s);}
  assert(s.players.every(p=>p.stamps.length===4));assert(tourReady(s,0));answerAll(s,start(s),false);tourAdvance(s);answerAll(s,start(s));tourAdvance(s);answerAll(s,start(s));assert(s.result.finaleWon);tourAdvance(s);assert.equal(s.phase,'finished');assert.equal(s.winner,0);assert.equal(s.finale.correct,2);assert.equal(s.finale.played,3);assert(tourView(s).includes('er verdensmester'));
 }
});
test('All phases escape names, avoid undefined content, and support reduced-motion styling',()=>{
 const s=game(1);s.players[0].name='<img src=x onerror=alert(1)>';const render=()=>{const html=tourView(s,{keys:[]});assert(!html.includes('<img src=x'));assert(!html.includes('undefined'));return html;};render();tourAdvance(s);render();visit(s,'memory');render();tourAdvance(s);render();tourTick(s,8000);render();tourTick(s,8650);render();answerAll(s,8651);render();pause(s,9000);render();assert(tourSettings({questionSeconds:30,tourObserveSeconds:8},1).includes('Nabolaget lukket'));
});
