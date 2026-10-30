// Original Quizklub illustrations: no downloads, shared SVG IDs, or runtime dependencies.
const PARTY_INK='#263b3d', PARTY_PAPER='#fff4dc';
const PARTY_MOODS=new Set(['happy','thinking','win','lose','urgent']);
function partySpark(x,y,s,color){return `<path d="M${x} ${y-s}q0 ${s} ${s} ${s}q-${s} 0-${s} ${s}q0-${s}-${s}-${s}q${s} 0 ${s}-${s}" fill="${color}"/>`;}
function partyFace(x,y,mood,scale=1){
 const pupils=mood==='thinking'?-2:mood==='urgent'?2:0;
 const eyes=mood==='win'?'<path d="M-22-2q7-12 14 0m16 0q7-12 14 0"/>':mood==='lose'?'<path d="M-22 0q7 7 14 0m16 0q7 7 14 0"/>':`<ellipse cx="-15" cy="0" rx="8" ry="10" fill="${PARTY_PAPER}" stroke="none"/><ellipse cx="15" cy="0" rx="8" ry="10" fill="${PARTY_PAPER}" stroke="none"/><ellipse cx="${-14+pupils}" cy="1" rx="3.4" ry="5" fill="${PARTY_INK}" stroke="none"/><ellipse cx="${16+pupils}" cy="1" rx="3.4" ry="5" fill="${PARTY_INK}" stroke="none"/>`;
 const mouth=mood==='win'?`<path d="M-12 16q12 22 24 0z" fill="${PARTY_INK}"/><path d="M-6 27q6-5 12 0" stroke="#f28b87" stroke-width="5"/>`:mood==='thinking'?'<path d="M-5 21q7-4 13-1"/>':mood==='lose'?'<path d="M-9 23q9-9 18 0"/>':mood==='urgent'?`<ellipse cy="22" rx="6" ry="8" fill="${PARTY_INK}" stroke="none"/>`:'<path d="M-10 18q10 11 20 0"/>';
 const brows=mood==='thinking'?'<path d="m-24-18 16 4m17-2 13-6"/>':mood==='urgent'?'<path d="m-23-17 16-5m14 0 16 5"/>':mood==='lose'?'<path d="m-23-15 16-5m14 0 16 5"/>':'';
 return `<g class="party-face" transform="translate(${x} ${y}) scale(${scale})" stroke="${PARTY_INK}" stroke-width="3" stroke-linecap="round" fill="none">${eyes}${mouth}${brows}<ellipse cx="-29" cy="15" rx="5" ry="3" fill="#ed9688" stroke="none" opacity=".7"/><ellipse cx="29" cy="15" rx="5" ry="3" fill="#ed9688" stroke="none" opacity=".7"/></g>`;
}
function partyBackdrop(kind,mood){
 const color={million:'#bed8c4',logic:'#c3b5e2',potato:'#f4a77f',guru:'#e5d18c'}[kind];
 return `<ellipse cx="120" cy="91" rx="83" ry="68" fill="${color}" opacity=".14"/><ellipse cx="120" cy="165" rx="68" ry="7" fill="${PARTY_INK}" opacity=".13"/><g class="party-sparks">${partySpark(32,53,7,color)}${partySpark(208,111,6,color)}${partySpark(191,31,5,'#fff4dc')}<circle cx="47" cy="127" r="3" fill="${color}"/><circle cx="179" cy="155" r="2.5" fill="${color}"/><circle cx="74" cy="23" r="2.5" fill="${PARTY_PAPER}" opacity=".7"/></g>${mood==='win'?`<g class="party-confetti" fill="none" stroke-width="4" stroke-linecap="round"><path d="m28 87 5-7m175-12 7 4m-59-53 3 8" stroke="#f2d572"/><path d="m61 44-5-6m126 91 7-6m-98-109 4 6" stroke="#f28b87"/></g>`:''}`;
}
function partyMillion(mood){return `<g class="party-character">
 <path d="m84 116-20 18m92-18 20 18" stroke="#89b99b" stroke-width="8" fill="none" stroke-linecap="round"/>
 <path d="M66 129q-11-10-17-2-5 9 13 14m112-11q11-11 17-2 5 9-13 14" fill="#bed8c4"/>
 <path d="m99 139-5 17m47-17 5 17" stroke="#a88a48" stroke-width="8" stroke-linecap="round"/><ellipse cx="89" cy="158" rx="13" ry="5" fill="#8a7447"/><ellipse cx="151" cy="158" rx="13" ry="5" fill="#8a7447"/>
 <path d="m68 58 31 17 21-40 21 40 31-17-10 78q-42 19-84 0Z" fill="#f2d572"/>
 <path d="m151 75 21-17-10 78q-14 7-29 9l9-59Z" fill="#d6b256"/>
 <path d="m78 75 5 45m18-35 12-23" stroke="#fff1ad" stroke-width="5" stroke-linecap="round" opacity=".85"/>
 <circle cx="68" cy="55" r="7" fill="#f7de8e"/><circle cx="120" cy="34" r="8" fill="#f7de8e"/><circle cx="172" cy="55" r="7" fill="#f7de8e"/>
 <path d="M79 132q41 12 82 0v8q-41 14-82 0z" fill="#ae8c45"/><path d="M81 131q39 12 78 0" stroke="#fff1ad" stroke-width="4" fill="none"/>
 ${partyFace(120,98,mood,.91)}
 <g transform="translate(49 151) rotate(-16)"><ellipse rx="15" ry="6" fill="#659f83"/><rect x="-15" y="-7" width="30" height="7" fill="#82b997"/><ellipse cy="-7" rx="15" ry="6" fill="#c2e2bc"/><path d="M-4-10h8m-4-1v7" stroke="#6c9f7b" stroke-width="2" stroke-linecap="round"/></g>
 <g transform="translate(187 150) rotate(12)"><ellipse rx="15" ry="6" fill="#8d78ac"/><rect x="-15" y="-6" width="30" height="6" fill="#a992c7"/><ellipse cy="-6" rx="15" ry="6" fill="#d5c2ea"/><circle cy="-6" r="3" fill="none" stroke="#9880b5" stroke-width="2"/></g>
 </g>`;}
