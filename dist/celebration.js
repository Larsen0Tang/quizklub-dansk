import {PERCENTAGES} from './engine.js';
import {makeGame} from './modes.js';
import {avatarSvg,AVATARS} from './players.js';

const partyEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const partyNumber=n=>new Intl.NumberFormat('da-DK').format(n);

export function sessionSetup(s){
 return {...s.settings,game:s.game,mode:s.mode,players:s.players.map(p=>p.name),questionSeconds:s.questionSeconds||0,
  fuse:s.fuse,rounds:s.settings?.rounds||s.total,cycles:s.settings?.cycles||s.total/s.players.length,
  pack:s.pack,category:s.category||'',bindings:[...(s.bindings||[])],inputMode:s.inputMode};
}
export function newSession(setup,questions,clock){
 const s=makeGame({...setup,questions,clock});
 s.settings={pointlessPool:setup.pointlessPool||'friendly',pointlessLevel:setup.pointlessLevel||'',tourObserveSeconds:setup.tourObserveSeconds,pointlessRounds:setup.pointlessRounds,adventureLength:setup.adventureLength,quizmasterRounds:setup.quizmasterRounds,objectionSeconds:setup.objectionSeconds,game:setup.game,mode:setup.mode,players:[...setup.players],rounds:setup.rounds,fuse:setup.fuse,cycles:setup.cycles,questionSeconds:setup.questionSeconds||0};
 s.bindings=[...setup.bindings];s.inputMode=setup.inputMode;s.pack=setup.pack;s.category=setup.category||'';
 s.unrated=s.game==='million'&&questions.some(q=>!Number.isFinite(q.difficulty));s.seen=questions[0]?[questions[0].id]:[];
 s.disabledCategories=[...(setup.disabledCategories||[])];
 return s;
}
export function resultSummary(s){
 const collab=s.mode==='collaborative',ranking=s.players.map((p,i)=>({...p,index:i})).sort((a,b)=>s.game==='potato'?a.scorches-b.scorches||b.correct-a.correct:b.score-a.score);
 const best=ranking[0],tied=p=>s.game==='potato'?p.scorches===best.scorches&&p.correct===best.correct:p.score===best.score;
 const winners=collab?s.players.map((_,i)=>i):ranking.filter(tied).map(p=>p.index);
 let score=collab?s.teamScore:best.score,label=collab?'Jeres fælles point':'Bedste resultat · point',progress=s.round+1,progressLabel='runder spillet',detail='',badge='Godt kæmpet!',recordValue=score,recordLabel='point';
 if(s.game==='million'){
  progress=collab?(s.teamMistakes?s.round:s.total):best.reached;progressLabel='trin nået';detail=progress===15?'Hele vejen til millionen. Sikke en præstation!':`${15-progress} trin til toppen. Næste tur er en ny chance.`;
  badge=progress>=15?'Millionklubben':progress>=10?'Quizmester':progress>=5?'På vej mod toppen':'Eventyret er begyndt';
 }else if(s.game==='logic'){
  progressLabel='gåder spillet';detail=`I nåede ${PERCENTAGES[Math.min(s.round,14)]} %-gåden. ${collab?s.teamMistakes+' fælles fejl.':'Alle var med hele vejen.'}`;
  badge=progress===15?'Helt til 1 %!':'Skarpe hjerner';
 }else if(s.game==='potato'){
  score=s.passes;label='Afleveringer i alt';recordValue=s.passes;recordLabel='afleveringer';progressLabel='bomber spillet';
  detail=collab?`${s.passes} af ${s.total*5} afleveringer som fælles mål.`:`${best.name}: ${best.scorches} sodmærker og ${best.correct} rigtige svar.`;
  badge=s.passes>=s.total*5?'Iskolde nerver':'Varme hænder, skarpe svar';
 }else{
  const pct=s.possible?Math.round(s.teamScore/s.possible*100):0;
  detail=`${pct} % af alle gæt ramte plet. Nu kender I hinanden lidt bedre.`;badge=pct>=70?'Venskab på ekspertniveau':'Nye sider af hinanden';
 }
 let title=collab?(s.game==='million'&&s.teamMistakes?'I tog chancen sammen!':s.game==='logic'&&s.teamMistakes>=3?'Skarpe hjerner. Stærkt hold.':'Det gjorde I sammen!'):s.players.length===1?(score>0?'Godt gået, '+best.name+'!':'Én tur mere, '+best.name+'?'):winners.length===1?best.name+' tager sejren!':'En delt sejr!';
 if(s.game==='million'&&progress===15)title=collab?'I nåede millionen!':'Millionen er hjemme!';
 return {title,badge,detail,score,label,progress,progressLabel,total:s.total,ranking,winners,recordValue,recordLabel,
  recordKey:JSON.stringify([s.game,s.mode,s.pack,s.category,s.players.length,s.questionSeconds||0,s.total,s.game==='potato'?s.fuse:0])};
}
export function celebrationView(s,title,record){
 const r=resultSummary(s),collab=s.mode==='collaborative';

 return `<section class="celebration">${confettiView()}
  <div class="eyebrow">${partyEsc(title)} · ${collab?'samarbejde':'konkurrence'}</div>
  <div class="victory-buddies" aria-hidden="true"><span class="party-spark spark-left">✦</span>${r.winners.map(i=>`<span class="victory-buddy">${avatarSvg(i,'large','win')}</span>`).join('')}<span class="party-spark spark-right">✧</span></div>
  <span class="achievement-badge">★ ${partyEsc(r.badge)}</span><h1>${partyEsc(r.title)}</h1>
  <div class="reward-score"><strong>${partyNumber(r.score)}</strong><span>${partyEsc(r.label)}</span></div>
  <div class="journey"><span><strong>${r.progress} / ${r.total}</strong> ${partyEsc(r.progressLabel)}</span><div class="journey-track"><i style="width:${r.progress/r.total*100}%"></i></div><p>${partyEsc(r.detail)}</p></div>
  <div class="record-pill ${record?.improved?'new-record':''}">${record?.improved?'✦ Ny rekord!':record?.first?'✧ Første resultat gemt':'★ Bedst på denne computer'} <strong>${partyNumber(record?.best??r.recordValue)} ${r.recordLabel}</strong><span>med samme spilopsætning</span></div>
  ${nightHighlights(s)}<div class="party-scoreboard" style="--players:${s.players.length}">${r.ranking.map((p,i)=>{
   const equal=q=>s.game==='potato'?q.scorches===p.scorches&&q.correct===p.correct:q.score===p.score,place=r.ranking.findIndex(equal)+1;
   return `<article class="party-player ${r.winners.includes(p.index)?'party-winner':''}" style="--buddy-color:${AVATARS[p.index].color}">${avatarSvg(p.index,'medium',r.winners.includes(p.index)?'win':'ready')}<div><span class="party-place">${collab?'SAMMEN PÅ HOLDET':'NR. '+place}</span><h3>${partyEsc(p.name)}</h3><p>${s.game==='million'&&!collab?'Trin '+p.reached: s.game==='potato'?p.correct+' rigtige svar':collab&&['million','logic'].includes(s.game)?'Fælles indsats':p.correct+' rigtige '+(s.game==='guru'?'gæt':'svar')}</p></div><strong>${s.game==='potato'?p.scorches+' <small>sodmærker</small>':collab&&['million','logic'].includes(s.game)?'♥':partyNumber(p.score)+' <small>point</small>'}</strong></article>`;
  }).join('')}</div>
  <div class="party-actions"><button class="primary" data-action="replay" ${s.restarting?'disabled':''}>${s.restarting?'Gør klar…':'Spil igen ↻'}</button><button data-action="finish-home">Vælg et andet spil →</button></div>
  <p class="replay-hint">Samme spillere, buzzere og indstillinger. Nye spørgsmål.</p>
 </section>`;
}

