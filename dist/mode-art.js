// Original Quizklub characters. Flat SVG shapes keep the artwork crisp and offline-ready.
const MODE_ART_INK='#243638',MODE_ART_PAPER='#fff5df';
const MODE_ART_LABELS={goblin:'En lidt for selvsikker goblin',bookwyrm:'En bogorm med appetit på svar',mirror:'En spejlmøl med mønstrede vinger',golem:'En rusten golem med løse skruer',spectre:'Et spøgelse med sceneskræk',hydra:'En hydra med tre uenige hoveder',boss:'Rektor Hex med den store eksamen'};
function modeArtEyes(x,y,mood='idle',scale=1){
 const sleepy=mood==='defeated',angry=mood==='angry'||mood==='furious';
 const eyes=sleepy?'<path d="M-20 0q5 5 10 0m10 0q5 5 10 0"/>':'<ellipse cx="-14" cy="0" rx="7" ry="9" fill="'+MODE_ART_PAPER+'" stroke="none"/><ellipse cx="7" cy="0" rx="7" ry="9" fill="'+MODE_ART_PAPER+'" stroke="none"/><ellipse cx="-12" cy="1" rx="3" ry="4.5" fill="'+MODE_ART_INK+'" stroke="none"/><ellipse cx="9" cy="1" rx="3" ry="4.5" fill="'+MODE_ART_INK+'" stroke="none"/>';
 const brows=angry?'<path d="m-23-13 16 6m5 0 16-6"/>':mood==='hurt'?'<path d="m-23-9 13-5m9 0 13 5"/>':'';
 const mouth=sleepy?'<path d="M-11 16h13"/>':mood==='hurt'?'<ellipse cx="-3" cy="17" rx="5" ry="6" fill="'+MODE_ART_INK+'" stroke="none"/>':'<path d="M-12 16q9 10 18 0"/>';
 return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill="none" stroke="'+MODE_ART_INK+'" stroke-width="3" stroke-linecap="round">'+eyes+brows+mouth+'</g>';
}
function modeArtSpark(x,y,color,size=8){return '<path d="M'+x+' '+(y-size)+'q0 '+size+' '+size+' '+size+'q-'+size+' 0-'+size+' '+size+'q0-'+size+'-'+size+'-'+size+'q'+size+' 0 '+size+'-'+size+'" fill="'+color+'"/>';}
function modeArtShell(kind,label,body,mood){
 const hurt=mood==='hurt'?'<g fill="none" stroke="#f2d572" stroke-width="3" stroke-linecap="round"><path d="m191 54 8-9m-3 23 11-1m-17-25 2-10"/></g>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" class="mode-art mode-art--'+kind+'" viewBox="0 0 240 220" role="img" aria-label="'+label+'" focusable="false"><ellipse cx="121" cy="204" rx="69" ry="8" fill="#000" opacity=".18"/>'+body+hurt+'</svg>';
}
export function monsterArt(kind,mood='idle'){
 kind=Object.hasOwn(MODE_ART_LABELS,kind)?kind:'goblin';
 mood=['idle','hurt','defeated','angry','furious'].includes(mood)?mood:'idle';
 let body='';
 if(kind==='goblin')body=`
  <path d="m77 152-12 39 25 6 18-34m40-11 18 40-25 7-17-35" fill="#577d65"/>
  <path d="M79 119q-20 17-28 43l18 8 21-27m62-25q24 11 36 38l-17 10-26-27" fill="#8ed6a6"/>
  <path d="M77 118q40-16 78 1l12 58q-40 22-91-2z" fill="#d49373"/>
  <path d="m78 143 78 9-2 15-78-9" fill="#715744"/><rect x="107" y="146" width="21" height="18" rx="3" fill="#f2d572"/><rect x="113" y="150" width="9" height="10" rx="1" fill="#715744"/>
  <path d="m78 71-44-9q1 34 43 38m80-29 44-9q-1 34-43 38" fill="#8ed6a6"/><path d="m69 78-22-7q5 15 23 17m97-10 22-7q-5 15-23 17" fill="#69a886"/>
  <path d="M72 77q0-43 48-43t48 43v25q-2 34-48 36-44-3-48-36z" fill="#8ed6a6"/>
  <path d="M74 68q0-36 44-38 44 0 48 38-22-10-44-4-22-11-48 4" fill="#657b87"/><path d="M104 32q5-20 17-20t16 22" fill="#d1ddd4"/><path d="M120 21v32" stroke="#9caca6" stroke-width="5" stroke-linecap="round"/>
  <path d="M76 66q41-13 87 0" stroke="#bfd3cf" stroke-width="7" stroke-linecap="round"/>
  ${modeArtEyes(121,91,mood,1.05)}<path d="m104 115 5 9 5-8" fill="${MODE_ART_PAPER}"/>
  <path d="m177 143 26 1-5 32-18 15-17-18-2-30z" fill="#8ab8f0" stroke="#d3e8ef" stroke-width="4"/><path d="m174 162 9 8 12-15" fill="none" stroke="#496d87" stroke-width="4" stroke-linecap="round"/>
  ${modeArtSpark(42,122,'#e5d18c',6)}`;
 if(kind==='bookwyrm')body=`
  <path d="M55 170q-21-24-9-51 12-22 41-13l44 36q29 22 46 2 12-15 0-28" fill="none" stroke="#6a9d84" stroke-width="36" stroke-linecap="round"/>
  <path d="M55 171q-17-22-7-43" fill="none" stroke="#a6dbb6" stroke-width="12" stroke-linecap="round"/>
  <path d="m61 151-18-7 7-13 18 5m22 15-14-23 13-6 13 25" fill="#f2d572"/>
  <path d="M125 116q-17-22-14-47 4-34 35-37 38-1 43 33 4 26-18 46l-7 24" fill="#8ed6a6"/>
  <path d="m120 45-7-18 18 10m31-3 13-18 3 22" fill="#f2d572"/>
  ${modeArtEyes(152,70,mood)}
  <path d="m180 70 19 9-19 8" fill="#8ed6a6"/>
  <path d="M112 136q-38-20-69-10v61q35-10 69 10 35-20 71-10v-61q-34-10-71 10" fill="#f5e6ba" stroke="#9a6c67" stroke-width="7" stroke-linejoin="round"/>
  <path d="M112 137v57" stroke="#c9b991" stroke-width="3"/><path d="m57 142 37 10m-37 3 37 10m-37 3 25 7m31-23 37-10m-37 23 37-10m-37 22 25-7" stroke="#bfad83" stroke-width="3" stroke-linecap="round"/>
  <path d="m142 127 12-2v29l-6-5-6 7z" fill="#f28b87"/>
  <ellipse cx="55" cy="166" rx="11" ry="9" fill="#8ed6a6"/><ellipse cx="177" cy="161" rx="11" ry="9" fill="#8ed6a6"/>
  ${modeArtSpark(66,55,'#c3b5e2',9)}${modeArtSpark(199,121,'#e5d18c',6)}`;
 if(kind==='mirror')body=`
  <path d="M111 102Q61 7 29 52 1 101 89 123 14 130 45 176 82 212 114 133" fill="#b3a2d4"/>
  <path d="M129 102Q179 7 211 52 239 101 151 123 226 130 195 176 158 212 126 133" fill="#c3b5e2"/>
  <path d="M99 102Q60 39 44 65 31 95 99 102m-2 37q-47 7-39 23 15 18 39-23" fill="#8ab8f0"/>
  <path d="M141 102q39-63 55-37 13 30-55 37m2 37q47 7 39 23-15 18-39-23" fill="#9dc9df"/>
  <path d="m67 61 15 18-15 20-15-20z" fill="#e8dbad"/><path d="m173 61 15 18-15 20-15-20z" fill="#e8dbad"/>
  <circle cx="67" cy="80" r="6" fill="#526b76"/><circle cx="173" cy="80" r="6" fill="#526b76"/>
  <path d="M110 77q-17-25-25-20m45 20q17-25 25-20" fill="none" stroke="#e5d18c" stroke-width="4" stroke-linecap="round"/><circle cx="84" cy="56" r="5" fill="#e5d18c"/><circle cx="156" cy="56" r="5" fill="#e5d18c"/>
  <ellipse cx="120" cy="124" rx="19" ry="52" fill="#6d6388"/><path d="M109 139h22m-21 14h20m-17 14h14" stroke="#b1a6ca" stroke-width="4" stroke-linecap="round"/>
  <circle cx="120" cy="96" r="23" fill="#e5d18c"/>${modeArtEyes(122,94,mood,.65)}
  ${modeArtSpark(32,123,'#f4a77f',6)}${modeArtSpark(207,29,'#f2d572',7)}`;
 if(kind==='golem')body=`
  <path d="M80 163v34H58v-36m84 2v34h26v-36" fill="#708a89"/><rect x="51" y="190" width="41" height="16" rx="7" fill="#a5b9ad"/><rect x="139" y="190" width="42" height="16" rx="7" fill="#a5b9ad"/>
  <rect x="40" y="106" width="25" height="59" rx="11" fill="#7c9992" transform="rotate(16 53 135)"/><rect x="173" y="106" width="25" height="59" rx="11" fill="#7c9992" transform="rotate(-16 186 135)"/>
  <path d="M69 100q49-13 100 0l9 59q-2 17-18 20H78q-18-4-17-20z" fill="#96b5a4"/><path d="m74 121 19-8 18 12-11 14 16 10-10 26" fill="none" stroke="#5c7e78" stroke-width="4"/>
  <circle cx="143" cy="138" r="20" fill="#526f71"/><circle cx="143" cy="138" r="13" fill="#f4a77f"/><path d="m140 127-5 13h7l-2 11 11-16h-8l4-8" fill="#fff0c5"/>
  <rect x="68" y="39" width="104" height="67" rx="20" fill="#a5b9ad"/><path d="m75 52 28-4m-17 57 17-13-5-18" stroke="#78968b" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="82" y="59" width="76" height="34" rx="12" fill="#405b60"/>
  <circle cx="102" cy="74" r="7" fill="#f2d572"/><circle cx="140" cy="74" r="7" fill="#f2d572"/><circle cx="104" cy="74" r="2.5" fill="#243638"/><circle cx="142" cy="74" r="2.5" fill="#243638"/>
  ${mood==='defeated'?'<path d="m95 70 13 9m-13 0 13-9m25 0 13 9m-13 0 13-9" stroke="#243638" stroke-width="3"/>':mood==='hurt'?'<path d="m111 95 13-3" stroke="#526f71" stroke-width="4" stroke-linecap="round"/>':'<path d="M113 95h12" stroke="#526f71" stroke-width="4" stroke-linecap="round"/>'}
  <path d="M122 39V23" stroke="#78968b" stroke-width="5"/><circle cx="122" cy="21" r="8" fill="#f28b87"/>
  <g fill="#f4a77f"><circle cx="59" cy="103" r="6"/><circle cx="180" cy="103" r="6"/><circle cx="77" cy="167" r="4"/><circle cx="162" cy="167" r="4"/></g>
  ${modeArtSpark(196,50,'#e5d18c',8)}`;
 if(kind==='spectre')body=`
  <path d="M63 118q-17 4-28 26 8 8 20 3l16-11m104-18q17 4 28 26-8 8-20 3l-16-11" fill="#b7a6d8"/>
  <path d="M65 115q-1-54 54-55 55 0 55 55 0 46 12 72-18-12-32 3-17 13-32-1-15 15-32 1-16-13-33-1 10-28 8-74" fill="#c3b5e2"/>
  <path d="M74 115q-3 30-5 45" stroke="#ded4ed" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${modeArtEyes(121,113,mood,1.15)}
  <ellipse cx="88" cy="135" rx="9" ry="5" fill="#e8a7b5" opacity=".8"/><ellipse cx="150" cy="135" rx="9" ry="5" fill="#e8a7b5" opacity=".8"/>
  <path d="m90 57 5-41 53-3 5 43" fill="#48565d"/><path d="m94 45 57-3 1 12-59 3" fill="#f4a77f"/><ellipse cx="120" cy="61" rx="51" ry="10" fill="#53636b"/>
  <path d="m113 155-16-8v22l17-6 15 7v-23l-15 8" fill="#e5d18c"/><circle cx="114" cy="158" r="5" fill="#c69f65"/>
  ${modeArtSpark(40,83,'#e5d18c',7)}${modeArtSpark(195,98,'#8ab8f0',10)}`;
 if(kind==='hydra')body=`
  <path d="M89 158q-28-15-27-42V91m58 65V67m32 91q30-13 30-43V91" fill="none" stroke="#8ed6a6" stroke-width="33" stroke-linecap="round"/>
  <path d="M85 150q36-22 70 1l22 39q-49 22-99 0z" fill="#8ed6a6"/>
  <path d="M105 158h31l8 37h-49z" fill="#c9e1aa"/><path d="M107 168h29m-31 11h34" stroke="#92b782" stroke-width="3"/>
  <path d="M86 183q-39 12-51-3 5 26 46 17m78-13q41 11 49-6-4 28-46 19" fill="#6fa78a"/>
  <path d="m44 61-8-15 18 7m22 0 17-8-5 17m14-26-7-17 19 9m21-1 16-12-2 20m17 23-6-17 19 10m20 1 17-7-6 16" fill="#e5d18c"/>
  <ellipse cx="63" cy="78" rx="30" ry="29" fill="#a5dfb8"/><ellipse cx="122" cy="50" rx="31" ry="30" fill="#8ed6a6"/><ellipse cx="181" cy="78" rx="30" ry="29" fill="#a5dfb8"/>
  ${modeArtEyes(66,75,mood,.78)}${modeArtEyes(125,47,mood,.85)}${modeArtEyes(184,75,mood==='idle'?'angry':mood,.78)}
  <path d="m45 101 5 8 5-6m74-26 5 8 5-8m48 26 5 8 5-6" fill="${MODE_ART_PAPER}"/>
  <path d="M95 195h-22m73 0h23" stroke="#527e69" stroke-width="10" stroke-linecap="round"/>
  ${modeArtSpark(31,130,'#c3b5e2',6)}${modeArtSpark(207,32,'#f4a77f',7)}`;
 if(kind==='boss')body=`
  <path d="M78 108q-24 30-32 84 68 28 147-2-15-55-35-82z" fill="#65537e"/><path d="m109 111-23 87h61l-23-87" fill="#d6bb83"/><path d="m107 112 12 23 13-23" fill="#fff0c5"/>
  <path d="m77 111 26 24-22 13 13 12-30 34m95-83-24 24 22 13-13 12 33 32" fill="#8f78ad"/>
  <path d="M79 71q-3-36 43-37 42 1 41 37v29q-5 31-41 31-37-4-43-31z" fill="#c3b5e2"/>
  <path d="m77 78-20-7q-1 21 24 24m81-17 18-7q2 22-20 24" fill="#c3b5e2"/>
  ${modeArtEyes(125,84,mood,1.05)}
  <g fill="none" stroke="#66537b" stroke-width="3"><circle cx="110" cy="84" r="14"/><circle cx="133" cy="84" r="14"/><path d="M120 82h5m-29 0H80m67 0h15"/></g>
  <path d="M86 44h70v23q-37-14-70 0z" fill="#3b414e"/><path d="m49 41 72-29 75 29-75 28z" fill="#53636b"/><path d="m122 23 49 19v35" fill="none" stroke="#e5d18c" stroke-width="4" stroke-linecap="round"/><path d="m166 73 5-5 6 5v15h-11z" fill="#e5d18c"/>
  <path d="M41 125v74" stroke="#bd9364" stroke-width="8" stroke-linecap="round"/><path d="m41 100 7 12 14 2-10 10 2 15-13-7-13 7 2-15-10-10 14-2z" fill="#f2d572"/>
  <path d="m171 141 32 7-10 43-33-7z" fill="#f5e6ba"/><path d="m176 156 18 4m-20 6 18 4" stroke="#ac986e" stroke-width="3" stroke-linecap="round"/><circle cx="179" cy="179" r="6" fill="#f28b87"/>
  ${modeArtSpark(198,102,'#e5d18c',8)}`;
 return modeArtShell(kind,MODE_ART_LABELS[kind],body,mood);
}
export function quizmasterArt(mood='smug'){
 mood=['smug','nervous','furious','defeated','shocked','laughing'].includes(mood)?mood:'smug';
 const face=mood==='furious'?'#efa08e':'#f4bd99';
 const label={shocked:'Quizværten gisper, da holdet protesterer',laughing:'Quizværten griner selvtilfreds',smug:'Quizværten smiler mistænkeligt',nervous:'Quizværten bliver nervøs',furious:'Quizværten er rasende over beviserne',defeated:'Quizværten må opgive sit snyd'}[mood];
 const eye=['defeated','laughing'].includes(mood)?'<path d="M96 83q6 6 12 0m18 0q6 6 12 0" fill="none" stroke="#3c3734" stroke-width="3" stroke-linecap="round"/>':'<ellipse cx="102" cy="82" rx="8" ry="10" fill="'+MODE_ART_PAPER+'"/><ellipse cx="132" cy="82" rx="8" ry="10" fill="'+MODE_ART_PAPER+'"/><ellipse cx="'+(mood==='smug'?105:102)+'" cy="83" rx="3.5" ry="5" fill="#3c3734"/><ellipse cx="'+(mood==='smug'?135:132)+'" cy="83" rx="3.5" ry="5" fill="#3c3734"/>';
 const brows=mood==='shocked'?'<path d="m91 58 19-5m15 0 19 5"/>':mood==='furious'?'<path d="m91 65 20 8m13 0 20-8"/>':mood==='nervous'?'<path d="m92 70 16-9m18 0 16 9"/>':mood==='defeated'?'<path d="m94 72 15-6m17 0 14 7"/>':'<path d="m92 66 18-2m15-2 19 8"/>';
 const mouth=mood==='shocked'?'<ellipse cx="118" cy="111" rx="9" ry="12" fill="#78483c"/><ellipse cx="118" cy="117" rx="5" ry="3" fill="#ed9e9a"/>':mood==='laughing'?'<path d="M100 101q18 38 36-1z" fill="#78483c"/><path d="M101 101h34l-5 8h-24z" fill="#fff5df"/>':mood==='smug'?'<path d="M101 103q14 18 33-4-12 6-33 4" fill="'+MODE_ART_PAPER+'"/>':mood==='furious'?'<path d="M103 111q14-15 29-1" fill="none" stroke="#9b514c" stroke-width="4" stroke-linecap="round"/>':mood==='nervous'?'<path d="m104 111 7-3 7 3 7-3 7 3" fill="none" stroke="#9b6453" stroke-width="3" stroke-linecap="round"/>':'<path d="M105 111q12-8 23 0" fill="none" stroke="#9b6453" stroke-width="3" stroke-linecap="round"/>';
 const sweat=mood==='nervous'?'<path d="M166 81q-10 16-1 18 12 1 1-18" fill="#8ab8f0"/>':'';
 const body=`
  <path d="M79 126q-30 9-42 50l23 12 29-38m68-24q30 9 44 49l-22 13-31-37" fill="#50616b"/>
  <path d="M82 120q39-10 74 0l15 78H68z" fill="#43545e"/><path d="m102 121 17 8 17-8 9 77h-49z" fill="#e8e6d6"/>
  <path d="m81 122 25 8-12 20 15 8-25 40H68z" fill="#657781"/><path d="m156 122-25 8 12 20-15 8 25 40h18z" fill="#657781"/>
  <path d="m106 130-15-5v22l16-7 13 2 16 5v-22l-17 5z" fill="#f28b87"/><circle cx="114" cy="135" r="7" fill="#bd6066"/>
  <circle cx="118" cy="157" r="3" fill="#61717a"/><circle cx="119" cy="177" r="3" fill="#61717a"/>
  <path d="M79 75q-1-42 40-43 43-2 44 43v25q-5 31-44 32-36-2-40-32z" fill="${face}"/>
  <ellipse cx="77" cy="87" rx="9" ry="14" fill="${face}"/><ellipse cx="163" cy="87" rx="9" ry="14" fill="${face}"/>
  <path d="M78 80q-11-28 6-45 18-16 38-13 23-15 40 1 20 16 7 40l-8 18-7-28q-18 4-28-5-26 18-42 6z" fill="#4b4444"/>
  <path d="M90 39q17-15 36-10" stroke="#716364" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g class="host-eyes">${eye}</g><g fill="none" stroke="#55413a" stroke-width="4" stroke-linecap="round">${brows}</g>
  <path d="m118 88-3 10 8 1" stroke="#cc8e70" stroke-width="3" fill="none" stroke-linecap="round"/><g class="host-mouth">${mouth}</g>${sweat}
  <g class="host-mic" transform="rotate(-13 52 158)"><rect x="43" y="141" width="15" height="47" rx="6" fill="#caa56b"/><rect x="37" y="119" width="27" height="32" rx="13" fill="#e5d18c"/><path d="M42 130h17m-17 6h17" stroke="#bca268" stroke-width="2"/><path d="M45 158h9" stroke="#8b734e" stroke-width="3"/></g>
  <ellipse cx="54" cy="167" rx="12" ry="10" fill="${face}"/>
  <g class="host-cuecard" transform="rotate(11 184 160)"><rect x="155" y="133" width="52" height="52" rx="6" fill="#c3b5e2"/><path d="m180 144 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff0c5"/><path d="M165 174h32" stroke="#8e7da9" stroke-width="3" stroke-linecap="round"/></g>
  <ellipse cx="188" cy="177" rx="12" ry="9" fill="${face}"/>
  ${mood==='furious'?'<g fill="none" stroke="#f28b87" stroke-width="4" stroke-linecap="round"><path d="M188 51h9V40m-9 20h9v11m8-20h9m-9 9h9"/></g>':modeArtSpark(195,64,'#e5d18c',9)}
  ${modeArtSpark(45,77,'#8ab8f0',6)}`;
 return modeArtShell('quizmaster',label,body,mood);
}