function partyLogic(mood){return `<g class="party-rays" fill="none" stroke="#e5d18c" stroke-width="4" stroke-linecap="round"><path d="M120 10v9m-52 8 7 7m-31 37 11 1m124-45-7 7m25 37-11 1" opacity=".85"/></g><g class="party-character">
 <path d="M83 116q-15 9-20 24m94-24q15 9 20 24" fill="none" stroke="#9c88bb" stroke-width="8" stroke-linecap="round"/><circle cx="61" cy="142" r="7" fill="#c3b5e2"/><circle cx="179" cy="142" r="7" fill="#c3b5e2"/>
 <path d="M78 81q0-48 42-48t42 48q0 26-18 41-5 5-5 15h-38q0-10-5-15-18-15-18-41" fill="#f2dda0"/>
 <path d="M136 36q26 13 26 44 0 26-18 42-5 5-5 15h-13q2-15 12-29 16-35-2-72" fill="#dfbf79" opacity=".75"/>
 <path d="M89 69q2-21 20-25" fill="none" stroke="#fff4cd" stroke-width="6" stroke-linecap="round"/>
 <path d="M105 134h30v18q-15 13-30 0z" fill="#a998c8"/><rect x="99" y="132" width="42" height="9" rx="4.5" fill="#d9caef"/><rect x="101" y="144" width="38" height="7" rx="3.5" fill="#c3b5e2"/><path d="M113 159h14" stroke="#6d5b8b" stroke-width="6" stroke-linecap="round"/>
 ${partyFace(120,87,mood,.88)}
 <g transform="translate(49 101) rotate(-16)"><path d="M-13-14h10q-3-9 4-9t4 9h10v11q9-3 9 4t-9 4v10H4q3-9-4-9t-4 9h-9z" fill="#9fc6d7"/><path d="M-8-9h7" stroke="#d0e9ef" stroke-width="3" stroke-linecap="round"/></g>
 <g transform="translate(187 67) rotate(15)"><path d="M-12-12h9q-3-8 3-8t3 8h9v9q8-3 8 3t-8 3v9H3q3-8-3-8t-3 8h-9z" fill="#b8d9ba"/><circle cx="-6" cy="-6" r="2" fill="#e3f0d7"/></g>
 </g>`;}
