// The world of the dig: sky, horizon, buried things and the hourglass mascot. Original artwork.
// Colours that change with the time of day are CSS variables, set by .tod-* in world.css.
const W_INK='#2b1b38';
// The match is one day in the desert: every question moves the sun.
export const TIMES=['morning','noon','gold','dusk','night'];
export function timeOfDay(round,total=5){return TIMES[Math.min(TIMES.length-1,Math.floor(round/Math.max(1,total)*TIMES.length))];}
const palm=(x,y,k,flip=1)=>`<g transform="translate(${x} ${y}) scale(${k*flip} ${k})"><path d="M-5 0Q4-46-4-92L6-94Q16-46 9 0Z" fill="var(--trunk)"/><path d="M0-18l9-2M2-36l9-2M2-54l9-2M0-72l8-2" stroke="var(--line)" stroke-width="2.5" opacity=".5"/><path d="M2-94Q-26-120-52-86Q-24-98 2-94Q-34-90-40-54Q-20-84 2-94Q12-70 34-54Q30-86 2-94Q36-104 56-78Q42-122 2-94Q10-126 32-134Q0-136 2-94Z" fill="var(--leaf)"/><circle cx="-3" cy="-90" r="6" fill="var(--trunk)"/><circle cx="8" cy="-88" r="6" fill="var(--trunk)"/></g>`;
const pyramid=(x,y,w,h)=>`<g><path d="M${x} ${y}L${x+w*.52} ${y-h}L${x+w} ${y}Z" fill="var(--stone)"/><path d="M${x+w*.52} ${y-h}L${x+w} ${y}H${x+w*.62}Z" fill="var(--stone-d)" stroke="none"/><path d="M${x} ${y}L${x+w*.52} ${y-h}L${x+w} ${y}" fill="none"/><path d="M${x+w*.25} ${y-h*.3}h${w*.14}M${x+w*.36} ${y-h*.55}h${w*.1}M${x+w*.16} ${y-h*.12}h${w*.16}M${x+w*.42} ${y-h*.2}h${w*.12}" stroke-width="3" opacity=".45"/><path d="M${x+w*.44} ${y-h*.846}L${x+w*.52} ${y-h}L${x+w*.594} ${y-h*.846}Q${x+w*.52} ${y-h*.79} ${x+w*.44} ${y-h*.846}Z" fill="var(--gold)"/></g>`;
const cactus=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0V-62Q-9-74 0-74T9-62V-30H18V-46Q18-53 24.5-53T31-46V-28Q31-18 20-18H9V0ZM-9-14H-20Q-30-14-30-24V-40Q-30-47-23.5-47T-17-40V-27H-9Z" fill="var(--leaf)"/><path d="M-1-60v12M-1-36v14" stroke-width="2.5" opacity=".5"/></g>`;
const camel='<path d="M0 0l3-27Q-3-34-6-29Q-7-22-9-23Q-12-40-1-43Q8-43 10-34Q16-52 24-39Q30-52 37-38Q45-34 42-22L44 0H40L36-19Q24-15 12-19L8 0Z" fill="var(--far-ink)" stroke="none"/>';
/** The skyline between the question and the sand. */
export function horizonArt(){return `<svg class="w-horizon" viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
 <path d="M0 200Q160 130 340 184T700 170T1060 186T1370 150T1600 190V320H0Z" fill="var(--dune-3)"/>
 <g transform="translate(990 174) scale(.62)" class="w-caravan">${camel}<g transform="translate(64 3)">${camel}</g><g transform="translate(128 7)">${camel}</g></g>
 <g stroke="var(--line)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  ${pyramid(300,252,230,150)}${pyramid(130,262,290,206)}
  <g transform="translate(1180 262)"><path d="M0 0V-96H30V0ZM60 0V-128H92V0ZM122 0V-128H154V0ZM184 0V-70L196-80L214-64V0Z" fill="var(--stone)"/><path d="M-8-96H38V-112H-8ZM52-128H162V-150H52Z" fill="var(--stone)"/><path d="M20-94V0M82-126V0M144-126V0M204-66V0" stroke-width="7" opacity=".25"/><path d="M52-139H162" stroke-width="3" opacity=".5"/><circle cx="107" cy="-139" r="7" fill="var(--gold)" stroke-width="3"/></g>
 </g>
 <path d="M0 268Q200 214 430 252T860 236T1240 256T1600 226V320H0Z" fill="var(--dune-2)"/>
 <g stroke="var(--line)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="640" cy="262" rx="112" ry="13" fill="var(--water)"/><path d="M580 260h34M650 266h44" stroke="#fff" stroke-width="3" opacity=".7"/>
  ${palm(536,266,1.05)}${palm(584,258,.72,-1)}${palm(742,268,.9,-1)}
  ${cactus(1080,280,.9)}${cactus(70,290,1.05)}${cactus(1500,276,1.1)}
  <g transform="translate(900 274)"><path d="M-6 0L34-62L78 0Z" fill="#ff5a47"/><path d="M34-62L22 0H48Z" fill="#fff1d8"/><path d="M34-62L36 0H54Z" fill="${W_INK}" stroke="none"/><path d="M34-62V-80" /><path d="M35-80l18 6-18 6Z" fill="#ffd84d" stroke-width="3"/></g>
 </g>
 <path d="M0 296Q260 256 560 290T1090 278T1600 292V320H0Z" fill="var(--dune-1)"/>
</svg>`;}
export function skyArt(){const stars=Array.from({length:34},(_,i)=>`<i style="left:${(i*61.8)%100}%;top:${(i*37.3)%62}%;--tw:${(i%7)*.4}s;scale:${.5+(i%4)*.3}"></i>`).join('');
 return `<div class="pl-backdrop" aria-hidden="true"><div class="w-stars">${stars}</div><div class="w-sun"><b></b></div>${cloud('c1')}${cloud('c2')}${cloud('c3')}</div>`;}
