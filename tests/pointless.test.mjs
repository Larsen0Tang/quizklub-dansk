import {expandPointlessPack} from '../dist/pointless-bank.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {matchPointlessAnswer,pointlessScore,pointlessDeck,makePointless,pointlessStartTurn,pointlessSubmit as submitRaw,pointlessPass as passRaw,pointlessTick as tickRaw,pointlessAdvance,pointlessResolve as resolveRaw,pointlessCorrect,pointlessVoidRound,pointlessRanking,POINTLESS_ZERO_BONUS} from '../dist/pointless.js';
import {normalizePointlessAnswer,spellingAllowance} from '../dist/pointless-match.js';
import {pointlessView,pointlessSetup,pointlessLibraryQuestion,sandPit,sandDepthScale,sandNerves,updatePointlessFall} from '../dist/pointless-view.js';
import {pause,resume,buildDeck} from '../dist/modes.js';
import {newSession,sessionSetup} from '../dist/celebration.js';

// Most tests look at the state after the timed countdown has finished.
const finish=s=>{if(s.phase==='pointless-reveal')tickRaw(s,s.revealDeadline);};
const pointlessSubmit=(s,...a)=>{const r=submitRaw(s,...a);finish(s);return r;};
const pointlessPass=(s,...a)=>{const r=passRaw(s,...a);finish(s);return r;};
const pointlessTick=(s,...a)=>{const r=tickRaw(s,...a);finish(s);return r;};
const pointlessResolve=(s,...a)=>{const r=resolveRaw(s,...a);finish(s);return r;};

const manifest=JSON.parse(fs.readFileSync(new URL('../dist/data/manifest.json',import.meta.url),'utf8'));
const pack=manifest.packs.find(p=>p.id==='pointless');
const bank=pack.files.flatMap(f=>expandPointlessPack(JSON.parse(fs.readFileSync(new URL('../dist/data/'+f,import.meta.url),'utf8'))));
const byId=id=>bank.find(q=>q.id==='sand:'+id);
const nato=byId('country_nato'),africa=byId('country_africa'),fish=byId('fish_max4'),countryWords=byId('country_words');
const questions=Array.from({length:12},(_,i)=>({...nato,id:'test:'+i,family:'family:'+i}));
const rareFish=fish.answers.find(a=>a.score===0).text;
const fishQs=Array.from({length:12},(_,i)=>({...fish,id:'fish:'+i,family:'fishfam:'+i}));
const make=(extra={})=>makePointless({players:['Anna','Bo'],questions,pointlessRounds:4,clock:0,...extra});
const score=(q,text)=>q.answers.find(a=>a.text===text).score;
function answer(s,text,now=1){assert(pointlessStartTurn(s,now));assert(pointlessSubmit(s,text,now+1));assert.equal(s.phase,'pointless-feedback');}
const next=s=>assert(pointlessAdvance(s));

test('The bank is wired into the manifest and every question has a complete, consistent answer list',()=>{
 assert.deepEqual(pack.files,['pointless-sand.json','story-characters.json']);assert.equal(pack.count,bank.length);assert(bank.length>=100);
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 for(const q of bank){
  assert(q.question&&q.scope&&q.category&&q.family,q.id);assert.equal(q.answer_set_complete,true);assert(q.answers.length>=5,q.id);
  const ids=new Set(q.answers.map(a=>a.id));assert.equal(ids.size,q.answers.length,q.id);
  for(const a of q.answers){const r=pointlessScore(q,a);assert(Number.isInteger(r.score)&&r.score>=0&&r.score<=98,q.id+' '+a.text);assert.equal(r.bonus,r.score===0?POINTLESS_ZERO_BONUS:0);}
  assert(q.others.every(o=>!ids.has(o.id)),q.id+' others overlap answers');
  assert(Math.max(...q.answers.map(a=>a.score))>=15,q.id+' needs a common answer');
 }
 const withZero=bank.filter(q=>q.answers.some(a=>a.score===0)).length;assert(withZero/bank.length>.3,'many questions have a pointless answer');{let tied=0,n=0;for(const q of bank){const c={};for(const a of q.answers)c[a.score]=(c[a.score]||0)+1;for(const a of q.answers)if(a.score>5){n++;if(c[a.score]>1)tied++;}}assert(tied/n<.05,'answers above 5 points hardly ever share a number: '+tied+'/'+n);}
 const all=bank.flatMap(q=>q.answers),zeroShare=all.filter(a=>a.score===0).length/all.length;assert(zeroShare<.12,'zero answers stay rare: '+zeroShare);assert(bank.length>=800,'at least 800 questions');
});

