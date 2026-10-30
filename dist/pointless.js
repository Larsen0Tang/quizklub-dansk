// Keyboard-only, simultaneous-question competition. Low source scores win.
export function normalizePointlessAnswer(value){
 return String(value??'').normalize('NFKC').toLocaleLowerCase('da').replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^(en|et|the|an|a)\s+(?=\S)/,'').replace(/\s+/g,' ');
}
export function matchPointlessAnswer(question,text){
 const key=normalizePointlessAnswer(text);
 const matches=key?question.answers.filter(a=>[a.text,...(a.aliases||[]),...(a.aliases_en||[])].some(alias=>normalizePointlessAnswer(alias)===key)):[];
 if(matches.length!==1)return {text:String(text).trim(),score:100,matchedId:null,status:matches.length?'ambiguous':'unknown',manual:false};
 const a=matches[0];return {text:String(text).trim(),score:a.score,matchedId:a.id,status:'matched',manual:false};
}
export function pointlessDeck(bank,{pointlessRounds,rounds=6}={},rng=Math.random){
 const count=Number(pointlessRounds??rounds),pool=[...bank];
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 const seen=new Set(),deck=[];
 for(const q of pool){const key=q.family||normalizePointlessAnswer(q.question);if(seen.has(key)||!q.answers?.length||!q.answers.every(a=>Number.isInteger(a.score)&&a.score>=0&&a.score<=100))continue;seen.add(key);deck.push(q);if(deck.length>=count)break;}
 if(deck.length<count)throw Error('Der er ikke nok forskellige Pointless-spørgsmål. Vælg færre runder.');return deck;
}
export function makePointless({players,questions,pointlessRounds=6,questionSeconds=0,clock=0}){
 if(!players.length||players.length>4)throw Error('Vælg 1–4 spillere eller hold.');
 if(!questions.length)throw Error('Der mangler Pointless-spørgsmål.');
 const total=Math.min(Math.max(1,Math.min(12,Number(pointlessRounds)||6)),questions.length);
 const seconds=Math.max(0,Math.min(300,Number(questionSeconds)||0));
 return {game:'pointless',mode:'competition',players:players.map(name=>({name,score:0,valid:0,rare:0,best:null})),questions,total,round:0,qIndex:0,phase:'pointless-handoff',order:players.map((_,i)=>i),cursor:0,answers:{},ready:[],history:[],result:null,paused:false,questionSeconds:seconds,questionRemaining:seconds*1000,questionDeadline:clock,teamScore:0};
}
export function pointlessQuestion(s){return s.questions[s.qIndex];}
export function pointlessPlayer(s){return s.order[s.cursor];}
export function pointlessStartTurn(s,now){
 if(s.paused||s.phase!=='pointless-handoff')return false;
 s.phase='pointless-write';s.draft='';s.draftVisible=false;s.questionRemaining=s.questionSeconds*1000;s.questionDeadline=now+s.questionRemaining;return true;
}
function recount(s){
 s.players.forEach((p,i)=>{p.score=0;p.valid=0;p.rare=0;p.best=null;for(const round of s.history){if(round.voided)continue;const a=round.answers[i];p.score+=a.score;if(a.matchedId!==null){p.valid++;if(a.score<=5)p.rare++;p.best=p.best===null?a.score:Math.min(p.best,a.score);}}});
}
function lockAnswer(s,answer){
 s.answers[pointlessPlayer(s)]=answer;s.cursor++;s.draft='';s.draftVisible=false;
 if(s.cursor<s.players.length){s.phase='pointless-handoff';return true;}
 s.phase='pointless-results';s.result={round:s.round,questionId:pointlessQuestion(s).id,answers:structuredClone(s.answers),voided:false};s.history.push(s.result);recount(s);return true;
}
export function pointlessSubmit(s,text,now){
 if(s.paused||s.phase!=='pointless-write')return false;
 if(pointlessTick(s,now))return false;
 const value=String(text??'').trim();if(!value||value.length>120)return false;
 return lockAnswer(s,matchPointlessAnswer(pointlessQuestion(s),value));
}
export function pointlessPass(s,now){
 if(s.paused||s.phase!=='pointless-write')return false;if(pointlessTick(s,now))return false;
 return lockAnswer(s,{text:'',score:100,matchedId:null,status:'pass',manual:false});
}
export function pointlessTick(s,now){
 if(s.paused||s.phase!=='pointless-write'||!s.questionSeconds)return false;
 s.questionRemaining=Math.max(0,s.questionDeadline-now);if(s.questionRemaining>0)return false;
 return lockAnswer(s,{text:'',score:100,matchedId:null,status:'timeout',manual:false});
}
export function pointlessAdvance(s){
 if(s.paused||s.phase!=='pointless-results')return false;
 if(s.round+1>=s.total){s.phase='finished';return true;}
 s.round++;s.qIndex++;s.cursor=0;s.answers={};s.result=null;s.ready=[];s.order=s.players.map((_,i)=>(i+s.round)%s.players.length);s.phase='pointless-handoff';return true;
}
export function pointlessCorrect(s,player,answerId){
 if(s.paused||s.phase!=='pointless-results'||s.result.voided||!s.players[player])return false;
 const match=answerId==='wrong'?null:pointlessQuestion(s).answers.find(a=>a.id===answerId);
 if(answerId!=='wrong'&&!match)return false;
 const prior=s.result.answers[player];if(!prior||prior.status==='timeout'||prior.status==='pass')return false;
 s.result.answers[player]={...prior,matchedId:match?.id??null,score:match?.score??100,status:match?'matched':'unknown',manual:true};
 // result and history are no longer the same object after JSON restore.
 s.history[s.history.length-1]=s.result;s.answers=structuredClone(s.result.answers);recount(s);return true;
}
export function pointlessVoidRound(s){
 if(s.paused||s.phase!=='pointless-results'||s.result.voided)return false;
 s.result.voided=true;s.history[s.history.length-1]=s.result;recount(s);return true;
}
export function pointlessRanking(s){return s.players.map((p,i)=>({...p,index:i})).sort((a,b)=>a.score-b.score);}
