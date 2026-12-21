import {normalizePointlessAnswer,resolvePointlessAnswer,pointlessReviewCandidates} from './pointless-match.js';
export const POINTLESS_ZERO_BONUS=50;
export function pointlessScore(q,a){
 if(q.scoring_mode==='measured'){
  const p=a.popularity,rows=q.answers.map(x=>x.popularity),valid=p?.kind==='survey'&&p.survey_verified===true&&Number.isInteger(p.sample_size)&&p.sample_size>0&&rows.every(x=>x?.kind==='survey'&&x.survey_verified===true&&x.survey_id===p.survey_id&&x.sample_size===p.sample_size&&x.question_id===(q.sourceId||q.id)&&x.question_version===q.version&&x.question_text===q.question&&x.question_scope===q.scope&&Number.isInteger(x.respondent_count)&&x.respondent_count>=0&&x.respondent_count<=x.sample_size);
  if(!valid)throw Error('Spørgsmålet mangler en fuld, verificeret måling.');
  const percent=p.respondent_count/p.sample_size*100,bonus=p.respondent_count===0&&p.sample_size>=1000&&p.rare_answer_reviewed===true?POINTLESS_ZERO_BONUS:0;
  return {score:Math.min(100,Math.floor(percent+.5)),bonus,percent,scoreOrigin:'survey'};
 }
 const score=a.estimated_score??a.score;if(!Number.isInteger(score)||score<0||score>100||score===0&&!a.zero_reviewed)throw Error('Svaret mangler gyldige spilpoint.');
 return {score,bonus:score===0?POINTLESS_ZERO_BONUS:0,percent:null,scoreOrigin:'estimated'};
}
function incorrect(text,status='unknown',extra={}){return {text:String(text).trim(),score:100,bonus:0,matchedId:null,entityId:null,status,manual:false,percent:null,...extra};}
function matched(q,a,text,extra={}){return {text:String(text).trim(),matchedId:a.id,entityId:a.id,canonical:a.text,status:'matched',manual:false,...pointlessScore(q,a),...extra};}
export function matchPointlessAnswer(q,text){const found=resolvePointlessAnswer(q,text);return found.status==='matched'?matched(q,found.answer,text,{matchMethod:found.matchMethod}):incorrect(text,found.status,found);}
// Difficulty: '' or missing = the standard mix of Let and Normal; 'alle' = everything; otherwise one level id.
export function pointlessLevels(level){return !level?['let','normal']:level==='alle'?null:[level];}
export function pointlessDeck(bank,{pointlessRounds,rounds=6,pointlessPool='friendly',pointlessLevel='',pack,category,pointlessHistory=[]}={},rng=Math.random){
 const count=Number(pointlessRounds??rounds);if(!Number.isInteger(count)||count<1||count>12)throw Error('Vælg 1–12 runder.');
 const levels=pointlessLevels(pointlessLevel);
 const eligible=q=>!q.needsReview&&q.answer_set_complete===true&&(!levels||!q.difficulty||levels.includes(q.difficulty));
 if(pack==='pointless-animation'&&!category&&count>=2){
  const dreamBank=bank.filter(q=>q.category==='DreamWorks'),disneyBank=bank.filter(q=>q.category!=='DreamWorks');
  const dreamAvailable=dreamBank.filter(eligible).length,disneyAvailable=disneyBank.filter(eligible).length;
  if(dreamAvailable&&disneyAvailable){
   const firstDreamWorks=rng()<0.5;
   const half=Math.floor(count/2),preferredDream=half+(firstDreamWorks?count%2:0);
   const dreamCount=Math.min(dreamAvailable,Math.max(preferredDream,count-disneyAvailable));
   const dw=pointlessDeck(dreamBank,{pointlessRounds:dreamCount,pointlessLevel,pointlessPool,pointlessHistory},rng);
   const disney=pointlessDeck(disneyBank,{pointlessRounds:count-dreamCount,pointlessLevel,pointlessPool,pointlessHistory},rng);
   const a=firstDreamWorks?dw:disney,b=firstDreamWorks?disney:dw;
   const paired=Math.min(a.length,b.length);
   return a.slice(0,paired).flatMap((q,i)=>[q,b[i]]).concat(a.slice(paired),b.slice(paired));
  }
 }
 const pool=bank.filter(eligible);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 const seen=new Set(),groups=new Map();
 for(const q of pool){const key=q.family||normalizePointlessAnswer(q.question);if(seen.has(key)||q.answer_set_complete!==true||q.answers?.length<5||new Set(q.answers.map(a=>a.id)).size!==q.answers.length)continue;try{q.answers.forEach(a=>pointlessScore(q,a));}catch{continue;}seen.add(key);const family=q.closedSet?(q.theme||q.category):q.category;if(!groups.has(family))groups.set(family,[]);groups.get(family).push(q);}
 const deck=[];
 if(bank.length&&bank.every(q=>q.broad===true)){
  const all=[...groups.values()].flat();
  const normalized=q=>new Set(q.answers.map(a=>normalizePointlessAnswer(a.text)));
  const sets=new Map(all.map(q=>[q.id,normalized(q)]));
  const overlap=(a,b)=>{const aSet=sets.get(a.id),bSet=sets.get(b.id),n=[...aSet].filter(x=>bSet.has(x)).length;return n/(aSet.size+bSet.size-n);};
  const pool=all.slice();const countTheme=q=>deck.filter(p=>p.theme===q.theme).length;
  const story=q=>['figurer','sange','handling','steder','filmpriser','filmserier','stemmer','filmmusik','instruktører'].includes(q.theme);
  const formula=q=>/bogstav|titel|årtier|årstal|udgivelsesår|filmår|klassikere|nyere film/.test(q.theme);
  const subject=q=>q.subjectGroup||q.factKey||q.id;
  const lastSeen=new Map(pointlessHistory.map((id,i)=>[id,i]));
  const recency=q=>lastSeen.get(q.id)??-1;
  function choose(test){
   const ranked=pool.filter(test).sort((a,b)=>countTheme(a)-countTheme(b)||recency(a)-recency(b));
   const pick=ranked.find(q=>deck.every(p=>overlap(q,p)<0.70))||ranked[0];
   if(!pick)return false;deck.push(pick);pool.splice(pool.indexOf(pick),1);return true;
  }
  const unseenGroup=q=>!deck.some(p=>subject(p)===subject(q));
  // A normal animation game is about the films, not spelling or calendar arithmetic.
  const keyThemes=rng()<0.5?['sange','figurer']:['figurer','sange'];
  for(const kind of keyThemes)if(deck.length<count){if(!choose(q=>q.theme===kind&&!q.id.endsWith('sange-skurke')&&!q.id.endsWith('sange-prinsesser')))choose(q=>q.theme===kind);}
  while(deck.length<count&&choose(q=>story(q)&&unseenGroup(q))) {}
  while(deck.length<count&&choose(q=>story(q))) {}
  while(deck.length<count&&choose(q=>!formula(q)&&unseenGroup(q))) {}
  while(deck.length<count&&choose(q=>!formula(q))) {}
  while(deck.length<count&&choose(q=>formula(q)&&unseenGroup(q))) {}
  while(deck.length<count&&choose(()=>true)) {}
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 }else{
  // The standard bank has many more generated spelling clues than fact cards.
  // Don't sample by raw card count: balance subjects and take fact cards first.
  const formula=q=>q.name_based===true||/bogstav|titel|årtier|årstal|udgivelsesår|filmår|klassikere|nyere film/.test(q.theme||'');
  // Hand-made category questions (family without ":") are the most fun: about 70 % of a game.
  // Of the letter puzzles, position and letter-combination ones ("S som næstsidste bogstav") come last.
  const hand=q=>!!q.family&&!String(q.family).includes(":"),handTarget=Math.ceil(count*0.7);let handTaken=0;
  const fiddly=q=>/:(pos|double|same|startend|lacks|both|endhas|startlen|pre)$|^numword/.test(String(q.family||''));
  const seenCategories=new Map(),seenLevels=new Map();
  const candidates=[...groups].flatMap(([group,items])=>items.map(q=>({group,q})));
  while(deck.length<count&&candidates.length){
   const wantHand=handTaken<handTarget;
   candidates.sort((a,b)=>(wantHand?Number(hand(b.q))-Number(hand(a.q)):0) || Number(fiddly(a.q))-Number(fiddly(b.q)) || Number(formula(a.q))-Number(formula(b.q)) ||
    (seenCategories.get(a.group)||0)-(seenCategories.get(b.group)||0) ||
    (seenLevels.get(a.q.difficulty)||0)-(seenLevels.get(b.q.difficulty)||0));
   const {group,q}=candidates.shift();
   deck.push(q);if(hand(q))handTaken++;
   seenCategories.set(group,(seenCategories.get(group)||0)+1);
   seenLevels.set(q.difficulty,(seenLevels.get(q.difficulty)||0)+1);
  }
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 }
 if(deck.length<count)throw Error('Der er ikke nok Pointless-spørgsmål med de valgte emner. Vælg færre runder, en anden sværhedsgrad eller flere emner.');return deck;
}
export function makePointless({players,questions,pointlessRounds=6,questionSeconds=0,clock=0}){
 if(!players.length||players.length>4)throw Error('Vælg 1–4 spillere eller hold.');if(!questions.length)throw Error('Der mangler Pointless-spørgsmål.');
 const total=Math.min(Math.max(1,Math.min(12,Number(pointlessRounds)||6)),questions.length),seconds=Math.max(0,Math.min(300,Number(questionSeconds)||0));
 return {game:'pointless',version:4,mode:'competition',players:players.map(name=>({name,score:0,rawScore:0,bonus:0,valid:0,rare:0,zeros:0,best:null})),questions,total,round:0,qIndex:0,phase:'pointless-handoff',order:players.map((_,i)=>i),cursor:0,answers:{},ready:[],history:[],result:null,paused:false,questionSeconds:seconds,questionRemaining:seconds*1000,questionDeadline:clock,teamScore:0,error:'',review:null,lastAnswerPlayer:null};
}
export function pointlessQuestion(s){return s.questions[s.qIndex];}
export function pointlessPlayer(s){return s.order[s.cursor];}
export function pointlessStartTurn(s,now){if(s.paused||s.phase!=='pointless-handoff')return false;s.phase='pointless-write';s.draft='';s.error='';s.review=null;s.questionRemaining=s.questionSeconds*1000;s.questionDeadline=now+s.questionRemaining;return true;}
function recount(s){
 const rounds=[...s.history,...(!s.result?[{answers:s.answers}]:[])];
 s.players.forEach((p,i)=>{Object.assign(p,{score:0,rawScore:0,bonus:0,valid:0,rare:0,zeros:0,best:null});for(const round of rounds){const a=round.answers[i];if(round.voided||!a)continue;p.rawScore+=a.score;p.bonus+=a.bonus||0;p.score+=a.score-(a.bonus||0);if(a.matchedId!==null){p.valid++;if(a.score<=5)p.rare++;if(a.bonus)p.zeros++;p.best=p.best===null?a.score:Math.min(p.best,a.score);}}});
}
function taken(s,a,except=null){return Object.entries(s.answers).some(([i,b])=>Number(i)!==except&&!['pass','timeout'].includes(b.status)&&((a.entityId&&a.entityId===(b.entityId||b.matchedId))||(a.text&&normalizePointlessAnswer(a.text)===normalizePointlessAnswer(b.text))));}
function lockAnswer(s,a,now){
 if(taken(s,a)){s.error='Det svar er allerede brugt i denne runde. Vælg et andet.';return false;}
 const player=pointlessPlayer(s);s.answers[player]=a;s.lastAnswerPlayer=player;s.cursor++;s.draft='';s.review=null;s.error='';s.phase='pointless-reveal';s.revealStartedAt=now;s.revealValue=100;s.revealDuration=pointlessRevealDuration(a.score);s.revealDeadline=now+s.revealDuration;s.feedbackSoundPlayed=false;return true;
}
export function pointlessRevealDuration(score){return score===100?1000:700+(100-Math.max(10,score))*45+Math.max(0,10-score)*140;}
function finishReveal(s){
 s.phase='pointless-feedback';s.revealValue=s.answers[s.lastAnswerPlayer].score;
 if(s.cursor===s.players.length){s.result={round:s.round,questionId:pointlessQuestion(s).id,answers:structuredClone(s.answers),order:[...s.order],voided:false};s.history.push(s.result);}recount(s);return true;
}
export function pointlessSubmit(s,text,now){
 if(s.paused||s.phase!=='pointless-write'||pointlessTick(s,now))return false;
 const value=String(text??'').trim();if(!value||value.length>120){s.error='Skriv ét svar, eller vælg Pas.';return false;}s.draft=value;
 const a=matchPointlessAnswer(pointlessQuestion(s),value);if(taken(s,a)){s.error='Det svar er allerede brugt i denne runde. Vælg et andet.';return false;}
 if(a.status==='ambiguous'&&pointlessQuestion(s).closedSet){s.error='Skriv det fulde navn. Intet svar er låst endnu.';return false;}
 if(a.status==='ambiguous'){s.questionRemaining=s.questionSeconds?Math.max(0,s.questionDeadline-now):0;s.review={text:value,candidates:a.candidates||[],search:value,status:a.status};s.phase='pointless-review';s.error='';return true;}
 return lockAnswer(s,a,now);
}
export function pointlessReviewSearch(s,text){if(s.paused||s.phase!=='pointless-review')return false;s.review.search=String(text).slice(0,120);s.review.candidates=pointlessReviewCandidates(pointlessQuestion(s),s.review.search);return true;}
export function pointlessResolve(s,id,now){
 if(s.paused||s.phase!=='pointless-review')return false;
 if(id==='edit'){s.phase='pointless-write';s.questionDeadline=now+s.questionRemaining;s.review=null;s.error='';return true;}
 if(id==='wrong')return lockAnswer(s,incorrect(s.review.text,'unknown',{manual:true}),now);
 if(!s.review.candidates.some(a=>a.id===id))return false;
 const q=pointlessQuestion(s),a=q.answers.find(a=>a.id===id),c=s.review.candidates.find(a=>a.id===id),result=a?matched(q,a,s.review.text,{manual:true,matchMethod:'confirmed'}):incorrect(s.review.text,'incorrect',{entityId:id,canonical:c.text,manual:true});
 if(taken(s,result)){s.phase='pointless-write';s.questionDeadline=now+s.questionRemaining;s.review=null;s.error='Det svar er allerede brugt i denne runde. Vælg et andet.';return true;}return lockAnswer(s,result,now);
}
export function pointlessPass(s,now){if(s.paused||s.phase!=='pointless-write'||pointlessTick(s,now))return false;return lockAnswer(s,incorrect('','pass'),now);}
export function pointlessTick(s,now){
 if(s.paused)return false;
 if(s.phase==='pointless-reveal'){
  const elapsed=Math.max(0,now-s.revealStartedAt-700),target=s.answers[s.lastAnswerPlayer].score;
  s.revealValue=Math.max(target,elapsed<=4050?100-Math.floor(elapsed/45):10-Math.floor((elapsed-4050)/140));
  return now>=s.revealDeadline?finishReveal(s):false;
 }
 if(s.phase!=='pointless-write'||!s.questionSeconds)return false;s.questionRemaining=Math.max(0,s.questionDeadline-now);return s.questionRemaining>0?false:lockAnswer(s,incorrect('','timeout'),now);
}
export function pointlessAdvance(s){
 if(s.paused)return false;if(s.phase==='pointless-feedback'){s.phase=s.cursor<s.players.length?'pointless-handoff':'pointless-results';return true;}
 if(s.phase!=='pointless-results')return false;if(s.round+1>=s.total){s.phase='finished';return true;}
 s.round++;s.qIndex++;s.cursor=0;s.answers={};s.result=null;s.ready=[];s.error='';s.review=null;s.lastAnswerPlayer=null;s.order=s.players.map((_,i)=>(i+s.round)%s.players.length);s.phase='pointless-handoff';return true;
}
export function pointlessCorrect(s,player,answerId){
 if(s.paused||s.phase!=='pointless-results'||s.result.voided||!s.players[player])return false;
 const q=pointlessQuestion(s);if(q.closedSet)return false;const match=answerId==='wrong'?null:q.answers.find(a=>a.id===answerId),prior=s.result.answers[player];if(answerId!=='wrong'&&!match||!prior||['timeout','pass'].includes(prior.status))return false;
 const a=match?matched(q,match,prior.text,{manual:true}):incorrect(prior.text,'unknown',{manual:true});if(taken(s,a,player)){s.error='Svaret er allerede brugt af et andet hold. Rettelsen blev ikke gemt.';return false;}
 s.result.answers[player]=a;s.history[s.history.length-1]=s.result;s.answers=structuredClone(s.result.answers);s.error='';recount(s);return true;
}
export function pointlessVoidRound(s){if(s.paused||s.phase!=='pointless-results'||s.result.voided)return false;s.result.voided=true;s.history[s.history.length-1]=s.result;recount(s);return true;}
export function pointlessRanking(s){return s.players.map((p,i)=>({...p,index:i})).sort((a,b)=>a.score-b.score);}
