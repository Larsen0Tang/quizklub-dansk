// Presentation statistics only: these never change scores, eligibility or game rules.
export function rememberRound(s,answers,correctAnswer,{subject=null,potato=false}={}){
 const h=s.highlights??={players:s.players.map(()=>({streak:0,best:0,correct:0,attempts:0})),clean:0,bestClean:0,rounds:0,history:[]};
 const entries=Object.entries(answers).filter(([i])=>Number(i)!==subject),right=[];
 if(!entries.length)return;
 for(const [id,answer] of entries){const i=Number(id),p=h.players[i];if(!p)continue;p.attempts++;if(answer===correctAnswer){p.correct++;p.streak++;p.best=Math.max(p.best,p.streak);right.push(i);}else p.streak=0;}
 const clean=entries.length===right.length;
 h.clean=clean?h.clean+1:0;h.bestClean=Math.max(h.bestClean,h.clean);h.rounds++;
 h.history.push({round:s.round,right,total:entries.length,clean,potato});if(h.history.length>60)h.history.shift();
 h.last={round:s.round,right,total:entries.length,clean,potato};
}
export function avatarMood(s,i){
 if(s.paused)return 'calm';
 if(s.phase==='finished')return 'win';
 if(s.game==='heroes'){
  if(s.phase==='combat-result')return s.result?.correctPlayers?.includes(i)?'win':'oops';
  return s.answers[i]!==undefined||s.ready.includes(i)?'ready':s.phase==='combat'?'thinking':'happy';
 }
 if(s.game==='quizmaster'){
  // Only public actions/results affect player expressions, never the secret event.
  if(s.phase==='ruling'&&s.lastRuling?.players.includes(i))return s.lastRuling.success?'win':'oops';
  if(s.phase==='reveal')return s.answers[i]===s.result?.answer?'win':'oops';
  if(s.objections?.includes(i)&&(s.protestOpen||s.phase==='accuse'))return 'surprised';
 }
 if(s.game==='potato')return s.phase==='reveal'?(s.result?.holder===i?'oops':'happy'):s.holder===i?'surprised':'ready';
 if(s.phase==='reveal'&&s.result?.answers?.[i]!==undefined)return s.result.answers[i]===s.result.answer?'win':'oops';
 if(s.game==='guru'&&s.subject===i)return s.phase==='subject'?'thinking':s.phase==='reveal'?'win':'ready';
 if(s.game==='million'&&!s.players[i].alive)return 'calm';
 return s.answers[i]!==undefined||s.ready.includes(i)?'ready':'thinking';
}
