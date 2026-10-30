import {filterQuestions,regionAllowed} from './categories.js';
import {modeSeed,modeRandom,modeShuffle,modeReady} from './mode-common.js';
import {TOUR_REGIONS,tourGenerated,tourMatches} from './tour-challenges.js';

export function tourDeck(bank,settings={},rng=Math.random){
 const shuffled=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const valid=filterQuestions(bank,settings.disabledCategories).filter(q=>!q.needsReview&&q.options?.length===4);
 const pools=['university',...TOUR_REGIONS.filter(r=>r.categories).map(r=>r.id)].filter(id=>regionAllowed(id,settings.disabledCategories)).flatMap(id=>shuffled(valid.filter(q=>tourMatches(q,id))).slice(0,id==='university'?60:32));
 const trivia=[...new Map(pools.map(q=>[q.id,q])).values()];
 const personal=regionAllowed('neighbourhood',settings.disabledCategories)?shuffled(valid.filter(q=>q.kind==='personal')).slice(0,60):[];
 const probe={questions:[...trivia,...personal],players:Array.from({length:settings.players||1}),disabledCategories:settings.disabledCategories||[]};
 if(TOUR_REGIONS.filter(r=>tourAvailable(probe,r.id)).length<4)throw Error('Verdensrejsen kræver mindst fire tilgængelige rejsemål. Slå flere kategorier til.');
 return [...trivia,...personal];
}
export function makeTour({players,questions,questionSeconds=30,tourObserveSeconds=8,clock=0,seed,disabledCategories=[]}){
 if(!players?.length||players.length>4)throw Error('Vælg 1–4 spillere eller hold.');
 return {game:'tour',disabledCategories:[...disabledCategories],mode:'competition',players:players.map(name=>({name,stamps:[],location:'centre',score:0,correct:0,turns:0,friendVisits:0})),questions,seed:modeSeed(seed),serial:0,total:4,round:0,qIndex:0,phase:'tour-intro',active:0,page:0,answers:{},ready:[],result:null,paused:false,questionSeconds:Math.max(0,Number(questionSeconds)||0),tourObserveSeconds:[6,8,12].includes(Number(tourObserveSeconds))?Number(tourObserveSeconds):8,questionRemaining:0,questionDeadline:clock,observeRemaining:0,observeDeadline:clock,usedIds:[],challenge:null,region:null,secret:null,subject:null,finale:null,winner:null,teamScore:0};
}
export function tourQuestion(s){return s.challenge||s.questions[s.qIndex]||s.questions[0];}
export function tourEligible(s){
 if(s.phase==='tour-secret')return [s.subject];
 if(s.phase==='tour-answer')return s.players.map((_,i)=>i).filter(i=>s.region!=='neighbourhood'||i!==s.subject);
 return [];
}
function timer(s,now){s.questionRemaining=s.questionSeconds*1000;s.questionDeadline=now+s.questionRemaining;}
export function tourAvailable(s,region){const r=TOUR_REGIONS.find(r=>r.id===region);if(!r||!regionAllowed(region,s.disabledCategories))return false;if(region==='neighbourhood')return s.players.length>1&&s.questions.some(q=>q.kind==='personal');if(region==='university'||r.categories)return s.questions.some(q=>tourMatches(q,region));return true;}
function sourceQuestion(s,kind,region){const matches=q=>kind==='personal'?q.kind===kind:tourMatches(q,region);let pool=s.questions.filter(q=>matches(q)&&!s.usedIds.includes(q.id));if(!pool.length)pool=s.questions.filter(matches);if(!pool.length)throw Error('Spørgsmålspakken er tom.');const q=pool[Math.floor(modeRandom(s)*pool.length)];s.usedIds.push(q.id);s.qIndex=s.questions.indexOf(q);return {...q,options:[...q.options]};}
function challenge(s,region){
 s.region=region;s.answers={};s.ready=[];s.result=null;s.secret=null;s.subject=null;
 s.challenge=['university','neighbourhood'].includes(region)||TOUR_REGIONS.find(r=>r.id===region)?.categories?sourceQuestion(s,region==='neighbourhood'?'personal':'trivia',region):tourGenerated(s,region);
 if(region==='neighbourhood'){const p=s.players[s.active];s.subject=(s.active+1+p.friendVisits%(s.players.length-1))%s.players.length;p.friendVisits++;}
 s.phase='tour-brief';
}
function begin(s,now){
 s.ready=[];
 if(['lookout','memory'].includes(s.region)){s.phase='tour-observe';s.observeRemaining=s.tourObserveSeconds*1000;s.observeDeadline=now+s.observeRemaining;}
 else{s.phase=s.region==='neighbourhood'?'tour-secret':'tour-answer';timer(s,now);}
}
function result(s,skipped=false){
 const answer=s.region==='neighbourhood'?s.secret:s.challenge.answer;
 const correct=skipped?[]:tourEligible(s).filter(i=>s.answers[i]===answer);
 correct.forEach(i=>{s.players[i].correct++;s.players[i].score+=10;});
 const success=correct.includes(s.active),p=s.players[s.active];let stamp=false;
 if(s.finale){s.finale.played++;if(success)s.finale.correct++;}
 else if(success&&!p.stamps.includes(s.region)){p.stamps.push(s.region);stamp=true;}
 s.result={correctPlayers:correct,answer,success,stamp,skipped,finaleWon:!!s.finale&&s.finale.correct>=2,finaleLost:!!s.finale&&s.finale.played-s.finale.correct>=2};
 s.phase='tour-result';s.ready=[];
}
export function tourInput(s,player,choice,now=0){
 if(s.paused||!s.players[player]||!Number.isInteger(choice)||choice<0||choice>3)return false;
 const phase=s.phase;if(tourTick(s,now)&&s.phase!==phase)return true;
 if(s.phase==='tour-map'){
  if(player!==s.active)return false;
  if(choice===3){s.page=(s.page+1)%Math.ceil(TOUR_REGIONS.length/3);return true;}
  const r=TOUR_REGIONS[s.page*3+choice];
  if(!r||s.players[player].stamps.includes(r.id)||!tourAvailable(s,r.id))return false;
  s.players[player].location=r.id;challenge(s,r.id);return true;
 }
 if(s.phase==='tour-secret'){
  if(player!==s.subject)return false;s.secret=choice;s.answers={};s.phase='tour-answer';timer(s,now);return true;
 }
 if(s.phase!=='tour-answer'||!tourEligible(s).includes(player)||s.answers[player]!==undefined)return false;
 s.answers[player]=choice;if(tourEligible(s).every(i=>s.answers[i]!==undefined))result(s);return true;
}
export function tourReady(s,player,now=0){
 if(s.paused||!s.players[player])return false;
 if(s.phase==='tour-map'){
  if(player!==s.active||s.players[player].stamps.length<4)return false;
  s.players[player].location='centre';s.finale={regions:modeShuffle(s,s.players[player].stamps).slice(0,3),played:0,correct:0};challenge(s,s.finale.regions[0]);return true;
 }
 return modeReady(s,player,now,tourAdvance,['tour-intro','tour-brief','tour-result']);
}
export function tourAdvance(s,now=0){
 if(s.paused)return false;
 if(s.phase==='tour-intro'){s.phase='tour-map';s.ready=[];return true;}
 if(s.phase==='tour-brief'){begin(s,now);return true;}
 if(s.phase!=='tour-result')return false;
 if(s.result.finaleWon){s.winner=s.active;s.phase='finished';return true;}
 if(s.finale&&!s.result.finaleLost){challenge(s,s.finale.regions[s.finale.played]);return true;}
 s.players[s.active].turns++;s.active=(s.active+1)%s.players.length;s.round++;s.page=0;s.finale=null;s.phase='tour-map';s.answers={};s.ready=[];s.result=null;s.challenge=null;s.region=null;s.secret=null;s.subject=null;return true;
}
export function tourTick(s,now=0){
 if(s.paused)return false;
 if(s.phase==='tour-observe'){
  s.observeRemaining=Math.max(0,s.observeDeadline-now);
  if(now>=s.observeDeadline){s.phase='tour-cover';s.observeDeadline=now+650;s.observeRemaining=650;return true;}
 }
 else if(s.phase==='tour-cover'){
  s.observeRemaining=Math.max(0,s.observeDeadline-now);
  if(now>=s.observeDeadline){s.phase='tour-answer';timer(s,now);return true;}
 }
 else if(['tour-answer','tour-secret'].includes(s.phase)&&s.questionSeconds){
  s.questionRemaining=Math.max(0,s.questionDeadline-now);
  if(now>=s.questionDeadline){if(s.phase==='tour-secret')result(s,true);else{for(const i of tourEligible(s))if(s.answers[i]===undefined)s.answers[i]=-1;result(s);}return true;}
 }
 return false;
}
