import test from 'node:test';
import assert from 'node:assert/strict';
import {makeQuizmaster,quizmasterInput,quizmasterBuzz,quizmasterAdvance,quizmasterTick,quizmasterPersona,quizmasterAccusations,HOST_TRICKS} from '../dist/quizmaster.js';
import {pause,resume,newModeSnapshot,newModeInputs,questionActive} from '../dist/modes.js';
import {newSession,sessionSetup} from '../dist/celebration.js';
import {newModeView} from '../dist/mode-views.js';
import {hostView} from '../dist/host-view.js';
import {quizmasterArt} from '../dist/mode-art.js';
const names=['Anna','Bo','Clara','Dan'];
const questions=Array.from({length:15},(_,i)=>({id:'show'+i,question:'Hvilket dyr er det mindste?',options:['Mus','Hund','Hest','Elefant'],answer:0}));
function show(plan=['swap'],count=4){const s=makeQuizmaster({players:names.slice(0,count),questions,quizmasterRounds:8,questionSeconds:20,seed:42});s.plans[0]=plan;quizmasterAdvance(s,0);return s;}
function arm(s,all=false){quizmasterInput(s,0,0,100);if(all||['arithmetic','double'].includes(s.plan[0]))for(let i=1;i<s.players.length;i++)quizmasterInput(s,i,0,100);const at=s.nextEventAt;assert(Number.isFinite(at));quizmasterTick(s,at);return at;}
function catchTrick(s,count=s.players.length){const at=s.event.startedAt;for(let i=0;i<count;i++)quizmasterBuzz(s,i,at+50+i*10);const deadline=s.event.deadline;quizmasterTick(s,deadline);assert.equal(s.phase,'accuse');for(let i=0;i<count;i++)quizmasterInput(s,i,HOST_TRICKS[s.event.type].accusation,deadline+10);return deadline+10;}

