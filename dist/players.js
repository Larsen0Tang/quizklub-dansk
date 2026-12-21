// Eight figures to choose from. Each team's slot (0–3) shows the figure picked for it.
export const FIGURES=[
 {name:'Grøn klat',color:'#8ed6a6',dark:'#4f9a6b',eyes:[39,60,49],mouth:[50,65],
  body:'<ellipse cx="50" cy="53" rx="35" ry="33" fill="url(#g)"/><path d="M23 36q8-13 22-13" fill="none" stroke="#d8ffe2" stroke-width="5" stroke-linecap="round" opacity=".8"/>'},
 {name:'Rød terning',color:'#f28b87',dark:'#b3474f',eyes:[34,51,53],mouth:[44,70],
  body:'<path d="M19 28 64 16 84 30 38 43Z" fill="#ffb0a0"/><path d="m38 43 46-13v43L38 86Z" fill="#d35f67"/><path d="m19 28 45 11v43L19 71Z" fill="url(#g)"/><circle cx="72" cy="52" r="3.4" fill="#fff" opacity=".85"/><circle cx="60" cy="66" r="3.4" fill="#fff" opacity=".85"/><path d="M25 34 58 42" stroke="#ffd0c4" stroke-width="3" stroke-linecap="round"/>'},
 {name:'Gul stjerne',color:'#f2d572',dark:'#b8952a',eyes:[39,60,49],mouth:[50,65],
  body:'<path d="M47 14q3-6 6 0l10 21 23 3q7 1 2 6L71 61l4 24q1 7-5 4L50 77 30 89q-6 3-5-4l4-24L12 44q-5-5 2-6l23-3Z" fill="url(#g)"/><path d="m48 22-8 17-14 3" stroke="#fff6c8" fill="none" stroke-width="4" stroke-linecap="round"/>'},
 {name:'Blå trekant',color:'#8ab8f0',dark:'#4a78b0',eyes:[39,60,62],mouth:[50,77],
  body:'<path d="M44 17q6-11 12 0l33 59q6 11-7 11H18q-13 0-7-11Z" fill="url(#g)"/><path d="m46 28-19 34" stroke="#d7ebff" stroke-width="5" stroke-linecap="round"/>'},
 {name:'Lilla spøgelse',color:'#c3a6f0',dark:'#7f5cbf',eyes:[39,60,46],mouth:[50,62],
  body:'<path d="M18 50q0-36 32-36t32 36v34q-5 6-10 0t-11 0-11 0-11 0-11 0-11 0Z" fill="url(#g)"/><path d="M27 32q7-11 19-12" fill="none" stroke="#efe4ff" stroke-width="5" stroke-linecap="round"/>'},
 {name:'Orange kat',color:'#f6a86b',dark:'#c06a2c',eyes:[38,62,52],mouth:[50,67],
  body:'<path d="M20 38 22 10l20 16Z" fill="#e88a4a"/><path d="M80 38 78 10 58 26Z" fill="#e88a4a"/><path d="M25 21 27 30 33 26Z" fill="#ffd2b4"/><path d="M75 21 73 30 67 26Z" fill="#ffd2b4"/><ellipse cx="50" cy="55" rx="34" ry="31" fill="url(#g)"/><path d="M14 60h12M14 66h12M74 60h12M74 66h12" stroke="#7a3f14" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M38 31q12-6 24 0" stroke="#ffd9bd" stroke-width="4" fill="none" stroke-linecap="round"/>'},
 {name:'Pink blæksprutte',color:'#f49ac8',dark:'#b8578c',eyes:[39,61,44],mouth:[50,60],
  body:'<path d="M20 66q-4 18 6 18t8-12q2 14 10 14t8-14q2 14 10 14t8-14q4 14 10 12t6-18Z" fill="#e57fb3"/><ellipse cx="50" cy="46" rx="33" ry="31" fill="url(#g)"/><circle cx="66" cy="26" r="4" fill="#ffd6ec"/><circle cx="74" cy="36" r="2.6" fill="#ffd6ec"/><path d="M26 30q8-12 20-13" fill="none" stroke="#ffe3f1" stroke-width="5" stroke-linecap="round"/>'},
 {name:'Turkis kaktus',color:'#6fd3c8',dark:'#2f8f86',eyes:[41,59,46],mouth:[50,61],
  body:'<rect x="9" y="42" width="14" height="28" rx="7" fill="#4fb9ad"/><rect x="77" y="34" width="14" height="26" rx="7" fill="#4fb9ad"/><rect x="26" y="14" width="48" height="74" rx="24" fill="url(#g)"/><path d="M36 26v52M50 20v62M64 26v52" stroke="#2f8f86" stroke-width="1.6" opacity=".5"/><circle cx="50" cy="13" r="6" fill="#ff8fb1"/><circle cx="44" cy="11" r="3.5" fill="#ffb3c9"/><circle cx="56" cy="11" r="3.5" fill="#ffb3c9"/>'}
];
// Which figure each team slot shows. AVATARS keeps the per-slot name/colour other code reads.
const choice=[0,1,2,3];
export const AVATARS=choice.map(f=>({name:FIGURES[f].name,color:FIGURES[f].color}));
export function setFigures(list=[]){
 const used=new Set();
 for(let i=0;i<4;i++){let f=Number(list[i]);if(!Number.isInteger(f)||f<0||f>=FIGURES.length||used.has(f))f=[0,1,2,3,4,5,6,7].find(x=>!used.has(x)&&!list.slice(i+1).includes(x));used.add(f);choice[i]=f;AVATARS[i].name=FIGURES[f].name;AVATARS[i].color=FIGURES[f].color;}
 return [...choice];
}
export function figureOf(slot){return choice[((slot%4)+4)%4];}
// The next figure for a slot that no other slot is using.
export function nextFigure(slot,list=choice){const taken=new Set(list.filter((_,i)=>i!==slot));let f=list[slot]??slot;for(let k=0;k<FIGURES.length;k++){f=(f+1)%FIGURES.length;if(!taken.has(f))return f;}return list[slot];}
export function avatarSvg(index,size='medium',mood='happy'){
 const i=((index%4)+4)%4,F=FIGURES[choice[i]],[x1,x2,y]=F.eyes,[mx,my]=F.mouth;
 const scared=mood==='nervous'||mood==='panic';
 const eye=(x)=>scared?`<ellipse cx="${x}" cy="${y}" rx="${mood==='panic'?9:7.5}" ry="${mood==='panic'?11:9.5}" fill="#fffaf0"/><circle class="buddy-pupil" cx="${x+(mood==='nervous'?2.5:0)}" cy="${y+1}" r="${mood==='panic'?2:2.8}" fill="#27323b"/>`:mood==='win'?`<path d="M${x-5} ${y+1}q5-9 10 0" fill="none" stroke="#27323b" stroke-width="3" stroke-linecap="round"/>`:mood==='calm'?`<path d="M${x-5} ${y}q5 5 10 0" fill="none" stroke="#27323b" stroke-width="2.5" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="${y}" rx="${mood==='surprised'?8:7}" ry="${mood==='surprised'?10:9}" fill="#fffaf0"/><ellipse cx="${x+(mood==='thinking'?2:0)}" cy="${y+(mood==='thinking'?-2:1)}" rx="3" ry="4" fill="#27323b"/>`;
 const mouth=mood==='nervous'?`<path d="M${mx-8} ${my}l4 -3l4 3l4 -3l4 3" fill="none" stroke="#344644" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`:mood==='panic'?`<ellipse cx="${mx}" cy="${my+1}" rx="5.5" ry="7" fill="#344644"/><ellipse cx="${mx}" cy="${my+4}" rx="3" ry="2.4" fill="#f28b87"/>`:mood==='win'?`<path d="M${mx-8} ${my-3}q8 17 16 0Z" fill="#344644"/><path d="M${mx-4} ${my+3}q4-3 8 0" fill="none" stroke="#f28b87" stroke-width="3"/>`:mood==='surprised'?`<ellipse cx="${mx}" cy="${my}" rx="4" ry="5" fill="#344644"/>`:mood==='oops'?`<path d="M${mx-5} ${my+1}q5-5 10 0" fill="none" stroke="#344644" stroke-width="2.5" stroke-linecap="round"/>`:mood==='thinking'?`<path d="m${mx-3} ${my} 7 -1" stroke="#344644" stroke-width="2.5" stroke-linecap="round"/>`:`<path d="M${mx-6} ${my-1}q6 ${mood==='ready'?9:6} 12 0" fill="none" stroke="#344644" stroke-width="2.5" stroke-linecap="round"/>`;
 const drop=(x,y,n)=>`<path class="buddy-sweat buddy-sweat-${n}" d="M${x} ${y}q-5.5 8.5 0 11q5.5-2.5 0-11Z" fill="#a8dcff" stroke="#4f9fd1" stroke-width="1.4"/>`;
 const brows=scared?`<path d="M${x1-8} ${y-12}L${x1+5} ${y-17}M${x2+8} ${y-12}L${x2-5} ${y-17}" stroke="#27323b" stroke-width="3" stroke-linecap="round"/>`:'';
 const sweat=scared?drop(84,18,1)+(mood==='panic'?drop(12,26,2)+drop(90,44,3):''):'';
 const face=`<g class="buddy-face">${eye(x1)}${eye(x2)}${brows}${mouth}<ellipse cx="${x1-10}" cy="${y+11}" rx="4" ry="2.5" fill="#f19a8e" opacity=".65"/><ellipse cx="${x2+10}" cy="${y+11}" rx="4" ry="2.5" fill="#f19a8e" opacity=".65"/></g>${sweat}${mood==='win'?'<path d="m19 12 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm61 1 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="#fff1aa"/>':''}`;
 return `<svg class="buddy buddy-${size} buddy-mood-${['happy','win','thinking','calm','oops','surprised','ready','nervous','panic'].includes(mood)?mood:'happy'}" viewBox="0 0 100 100" role="img" aria-label="${F.name}" focusable="false"><defs><radialGradient id="qkfig${choice[i]}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${F.color}"/><stop offset="1" stop-color="${F.dark}"/></radialGradient></defs><ellipse cx="50" cy="93" rx="27" ry="4" fill="#000" opacity=".16"/><ellipse cx="38" cy="88" rx="8" ry="4.5" fill="${F.dark}"/><ellipse cx="62" cy="88" rx="8" ry="4.5" fill="${F.dark}"/>${F.body.replaceAll("url(#g)",`url(#qkfig${choice[i]})`)}${face}</svg>`;
}
export function newRoster(count,inputMode='hardware'){if(!Number.isInteger(count)||count<1||count>4)throw new Error('Vælg 1–4 spillere eller hold.');return {count,inputMode,bindings:[],lastPressed:null};}
export function inputIdentity(e){return e.controller||`${e.source==='keyboard'?'keyboard':'buzz'}:${e.player}`;}
export function claimController(roster,event){if(!roster||event.type!=='buzz')return {joined:false};const source=event.source||'hardware';if((roster.inputMode==='keyboard')!==(source==='keyboard'))return {joined:false};const key=inputIdentity(event),existing=roster.bindings.indexOf(key);if(existing!==-1){roster.lastPressed=existing;return {joined:false,player:existing};}if(roster.bindings.length>=roster.count)return {joined:false};roster.bindings.push(key);roster.lastPressed=roster.bindings.length-1;return {joined:true,player:roster.lastPressed};}
export function resolvePlayer(bindings,event,inputMode='hardware'){if(event.source==='screen')return Number.isInteger(event.player)&&event.player<bindings.length&&event.player>=0?event.player:-1;if((inputMode==='keyboard')!==(event.source==='keyboard'))return -1;return bindings.indexOf(inputIdentity(event));}
export function revealedChoices(state){if(!['reveal','tie'].includes(state.phase))return [];const answers=state.result?.answers||state.answers||{},rows=Object.entries(answers).map(([player,choice])=>({player:Number(player),choice,subject:false}));if(state.game==='guru'&&state.phase==='reveal'&&Number.isInteger(state.secret))rows.push({player:state.subject,choice:state.secret,subject:true});return rows.filter(x=>state.players[x.player]&&Number.isInteger(x.choice)&&x.choice>=0&&x.choice<4);}