test('Four difficulty levels, all well stocked; the deck follows the chosen level and defaults to Let + Normal',()=>{
 const count=d=>bank.filter(q=>q.difficulty===d).length;
 const sizes=[count('let'),count('normal'),count('svaer'),count('ekspert')];
 assert(sizes[0]>=350&&sizes.slice(1).every(n=>n>=80),'each level can fill many evenings: '+sizes);
 assert.deepEqual(Object.values(pack.difficulties),sizes);
 // Quality before quantity: no puzzles about letter positions, negations or school tables.
 for(const q of bank)assert.doesNotMatch(q.question,/UDEN|bogstav nummer|tabellen|to ens bogstaver/,q.id);
 assert.equal(byId('fruit_all').difficulty,'let');assert.equal(byId('country_africa').difficulty,'let');
 for(const id of ['chess_champions','nobel_dk'])assert(['svaer','ekspert'].includes(byId(id)?.difficulty),id);
 for(const q of bank.filter(q=>q.difficulty==='let'))assert(!/^sand:(chess|nobel|monarch_|uspres|f1|uscapital)/.test(q.id),q.id);
 const rng=()=>0.42,levels=deck=>new Set(deck.map(q=>q.difficulty));
 assert.deepEqual([...levels(pointlessDeck(bank,{pointlessRounds:12},rng))].sort(),['let','normal']);
 for(const l of ['let','normal','svaer','ekspert'])assert.deepEqual([...levels(pointlessDeck(bank,{pointlessRounds:12,pointlessLevel:l},rng))],[l]);
 assert(levels(pointlessDeck(bank,{pointlessRounds:12,pointlessLevel:'alle'},Math.random)).size>=2);
 assert.match(pointlessSetup({count:2,names:['A','B'],form:{pointlessRounds:6,questionSeconds:0,pointlessLevel:'svaer'},pack}),/<option value="svaer" selected>Svær/);
});

test('Complete lists: every entry of the universe that fits the rule is valid, everything else is not',()=>{
 const fishAll=byId('fish_all');for(const a of fish.answers)assert(a.text.replace(/[^\p{L}]/gu,'').length<=4||a.aliases.some(x=>x.replace(/[^\p{L}]/gu,'').length<=4),a.text);
 for(const name of ['ål','tun','laks','haj','sild','sej','ulk','helt','sik','asp','uer','ide'])assert.notEqual(matchPointlessAnswer(fish,name).matchedId,null,name);
 for(const name of ['torsk','makrel','delfin'])assert.equal(matchPointlessAnswer(fish,name).score,100,name);
 for(const name of ['klovnefisk','piranha','stenbider','hornfisk','rødspætte'])assert.notEqual(matchPointlessAnswer(fishAll,name).matchedId,null,name);
 const sa=byId('country_south_america');assert.equal(sa.answers.length,12);
 assert.equal(byId('country_eu').answers.length,27);assert.equal(byId('country_nato').answers.length,32);assert.equal(byId('matador_streets').answers.length,22);
 assert.equal(byId('greek_letters').answers.length,24);assert.equal(byId('nato_alphabet').answers.length,26);assert.equal(byId('usstate_all').answers.length,50);
});

test('Scores model popularity: famous answers score high, obscure ones low, and points shrink as rarity grows',()=>{
 assert(score(nato,'Danmark')>score(nato,'Montenegro'));assert(score(nato,'Montenegro')>0,'a NATO member is never pointless');
 const capK=byId('capital_start_k');assert(score(capK,'Kiev')>=50,'Kiev is a well-known capital');assert(score(byId('capital_africa'),'Addis Ababa')>=20);
 for(const q of bank)for(const a of q.answers)if(a.score===0)assert(!['Danmark','Kiev','Paris','torsk','Pikachu','København'].includes(a.text),q.id+' '+a.text);
 const sa=byId('country_south_america');assert(score(sa,'Brasilien')>40);assert(score(sa,'Surinam')<score(sa,'Brasilien')/4);
 assert(score(fish,'laks')>score(fish,'ulk'));
});