const cloud=c=>`<svg class="w-cloud ${c}" viewBox="0 0 160 70"><path d="M30 62Q6 62 6 46T30 30Q34 8 60 8T94 26Q104 16 118 22T134 40Q154 40 154 52T136 62Z" fill="var(--cloud)"/><path d="M30 62Q6 62 6 46Q20 56 46 52T96 54T154 50Q154 62 136 62Z" fill="var(--cloud-d)"/></svg>`;
const S=`stroke="var(--dig-line)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FINDS={
 bone:['0 0 90 40',`<path d="M18 14Q8 0 4 12Q-2 22 10 22Q6 36 18 32L70 26Q80 38 84 26Q90 18 78 17Q84 4 72 6Z" fill="var(--bone)"/>`],
 ammonite:['0 0 70 70',`<circle cx="35" cy="35" r="30" fill="#e8956a"/><path d="M62 40Q54 58 34 56T16 34T36 18T52 34T36 46T28 34T38 28" fill="none"/><path d="M35 5v10M12 18l9 7M6 42l10-2M22 62l5-9M50 60l-4-9" stroke-width="2.4"/>`],
 amphora:['0 0 70 90',`<path d="M24 12Q4 14 8 32Q10 40 18 40M46 12Q66 14 62 32Q60 40 52 40" fill="none" stroke-width="6"/><path d="M22 6H48V14Q46 22 54 32Q64 46 52 66Q46 78 43 84H27Q24 78 18 66Q6 46 16 32Q24 22 22 14Z" fill="#d9633c"/><path d="M12 44l8 8 8-8 8 8 8-8 8 8 7-7" fill="none" stroke="#ffd84d"/><path d="M14 58Q35 66 56 58" fill="none"/>`],
 chest:['0 0 100 80',`<path d="M10 34Q10 8 32 8H68Q90 8 90 34Z" fill="#a8562e"/><path d="M12 38Q22 22 34 32Q42 20 52 32Q64 20 70 32Q82 24 88 38Z" fill="#ffd23f"/><rect x="8" y="38" width="84" height="36" rx="4" fill="#c06a35"/><path d="M24 38v36M76 38v36M24 10v18M76 10v18" stroke="#ffd23f" stroke-width="7"/><path d="M20 38v36M28 38v36M72 38v36M80 38v36" stroke-width="2"/><rect x="42" y="40" width="16" height="17" rx="3" fill="#ffd23f"/><path d="M50 47v5"/>`],
 rex:['0 0 130 90',`<path d="M10 40Q12 12 46 10Q62 2 84 14L116 28Q126 36 120 48L78 50L80 58L112 62Q112 78 90 78L48 74Q34 70 34 60Q10 60 10 40Z" fill="var(--bone)"/><circle cx="44" cy="32" r="9" fill="var(--dig-line)"/><path d="M66 24q8 0 8 9-10 2-8-9ZM106 34h.1" fill="var(--dig-line)"/><path d="M82 50l5 8 5-9 5 9 5-9 5 8 5-9M84 60l4-6M96 62l4-6" fill="#fff" stroke-width="2.4"/>`],
 crystal:['0 0 90 80',`<path d="M12 76L4 48L18 30L30 50L28 76Z" fill="#ff8fd0"/><path d="M26 76L24 26L42 4L58 28L54 76Z" fill="#7be0ff"/><path d="M54 76L62 40L78 28L88 48L78 76Z" fill="#b99bff"/><path d="M42 4L40 76M24 26L40 34L58 28M78 28L70 76" stroke-width="2.2"/>`],
 duck:['0 0 80 66',`<path d="M8 42Q6 62 36 62T70 38Q60 42 52 34Q62 26 56 14T34 6T22 24Q24 30 20 34Q12 28 8 42Z" fill="#ffd84d"/><path d="M22 20Q8 18 6 24Q10 30 23 28Z" fill="#ff8a2e"/><path d="M34 18h.1" stroke-width="6"/><path d="M34 44Q46 52 56 42" fill="none"/>`],
 mask:['0 0 80 96',`<path d="M40 4Q72 4 72 40L78 78Q66 88 54 82Q48 92 40 92T26 82Q14 88 2 78L8 40Q8 4 40 4Z" fill="#ffd23f"/><path d="M12 40l10 3M9 54l12 3M7 68l13 2M68 40l-10 3M71 54l-12 3M73 68l-13 2" stroke="#2467c9" stroke-width="5"/><path d="M22 34Q40 22 58 34V54Q56 74 40 76T22 54Z" fill="#ffe7a0"/><path d="M27 46q5-5 10 0M43 46q5-5 10 0M36 64h8" fill="none"/><path d="M40 4v16" stroke="#e23d50" stroke-width="6"/>`],
 worm:['0 0 120 60',`<path d="M8 46Q20 14 38 34T72 34T104 18" fill="none" stroke-width="25"/><path d="M8 46Q20 14 38 34T72 34T104 18" fill="none" stroke="#ff8fb8" stroke-width="19"/><path d="M26 26l4 14M52 34l-2 14M76 24l5 14" stroke="#d1527f"/><path d="M98 14h.1M107 16h.1" stroke-width="5"/><path d="M98 23q4 3 8 0" fill="none"/>`],
 lamp:['0 0 110 70',`<path d="M88 26Q108 18 104 36T82 46" fill="none" stroke-width="6"/><path d="M30 32Q12 32 4 14Q22 16 34 24H78Q90 26 86 40Q78 54 62 54L70 64H40L48 54Q34 50 30 32Z" fill="#ffd23f"/><path d="M44 24Q56 8 70 24Z" fill="#ffd23f"/><circle cx="57" cy="11" r="4" fill="#ff5a47"/><path d="M42 36q14 6 32 0" fill="none"/>`],
 boot:['0 0 70 70',`<path d="M12 6H40V36Q60 38 64 50V60H12Z" fill="#7a5bd6"/><path d="M12 60H64V66H12Z" fill="#fff1d8"/><path d="M12 14H40M28 26h12M28 34h12" />`]
};
const find=(k,x,y,w,r=0)=>`<svg class="w-find find-${k}" viewBox="${FINDS[k][0]}" style="left:${x}%;top:${y}%;width:${w}px;rotate:${r}deg"><g ${S}>${FINDS[k][1]}</g></svg>`;
/** Everything below the surface: wavy layers that get darker and stranger with depth. */
export function undergroundArt(){
 const layer=(y,a,n)=>`<path d="M0 ${y}Q200 ${y-a} 400 ${y}T800 ${y}T1200 ${y}T1600 ${y}V1000H0Z" fill="var(--dig-${n})"/><path d="M0 ${y}Q200 ${y-a} 400 ${y}T800 ${y}T1200 ${y}T1600 ${y}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="7" vector-effect="non-scaling-stroke"/>`;
 return `<div class="w-under" aria-hidden="true"><svg class="w-layers" viewBox="0 0 1600 1000" preserveAspectRatio="none"><rect width="1600" height="1000" fill="var(--dig-1)"/>${layer(170,38,2)}${layer(360,-46,3)}${layer(560,40,4)}${layer(770,-34,5)}</svg><i class="w-pebbles"></i>${find('boot',3,11,42,-18)}${find('bone',44,8,62,14)}${find('ammonite',92,14,46,10)}${find('amphora',30,25,50,-16)}${find('duck',69,27,52,9)}${find('worm',1.5,41,86,0)}${find('rex',44,43,108,-7)}${find('lamp',90,47,76,12)}${find('chest',26,63,84,5)}${find('mask',68,64,56,-9)}${find('crystal',3,76,74,0)}${find('crystal',91,80,80,0)}${find('crystal',47,83,58,0)}</div>`;}
