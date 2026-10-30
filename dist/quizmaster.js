import {modeSeed,modeShuffle,modeRandom,modeAll,modeVote,modeReady} from './mode-common.js';

export const ACCUSATIONS=['Spørgsmålet eller svar-instruktionen blev ændret','To svarmuligheder byttede plads','Slutsummen er regnet forkert','Et nyt gebyr blev tilføjet'];
export const HOST_TRICKS={wording:{name:'Ændret spørgsmål eller instruktion',accusation:0},swap:{name:'Ombyttede svar',accusation:1},arithmetic:{name:'Forkert regnestykke',accusation:2},double:{name:'Manglende dobbeltbonus',accusation:3},fee:{name:'Uanmeldt gebyr',accusation:3}};
export function quizmasterAccusations(s){const labels=[...ACCUSATIONS];if((s.event?.type||s.lastRuling?.kind)==='double'||(s.double&&(s.event?.type||s.lastRuling?.kind)!=='fee'))labels[3]='Den lovede dobbeltbonus blev ikke udbetalt';return labels;}
const LIVE_PHASES=['answer','audit'];
const delay=s=>1100+Math.floor(modeRandom(s)*1900);

export function makeQuizmaster({players,questions,questionSeconds=25,quizmasterRounds=10,objectionSeconds=3,clock=0,seed}){
 const total=Math.min(Number(quizmasterRounds)||10,questions.length);
 const s={game:'quizmaster',version:2,mode:'collaborative',players:players.map(name=>({name,score:0,correct:0,objections:0})),questions,seed:modeSeed(seed),total,round:0,qIndex:0,phase:'host-briefing',answers:{},ready:[],result:null,paused:false,questionSeconds,questionRemaining:0,questionDeadline:clock,teamScore:0,evidence:0,evidenceTarget:Math.max(3,Math.ceil(total*.5)),jackpotGoal:players.length*100*total*.4,objectionSeconds:Math.max(1,Math.min(3,Number(objectionSeconds)||3)),history:[],won:false,showStartedAt:clock,banterIndex:0,showCue:0,showCueType:null};
 const lesson=modeShuffle(s,['swap','arithmetic','wording','double','fee']);
 const honest=1+Math.floor(modeRandom(s)*Math.max(1,total-5));
 s.version=3;s.plans=Array.from({length:total},(_,i)=>i<total-3&&(i===honest||i===honest+2)?[]:[lesson[i%5]]);
 return s;
}
function cue(s,type){s.showCue=(s.showCue||0)+1;s.showCueType=type;}
function beginRound(s,now){
 s.qIndex=s.round;s.original={...s.questions[s.qIndex],options:[...s.questions[s.qIndex].options]};
 s.liveOptions=[...s.original.options];s.liveMap=[0,1,2,3];s.liveInstruction='Vælg det rigtige svar.';s.liveQuestion=s.original.question;s.liveFee=0;
 s.plan=s.plans[s.round].slice(0,1);s.eventIndex=0;s.event=null;s.lastRuling=null;s.auditStarted=false;s.auditDeadline=null;s.nextEventAt=null;s.frozenAt=null;s.falseUsed=false;s.protestOpen=false;s.transitionDeadline=null;s.accusationLabels=null;s.protestReason=null;
 s.answers={};s.ready=[];s.result=null;s.caught=[];s.missed=[];s.objections=[];s.accusations={};s.bonus=0;s.penalties=0;s.bankBefore=s.teamScore;s.earned=0;s.claimedAward=0;s.claimedTotal=s.teamScore;
 s.double=s.plan.includes('double')||s.round%3===2;s.rate=s.double?200:100;s.finale=s.round>=s.total-3;s.reaction=(s.finale?Math.min(2,s.objectionSeconds):s.objectionSeconds)*1000;
 s.phase='answer';s.questionRemaining=(s.questionSeconds||0)*1000;s.questionDeadline=now+s.questionRemaining;s.banterAt=now+4200;s.banterIndex=s.round;
 cue(s,s.finale&&s.round===s.total-3?'finale':'question');
}
function earlyType(type){return ['wording','swap','fee'].includes(type);}
function queueEvent(s,now){
 if(s.protestOpen||s.event||s.eventIndex>=s.plan.length||Number.isFinite(s.nextEventAt))return;
 const type=s.plan[s.eventIndex];
 if((earlyType(type)&&Object.keys(s.answers).length>0)||s.auditStarted)s.nextEventAt=now+delay(s);
}
function originalAward(s){return Object.values(s.answers).filter(a=>a===s.original.answer).length*s.rate;}
function stolenFor(s,type){return type==='double'?s.earned/2:type==='fee'||type==='arithmetic'?100:0;}
function updateLedger(s){
 s.earned=originalAward(s);const types=[...s.missed,...(s.event?[s.event.type]:[])];
 const theft=types.reduce((n,t)=>n+stolenFor(s,t),0),arithmetic=types.filter(t=>t==='arithmetic').length*100;
 s.claimedAward=s.earned-(theft-arithmetic);s.claimedTotal=Math.max(0,s.bankBefore+s.claimedAward+s.bonus-s.penalties)-arithmetic;
}
function startAudit(s,now){s.auditStarted=true;s.phase='audit';s.auditDeadline=now+4200+delay(s);updateLedger(s);queueEvent(s,now);}
function applyEvent(s,now){
 const type=s.plan[s.eventIndex];
 if(type==='double'&&originalAward(s)===0){s.eventIndex++;s.nextEventAt=null;updateLedger(s);return;}
 // Only the actual card/accounting mutation signals the trick. No cue, mood change or visible clock.
 s.event={type,startedAt:now,deadline:now+s.reaction};s.nextEventAt=null;
 if(type==='swap'){[s.liveOptions[0],s.liveOptions[1]]=[s.liveOptions[1],s.liveOptions[0]];[s.liveMap[0],s.liveMap[1]]=[s.liveMap[1],s.liveMap[0]];}
 if(type==='wording'){
  const replacements=[['mindste','største'],['største','mindste'],['første','sidste'],['ældste','yngste']];const pair=replacements.find(([a])=>s.liveQuestion.toLowerCase().includes(a));
  if(pair)s.liveQuestion=s.liveQuestion.replace(new RegExp(pair[0],'i'),pair[1]);else s.liveInstruction='Vælg et forkert svar.';
 }
 if(type==='fee')s.liveFee=100;
 updateLedger(s);
}
function finishEvent(s,caught,now){
 const type=s.event?.type;if(type){(caught?s.caught:s.missed).push(type);s.eventIndex++;s.event=null;}
 s.nextEventAt=null;s.auditDeadline=Math.max(s.auditDeadline||0,now+1200);updateLedger(s);
}
function finishRound(s,now){
 s.earned=originalAward(s);const theft=s.missed.reduce((n,t)=>n+stolenFor(s,t),0),correct=s.players.map((_,i)=>s.answers[i]===s.original.answer?i:-1).filter(i=>i>=0);
 for(const i of correct){s.players[i].correct++;s.players[i].score+=s.rate;}
 s.teamScore=Math.max(0,s.bankBefore+s.earned+s.bonus-s.penalties-theft);s.claimedTotal=s.teamScore;
 s.result={answers:{...s.answers},answer:s.original.answer,correctPlayers:correct,earned:s.earned,stolen:theft,bonus:s.bonus,penalty:s.penalties,caught:[...s.caught],missed:[...s.missed],honest:s.plan.length===0,bankBefore:s.bankBefore,total:s.teamScore};
 s.history.push({round:s.round+1,...s.result});s.phase='reveal';s.ready=[];s.transitionDuration=6500;s.transitionDeadline=now+s.transitionDuration;cue(s,'receipt');
}
function openAccusation(s,now){s.returnPhase=s.phase;s.frozenAt=now;s.protestOpen=false;s.phase='accuse';s.accuseDeadline=now+12000;s.accusationLabels=quizmasterAccusations(s);}
export function quizmasterQuestion(s){return s.original||s.questions[s.qIndex];}
export function quizmasterInput(s,player,choice,now){
 if(s.paused||!s.players[player]||!Number.isInteger(choice)||choice<0||choice>3)return false;
 const phase=s.phase;quizmasterTick(s,now);if(s.phase!==phase)return false;
 if(s.phase==='accuse'){
  if(!s.objections.includes(player)||s.accusations[player]!==undefined)return false;
  s.accusations[player]=choice;if(s.objections.every(i=>s.accusations[i]!==undefined))ruleOnObjection(s,now);return true;
 }
 if(s.phase!=='answer'||s.answers[player]!==undefined)return false;
 s.answers[player]=s.liveMap[choice];queueEvent(s,now);if(modeAll(s))startAudit(s,now);return true;
}
export function quizmasterBuzz(s,player,now){
 if(s.paused||!s.players[player])return false;
 quizmasterTick(s,now);
 if(!LIVE_PHASES.includes(s.phase))return modeReady(s,player,now,quizmasterAdvance,['host-briefing']);
 if(s.protestOpen){if(now>=s.objectionDeadline||s.objections.includes(player))return false;s.objections.push(player);cue(s,'buzz');return true;}
 const valid=!!s.event&&now<s.event.deadline;if(!valid&&s.falseUsed)return false;
 s.objectionDeadline=valid?s.event.deadline:now+s.reaction;s.objectionValid=valid;s.protestOpen=true;s.objections=[player];s.accusations={};
 s.protestReason=valid?null:s.missed.length?'late':'no-change';
 if(!valid){s.falseUsed=true;s.nextEventAt=null;}
 cue(s,'buzz');return true;
}
function ruleOnObjection(s,now){
 const vote=modeVote(s.accusations,4),expected=s.objectionValid&&s.event?HOST_TRICKS[s.event.type].accusation:null,correctAccusers=s.objections.filter(i=>s.accusations[i]===expected),success=expected!==null&&correctAccusers.length>0,kind=s.event?.type;
 if(success){
  s.evidence++;s.bonus+=s.objections.length*100;for(const i of s.objections){s.players[i].objections++;s.players[i].score+=100;}
  finishEvent(s,true,now);s.liveQuestion=s.original.question;s.liveInstruction='Vælg det rigtige svar.';s.liveOptions=[...s.original.options];s.liveMap=[0,1,2,3];s.liveFee=0;
 }else{s.penalties+=100;if(s.objectionValid)finishEvent(s,false,now);}
 s.lastRuling={success,expected,choice:vote.choice,kind,players:[...s.objections],correctAccusers,expectedLabel:expected===null?null:(s.accusationLabels||quizmasterAccusations(s))[expected],bonus:success?s.objections.length*100:0,falseAlarm:!s.objectionValid,reason:s.protestReason};
 s.phase='ruling';s.ready=[];s.transitionDuration=3800;s.transitionDeadline=now+s.transitionDuration;updateLedger(s);cue(s,success?'caught':'rejected');
}
function upgrade(s,now){
 if(s.version===3)return;s.version=3;s.showStartedAt=now;s.banterIndex=0;s.banterAt=now+4200;s.showCue=0;
 s.plans=s.plans.map(p=>p.slice(0,1));
 if(s.plan){s.plan=s.event?[s.event.type]:s.plan.slice(0,1);s.eventIndex=s.event?0:Math.min(s.eventIndex,1);if(s.eventIndex>=s.plan.length)s.nextEventAt=null;}
 if(s.phase==='accuse')s.accusationLabels=quizmasterAccusations(s);
 if(s.phase==='objection'){s.phase=s.returnPhase||'answer';s.protestOpen=true;s.accusations={};if(Number.isFinite(s.frozenAt))s.questionDeadline+=now-s.frozenAt;s.frozenAt=null;}
 if(['ruling','reveal'].includes(s.phase)){s.transitionDuration=s.phase==='ruling'?3800:6500;s.transitionDeadline=now+s.transitionDuration;}
}
export function quizmasterTick(s,now){
 if(s.paused)return false;upgrade(s,now);let changed=false;
 if(['ruling','reveal'].includes(s.phase)&&now>=s.transitionDeadline){quizmasterAdvance(s,now);return true;}
 if(s.phase==='accuse'){if(now>=s.accuseDeadline){ruleOnObjection(s,now);return true;}return false;}
 if(!LIVE_PHASES.includes(s.phase))return false;
 if(s.phase==='answer'&&s.questionSeconds){s.questionRemaining=Math.max(0,s.questionDeadline-now);if(!s.questionRemaining){for(let i=0;i<s.players.length;i++)if(s.answers[i]===undefined)s.answers[i]=null;startAudit(s,now);changed=true;}}
 if(s.protestOpen){if(now>=s.objectionDeadline){openAccusation(s,now);return true;}}
 else{
  if(s.event&&now>=s.event.deadline){finishEvent(s,false,now);changed=true;}
  queueEvent(s,now);
  if(Number.isFinite(s.nextEventAt)&&now>=s.nextEventAt){applyEvent(s,now);changed=true;}
  if(s.phase==='audit'&&!s.event&&s.eventIndex>=s.plan.length&&now>=s.auditDeadline){finishRound(s,now);return true;}
 }
 if(now>=s.banterAt){s.banterIndex++;s.banterAt=now+4800;changed=true;}
 return changed;
}
export function quizmasterAdvance(s,now){
 if(s.paused)return;
 if(s.phase==='host-briefing'){beginRound(s,now);return;}
 if(s.phase==='ruling'){
  const delta=now-s.frozenAt;if(Number.isFinite(s.questionDeadline))s.questionDeadline+=delta;
  s.phase=s.returnPhase;s.auditDeadline=now+2000;s.frozenAt=null;s.objections=[];s.accusations={};s.ready=[];s.transitionDeadline=null;s.banterAt=now+4200;queueEvent(s,now);return;
 }
 if(s.phase!=='reveal')return;
 if(s.round+1>=s.total){s.won=s.evidence>=s.evidenceTarget&&s.teamScore>=s.jackpotGoal;s.phase='finished';cue(s,s.won?'victory':'escape');return;}
 s.round++;beginRound(s,now);
}