test('Case, Danish letters, aliases and small typos resolve to the same answer automatically',()=>{
 for(const x of [' SVERIGE! ','Sweden','Svreige','Sverge','sverig'])assert.equal(matchPointlessAnswer(nato,x).matchedId,'country:SWE',x);
 for(const x of ['Holland','Nederlandene','nederlanderne'])assert.equal(matchPointlessAnswer(nato,x).matchedId,'country:NLD',x);
 assert.equal(matchPointlessAnswer(nato,'Tyskladn').matchMethod,'spelling');
 assert.equal(spellingAllowance(3),0);assert.equal(spellingAllowance(5),1);assert.equal(spellingAllowance(8),1);assert.equal(spellingAllowance(12),1);
});

test('Real answers that do not fit the question are wrong (100) and are never bent into a valid neighbour',()=>{
 const a=matchPointlessAnswer(nato,'Østrig');assert.equal(a.status,'incorrect');assert.equal(a.canonical,'Østrig');assert.equal(a.score,100);
 const g=matchPointlessAnswer(africa,'Gambia');assert.equal(g.matchedId,'country:GMB');const z=matchPointlessAnswer(africa,'Zambia');assert.equal(z.matchedId,'country:ZMB');
 const whale=matchPointlessAnswer(byId('fish_all'),'delfin');assert.equal(whale.status,'incorrect');assert.equal(whale.score,100);
});

test('Answers not on the list cost 100 straight away; no review step, no invented score',()=>{
 for(const text of ['Atlantis','raket','ikke Sverige','Sverige eller Norge','Sve']){const a=matchPointlessAnswer(nato,text);assert.equal(a.score,100,text);assert.equal(a.matchedId,null,text);}
 const s=make();pointlessStartTurn(s,0);assert(submitRaw(s,'Atlantis',1));assert.equal(s.phase,'pointless-reveal');finish(s);assert.equal(s.answers[0].score,100);assert.equal(s.players[0].score,100);
 assert.match(pointlessView(s),/står ikke på facitlisten/);
 const t=make();pointlessStartTurn(t,0);pointlessSubmit(t,'Østrig',1);assert.match(pointlessView(t),/Østrig passer ikke til spørgsmålet/);
});

test('A genuinely ambiguous answer asks which meaning was intended, and the choice is enforced',()=>{
 const s=make({questions:[africa]});pointlessStartTurn(s,0);assert(submitRaw(s,'Congo',1));assert.equal(s.phase,'pointless-review');
 assert.deepEqual(s.review.candidates.map(c=>c.id).sort(),['country:COD','country:COG']);
 assert(!pointlessResolve(s,'country:SWE',2));assert(pointlessResolve(s,'country:COG',2));assert.equal(s.answers[0].matchedId,'country:COG');
 const t=make({questions:[africa]});pointlessStartTurn(t,0);submitRaw(t,'Congo',1);assert(pointlessResolve(t,'edit',2));assert.equal(t.phase,'pointless-write');
});

test('Name questions use the Danish name; an English name for a country does not satisfy a letter rule',()=>{
 const b=byId('country_start_s');assert.equal(matchPointlessAnswer(b,'Germany').score,100);assert.equal(matchPointlessAnswer(b,'Sweden').matchedId,'country:SWE');
 assert.equal(matchPointlessAnswer(byId('country_start_n'),'Holland').score,100);assert.equal(matchPointlessAnswer(byId('country_start_n'),'Nederlandene').matchedId,'country:NLD');
 assert(countryWords.answers.some(a=>a.text==='New Zealand'));assert(!countryWords.answers.some(a=>a.text==='Guinea-Bissau'));
});

test('Duplicate exact answers, aliases and spelling variants are rejected without losing the turn',()=>{
 const s=make({questionSeconds:30});answer(s,'Sverige');next(s);pointlessStartTurn(s,100);
 for(const text of ['Sverige','Sweden','Svreige']){assert(!pointlessSubmit(s,text,200));assert.equal(s.phase,'pointless-write');assert.match(s.error,/allerede brugt/);}
 assert(pointlessSubmit(s,'Norge',300));assert.equal(s.answers[1].matchedId,'country:NOR');
});

test('The countdown runs from 100 down to the answer score before the points are added',()=>{
 const s=make({questions:fishQs});pointlessStartTurn(s,0);submitRaw(s,rareFish,10);assert.equal(s.phase,'pointless-reveal');assert.equal(s.revealValue,100);assert.equal(s.players[0].score,0);
 tickRaw(s,10+700+45*30);assert(s.revealValue<100&&s.revealValue>0);tickRaw(s,s.revealDeadline);assert.equal(s.phase,'pointless-feedback');assert.equal(s.revealValue,0);assert.equal(s.players[0].score,-POINTLESS_ZERO_BONUS);
});

