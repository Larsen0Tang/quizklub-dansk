import {modeRandom,modeShuffle,modeSeed,modeVote,modeAll,modeReady} from './mode-common.js';

export const HERO_CLASSES=[
 {name:'Næsten-ridderen',ability:'Skjold',detail:'Blokér 3 skade på holdet i denne runde.'},
 {name:'Hæk-troldmanden',ability:'Et lille hint',detail:'Fjern én forkert mulighed for alle.'},
 {name:'Praktikant-præsten',ability:'Førstehjælp',detail:'Gendan 4 fælles liv, op til maksimum.'},
 {name:'Den suspekte tyv',ability:'Vovet hug',detail:'Dit rigtige svar giver +3 skade. Et forkert svar koster 1 ekstra liv.'}
];
export const HERO_REGIONS=[
 {id:'history',name:'De uafsluttede sagers krypt',label:'Historie',match:q=>q.category==='Historie',monsters:['goblin','bookwyrm']},
 {id:'nature',name:'Den mistænkelige skov',label:'Dyr & natur',match:q=>q.category==='Dyr',monsters:['hydra','mirror']},
 {id:'science',name:'Den rustne opfindelsesfabrik',label:'Videnskab',match:q=>q.category==='Videnskab og teknologi',monsters:['golem','goblin']},
 {id:'world',name:'De tvivlsomme søkort',label:'Geografi',match:q=>['Geografi','Verden'].includes(q.category),monsters:['mirror','golem']},
 {id:'theatre',name:'Teatret med dårlige anmeldelser',label:'Disney & film',match:q=>q.source==='disney'||['Film','Tv'].includes(q.category),monsters:['spectre','bookwyrm']},
 {id:'logic',name:'Det skæve klokketårn',label:'Logik',match:q=>q.kind==='logic'&&(q.percent??90)>=50,monsters:['golem','mirror']},
 {id:'books',name:'Biblioteket med bid',label:'Bøger & kultur',match:q=>['Litteratur','Sprog og kultur','Religion og tro'].includes(q.category),monsters:['bookwyrm','spectre']}
];
export const HERO_MONSTERS={
 goblin:{name:'Goblinen med regnefejl',rule:'Almindelig kamp: hvert rigtigt svar giver 2 skade. Hvert forkert svar rammer holdets liv.',attack:1},
 bookwyrm:{name:'Bogormen',rule:'Fodr den med et FORKERT svar på spørgsmålet. Alle tre forkerte muligheder er gyldige angreb.',attack:2},
 mirror:{name:'Spejlmøllet',rule:'Se og husk rækkefølgen af svarene i 6 sekunder. Bagefter skjules de; vælg den oprindelige plads for det rigtige svar.',attack:1},
 golem:{name:'Rustgolemen',rule:'Vælg angreb eller værn før spørgsmålet. Rigtigt angreb giver 2 skade; rigtigt værn giver 1 skade og blokerer 2 skade på holdet.',attack:2},
 spectre:{name:'Scenespøgelset',rule:'Alle svarer. Den fremhævede helts rigtige svar giver +2 skade og blokerer 2 skade. Rampelyset går på tur.',attack:2},
 hydra:{name:'Hydraen med for mange meninger',rule:'Find svarene på de to spørgsmål. Fordel jer på de to rigtige muligheder. Dækker I begge, giver holdet +2 skade.',attack:2},
 boss:{name:'Rektor Hex',rule:'Eksamen! Hex skifter mellem normal kamp, forkerte svar og rampelys. Reglen vises før hvert spørgsmål.',attack:3}
};
export function heroesDeck(bank,rng=Math.random){
 const result=[];for(const region of HERO_REGIONS){const pool=bank.filter(q=>region.match(q)&&!q.needsReview&&q.options?.length===4&&Number.isInteger(q.answer));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  result.push(...pool.slice(0,48).map(q=>({...q,region:region.id})));}
 if(new Set(result.map(q=>q.region)).size<3)throw Error('Eventyret kræver spørgsmål fra mindst tre forskellige områder.');return result;
}
export function makeHeroes({players,questions,questionSeconds=30,adventureLength=6,clock=0,seed}){
 return {game:'heroes',mode:'collaborative',players:players.map(name=>({name,score:0,correct:0,damage:0,abilityUsed:false,hero:null})),questions,seed:modeSeed(seed),total:Number(adventureLength)||6,round:0,qIndex:0,phase:'heroes',answers:{},ready:[],result:null,paused:false,questionSeconds,questionRemaining:0,questionDeadline:clock,teamScore:0,hp:20,maxHp:20,defeated:0,visited:[],journey:[],usedIds:[],loot:{blade:0,armor:0,hourglass:0},shield:0,rogue:[],hiddenOptions:[],stances:{},monster:null,monsterHp:0,monsterMaxHp:0,encounterRound:0,bossWon:false};
}
function regionInfo(id){return HERO_REGIONS.find(r=>r.id===id);}
function chooseRoutes(s){const available=HERO_REGIONS.filter(r=>s.questions.some(q=>q.region===r.id));s.routes=modeShuffle(s,available).slice(0,3).map((r,i)=>({region:r.id,name:r.name,label:r.label,monster:r.monsters[Math.floor(modeRandom(s)*r.monsters.length)],elite:i===2,heal:[6,4,8][i],reward:i===0?'6 liv + en forsyning':i===1?'4 liv + en forsyning':'8 liv + en forsyning'}));s.answers={};s.ready=[];s.phase='route';s.result=null;}
function encounter(s,route){s.route=route;s.activeRegion=route.region;s.monster=s.defeated===s.total-1?'boss':route.monster;s.monsterMaxHp=(s.monster==='boss'?8:route.elite?5:4)*s.players.length;s.monsterHp=s.monsterMaxHp;s.attack=HERO_MONSTERS[s.monster].attack+(route.elite&&s.monster!=='boss'?1:0);s.encounterRound=0;s.players.forEach(p=>{p.abilityUsed=false;p.bladeUsed=false;p.armorUsed=false;});s.visited.push(route.region);s.journey.push({region:route.region,name:route.name,monster:s.monster});s.phase='encounter';s.answers={};s.ready=[];s.result=null;}
function pickQuestion(s){const regions=s.monster==='boss'?[...new Set(s.visited)]:[s.activeRegion];let pool=s.questions.filter(q=>regions.includes(q.region)&&!s.usedIds.includes(q.id));if(!pool.length)pool=s.questions.filter(q=>regions.includes(q.region));const q=pool[Math.floor(modeRandom(s)*pool.length)];s.usedIds.push(q.id);s.qIndex=s.questions.indexOf(q);return {...q,options:[...q.options]};}
function makeChallenge(s,now){
 const q=pickQuestion(s);s.challenge=q;s.valid=[q.answer];s.rule=s.monster==='boss'?['goblin','bookwyrm','spectre'][s.encounterRound%3]:s.monster;s.answers={};s.ready=[];s.result=null;s.shield=0;s.rogue=[];s.hiddenOptions=[];s.stances={};s.spotlight=s.encounterRound%s.players.length;
 if(s.rule==='bookwyrm')s.valid=[0,1,2,3].filter(i=>i!==q.answer);
 if(s.rule==='hydra'&&s.players.length>1){const other=s.questions.find(x=>x.region===s.activeRegion&&x.id!==q.id&&x.options[x.answer]!==q.options[q.answer]);
  if(other){const a=q.options[q.answer],b=other.options[other.answer],wrong=[...q.options.filter((_,i)=>i!==q.answer),...other.options.filter((_,i)=>i!==other.answer)].filter(v=>v!==a&&v!==b);const unique=[...new Set(wrong)];if(unique.length>=2){s.challenge={...q,question:'Hvilke muligheder besvarer mindst ét af de to spørgsmål?',parts:[q.question,other.question],options:modeShuffle(s,[a,b,...unique.slice(0,2)])};s.valid=s.challenge.options.map((x,i)=>x===a||x===b?i:-1).filter(i=>i>=0);}}}
 s.questionRemaining=(s.questionSeconds?s.questionSeconds+s.loot.hourglass*5:0)*1000;s.questionDeadline=now+s.questionRemaining;
 if(s.rule==='golem')s.phase='stance';else if(s.rule==='mirror'){s.phase='observe';s.observeDeadline=now+6000;s.observeRemaining=6000;}else s.phase='combat';
}
export function heroesQuestion(s){return s.challenge||s.questions[s.qIndex]||s.questions[0];}
export function heroesInput(s,player,choice,now){
 if(s.paused||!s.players[player]||!Number.isInteger(choice)||choice<0||choice>3)return false;
 if(heroesTick(s,now))return false;
 if(s.phase==='heroes'){if(s.players.some((p,i)=>i!==player&&p.hero===choice))return false;s.players[player].hero=choice;if(s.players.every(p=>p.hero!==null)){s.phase='briefing';s.ready=[];}return true;}
 if(['route','loot','camp'].includes(s.phase)){const limit=s.phase==='route'?3:s.phase==='camp'?3:4;if(choice>=limit||s.answers[player]!==undefined)return false;s.answers[player]=choice;if(modeAll(s)){const v=modeVote(s.answers,limit);s.result=v;if(v.choice===null){s.returnPhase=s.phase;s.phase='choice-tie';s.ready=[];}else if(s.phase==='route')encounter(s,s.routes[v.choice]);else if(s.phase==='loot')applyLoot(s,v.choice);else{if(v.choice===0)s.hp=Math.min(s.maxHp,s.hp+10);if(v.choice===1)s.loot.blade++;if(v.choice===2){s.maxHp+=4;s.hp=Math.min(s.maxHp,s.hp+4);}chooseRoutes(s);}}return true;}
 if(s.phase==='stance'){s.stances[player]=choice===1?'guard':'attack';if(modeAll(s,s.stances)){s.phase='combat';s.questionDeadline=now+s.questionRemaining;}return true;}
 if(s.phase!=='combat'||s.answers[player]!==undefined||s.hiddenOptions.includes(choice))return false;
 s.answers[player]=choice;if(modeAll(s))resolveHeroes(s);return true;
}
export function heroesAbility(s,player){
 if(s.paused||s.phase!=='combat'||!s.players[player]||s.players[player].abilityUsed)return false;
 const p=s.players[player];p.abilityUsed=true;
 if(p.hero===0)s.shield+=3;
 if(p.hero===1){const wrong=[0,1,2,3].find(i=>!s.valid.includes(i)&&!s.hiddenOptions.includes(i));if(wrong!==undefined)s.hiddenOptions.push(wrong);}
 if(p.hero===2)s.hp=Math.min(s.maxHp,s.hp+4);
 if(p.hero===3)s.rogue.push(player);return true;
}
function resolveHeroes(s){
 const correct=s.players.map((_,i)=>s.valid.includes(s.answers[i])?i:-1).filter(i=>i>=0);let dealt=0,taken=0,blocked=s.shield;
 for(let i=0;i<s.players.length;i++){const p=s.players[i];if(correct.includes(i)){let hit=s.rule==='golem'&&s.stances[i]==='guard'?1:2;if(s.rule==='golem'&&s.stances[i]==='guard')blocked+=2;if(s.rule==='spectre'&&i===s.spotlight){hit+=2;blocked+=2;}if(s.rogue.includes(i))hit+=3;if(!p.bladeUsed){hit+=s.loot.blade;p.bladeUsed=true;}p.damage+=hit;p.score+=hit*100;p.correct++;dealt+=hit;}else{let hurt=s.attack+(s.rogue.includes(i)?1:0);if(!p.armorUsed){hurt=Math.max(0,hurt-s.loot.armor);p.armorUsed=true;}taken+=hurt;}}
 const covered=s.rule==='hydra'&&s.valid.every(a=>Object.values(s.answers).includes(a));if(covered)dealt+=2;
 const raw=taken;taken=Math.max(0,taken-blocked);s.hp=Math.max(0,s.hp-taken);s.monsterHp=Math.max(0,s.monsterHp-dealt);s.teamScore+=dealt*100;
 s.result={correctPlayers:correct,answers:{...s.answers},valid:[...s.valid],dealt,taken,blocked:raw-taken,covered,monsterDown:s.monsterHp===0,partyDown:s.hp===0};s.phase='combat-result';s.ready=[];
}
function applyLoot(s,choice){if(choice===0)s.hp=Math.min(s.maxHp,s.hp+6);if(choice===1)s.loot.blade++;if(choice===2)s.loot.armor++;if(choice===3)s.loot.hourglass++;if(s.defeated===Math.floor(s.total/2)){s.phase='camp';s.answers={};s.result=null;}else chooseRoutes(s);}
export function heroesAdvance(s,now){
 if(s.paused)return;
 if(s.phase==='briefing'){chooseRoutes(s);return;}
 if(s.phase==='choice-tie'){s.phase=s.returnPhase;s.answers={};s.result=null;s.ready=[];return;}
 if(s.phase==='encounter'){makeChallenge(s,now);return;}
 if(s.phase!=='combat-result')return;
 if(s.hp<=0){s.phase='finished';s.bossWon=false;return;}
 if(s.monsterHp<=0){s.defeated++;s.round=s.defeated;if(s.defeated>=s.total){s.phase='finished';s.bossWon=true;return;}s.hp=Math.min(s.maxHp,s.hp+(s.route.heal||4));s.phase='loot';s.answers={};s.result=null;s.ready=[];return;}
 s.encounterRound++;makeChallenge(s,now);
}
export function heroesTick(s,now){if(s.paused)return false;if(s.phase==='observe'){s.observeRemaining=Math.max(0,s.observeDeadline-now);if(!s.observeRemaining){s.phase='combat';s.questionDeadline=now+s.questionRemaining;return true;}}if(s.phase==='combat'&&s.questionSeconds){s.questionRemaining=Math.max(0,s.questionDeadline-now);if(!s.questionRemaining){for(let i=0;i<s.players.length;i++)if(s.answers[i]===undefined)s.answers[i]=null;resolveHeroes(s);return true;}}return false;}
export function heroesReady(s,p,now){if(s.phase==='combat')return heroesAbility(s,p);return modeReady(s,p,now,heroesAdvance,['briefing','encounter','combat-result','choice-tie']);}
