export function modeRandom(s){let x=s.seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296;}
export function modeShuffle(s,items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(modeRandom(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function modeSeed(seed){return (seed??Math.floor(Math.random()*4294967295))>>>0||1234567;}
export function modeVote(answers,count){const votes=[0,0,0,0];for(const a of Object.values(answers))if(Number.isInteger(a)&&a<count)votes[a]++;const high=Math.max(...votes),winners=votes.map((v,i)=>v===high&&v>0?i:-1).filter(i=>i>=0);return {votes,choice:winners.length===1?winners[0]:null};}
export function modeShift(s,delta){for(const key of ['revealStartedAt','revealDeadline','questionDeadline','observeDeadline','nextEventAt','auditDeadline','objectionDeadline','accuseDeadline','frozenAt','transitionDeadline','banterAt','showStartedAt'])if(Number.isFinite(s[key]))s[key]+=delta;if(s.event){s.event.deadline+=delta;s.event.startedAt+=delta;}}
export function modePause(s,now,tick){if(s.paused)return;tick(s,now);s.paused=true;s.pausedAt=now;}
export function modeResume(s,now){if(!s.paused)return;modeShift(s,now-s.pausedAt);s.paused=false;delete s.pausedAt;}
export function modeAll(s,answers=s.answers,eligible=s.players.map((_,i)=>i)){return eligible.every(i=>answers[i]!==undefined);}
export function modeReady(s,player,now,advance,phases){if(s.paused||!s.players[player]||!phases.includes(s.phase))return false;if(!s.ready.includes(player))s.ready.push(player);if(s.ready.length===s.players.length)advance(s,now);return true;}