test('Rare zero subtracts the 50-point bonus exactly once; corrections and voids recalculate',()=>{
 let s=make({questions:fishQs,pointlessRounds:1});answer(s,rareFish);assert.equal(s.answers[0].bonus,POINTLESS_ZERO_BONUS);next(s);answer(s,'haj',4);next(s);assert.equal(s.phase,'pointless-results');
 const sik=fish.answers.find(a=>a.text===rareFish).id,haj=fish.answers.find(a=>a.text==='haj').id;s=JSON.parse(JSON.stringify(s));assert(pointlessCorrect(s,0,sik));assert(pointlessCorrect(s,0,sik));assert.equal(s.players[0].score,-POINTLESS_ZERO_BONUS);
 assert(!pointlessCorrect(s,0,haj));assert(pointlessCorrect(s,1,'wrong'));assert.equal(s.players[1].score,100);
 assert(pointlessVoidRound(s));assert.equal(s.players[0].score,0);assert.equal(s.players[1].score,0);
});

test('Pass and timeout cost 100; timers expire at the deadline and the next team gets a fresh timer',()=>{
 const s=make({questionSeconds:10});pointlessStartTurn(s,0);pointlessPass(s,1);assert.equal(s.answers[0].score,100);next(s);
 pointlessStartTurn(s,2);assert(!pointlessTick(s,9000));pointlessTick(s,10002);assert.equal(s.answers[1].status,'timeout');assert.equal(s.answers[1].score,100);
 next(s);next(s);pointlessStartTurn(s,20000);assert.equal(s.questionRemaining,10000);
});

test('Pause and JSON restore preserve answers, draft and remaining time',()=>{
 let s=make({questionSeconds:30});answer(s,'Sverige');next(s);pointlessStartTurn(s,100);s.draft='Norge';pause(s,5100);s=JSON.parse(JSON.stringify(s));resume(s,9000);
 assert.equal(s.draft,'Norge');assert.equal(s.answers[0].matchedId,'country:SWE');assert(pointlessSubmit(s,'Norge',9100));
});

test('Whole games with 1–4 teams rotate the starting team and allow used answers again later',()=>{
 for(let count=1;count<=4;count++){const s=make({players:['A','B','C','D'].slice(0,count)}),values=['Sverige','Norge','Danmark','Island'];
  for(let round=0;round<4;round++){assert.equal(s.order[0],round%count);for(let i=0;i<count;i++){answer(s,values[i],round*100+i*10);next(s);}assert.equal(s.phase,'pointless-results');next(s);}
  assert.equal(s.phase,'finished');assert.equal(pointlessRanking(s).length,count);}
});

test('Out-of-phase and repeated inputs never lock more than one answer',()=>{
 const s=make();assert(!pointlessSubmit(s,'Sverige',1));pointlessStartTurn(s,2);assert(!pointlessSubmit(s,'   ',3));assert(pointlessSubmit(s,'Sverige',4));assert(!pointlessSubmit(s,'Norge',5));assert.equal(Object.keys(s.answers).length,1);
});

test('Decks mix families and categories, never repeat a family, and honour the round count',()=>{
 for(let seed=0;seed<20;seed++){let x=seed+1;const rng=()=>(x=(x*16807)%2147483647)/2147483647;const deck=pointlessDeck(bank,{pointlessRounds:12},rng);
  assert.equal(deck.length,12);assert.equal(new Set(deck.map(q=>q.family)).size,12);assert(new Set(deck.map(q=>q.category)).size>=6);}
 assert.throws(()=>pointlessDeck(bank.slice(0,2),{pointlessRounds:6}),/ikke nok/);
});

test('Replay keeps teams, rounds and timer but deals new questions and clears scores',()=>{
 const setup={game:'pointless',mode:'competition',players:['A','B'],pointlessRounds:8,questionSeconds:45,bindings:[],inputMode:'typing',pack:'pointless'};
 const s=newSession(setup,buildDeck(bank,setup,()=>.3),0);answer(s,s.questions[0].answers[0].text);const replay=sessionSetup(s);assert.equal(replay.pointlessRounds,8);assert.equal(replay.questionSeconds,45);
 const again=newSession(replay,buildDeck(bank,replay,()=>.7),0);assert.equal(again.players.every(p=>p.score===0),true);assert.equal(again.questions.length,8);
});

