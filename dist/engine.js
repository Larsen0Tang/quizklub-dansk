import {rememberRound} from './highlights.js';
export const PERCENTAGES=[90,80,70,60,50,45,40,35,30,25,20,15,10,5,1];
export const LADDER=[500,1000,2000,3000,5000,10000,20000,30000,50000,75000,150000,250000,500000,750000,1000000];
export const COLORS=['#60a5fa','#fb923c','#4ade80','#facc15'];
export function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function majority(answers,eligible){const counts=[0,0,0,0];for(const p of eligible){if(Number.isInteger(answers[p]))counts[answers[p]]++;}const max=Math.max(...counts);const winners=counts.map((n,i)=>n===max&&n>0?i:-1).filter(i=>i>=0);return {choice:winners.length===1?winners[0]:null,tied:winners.length!==1,counts};}
export function eligiblePlayers(s){if(s.game==='million'&&s.mode==='competition')return s.players.map((p,i)=>p.alive?i:-1).filter(i=>i>=0);if(s.game==='guru')return s.phase==='subject'?[s.subject]:s.players.map((_,i)=>i).filter(i=>i!==s.subject);if(s.game==='potato')return [s.holder];return s.players.map((_,i)=>i);}
export function makeGame({game,mode='competition',players,questions,rounds=8,fuse=15,cycles=2,questionSeconds=0,clock=0}){
 if(!questions.length)throw new Error('Ingen egnede spørgsmål i det valgte udvalg.');
 if(game==='guru'&&players.length<2)throw new Error('Vennekender kræver mindst to spillere eller hold.');
 const total=game==='million'||game==='logic'?Math.min(15,questions.length):game==='guru'?players.length*cycles:rounds;
 questionSeconds=Number.isFinite(Number(questionSeconds))?Math.max(0,Math.min(300,Number(questionSeconds))):0;
 return {game,mode,players:players.map(name=>({name,score:0,alive:true,reached:0,scorches:0,correct:0})),questions,total,round:0,qIndex:0,phase:game==='guru'?'subject':game==='potato'?'waiting':'answer',answers:{},ready:[],result:null,subject:0,secret:null,holder:0,fuse,remaining:fuse*1000,deadline:clock+fuse*1000,questionSeconds,questionRemaining:questionSeconds*1000,questionDeadline:clock+questionSeconds*1000,teamMistakes:0,teamScore:0,passes:0,possible:0,paused:false,reason:''};
}
export function questionActive(s){return ['answer','subject','predict','revote'].includes(s.phase);}
export function resetQuestionTimer(s,now){s.questionRemaining=(s.questionSeconds||0)*1000;s.questionDeadline=now+s.questionRemaining;}
export function currentQuestion(s){return s.questions[s.qIndex%s.questions.length];}
export function submit(s,player,choice,now=performance.now()){
 if(s.paused||!Number.isInteger(choice)||choice<0||choice>3||!s.players[player])return false;
 if(tick(s,now))return false;
 if(s.game==='potato'){
  if(s.phase!=='answer'||player!==s.holder)return false;
  tick(s,now);if(s.phase!=='answer')return false;
  const correct=choice===currentQuestion(s).answer;
  s.result={correct,player,choice,answer:currentQuestion(s).answer,question:currentQuestion(s),event:correct?'pass':'penalty'};
  if(correct){s.players[player].correct++;s.players[player].score+=100;s.passes++;s.deadline=now+s.fuse*1000;s.remaining=s.fuse*1000;s.holder=(s.holder+1)%s.players.length;}else{s.deadline-=3000;}
  rememberRound(s,{[player]:choice},s.result.answer,{potato:true});s.qIndex++;resetQuestionTimer(s,now);tick(s,now);return true;
 }
 if(!['answer','subject','predict','revote'].includes(s.phase)||!eligiblePlayers(s).includes(player)||s.answers[player]!==undefined)return false;
 s.answers[player]=choice;
 if(s.game==='guru'&&s.phase==='subject'){s.secret=choice;s.answers={};s.phase='predict';resetQuestionTimer(s,now);return true;}
 if(eligiblePlayers(s).every(i=>s.answers[i]!==undefined))resolve(s);
 return true;
}
export function resolve(s){
 const q=currentQuestion(s),eligible=eligiblePlayers(s);
 if(s.game==='guru'){
  const correct=eligible.filter(i=>s.answers[i]===s.secret);for(const i of correct){s.players[i].score+=100;s.players[i].correct++;}
  s.teamScore+=correct.length*100;s.possible+=eligible.length*100;s.result={correctPlayers:correct,answer:s.secret,answers:{...s.answers},subject:s.subject};s.phase='reveal';rememberRound(s,s.answers,s.secret,{subject:s.subject});return;
 }
 if(s.mode==='collaborative'){
  const vote=majority(s.answers,eligible);
  if(vote.tied&&vote.counts.some(Boolean)){s.result={tie:true,votes:vote.counts};s.phase='tie';return;}
  const correct=vote.choice===q.answer;
  if(s.game==='million'){if(correct)s.teamScore=LADDER[s.round];else s.teamMistakes++;}
  else {if(correct)s.teamScore+=(s.round+1)*100;else s.teamMistakes++;}
  s.result={correct,choice:vote.choice,answer:q.answer,answers:{...s.answers},votes:vote.counts};
 }else{
  const correct=eligible.filter(i=>s.answers[i]===q.answer);
  for(const i of eligible){const p=s.players[i];if(correct.includes(i)){p.correct++;if(s.game==='million'){p.reached=s.round+1;p.score=LADDER[s.round];}else p.score+=s.game==='birthday'?1:(s.round+1)*100;}else if(s.game==='million')p.alive=false;else if(s.game!=='birthday')p.score-=Math.ceil((s.round+1)*100/2);}
  s.result={correctPlayers:correct,answer:q.answer,answers:{...s.answers}};
 }
 s.phase='reveal';rememberRound(s,s.answers,q.answer);
}
export function revote(s,now=performance.now()){if(s.phase!=='tie')return;s.answers={};s.result=null;s.phase='revote';s.ready=[];resetQuestionTimer(s,now);}
export function tick(s,now){
 if(s.paused||!questionActive(s))return false;
 if(s.game==='potato'){
  s.remaining=Math.max(0,s.deadline-now);
  if(s.remaining<=0){s.players[s.holder].scorches++;s.teamMistakes++;s.result={exploded:true,holder:s.holder};s.phase='reveal';s.ready=[];return true;}
 }
 if(!s.questionSeconds)return false;
 s.questionRemaining=Math.max(0,s.questionDeadline-now);if(s.questionRemaining>0)return false;
 if(s.game==='potato'){
  s.result={correct:false,player:s.holder,choice:null,answer:currentQuestion(s).answer,question:currentQuestion(s),event:'timeout',timedOut:[s.holder]};
  rememberRound(s,{[s.holder]:null},s.result.answer,{potato:true});s.deadline-=3000;s.qIndex++;resetQuestionTimer(s,now);tick(s,now);return true;
 }
 const missing=eligiblePlayers(s).filter(i=>s.answers[i]===undefined);
 if(s.game==='guru'&&s.phase==='subject'){
  s.secret=null;s.answers={};s.result={correctPlayers:[],answer:null,answers:{},subject:s.subject,subjectTimedOut:true,timedOut:[s.subject]};s.phase='reveal';
 }else{
  for(const i of missing)s.answers[i]=null;
  resolve(s);s.result.timedOut=missing;
 }
 return true;
}
export function pause(s,now){if(s.paused)return;tick(s,now);s.paused=true;}
export function resume(s,now){if(!s.paused)return;if(s.game==='potato'&&s.phase==='answer')s.deadline=now+s.remaining;if(questionActive(s)&&s.questionSeconds)s.questionDeadline=now+s.questionRemaining;s.paused=false;}
export function willFinish(s){return s.round+1>=s.total||(s.game==='million'&&(s.mode==='collaborative'?s.teamMistakes>0:s.players.every(p=>!p.alive)))||(s.game==='logic'&&s.mode==='collaborative'&&s.teamMistakes>=3);}
export function advance(s,now=performance.now()){
 if(s.paused||s.phase==='finished')return;
 if(s.phase==='tie'){revote(s,now);return;}
 if(s.game==='potato'&&s.phase==='waiting'){s.phase='answer';s.deadline=now+s.fuse*1000;s.remaining=s.fuse*1000;s.ready=[];resetQuestionTimer(s,now);return;}
 if(s.phase!=='reveal')return;
 if(willFinish(s)){s.phase='finished';return;}
 s.round++;s.answers={};s.ready=[];s.result=null;
 if(s.game==='potato'){s.holder=(s.holder+1)%s.players.length;s.qIndex++;s.phase='waiting';s.remaining=s.fuse*1000;}
 else {s.qIndex++;if(s.game==='guru'){s.subject=s.round%s.players.length;s.secret=null;s.phase='subject';}else s.phase='answer';}
 resetQuestionTimer(s,now);
}
export function ready(s,player,now=performance.now()){
 if(s.paused||!s.players[player]||!['reveal','tie','waiting'].includes(s.phase))return false;
 if(!s.ready.includes(player))s.ready.push(player);
 if(s.ready.length===s.players.length)advance(s,now);
 return true;
}
export function buildDeck(bank,{game,rounds=8,players=4,cycles=2},rng=Math.random){
 const texts=new Set(),pool=shuffle(bank,rng).filter(q=>{const text=q.question.trim().toLocaleLowerCase('da');if(texts.has(text))return false;texts.add(text);return true;}),usedFamilies=new Set(),chosen=[];
 const pull=(candidates)=>{const q=candidates.find(q=>!chosen.includes(q)&&(!q.family||!usedFamilies.has(q.family)))||candidates.find(q=>!chosen.includes(q));if(q){chosen.push(q);if(q.family)usedFamilies.add(q.family);}return q;};
 if(game==='logic'){
  for(const p of PERCENTAGES){const candidates=pool.filter(q=>Number(q.percent)===p);if(!pull(candidates))throw new Error('Der mangler spørgsmål til '+p+' %-niveauet. Vælg et bredere udvalg.');}
 }else if(game==='million'){
  const rated=pool.filter(q=>Number.isFinite(q.difficulty));
  if(rated.length>=15){for(let i=1;i<=15;i++){const sorted=[...rated].sort((a,b)=>Math.abs(a.difficulty-i)-Math.abs(b.difficulty-i));pull(sorted);}}else for(let i=0;i<15;i++)pull(pool);
 }else{const n=game==='guru'?players*cycles:Math.max(150,rounds*30);for(let i=0;i<Math.min(n,pool.length);i++)pull(pool);}
 if(game==='million'&&chosen.length<15)throw new Error('Milliontrappen kræver mindst 15 forskellige spørgsmål.');
 if(!chosen.length)throw new Error('Ingen ubrugte spørgsmål i udvalget.');
 if(game==='guru'&&chosen.length<players*cycles)throw new Error('For få spørgsmål til lige mange ture. Vælg færre runder.');
 return chosen;
}
export function parseBuzz(data,previous=0){
 if(data.byteLength<5)return {bits:previous,events:[]};
 const bits=data.getUint8(2)|(data.getUint8(3)<<8)|((data.getUint8(4)&15)<<16),rising=bits&~previous,events=[];
 for(let p=0;p<4;p++){if(rising&(1<<(p*5)))events.push({player:p,type:'buzz'});for(let a=0;a<4;a++)if(rising&(1<<(p*5+4-a)))events.push({player:p,type:'answer',choice:a});}
 return {bits,events};
}