function partyPotato(mood){return `<g class="party-character">
 <path d="M89 119q-21 1-29-14m97 14q21 1 29-14" fill="none" stroke="#b37453" stroke-width="8" stroke-linecap="round"/><path d="m55 101 4 8m129-8-4 8" stroke="#e7a578" stroke-width="11" stroke-linecap="round"/>
 <path d="m101 141-6 15m47-15 6 15" stroke="#956548" stroke-width="8" stroke-linecap="round"/><ellipse cx="90" cy="159" rx="12" ry="5" fill="#765340"/><ellipse cx="156" cy="159" rx="12" ry="5" fill="#765340"/>
 <path d="M88 58q14-14 38-10 37 4 43 40 9 28-10 49-18 23-48 16-36-2-39-35-8-36 16-60Z" fill="#dda16f"/>
 <path d="M136 52q31 10 34 44 6 36-27 54-15 7-31 3 41-15 38-50 0-28-14-51" fill="#bf8057"/>
 <path d="M86 83q3-15 13-20" stroke="#f6c790" stroke-width="7" stroke-linecap="round" fill="none"/>
 <path d="M125 49q-3-21 17-22 16-2 18-13" fill="none" stroke="#4d5951" stroke-width="7" stroke-linecap="round"/><path d="m134 31 5 6m5-13 5 6" stroke="#c6b487" stroke-width="3"/>
 <g class="party-fuse"><path d="M158 20q-17-10-2-21 0 9 9 10 10 9-7 11" fill="#f4a77f"/><path d="M157 18q-6-5 2-12 0 5 4 7 0 5-6 5" fill="#fff0b7"/><path d="m174 15 7 1m-12-12 4-5m-24 1-3-4" stroke="#e5d18c" stroke-width="3" stroke-linecap="round"/></g>
 <g fill="#ac714f" opacity=".55"><ellipse cx="87" cy="109" rx="3" ry="2" transform="rotate(-30 87 109)"/><ellipse cx="143" cy="66" rx="3" ry="2" transform="rotate(20 143 66)"/><ellipse cx="106" cy="135" rx="3" ry="2"/><ellipse cx="154" cy="122" rx="3" ry="2" transform="rotate(40 154 122)"/></g>
 ${partyFace(121,95,mood==='happy'?'urgent':mood,.9)}
 ${mood==='urgent'?'<path d="M173 72q10 14 2 16-10 0-2-16" fill="#8ab8f0"/>':''}
 </g>`;}
function partyGuru(mood){return `<g class="party-character">
 <g transform="translate(80 98) rotate(-14)"><path d="m-21 39-5 15m43-15 5 15" stroke="#6a8f77" stroke-width="7" stroke-linecap="round"/><rect x="-37" y="-53" width="78" height="102" rx="16" fill="#6e9d83"/><rect x="-40" y="-57" width="78" height="102" rx="16" fill="#bed8c4"/><rect x="-31" y="-48" width="60" height="84" rx="10" stroke="#e5efcf" stroke-width="2" fill="none"/><path d="m-22-35 4 6 5-7" fill="none" stroke="#77a587" stroke-width="3" stroke-linecap="round"/>
 ${partyFace(-1,-5,mood,.8)}<path d="M-37 11q-20-12-23-1" fill="none" stroke="#8fbb9e" stroke-width="7" stroke-linecap="round"/></g>
 <g transform="translate(160 101) rotate(13)"><path d="m-20 37-5 15m42-15 5 15" stroke="#907f9e" stroke-width="7" stroke-linecap="round"/><rect x="-36" y="-51" width="76" height="100" rx="16" fill="#8f7ca8"/><rect x="-39" y="-56" width="76" height="100" rx="16" fill="#c3b5e2"/><rect x="-30" y="-47" width="58" height="82" rx="10" stroke="#e5daf3" stroke-width="2" fill="none"/><path d="M-20-36q-8-7-7 1l7 6 7-6q1-8-7-1" fill="#9b84b7"/>
 ${partyFace(-1,-5,mood,.8)}<path d="M36 9q20-12 23 0" fill="none" stroke="#aa98c8" stroke-width="7" stroke-linecap="round"/></g>
 <path d="M104 124q15 9 30 0" fill="none" stroke="#c5c7bc" stroke-width="8" stroke-linecap="round"/>
 </g><g class="party-heart"><path d="M120 36q-25-15-20-27 9-15 20 1 11-16 20-1 5 12-20 27" fill="#f28b87"/><path d="M106 10q3-5 7 0" fill="none" stroke="#ffc1ad" stroke-width="3" stroke-linecap="round"/></g>`;}

/** Decorative SVG; caller controls dimensions and optional motion through the party-* classes. */
export function partyArt(kind,mood='happy'){
 const artists={million:partyMillion,logic:partyLogic,potato:partyPotato,guru:partyGuru};
 kind=Object.hasOwn(artists,kind)?kind:'million';
 mood=PARTY_MOODS.has(mood)?mood:'happy';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="party-art party-art-${kind} mood-${mood}" viewBox="0 0 240 180" role="img" aria-hidden="true" focusable="false">${partyBackdrop(kind,mood)}${artists[kind](mood)}</svg>`;
}