test('A trick quietly changes the live card after one answer; original, persona and sound cue do not change',()=>{
 const s=show();quizmasterInput(s,0,0,100);const original=JSON.stringify(s.original),persona=quizmasterPersona(s),cue=s.showCue;
 quizmasterTick(s,s.nextEventAt);assert.equal(s.phase,'answer');assert.equal(s.event.type,'swap');assert.deepEqual(s.liveMap,[1,0,2,3]);assert.equal(JSON.stringify(s.original),original);assert.deepEqual(quizmasterPersona(s),persona);assert.equal(s.showCue,cue);
 const html=hostView(s);assert(!html.includes('data-mode-clock="objection"'));assert(!html.includes('Alle på <em>buzzerne'));assert(!html.includes('Tid til at slutte'));
 for(let i=1;i<4;i++)quizmasterInput(s,i,s.liveMap.indexOf(0),s.event.startedAt+10);assert(s.players.every((_,i)=>s.answers[i]===0));
});
test('First protest keeps the question and its timer live, and other players can still answer',()=>{
 const s=show(),at=arm(s),end=s.event.deadline,questionEnd=s.questionDeadline;
 quizmasterBuzz(s,0,at+200);assert.equal(s.phase,'answer');assert.equal(s.questionDeadline,questionEnd);assert.equal(s.objectionDeadline,end);
 quizmasterInput(s,1,s.liveMap.indexOf(0),at+400);assert.equal(s.answers[1],0);assert.deepEqual(s.accusations,{});assert.equal(s.phase,'answer');assert(hostView(s).includes(s.liveQuestion));
 quizmasterTick(s,end-1);assert.equal(s.phase,'answer');quizmasterTick(s,end);assert.equal(s.phase,'accuse');
});
test('Every teammate shares the original event deadline; the first buzz never starts a new window',()=>{
 const s=show(),at=arm(s),end=s.event.deadline;quizmasterBuzz(s,0,end-200);quizmasterBuzz(s,1,end-1);
 assert.equal(s.objectionDeadline,end);assert.equal(quizmasterBuzz(s,2,end),false);assert.deepEqual(s.objections,[0,1]);assert.equal(s.phase,'accuse');
 for(const p of s.objections)quizmasterInput(s,p,1,end+20);assert.equal(s.bonus,200);assert.equal(s.evidence,1);
});
test('Four timely buzzes award four bonuses, one evidence point, and a rising cheater meter',()=>{
 const s=show();arm(s);catchTrick(s);assert.equal(s.phase,'ruling');assert.equal(s.bonus,400);assert.equal(s.evidence,1);assert.equal(quizmasterPersona(s).pressure,25);assert.equal(quizmasterPersona(s).mood,'shocked');assert.equal(s.showCueType,'caught');assert(hostView(s).includes('SVINDELMÅLER'));
 const transition=s.transitionDeadline;quizmasterTick(s,transition);assert.equal(s.phase,'answer');assert.deepEqual(s.objections,[]);assert(questionActive(s));
});
test('A mixed USB packet can finish quiz answers and retain all simultaneous protests',()=>{
 const s=show();arm(s);const at=s.event.startedAt+20;
 const events=[{player:0,type:'buzz'},{player:1,type:'answer',choice:1},{player:1,type:'buzz'},{player:2,type:'answer',choice:1},{player:2,type:'buzz'},{player:3,type:'answer',choice:1},{player:3,type:'buzz'}];
 newModeInputs(s,events,at);assert.deepEqual(s.objections,[0,1,2,3]);assert.equal(s.phase,'audit');assert.deepEqual(s.accusations,{});assert(Object.values(s.answers).every(a=>a===0));
});
test('A colour arriving as the catch window ends cannot become an accidental accusation',()=>{
 const s=show();arm(s);quizmasterBuzz(s,0,s.event.startedAt+20);newModeInputs(s,[{player:0,type:'answer',choice:1}],s.event.deadline);assert.equal(s.phase,'accuse');assert.deepEqual(s.accusations,{});
});
test('A completely missed trick expires in the background, and a late buzz cannot catch it',()=>{
 const s=show();arm(s);const end=s.event.deadline;quizmasterTick(s,end);assert.equal(s.phase,'answer');assert.deepEqual(s.missed,['swap']);assert.equal(s.evidence,0);quizmasterBuzz(s,0,end+1);assert.equal(s.objectionValid,false);
});
test('Wrong and false accusations are costly, never raise the meter, and cannot be spammed',()=>{
 for(const plan of [[],['swap']]){const s=show(plan);if(plan.length)arm(s);const at=s.event?.startedAt||0;quizmasterBuzz(s,0,at+100);quizmasterTick(s,s.objectionDeadline);quizmasterInput(s,0,2,s.accuseDeadline-5000);assert.equal(s.phase,'ruling');assert.equal(s.penalties,100);assert.equal(s.evidence,0);assert.equal(quizmasterPersona(s).pressure,0);assert.equal(quizmasterPersona(s).mood,'laughing');quizmasterTick(s,s.transitionDeadline);if(!plan.length)assert.equal(quizmasterBuzz(s,0,s.questionDeadline-1000),false);}
});
test('A false protest cannot turn valid if a scheduled trick would have happened meanwhile',()=>{
 const s=show();quizmasterInput(s,0,0,100);quizmasterBuzz(s,0,200);quizmasterTick(s,s.objectionDeadline);assert.equal(s.event,null);assert.equal(s.objectionValid,false);quizmasterInput(s,0,1,s.accuseDeadline-4000);assert.equal(s.evidence,0);quizmasterTick(s,s.transitionDeadline);assert(Number.isFinite(s.nextEventAt));
});
test('Payout tricks wait for all answers; arithmetic is provable even with no winnings',()=>{
 const s=show(['arithmetic']);quizmasterInput(s,0,1,100);quizmasterTick(s,1500);assert.equal(s.event,null);for(let i=1;i<4;i++)quizmasterInput(s,i,1,1500);quizmasterTick(s,s.nextEventAt);assert.equal(s.phase,'audit');assert.equal(s.claimedTotal,-100);assert.notEqual(Math.max(0,s.bankBefore+s.claimedAward),s.claimedTotal);
});
test('Zero-earned double bonus creates no invisible trick and never queues a second event',()=>{
 const s=show(['double','arithmetic']);for(let i=0;i<4;i++)quizmasterInput(s,i,1,100);const at=s.nextEventAt;quizmasterTick(s,at);assert.equal(s.event,null);assert.equal(s.eventIndex,1);quizmasterTick(s,s.auditDeadline);assert.equal(s.phase,'reveal');assert.equal(s.event,null);assert.deepEqual(s.result.missed,[]);
});
test('Non-arithmetic tricks preserve internally consistent visible sums',()=>{
 for(const kind of ['swap','wording','fee','double']){const s=show([kind]);s.bankBefore=1000;arm(s,true);assert.equal(s.claimedTotal,Math.max(0,s.bankBefore+s.claimedAward));}
});
test('Question expiry during a pending protest goes to accounting without losing timely buzzes',()=>{
 const s=show();const at=arm(s);s.questionDeadline=at+100;quizmasterBuzz(s,0,at+20);quizmasterTick(s,at+101);assert.equal(s.phase,'audit');assert.equal(s.answers[1],null);assert(s.protestOpen);quizmasterTick(s,s.objectionDeadline);assert.equal(s.returnPhase,'audit');quizmasterInput(s,0,1,s.accuseDeadline-4000);quizmasterTick(s,s.transitionDeadline);assert.equal(s.phase,'audit');
});
test('Missing accusations time out and the show resumes automatically',()=>{
 const s=show();arm(s);quizmasterBuzz(s,0,s.event.startedAt+1);quizmasterTick(s,s.objectionDeadline);quizmasterTick(s,s.accuseDeadline);assert.equal(s.phase,'ruling');assert.equal(s.penalties,100);quizmasterTick(s,s.transitionDeadline);assert.equal(s.phase,'answer');
});
test('Pause and saved restore preserve the actual hidden catch window and show transitions',()=>{
 const s=show();const at=arm(s);quizmasterBuzz(s,0,at+100);const saved=newModeSnapshot(s,at+500);resume(saved,100);assert.equal(saved.event.deadline,2600);assert.equal(saved.objectionDeadline,2600);quizmasterBuzz(saved,1,2599);quizmasterTick(saved,2600);assert.deepEqual(saved.objections,[0,1]);for(const p of saved.objections)quizmasterInput(saved,p,1,2610);pause(saved,2700);const remaining=saved.transitionDeadline-2700;resume(saved,100);quizmasterTick(saved,100+remaining-1);assert.equal(saved.phase,'ruling');quizmasterTick(saved,100+remaining);assert.equal(saved.phase,'answer');
});
test('Surprise scheduling and honest-round placement vary between shows',()=>{
 const starts=new Set(),plans=new Set();for(let seed=1;seed<=12;seed++){const s=makeQuizmaster({players:names,questions,seed});plans.add(JSON.stringify(s.plans));s.plans[0]=['swap'];quizmasterAdvance(s,0);quizmasterInput(s,0,0,0);starts.add(s.nextEventAt);assert(s.nextEventAt>=1100&&s.nextEventAt<3000);assert(s.plans.some(p=>p.length===0));}assert(starts.size>5);assert(plans.size>5);
});
test('Persona reacts across the whole show without inspecting active or future cheating',()=>{
 const s=show(),before=quizmasterPersona(s);s.event={type:'fee',startedAt:10,deadline:3010};s.nextEventAt=200;s.plan=['fee','swap'];assert.deepEqual(quizmasterPersona(s),before);s.banterIndex++;assert.notEqual(quizmasterPersona(s).line,before.line);s.evidence=2;assert.equal(quizmasterPersona(s).mood,'nervous');s.evidence=4;assert.equal(quizmasterPersona(s).mood,'furious');assert.equal(quizmasterPersona(s).pressure,100);s.phase='finished';s.won=true;assert.equal(quizmasterPersona(s).mood,'defeated');s.won=false;assert.equal(quizmasterPersona(s).mood,'laughing');
});
test('Host artwork has distinct shocked, laughing, nervous and furious expressions',()=>{
 assert.equal(new Set(['smug','nervous','furious','shocked','laughing','defeated'].map(quizmasterArt)).size,6);
});
test('Complete shows flow automatically to the final verdict for one through four players',()=>{
 for(const count of [1,2,3,4])for(const catchAll of [true,false]){
  const s=makeQuizmaster({players:names.slice(0,count),questions,quizmasterRounds:8,questionSeconds:15,seed:count});quizmasterAdvance(s,0);let now=0,steps=0;
  while(s.phase!=='finished'&&steps++<3500){now+=100;
   if(catchAll&&s.event&&['answer','audit'].includes(s.phase)&&now<s.event.deadline)for(let i=0;i<count;i++)quizmasterBuzz(s,i,now);
   if(s.phase==='accuse')for(const i of s.objections)if(s.accusations[i]===undefined)quizmasterInput(s,i,HOST_TRICKS[s.event.type].accusation,now);
   if(s.phase==='answer')for(let i=0;i<count;i++)if(s.answers[i]===undefined)quizmasterInput(s,i,s.liveMap.indexOf(s.original.answer),now);
   quizmasterTick(s,now);
  }
  assert.equal(s.phase,'finished');assert.equal(s.won,catchAll);assert.equal(s.history.length,8);assert(s.history.some(r=>r.honest));assert(s.history.slice(-3).every(r=>(catchAll?r.caught:r.missed).length===1));
 }
});
test('Replay retains both new modes, names, timers and physical controller assignments',()=>{
 for(const game of ['heroes','quizmaster']){const setup={game,mode:'collaborative',players:['A','B'],bindings:['buzz:3','buzz:1'],inputMode:'hardware',pack:game==='heroes'?'expedition':'disney',questionSeconds:25,adventureLength:4,quizmasterRounds:8,objectionSeconds:2};const first=newSession(setup,questions,0),again=newSession(sessionSetup(first),questions,1000);assert.equal(again.settings.adventureLength,4);assert.equal(again.settings.quizmasterRounds,8);assert.equal(again.settings.objectionSeconds,2);assert.deepEqual(again.bindings,setup.bindings);assert.equal(again.teamScore,0);}
});
test('Legacy saved protest resumes on the live card without losing its deadline or players',()=>{
 const s=show();const at=arm(s);quizmasterBuzz(s,0,at+100);delete s.version;s.phase='objection';s.returnPhase='answer';s.frozenAt=at+100;const end=s.objectionDeadline;quizmasterTick(s,at+200);assert.equal(s.phase,'answer');assert(s.protestOpen);assert.equal(s.objectionDeadline,end);assert.deepEqual(s.objections,[0]);
});
test('Every show phase renders with original evidence and no undefined text',()=>{
 const s=show();s.bindings=['keyboard:0','keyboard:1','keyboard:2','keyboard:3'];s.inputMode='keyboard';const keys=names.map((_,i)=>[String(i+1),'A','B','C','D']);
 const check=()=>{const html=newModeView(s,{keys});assert(!html.includes('undefined'));assert(html.includes('mode-art'));};check();arm(s);check();quizmasterBuzz(s,0,s.event.startedAt+1);check();quizmasterTick(s,s.objectionDeadline);check();quizmasterInput(s,0,1,s.accuseDeadline-4000);check();quizmasterTick(s,s.transitionDeadline);for(let i=1;i<4;i++)quizmasterInput(s,i,0,s.questionDeadline-1);quizmasterTick(s,s.auditDeadline);check();s.phase='finished';s.won=true;check();
});