export function confettiView(){return '<div class="confetti" aria-hidden="true">'+Array.from({length:38},(_,i)=>`<i style="--x:${(i*37)%101}%;--delay:${(i%9)*.13}s;--turn:${i*47}deg;--confetti:${AVATARS[i%4].color};--drift:${(i%2?1:-1)*(20+i%5*18)}px"></i>`).join('')+'</div>';}
export function nightHighlights(s){
 let cards=[];
 if(s.game==='heroes')cards=[['Jeres slagkraft',s.players.reduce((n,p)=>n+p.damage,0)+' skade','Hvert rigtigt svar gjorde en forskel.'],['Udforsket',new Set(s.visited).size+' områder','Jeres fælles valg formede eventyret.'],['Sammenhold',s.players.reduce((n,p)=>n+p.correct,0)+' rigtige','Helte bliver man bedst sammen.']];
 else if(s.game==='quizmaster')cards=[['Afsløret',s.evidence+' tricks','Viggo havde håbet, I ikke kiggede.'],['Fælles protester',s.players.reduce((n,p)=>n+p.objections,0)+' buzzere','Rettidige buzzere på korrekte anklager.'],['Reddet bonus',partyNumber((s.history||[]).reduce((n,r)=>n+r.bonus,0))+' point','Jeres kommunikation gav pote.']];
 else{
  const h=s.highlights;if(!h)return '';
  const best=Math.max(0,...h.players.map(p=>p.best)),names=new Intl.ListFormat('da').format(h.players.map((p,i)=>p.best===best?s.players[i].name:null).filter(Boolean)),right=h.players.reduce((n,p)=>n+p.correct,0);
  cards=[['Aftenens stime',best+' i træk',best?names:'Hvert nyt spørgsmål er en frisk chance.'],[s.game==='guru'?'På bølgelængde':'Svar der sad',right+' rigtige',s.game==='guru'?'Små indblik. Gode historier.':s.mode==='collaborative'?'Jeres individuelle svar, før fælles afstemning.':'Alle spillernes rigtige svar tilsammen.'],[s.game==='potato'?'Sendt videre':'Fælles pletskud',s.game==='potato'?s.passes+' gange':h.history.filter(r=>r.clean).length+' '+(h.history.filter(r=>r.clean).length===1?'runde':'runder'),s.game==='potato'?'Hver aflevering er lidt ekstra luft.':'Runder, hvor alle deltagende svar var rigtige.']];
 }
 return '<div class="night-highlights">'+cards.map(([label,value,note])=>`<div><span>${partyEsc(label)}</span><strong>${partyEsc(value)}</strong><small>${partyEsc(note)}</small></div>`).join('')+'</div>';
}
