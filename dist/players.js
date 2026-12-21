// The expedition: ten original figures. Each team's slot (0–3) shows the figure picked for it.
// Every figure is flat colour with one ink outline, so it reads at 30px and at 300px alike.
const INK='#2b1b38';
const blob=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
const soft=(d,fill,o=1)=>`<path d="${d}" fill="${fill}" stroke="none"${o<1?` opacity="${o}"`:''}/>`;
const feet=(c,l=39,r=61)=>`<ellipse cx="${l}" cy="91.5" rx="9" ry="5" fill="${c}"/><ellipse cx="${r}" cy="91.5" rx="9" ry="5" fill="${c}"/>`;
const torso=(c,belly)=>blob('M35 66Q28 90 37 91H63Q72 90 65 66Z',c)+(belly?soft('M41 74Q38 89.5 43 89.5H57Q62 89.5 59 74Z',belly):'');
export const FIGURES=[
 {name:'Rav Ræv',color:'#ff9d3d',dark:'#d96a1c',eyes:[35,65,47],mouth:[50,63],arms:[36,74,64,74],hand:'#5a3350',
  body:feet('#5a3350')+blob('M66 82Q92 88 91 66Q90 56 83 60Q80 74 64 74Z','#ff9d3d')+soft('M84.5 61Q90 57 89.5 67Q88 74 84 77Q80 72 84.5 61Z','#fff1d8')+torso('#ff9d3d','#fff1d8')
   +blob('M27 40Q8 24 9 3Q32 5 45 27Z','#ff9d3d')+blob('M73 40Q92 24 91 3Q68 5 55 27Z','#ff9d3d')+soft('M27 32Q15 20 15 9Q29 12 38 26Z','#ffc2b0')+soft('M73 32Q85 20 85 9Q71 12 62 26Z','#ffc2b0')
   +blob('M50 22C74 22 88 36 88 50C88 64 68 73 50 73C32 73 12 64 12 50C12 36 26 22 50 22Z','#ff9d3d')+soft('M14.5 53C26 46 42 50 50 60C58 50 74 46 85.5 53C83 65 66 71.3 50 71.300C34 71.3 17 65 14.5 53Z','#fff1d8')+soft('M50 24Q45 32 50 40Q55 32 50 24Z','#fff1d8',.8)
   +'<path d="M33 71Q50 80 67 71L66 79Q50 87 34 79Z" fill="#17b3a4"/><path d="M60 79l9 12 4-9-6-7Z" fill="#17b3a4"/><ellipse cx="50" cy="56" rx="4.5" ry="3.2" fill="#2b1b38" stroke="none"/>'},
 {name:'Kaktus Karl',color:'#4cc774',dark:'#1f8a4c',eyes:[39,61,41],mouth:[50,66],arms:[28,62,72,56],limb:11,hand:'#4cc774',
  body:feet('#c9572f')+blob('M27 40Q27 14 50 14T73 40V76Q73 91 50 91T27 76Z','#4cc774')+soft('M63 18Q71 24 71 40V76Q71 87 58 89Q66 70 66 44Q66 28 63 18Z','#1f8a4c',.55)
   +'<path d="M38 20Q34 26 34 34M50 17V28M50 76v10M36 72v8M63 72v8" fill="none" stroke="#1f8a4c" stroke-width="2.4"/><path d="M29 50l-5-2M29 72l-5 1M71 74l5 2M71 34l5-2M42 80l-2 3M58 82l2 3" fill="none" stroke="#f4ffe0" stroke-width="2.2"/>'
   +'<g><circle cx="42" cy="13" r="6" fill="#ff6fa8"/><circle cx="58" cy="13" r="6" fill="#ff6fa8"/><circle cx="50" cy="6" r="6.5" fill="#ff8fbd"/><circle cx="50" cy="14" r="4.5" fill="#ffd84d"/></g>',
  front:'<path d="M50 57Q43 51 36 56Q32 60 29 57Q31 65 40 64Q47 64 50 60Q53 64 60 64Q69 65 71 57Q68 60 64 56Q57 51 50 57Z" fill="#5a3350" stroke-width="2"/>'},
 {name:'Kaptajn Blæk',color:'#ff78b2',dark:'#cc3f82',eyes:[37,63,48],mouth:[50,63],arms:[26,68,74,68],hand:'#ff78b2',
  body:blob('M24 66Q8 72 10 86Q12 94 20 90Q17 82 28 80Q24 92 34 93Q42 93 40 82H60Q58 93 66 93Q76 92 72 80Q83 82 80 90Q88 94 90 86Q92 72 76 66Z','#ff78b2')+soft('M34 82Q31 90 35 91M65 82Q69 90 65 91','#cc3f82',.5)
   +blob('M17 48C17 26 32 17 50 17S83 26 83 48C83 66 70 78 50 78S17 66 17 48Z','#ff78b2')+soft('M76 32Q82 40 81 50Q79 68 60 75Q74 60 76 32Z','#cc3f82',.45)+'<circle cx="25" cy="62" r="2.6" fill="#ffc4de" stroke="none"/><circle cx="30" cy="69" r="2" fill="#ffc4de" stroke="none"/><circle cx="74" cy="66" r="2.3" fill="#ffc4de" stroke="none"/>'
   +blob('M14 29Q20 23 27 23Q32 5 50 5T73 23Q80 23 86 29Q68 36 50 36T14 29Z','#27406e')+'<path d="M22 28Q50 36 78 28" fill="none" stroke="#ffd84d" stroke-width="3"/><circle cx="50" cy="17" r="5" fill="#fff1d8" stroke-width="2"/><path d="M48 17h.1M52 17h.1" stroke-width="2.6"/><path d="M43 24l14-3M43 21l14 3" stroke="#fff1d8" stroke-width="2.2"/>'},
 {name:'Palle Pingvin',color:'#4a9dff',dark:'#1f5fc0',eyes:[39,61,43],mouth:[50,66],arms:[25,60,75,60],hand:'#4a9dff',flat:true,
  body:feet('#ff9a2e',38,62)+blob('M22 54C22 30 34 20 50 20S78 30 78 54V70Q78 91 50 91T22 70Z','#4a9dff')+soft('M50 31Q46 27 39 28Q28 31 28 46Q28 54 31 58Q27 66 30 76Q35 88.5 50 88.500T70 76Q73 66 69 58Q72 54 72 46Q72 31 61 28Q54 27 50 31Z','#ffffff')
   +blob('M10 26Q28 32 50 32T90 26Q88 18 70 19Q68 5 50 5T30 19Q12 18 10 26Z','#ffe08a')+'<path d="M31 19Q50 26 69 19L70 24Q50 31 30 24Z" fill="#ff5d4a" stroke-width="2"/><path d="M38 11q4-3 8-3M20 23l5 1M80 23l-5 1" fill="none" stroke="#d9a53a" stroke-width="2"/>',
  front:'<path d="M42 54Q50 48 58 54Q55 61 50 62Q45 61 42 54Z" fill="#ff9a2e" stroke-width="2.4"/>'},
 {name:'Mumle Mumie',color:'#f0dcae',dark:'#b89a5f',eyes:[38,62,44],mouth:[50,66],arms:[33,76,67,76],hand:'#f0dcae',lightEyes:true,
  body:feet('#f0dcae')+torso('#f0dcae')+'<path d="M35 74Q50 80 66 73M34 82Q50 88 67 81" fill="none" stroke="#b89a5f" stroke-width="2.6"/><path d="M80 30Q92 20 94 32T104 38" fill="none" stroke-width="9"/><path d="M80 30Q92 20 94 32T104 38" fill="none" stroke="#f0dcae" stroke-width="4.5"/>'
   +blob('M15 45C15 22 31 12 50 12S85 22 85 45C85 64 70 74 50 74S15 64 15 45Z','#f0dcae')+soft('M17 38Q50 27 83 37Q86 48 83 54Q50 47 17 55Q14 46 17 38Z','#4b3464')
   +'<path d="M22 28Q48 14 74 21M17 37Q50 26 83 37M17 56Q50 47 83 54M22 64Q52 56 79 62M44 13Q60 18 80 31" fill="none" stroke="#b89a5f" stroke-width="2.6"/><path d="M50 16l6 6-6 7-6-7Z" fill="#17b3a4" stroke-width="2.2"/>'},
 {name:'Klo Krabbe',color:'#ff5a47',dark:'#b92b2b',eyes:[36,64,26],mouth:[50,63],arms:[20,62,80,62],hand:'claw',eyeScale:.95,cheek:33,
  body:'<g fill="none"><path d="M24 74l-13 6-2 9M31 81l-9 6-1 6M76 74l13 6 2 9M69 81l9 6 1 6" stroke-width="8.5"/><path d="M24 74l-13 6-2 9M31 81l-9 6-1 6M76 74l13 6 2 9M69 81l9 6 1 6" stroke="#e0433a" stroke-width="3.6"/><path d="M38 48L36 32M62 48L64 32" stroke-width="10"/><path d="M38 48L36 32M62 48L64 32" stroke="#ff5a47" stroke-width="5"/></g>'
   +blob('M12 62C12 47 28 40 50 40S88 47 88 62C88 78 71 86 50 86S12 78 12 62Z','#ff5a47')+soft('M20 74Q34 80 50 80T80 74Q70 84 50 84T20 74Z','#b92b2b',.6)+'<circle cx="28" cy="52" r="3" fill="#ffb3a0" stroke="none"/><circle cx="36" cy="47.5" r="2" fill="#ffb3a0" stroke="none"/><circle cx="73" cy="53" r="2.5" fill="#ffb3a0" stroke="none"/>'},
 {name:'Bip Robot',color:'#2fd0c0',dark:'#148a86',eyes:[37,63,42],mouth:[50,59],arms:[31,77,69,77],hand:'#ffd84d',
  body:feet('#5c6d86')+blob('M34 70H66L69 91H31Z','#2fd0c0')+'<rect x="42" y="77" width="16" height="9" rx="2.5" fill="#ffd84d" stroke-width="2"/><path d="M50 14V7" stroke-width="4"/><circle cx="50" cy="6" r="5" fill="#ff5a47"/><rect x="6" y="36" width="12" height="18" rx="5" fill="#ffd84d"/><rect x="82" y="36" width="12" height="18" rx="5" fill="#ffd84d"/>'
   +'<rect x="13" y="14" width="74" height="58" rx="16" fill="#2fd0c0"/>'+soft('M80 24Q85 30 85 40V56Q85 70 71 70H30Q24 70 20 67Q66 68 74 60T80 24Z','#148a86',.5)+'<rect x="20" y="22" width="60" height="43" rx="11" fill="#e4fff6" stroke-width="2.6"/><path d="M27 32q2-5 8-5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="19.5" cy="20" r="1.6" stroke="none" fill="#148a86"/><circle cx="80.5" cy="20" r="1.6" stroke="none" fill="#148a86"/>'},
 {name:'Dina Dino',color:'#9b7bff',dark:'#6242cc',eyes:[37,63,38],mouth:[50,63],arms:[34,76,66,76],hand:'#9b7bff',
  body:blob('M64 74Q88 72 93 88Q80 94 62 91Z','#9b7bff')+feet('#9b7bff')+torso('#9b7bff','#ffe9b8')+blob('M50 4l9 12H41ZM29 10l12 8-13 8ZM71 10l1 16-13-8ZM15 27l13 1-7 12ZM85 27l-6 13-7-12Z','#ffab2e')
   +blob('M50 14C70 14 81 26 81 40Q89 46 88 56C87 68 69 73 50 73S13 68 12 56Q11 46 19 40C19 26 30 14 50 14Z','#9b7bff')+soft('M78 44Q85 49 84.5 56Q82 68 58 71Q80 62 78 44Z','#6242cc',.5)+soft('M20 57Q50 51 80 57Q74 69 50 70T20 57Z','#c4b0ff',.75)+'<circle cx="44" cy="52" r="1.9" fill="#2b1b38" stroke="none"/><circle cx="56" cy="52" r="1.9" fill="#2b1b38" stroke="none"/><circle cx="50" cy="22" r="2.6" fill="#c4b0ff" stroke="none"/><circle cx="42" cy="25" r="1.8" fill="#c4b0ff" stroke="none"/>',
  front:'<path d="M37 61l3 6 3-5.200M57 61.800l3 5.2 3-6" fill="#fff" stroke-width="1.8"/>'},
 {name:'Farao Mis',color:'#ffd23f',dark:'#c98a10',eyes:[37,63,46],mouth:[50,63],arms:[35,77,65,77],hand:'#4d4170',
  body:'<path d="M66 86Q86 90 86 74Q86 66 92 64" fill="none" stroke-width="10"/><path d="M66 86Q86 90 86 74Q86 66 92 64" fill="none" stroke="#4d4170" stroke-width="4.6"/>'+feet('#4d4170')+torso('#4d4170')
   +blob('M50 10C76 10 86 24 87 40L93 78Q84 84 73 79L70 50H30L27 79Q16 84 7 78L13 40C14 24 24 10 50 10Z','#ffd23f')+'<path d="M14 47l12 4M12 57l15 4M10 67l16 4M86 47l-12 4M88 57l-15 4M90 67l-16 4" stroke="#2467c9" stroke-width="5" fill="none"/>'
   +blob('M22 34L18 12L38 24ZM78 34L82 12L62 24Z','#4d4170')+soft('M24 28L22 17L32 24ZM76 28L78 17L68 24Z','#ff9fbe')
   +blob('M50 24C70 24 79 36 79 49C79 64 66 72 50 72S21 64 21 49C21 36 30 24 50 24Z','#4d4170')+blob('M23 35Q50 20 77 35L75 28Q50 12 25 28Z','#ffd23f')+'<circle cx="50" cy="22" r="4.5" fill="#ff5a47" stroke-width="2.2"/><path d="M33 76Q50 86 67 76L66 82Q50 91 34 82Z" fill="#ffd23f"/><path d="M16 56l12 1M17 63l11-2M84 56l-12 1M83 63l-11-2" stroke="#fff1d8" stroke-width="1.8"/><path d="M46.5 55h7L50 59Z" fill="#ff9fbe" stroke-width="1.6"/>',light:true},
 {name:'Kamma Kamel',color:'#dba768',dark:'#a06a32',eyes:[36,64,37],mouth:[50,64],arms:[35,77,65,77],hand:'#7a4a2c',lids:'#c48c4c',
  body:feet('#7a4a2c')+torso('#dba768')+blob('M20 38Q6 32 8 23Q19 21 28 30ZM80 38Q94 32 92 23Q81 21 72 30Z','#dba768')
   +blob('M50 14C68 14 78 25 77 40Q86 48 84 58C82 69 68 73 50 73S18 69 16 58Q14 48 23 40C22 25 32 14 50 14Z','#dba768')+soft('M18 56Q24 48 50 48T82 56Q82 71 50 71T18 56Z','#f6dcae')+'<path d="M42 54q-2 2-3 0M58 54q2 2 3 0" fill="none" stroke-width="2.6"/>'
   +'<path d="M36 17L39 1H61L64 17Q50 23 36 17Z" fill="#e23d50"/><path d="M50 2Q66 0 68 12" fill="none" stroke-width="2.4"/><path d="M66 11h5l1 9h-7Z" fill="#ffd84d" stroke-width="2"/>'}
];
// Which figure each team slot shows. AVATARS keeps the per-slot name/colour other code reads.
const choice=[0,1,2,3];
export const AVATARS=choice.map(f=>({name:FIGURES[f].name,color:FIGURES[f].color}));
export function setFigures(list=[]){
 const used=new Set();
 for(let i=0;i<4;i++){let f=Number(list[i]);if(!Number.isInteger(f)||f<0||f>=FIGURES.length||used.has(f))f=FIGURES.findIndex((_,x)=>!used.has(x)&&!list.slice(i+1).includes(x));used.add(f);choice[i]=f;AVATARS[i].name=FIGURES[f].name;AVATARS[i].color=FIGURES[f].color;}
 return [...choice];
}
export function figureOf(slot){return choice[((slot%4)+4)%4];}
// The next (or previous) figure for a slot that no other slot is using.
export function nextFigure(slot,list=choice,step=1){const n=FIGURES.length,taken=new Set(list.filter((_,i)=>i!==slot));let f=list[slot]??slot;for(let k=0;k<n;k++){f=(f+step+n)%n;if(!taken.has(f))return f;}return list[slot];}
const MOODS=['happy','win','thinking','calm','oops','surprised','ready','nervous','panic'];
// Hand positions per mood, relative to the shoulder. s is -1 for the left arm and 1 for the right.
function armPose(mood,s,x,y,mx,my){
 const to=(cx,cy,ex,ey)=>[x+s*cx,y+cy,x+s*ex,y+ey];
 const low=y>70;
 if(mood==='win')return low?to(26,4,29,-24):to(16,-2,15,-24);
 if(mood==='panic')return low?to(28,6,33,-16):to(18,2,20,-19);
 if(mood==='surprised')return low?to(18,8,30,-6):to(14,4,19,-7);
 if(mood==='nervous')return [x+s*10,y+10,mx+s*8,my+11];
 if(mood==='thinking')return s>0?[x+12,y+10,mx+9,my+10]:to(10,5,9,13);
 if(mood==='ready')return to(18,7,3,13);
 if(mood==='oops')return to(8,6,6,16);
 return to(11,3,13,11);
}
function arm(F,mood,s){
 const [lx,ly,rx,ry]=F.arms,x=s<0?lx:rx,y=s<0?ly:ry,[cx,cy,ex,ey]=armPose(mood,s,x,y,...F.mouth),d=`M${x} ${y}Q${cx} ${cy} ${ex} ${ey}`,w=F.limb||7,claw=F.hand==='claw';
 const hand=claw?`<g transform="translate(${ex} ${ey}) rotate(${s*(['win','panic','surprised'].includes(mood)?12:70)})"><path d="M0 4C-11 3-13-9-6-16Q-5-8 0-7Q3-10 5-16Q13-8 8 1Q5 5 0 4Z" fill="${F.color}"/></g>`:F.flat?'':`<circle cx="${ex}" cy="${ey}" r="${F.limb?5.5:5.2}" fill="${F.hand}"/>`;
 const c=F.name==='Farao Mis'?'#4d4170':F.color;
 return `<g class="buddy-arm buddy-arm-${s<0?'l':'r'}"><path d="${d}" fill="none" stroke-width="${w+5+(F.flat?3:0)}"/>${F.limb||F.flat?'':hand}<path d="${d}" fill="none" stroke="${c}" stroke-width="${w-(F.flat?-3:.500)}"/>${F.limb||F.flat?'':claw?'':`<circle cx="${ex}" cy="${ey}" r="3.7" fill="${F.hand}" stroke="none"/>`}</g>`;
}
function eyes(F,mood){
 const [x1,x2,y]=F.eyes,k=F.eyeScale||1,line=F.light||F.lightEyes?'#fff1d8':INK;
 return [[x1,-1],[x2,1]].map(([x,s])=>{
  if(mood==='win')return `<path d="M${x-7} ${y+3}q7-12 14 0" fill="none" stroke="${line}" stroke-width="4"/>`;
  if(mood==='oops')return `<path d="M${x-s*-5} ${y-6}L${x-s*4} ${y}L${x-s*-5} ${y+6}" fill="none" stroke="${line}" stroke-width="4"/>`;
  if(mood==='calm')return `<path d="M${x-7} ${y}q7 7 14 0" fill="none" stroke="${line}" stroke-width="3.6"/>`;
  const panic=mood==='panic',wide=panic||mood==='surprised',rx=(panic?11:wide?10:mood==='nervous'?9.5:9)*k,ry=(panic?13:wide?12.5:11)*k;
  const px=mood==='thinking'?3:mood==='nervous'?-3.5:-s*-.600*-1,py=mood==='thinking'?-4:mood==='nervous'?1:1,r=(panic?2.8:mood==='surprised'?4:5.2)*k;
  return `<g class="buddy-eye"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke-width="2.6"/><g class="buddy-pupil"><circle cx="${x+px}" cy="${y+py}" r="${r}" fill="${INK}" stroke="none"/>${panic?'':`<circle cx="${x+px+1.7}" cy="${y+py-2}" r="${r*.360}" fill="#fff" stroke="none"/>`}</g>${F.lids&&!wide?`<path d="M${x-rx} ${y-2}A${rx} ${ry} 0 0 1 ${x+rx} ${y-2}Z" fill="${F.lids}" stroke-width="2.2"/>`:''}</g>`;
 }).join('');
}
function mouth(F,mood){
 const [x,y]=F.mouth,line=F.light?'#fff1d8':INK;
 if(mood==='win')return `<path d="M${x-10} ${y-3}Q${x} ${y-1} ${x+10} ${y-3}Q${x+9} ${y+9} ${x} ${y+9}T${x-10} ${y-3}Z" fill="#7a1f3d" stroke="${INK}" stroke-width="2.6"/><path d="M${x-8} ${y-1.4}Q${x} ${y+.400} ${x+8} ${y-1.4}L${x+7.5} ${y+1}Q${x} ${y+2.6} ${x-7.5} ${y+1}Z" fill="#fff" stroke="none"/><ellipse cx="${x}" cy="${y+6}" rx="4.5" ry="2" fill="#ff7a8a" stroke="none"/>`;
 if(mood==='panic')return `<path d="M${x-8} ${y+6}Q${x-9} ${y-6} ${x} ${y-6}T${x+8} ${y+6}Q${x} ${y+2.5} ${x-8} ${y+6}Z" fill="#7a1f3d" stroke="${INK}" stroke-width="2.6"/><path d="M${x-5} ${y-3.6}Q${x} ${y-5.4} ${x+5} ${y-3.6}L${x+5} ${y-1.7}H${x-5}Z" fill="#fff" stroke="none"/>`;
 if(mood==='nervous')return `<rect x="${x-9}" y="${y-4}" width="18" height="8.5" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path d="M${x-4.5} ${y-3.5}v7.500M${x} ${y-3.5}v7.500M${x+4.5} ${y-3.5}v7.500M${x-8} ${y+.200}h16" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
 if(mood==='surprised')return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="5.5" fill="#7a1f3d" stroke="${INK}" stroke-width="2.6"/>`;
 if(mood==='oops')return `<path d="M${x-8} ${y+2}q4-6 8-1t8-1" fill="none" stroke="${line}" stroke-width="3.2"/>`;
 if(mood==='thinking')return `<path d="M${x-5} ${y+1}q5-3 9-1" fill="none" stroke="${line}" stroke-width="3.2"/>`;
 if(mood==='ready')return `<path d="M${x-8} ${y-1}q9 8 16-2" fill="none" stroke="${line}" stroke-width="3.2"/>`;
 return `<path d="M${x-8} ${y-2.5}Q${x} ${y-.500} ${x+8} ${y-2.5}Q${x+6} ${y+6} ${x} ${y+6}T${x-8} ${y-2.5}Z" fill="#7a1f3d" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${x}" cy="${y+3.6}" rx="3.6" ry="1.6" fill="#ff7a8a" stroke="none"/>`;
}
/** Draw one figure by its number in FIGURES. */
export function figureSvg(f,size='medium',mood='happy'){
 const F=FIGURES[f];if(!MOODS.includes(mood))mood='happy';
 const [x1,x2,y]=F.eyes,scared=mood==='nervous'||mood==='panic',front=['nervous','thinking','ready'].includes(mood),line=F.light?'#fff1d8':INK;
 const drop=(x,y,n)=>`<path class="buddy-sweat buddy-sweat-${n}" d="M${x} ${y}q-6 9 0 12q6-3 0-12Z" fill="#8fdcff" stroke="#2467c9" stroke-width="1.8"/>`;
 const brow=scared?`<path d="M${x1-9} ${y-13}L${x1+5} ${y-18}M${x2+9} ${y-13}L${x2-5} ${y-18}" fill="none" stroke="${line}" stroke-width="3.6"/>`:mood==='ready'?`<path d="M${x1-7} ${y-16}L${x1+7} ${y-12}M${x2+7} ${y-16}L${x2-7} ${y-12}" fill="none" stroke="${line}" stroke-width="3.6"/>`:mood==='thinking'?`<path d="M${x1-7} ${y-13}L${x1+6} ${y-14}M${x2-6} ${y-16}Q${x2} ${y-20} ${x2+7} ${y-17}" fill="none" stroke="${line}" stroke-width="3.4"/>`:'';
 const cy=y+(F.cheek||13),cheeks=`<g fill="#ff6f7d" stroke="none" opacity=".6"><ellipse cx="${x1-11}" cy="${cy}" rx="4.6" ry="2.9"/><ellipse cx="${x2+11}" cy="${cy}" rx="4.6" ry="2.9"/></g>`;
 const arms=arm(F,mood,-1)+arm(F,mood,1);
 const extra=mood==='win'?'<g class="buddy-spark" fill="#ffe27a" stroke-width="2"><path d="M6 26l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.500Z"/><path d="M95 12l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z"/></g>':scared?drop(92,14,1)+(mood==='panic'?drop(5,20,2)+drop(98,40,3):''):'';
 return `<svg class="buddy buddy-${size} buddy-mood-${mood}" viewBox="-6 -4 112 102" role="img" aria-label="${F.name}" focusable="false"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${front?'':arms}<g class="buddy-body">${F.body}${cheeks}<g class="buddy-face">${eyes(F,mood)}${brow}${F.front&&F.name!=='Kaktus Karl'&&F.name!=='Dina Dino'?F.front:''}${mouth(F,mood)}${F.name==='Kaktus Karl'?F.front:''}</g></g>${front?arms:''}${extra}</g></svg>`;
}
export function avatarSvg(index,size='medium',mood='happy'){return figureSvg(choice[((index%4)+4)%4],size,mood);}
export function newRoster(count,inputMode='hardware'){if(!Number.isInteger(count)||count<1||count>4)throw new Error('Vælg 1–4 spillere eller hold.');return {count,inputMode,bindings:[],lastPressed:null};}
export function inputIdentity(e){return e.controller||`${e.source==='keyboard'?'keyboard':'buzz'}:${e.player}`;}
export function claimController(roster,event){if(!roster||event.type!=='buzz')return {joined:false};const source=event.source||'hardware';if((roster.inputMode==='keyboard')!==(source==='keyboard'))return {joined:false};const key=inputIdentity(event),existing=roster.bindings.indexOf(key);if(existing!==-1){roster.lastPressed=existing;return {joined:false,player:existing};}if(roster.bindings.length>=roster.count)return {joined:false};roster.bindings.push(key);roster.lastPressed=roster.bindings.length-1;return {joined:true,player:roster.lastPressed};}
export function resolvePlayer(bindings,event,inputMode='hardware'){if(event.source==='screen')return Number.isInteger(event.player)&&event.player<bindings.length&&event.player>=0?event.player:-1;if((inputMode==='keyboard')!==(event.source==='keyboard'))return -1;return bindings.indexOf(inputIdentity(event));}
export function revealedChoices(state){if(!['reveal','tie'].includes(state.phase))return [];const answers=state.result?.answers||state.answers||{},rows=Object.entries(answers).map(([player,choice])=>({player:Number(player),choice,subject:false}));if(state.game==='guru'&&state.phase==='reveal'&&Number.isInteger(state.secret))rows.push({player:state.subject,choice:state.secret,subject:true});return rows.filter(x=>state.players[x.player]&&Number.isInteger(x.choice)&&x.choice>=0&&x.choice<4);}
