import {modeSeed,modeShuffle,modeAll,modeVote,modeReady} from './mode-common.js';
export const ACCUSATIONS=['Spørgsmålet blev ændret','Svarmuligheder blev byttet','Regnestykket er forkert','Bonussen eller reglerne blev brudt'];
export const HOST_TRICKS={wording:{name:'Ændret spørgsmål',accusation:0},swap:{name:'Ombyttede svar',accusation:1},arithmetic:{name:'Forkert regnestykke',accusation:2},double:{name:'Manglende dobbeltbonus',accusation:3},fee:{name:'Uanmeldt gebyr',accusation:3}};
export function makeQuizmaster({players,questions,questionSeconds=25,quizmasterRounds=10,objectionSeconds=3,clock=0,seed}){
 const total=Math.min(Number(quizmasterRounds)||10,questions.length),s={game:'quizmaster',mode:'collaborative',players:players.map(name=>({name,score:0,correct:0,objections:0})),questions,seed:modeSeed(seed),total,round:0,qIndex:0,phase:'host-briefing',answers:{},ready:[],result:null,paused:false,questionSeconds,questionRemaining:0,questionDeadline:clock,teamScore:0,evidence:0,evidenceTarget:Math.max(3,Math.ceil(total*.5)),jackpotGoal:players.length*100*total*.4,objectionSeconds:Math.max(1,Math.min(3,Number(objectionSeconds)||3)),history:[],won:false};
 const lesson=modeShuffle(s,['swap','arithmetic','wording','double','fee']);s.plans=Array.from({length:total},(_,i)=>{if(i>=total-3)return [lesson[i%5],lesson[(i+2)%5]];if(i===1||i===4)return [];return [lesson[(i-(i>1?1:0))%5]];});return s;
}
function beginRound(s,now){
 s.qIndex=s.round;s.original={...s.questions[s.qIndex],options:[...s.questions[s.qIndex].options]};s.liveOptions=[...s.original.options];s.liveMap=[0,1,2,3];s.liveInstruction='Vælg det rigtige svar.';s.liveQuestion=s.original.question;s.liveFee=0;
 s.plan=[...s.plans[s.round]];s.eventIndex=0;s.event=null;s.lastRuling=null;s.auditStarted=false;s.auditDeadline=null;s.nextEventAt=null;s.frozenAt=null;s.falseUsed=false;
 s.answers={};s.ready=[];s.result=null;s.caught=[];s.missed=[];s.objections=[];s.accusations={};s.bonus=0;s.penalties=0;s.bankBefore=s.teamScore;s.earned=0;s.claimedAward=0;s.claimedTotal=s.teamScore;s.double=s.plan.includes('double')||s.round%3===2;s.rate=s.double?200:100;s.finale=s.round>=s.total-3;s.reaction=(s.finale?Math.min(2,s.objectionSeconds):s.objectionSeconds)*1000;
 s.phase='answer';s.questionRemaining=(s.questionSeconds||0)*1000;s.questionDeadline=now+s.questionRemaining;
}
function earlyType(type){return ['wording','swap','fee'].includes(type);}
function queueEvent(s,now){if(s.event||s.eventIndex>=s.plan.length||Number.isFinite(s.nextEventAt))return;const type=s.plan[s.eventIndex];if((earlyType(type)&&Object.keys(s.answers).length>0)||s.auditStarted)s.nextEventAt=now+700;}
function originalAward(s){return Object.values(s.answers).filter(a=>a===s.original.answer).length*s.rate;}
function stolenFor(s,type){return type==='double'?s.earned/2:type==='fee'?100:type==='arithmetic'?100:Math.min(s.earned,100);}
function updateLedger(s){
 s.earned=originalAward(s);const types=[...s.missed,...(s.event?[s.event.type]:[])];const theft=types.reduce((n,t)=>n+stolenFor(s,t),0);
 const arithmetic=types.filter(t=>t==='arithmetic').length*100;
 s.claimedAward=s.earned-(theft-arithmetic);
 s.claimedTotal=Math.max(0,s.bankBefore+s.claimedAward+s.bonus-s.penalties)-arithmetic;
}
function startAudit(s,now){s.auditStarted=true;s.phase='audit';s.auditDeadline=now+(s.plan.length?1200:s.reaction);updateLedger(s);queueEvent(s,now);}
function applyEvent(s,now){
 const type=s.plan[s.eventIndex];
 // A withheld bonus must change the visible payout. Zero earned means no provable trick.
 if(type==='double'&&originalAward(s)===0){s.eventIndex++;s.nextEventAt=null;s.auditDeadline=now+1000;updateLedger(s);return;}
 s.event={type,startedAt:now,deadline:now+s.reaction};s.nextEventAt=null;
 if(type==='swap'){[s.liveOptions[0],s.liveOptions[1]]=[s.liveOptions[1],s.liveOptions[0]];[s.liveMap[0],s.liveMap[1]]=[s.liveMap[1],s.liveMap[0]];}
 if(type==='wording'){const replacements=[['mindste','største'],['største','mindste'],['første','sidste'],['ældste','yngste']];const pair=replacements.find(([a])=>s.liveQuestion.toLowerCase().includes(a));if(pair)s.liveQuestion=s.liveQuestion.replace(new RegExp(pair[0],'i'),pair[1]);else s.liveInstruction='Vælg et forkert svar.';}
 if(type==='fee')s.liveFee=100;
 updateLedger(s);
}
function finishEvent(s,caught,now){const type=s.event?.type;if(type){(caught?s.caught:s.missed).push(type);s.eventIndex++;s.event=null;}s.nextEventAt=null;s.auditDeadline=now+1000;updateLedger(s);}
function finishRound(s){
 s.earned=originalAward(s);const theft=s.missed.reduce((n,t)=>n+stolenFor(s,t),0),correct=s.players.map((_,i)=>s.answers[i]===s.original.answer?i:-1).filter(i=>i>=0);
 for(const i of correct){s.players[i].correct++;s.players[i].score+=s.rate;}
 s.teamScore=Math.max(0,s.bankBefore+s.earned+s.bonus-s.penalties-theft);s.claimedTotal=s.teamScore;
 s.result={answers:{...s.answers},answer:s.original.answer,correctPlayers:correct,earned:s.earned,stolen:theft,bonus:s.bonus,penalty:s.penalties,caught:[...s.caught],missed:[...s.missed],honest:s.plan.length===0,bankBefore:s.bankBefore,total:s.teamScore};
 s.history.push({round:s.round+1,...s.result});s.phase='reveal';s.ready=[];
}
export function quizmasterQuestion(s){return s.original||s.questions[s.qIndex];}
export function quizmasterInput(s,player,choice,now){
 if(s.paused||!s.players[player]||!Number.isInteger(choice)||choice<0||choice>3)return false;
 quizmasterTick(s,now);
 if(['objection','accuse'].includes(s.phase)){if(!s.objections.includes(player)||s.accusations[player]!==undefined)return false;s.accusations[player]=choice;if(s.phase==='accuse'&&s.objections.every(i=>s.accusations[i]!==undefined))ruleOnObjection(s,now);return true;}
 if(s.phase!=='answer'||s.answers[player]!==undefined)return false;
 s.answers[player]=s.liveMap[choice];queueEvent(s,now);if(modeAll(s))startAudit(s,now);return true;
}
export function quizmasterBuzz(s,player,now){
 if(s.paused||!s.players[player])return false;
 quizmasterTick(s,now);
 if(s.phase==='objection'){if(now>=s.objectionDeadline||s.objections.includes(player))return false;s.objections.push(player);return true;}
 if(!['answer','audit'].includes(s.phase))return modeReady(s,player,now,quizmasterAdvance,['host-briefing','ruling','reveal']);
 const valid=!!s.event&&now<s.event.deadline;if(!valid&&s.falseUsed)return false;
 s.returnPhase=s.phase;s.frozenAt=now;s.objectionDeadline=valid?s.event.deadline:now+s.reaction;s.objectionValid=valid;s.objections=[player];s.accusations={};s.phase='objection';if(!valid)s.falseUsed=true;return true;
}
function ruleOnObjection(s,now){
 const vote=modeVote(s.accusations,4),expected=s.objectionValid?HOST_TRICKS[s.event.type].accusation:null,success=expected!==null&&vote.choice===expected,kind=s.event?.type;
 if(success){s.evidence++;const reward=s.objections.length*100;s.bonus+=reward;for(const i of s.objections){s.players[i].objections++;s.players[i].score+=100;}finishEvent(s,true,now);s.liveQuestion=s.original.question;s.liveInstruction='Vælg det rigtige svar.';s.liveOptions=[...s.original.options];s.liveMap=[0,1,2,3];s.liveFee=0;}
 else{s.penalties+=100;if(s.objectionValid)finishEvent(s,false,now);}
 s.lastRuling={success,expected,choice:vote.choice,kind,players:[...s.objections],bonus:success?s.objections.length*100:0,falseAlarm:!s.objectionValid};s.phase='ruling';s.ready=[];updateLedger(s);
}
export function quizmasterTick(s,now){
 if(s.paused)return false;let changed=false;
 if(s.phase==='objection'&&now>=s.objectionDeadline){s.phase='accuse';s.accuseDeadline=now+8000;changed=true;if(s.objections.every(i=>s.accusations[i]!==undefined))ruleOnObjection(s,now);}
 if(s.phase==='accuse'&&now>=s.accuseDeadline){ruleOnObjection(s,now);return true;}
 if(!['answer','audit'].includes(s.phase))return changed;
 if(s.phase==='answer'&&s.questionSeconds){s.questionRemaining=Math.max(0,s.questionDeadline-now);if(!s.questionRemaining){for(let i=0;i<s.players.length;i++)if(s.answers[i]===undefined)s.answers[i]=null;startAudit(s,now);changed=true;}}
 if(s.event&&now>=s.event.deadline){finishEvent(s,false,now);changed=true;}
 queueEvent(s,now);
 if(Number.isFinite(s.nextEventAt)&&now>=s.nextEventAt){applyEvent(s,now);changed=true;}
 if(s.phase==='audit'&&!s.event&&s.eventIndex>=s.plan.length&&now>=s.auditDeadline){finishRound(s);return true;}
 return changed;
}
export function quizmasterAdvance(s,now){
 if(s.paused)return;
 if(s.phase==='host-briefing'){beginRound(s,now);return;}
 if(s.phase==='ruling'){
  const delta=now-s.frozenAt;if(Number.isFinite(s.questionDeadline))s.questionDeadline+=delta;if(Number.isFinite(s.nextEventAt))s.nextEventAt+=delta;
  s.phase=s.returnPhase;s.auditDeadline=now+1000;s.frozenAt=null;s.objections=[];s.accusations={};s.ready=[];queueEvent(s,now);return;
 }
 if(s.phase!=='reveal')return;
 if(s.round+1>=s.total){s.won=s.evidence>=s.evidenceTarget&&s.teamScore>=s.jackpotGoal;s.phase='finished';return;}
 s.round++;beginRound(s,now);
}