test('The sand pit sinks each buddy by the points after the countdown, with nerves and sweat as they go deeper',()=>{
 const top=[...nato.answers].sort((a,b)=>b.score-a.score)[0].text,s=make();answer(s,top);const html=sandPit(s);assert.match(html,/sand-pit/);assert.match(html,/Anna/);
 assert.match(html,/sand-buddy nerves-\d landing/);assert.match(html,new RegExp('sand-delta[^>]*>\\+'+score(nato,top)));assert.match(html,/--from:0%/);
 const depth=s.players[0].score/sandDepthScale(s)*100;assert(html.includes(`top:${depth}%`));
 assert(sandNerves(s,0)>=2);assert.match(html,/buddy-mood-panic/);assert.match(html,/buddy-sweat/);assert.equal(sandNerves(s,1),0);
 next(s);pointlessStartTurn(s,50);submitRaw(s,'Montenegro',60);const during=pointlessView(s);
 assert.doesNotMatch(during,/sand-ghost|lander her/,'nothing shows where it will land');assert.match(during,/sand-buddy nerves-\d sinking/);
 // The buddy falls while the number runs, always downwards, and hits its depth exactly when the count stops.
 const buddy={style:{top:'0%'},classList:{toggle(){}}},hole={style:{setProperty(k,v){this.at=v;}}},fake={querySelectorAll:sel=>sel==='[data-sand-fall]'?[buddy]:sel==='[data-sand-hole]'?[hole]:[]};
 let last=-1;for(let t=60;t<=s.revealDeadline;t+=40){updatePointlessFall(s,fake,t);const d=parseFloat(buddy.style.top);assert(d>=last,'never upwards');last=d;}
 updatePointlessFall(s,fake,s.revealDeadline);assert.equal(hole.style.at,buddy.style.top);
 const landed=parseFloat(buddy.style.top),scale=sandDepthScale(s),points=score(nato,'Montenegro');assert(Math.abs(landed-(s.players[1].score+points)/scale*100)<.001);
 tickRaw(s,s.revealDeadline);assert.match(sandPit(s),/landing/);assert.equal(sandDepthScale(s),scale,'the ruler does not move under a landing buddy');
 const z=make({questions:fishQs});answer(z,rareFish);assert.match(sandPit(z),/rising/);assert.match(sandPit(z),/Nul! −50/);
 s.phase='finished';assert.match(pointlessView(s),/sand-ending/);
});

test('Every screen escapes user text; setup explains the rules and the library lists answers',()=>{
 const s=make({players:['<script>','Bo']});for(const phase of ['pointless-handoff','pointless-write']){s.phase=phase;assert(!pointlessView(s).includes('<script>'));}
 const setup=pointlessSetup({count:2,names:['A','B'],form:{pointlessRounds:6,questionSeconds:0},pack,category:''});assert.match(setup,/100 point/);assert.match(setup,/sand/i);assert(!setup.includes('pointless-pool'));
 assert.match(pointlessLibraryQuestion(nato,false),/Montenegro/);assert.equal(normalizePointlessAnswer('  Det Forenede Kongerige! '),'det forenede kongerige');
});

test('Pointless starts on all topics with Let + Normal; Disney packs are a choice and keep every question', () => {
 const app=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
 assert.match(app,/id==='pointless'\?'pointless':/,'the Pointless card opens the general pack');
 assert.doesNotMatch(app,/id==='pointless'\?'alle'/,'no forced "all levels" default');
 assert.doesNotMatch(app,/id==='pointless'\?'Disney'/,'no hidden Disney topic on the general pack');
 const manifest=JSON.parse(fs.readFileSync(new URL('../dist/data/manifest.json',import.meta.url),'utf8'));
 const pack=manifest.packs.find(p=>p.id==='pointless');
 const view=pointlessSetup({count:2,names:['A','B'],form:{pointlessRounds:6,questionSeconds:0},selectedPack:'pointless',pack});
 assert.match(view,/<select id="pointless-bank"><option value="pointless" selected>Alle emner \(standard\)/);
 assert.match(view,/<option value="" selected>Let \+ Normal \(standard\)/);
 for(const id of ['birthday-pointless','dreamworks-pointless','pointless-animation'])assert.match(view,new RegExp('<option value="'+id+'"'));
 const disney=expandPointlessPack(JSON.parse(fs.readFileSync(new URL('../dist/data/birthday-pointless.json',import.meta.url),'utf8')));
 assert(disney.every(q=>!q.difficulty||['let','normal'].includes(q.difficulty)),'the default level drops no Disney questions');
 assert.equal(pointlessDeck(disney,{pointlessRounds:12,pointlessLevel:''},()=>0.5).length,12);
});