// Persona depends on public progress and player actions, never on secret events or their schedule.
export function quizmasterPersona(s){
 const pressure=Math.min(100,Math.round((s.evidence||0)/s.evidenceTarget*100));
 let mood=pressure>=60?'furious':pressure>=25?'nervous':'smug',line='',audience='Publikum holder vejret';
 if(s.phase==='host-briefing'){line='Velkommen! Jeg hedder Viggo. Jeres penge er i meget … kreative hænder.';audience='Studiet er klar';}
 else if(s.phase==='finished'){mood=s.won?'defeated':'laughing';line=s.won?'Min advokat sagde, at ingen ville læse kontrakten.':'Tak for i aften! Udgangen er til venstre. Pengene bliver her.';audience=s.won?'STÅENDE APPLAUS':'Vi ses i retten, Viggo';}
 else if(s.phase==='ruling'){
  mood=s.lastRuling.success?pressure>=100?'furious':'shocked':'laughing';
  line=s.lastRuling.success?['Det var ikke snyd. Det var en kreativ fortolkning!','Hvem gav jer lov til at være et godt hold?','Jeg vil gerne tale med jeres matematiklærer.'][s.evidence%3]:['Ha! En helt almindelig, næsten troværdig vært.','Den protest kostede jer. Jeg sender ikke en kvittering.'][s.round%2];
  audience=s.lastRuling.success?s.lastRuling.players.length===s.players.length?'HELE HOLDET FANGEDE HAM!':'PUBLIKUM JUBLER!':'Viggo nyder det lidt for meget';
 }else if(s.protestOpen||s.phase==='accuse'){mood='shocked';line='Hov! Hvem har tændt de røde knapper?!';audience=s.objections.length+' på holdet har protesteret';}
 else if(s.phase==='reveal'){mood=s.result.missed.length?'laughing':pressure>=25?'nervous':'smug';line=s.result.missed.length?'Et flot regnskab. Jeg er især glad for min del.':s.result.honest?'Se! Jeg kan faktisk godt opføre mig ordentligt.':'Vi går straks videre. Ingen grund til at dvæle ved detaljerne.';audience=s.result.caught.length?'Flot samarbejde!':'Næste runde venter';}
 else{
  const calm=['I må gerne tænke højt. Bare ikke højere end min selvtillid.','Tag jer god tid. Mine penge har det fint her.','Jeg er vært, bogholder og min egen kontrolgruppe.','Svarene står på kortet. Det gør min charme desværre ikke.'];
  const tense=['Sikke et mistroisk lille selskab.','I behøver altså ikke studere alle de små tal.','Kan vi få lidt mere musik og lidt mindre matematik?','Jeg er helt rolig. Det er mikrofonen, der sveder.'];
  const final=['Sidste akt! Jeg har læst kontrakten. Næsten hele forsiden.','Præmien er lige her. Principielt.','Der er meget på spil. Især for mig.','Ingen forlader studiet før den sidste underskrift.'];
  line=(s.finale?final:pressure>=25?tense:calm)[(s.banterIndex||0)%4];audience=s.finale?'KONTRAKTFINALEN':s.phase==='audit'?'Viggo ordner regnskabet':'DIREKTE FRA STUDIO 13';
 }
 return {pressure,mood,line,audience,tier:pressure>=100?'Afsløret!':pressure>=60?'Desperat':pressure>=25?'Nervøs':'Selvsikker'};
}