/** The hourglass that hosts the game. Moods: happy, thinking, win, oops. */
export function hourglassArt(mood='happy',cls='party-art pointless-art'){
 const eye=x=>mood==='win'?`<path d="M${x-7} 62q7-12 14 0" fill="none" stroke-width="4"/>`:mood==='oops'?`<path d="M${x-5} 52l9 6-9 6" fill="none" stroke-width="4"/>`:`<ellipse cx="${x}" cy="58" rx="9" ry="11" fill="#fff"/><circle cx="${x+(mood==='thinking'?3:0)}" cy="${mood==='thinking'?54:59}" r="5" fill="${W_INK}" stroke="none"/><circle cx="${x+2+(mood==='thinking'?3:0)}" cy="${mood==='thinking'?52:56}" r="1.8" fill="#fff" stroke="none"/>`;
 const mouth={happy:`<path d="M112 72q8 10 16 0Z" fill="#7a1f3d"/>`,win:`<path d="M108 70Q120 92 132 70Z" fill="#7a1f3d"/>`,thinking:'<path d="M115 76q6-4 11-1" fill="none"/>',oops:'<path d="M111 78q5-6 9-1t9-1" fill="none"/>'}[mood]||'';
 const up=mood==='win';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls} mood-${mood}" viewBox="0 0 240 180" aria-hidden="true" focusable="false"><g stroke="${W_INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
 <path d="M18 172Q60 146 120 150T222 172Z" fill="#ffc65c"/>
 <g class="party-character"><path d="M104 88${up?'Q58 82 50 40':'Q60 82 54 118'}M136 88${up?'Q182 82 190 40':'Q182 88 196 58'}" fill="none" stroke-width="13"/><path d="M104 88${up?'Q58 82 50 40':'Q60 82 54 118'}M136 88${up?'Q182 82 190 40':'Q182 88 196 58'}" fill="none" stroke="#17b3a4" stroke-width="6"/>
 <path d="M80 26H160Q164 72 132 92Q164 112 160 152H80Q76 112 108 92Q76 72 80 26Z" fill="#d6f6ff"/><path d="M84 48Q120 40 156 48Q154 72 124 88H116Q86 72 84 48Z" fill="#ffc65c" stroke="none"/><path d="M84 150Q92 122 120 120T156 150Z" fill="#ffc65c" stroke="none"/><path d="M120 88V122" stroke="#ffc65c" stroke-width="4"/><path d="M80 26H160Q164 72 132 92Q164 112 160 152H80Q76 112 108 92Q76 72 80 26Z" fill="none"/><path d="M89 34q0 16 5 26" stroke="#fff" fill="none" stroke-width="5"/>
 <rect x="68" y="12" width="104" height="18" rx="8" fill="#ff5a47"/><rect x="68" y="146" width="104" height="18" rx="8" fill="#ff5a47"/><path d="M80 17h40" stroke="#ffb3a0" stroke-width="4"/>
 ${eye(105)}${eye(135)}${mouth}<g fill="#ff6f7d" stroke="none" opacity=".7"><ellipse cx="92" cy="72" rx="5" ry="3"/><ellipse cx="148" cy="72" rx="5" ry="3"/></g></g></g></svg>`;}
/** Big title letters half sunk in the sand. */
export function sunkenTitle(word){return `<span class="w-logo" role="img" aria-label="${word}">${[...word].map((c,i)=>`<b aria-hidden="true" style="--i:${i};--sink:${[4,14,2,20,8,16,5,24,10][i%9]}%;--tilt:${[-4,3,-2,6,-5,2,5,-7,4][i%9]}deg;--hue:${i%4}">${c}</b>`).join('')}</span>`;}
