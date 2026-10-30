// Original small landmarks for the expanded travel atlas.
export function tourTopicArt(region,mood='happy'){
 const motifs={
 geography:'<circle cx="90" cy="64" r="40" fill="#8dc8d4"/><path d="m60 36 18 5 3 17-15 12-16-8m52-35 19 16-4 14 9 18-18 22-16-7-3-23 12-13Z" fill="#b5d7a2"/><ellipse cx="90" cy="64" rx="20" ry="40"/><path d="M50 64h80"/>',
 flags:'<path d="M58 110V23" stroke-width="6"/><path d="M61 25q26-14 56 0v44q-28-14-56 0Z" fill="#edac9b"/><path d="M80 20v45m-19-21h56" stroke="#fff1cd" stroke-width="8"/>',
 history:'<path d="M47 112V45h20v15h14V32h20v28h14V45h20v67Z" fill="#dcbf93"/><path d="M84 112V90q10-15 20 0v22" fill="#8d8873"/><path d="M91 32V14l20 9-20 6" fill="#c48c88"/>',
 proverbs:'<path d="M40 29h100v64H83l-22 20V93H40Z" fill="#c9b2e6"/><path d="M61 49q-8 5-8 15h14V49Zm34 0q-8 5-8 15h14V49Z" fill="#fff4dc"/>',
 animals:'<path d="M55 48 45 21l30 15m30 0 30-15-10 27" fill="#c1d896"/><ellipse cx="90" cy="72" rx="43" ry="37" fill="#b8d79c"/><path d="m84 81 6 7 6-7Z" fill="#789b82"/><path d="M48 77H30m18 8-18 6m102-14h18m-18 8 18 6"/>',
 science:'<path d="M74 19h32m-24 0v35l-32 49q-8 13 10 13h64q17 0 9-13l-32-49V19" fill="#a5cfdc"/><path d="m65 82-16 25q-2 7 9 7h68q10 0 7-7l-16-25Z" fill="#9fc9ac"/><circle cx="92" cy="71" r="6" fill="#fff4dc"/><circle cx="105" cy="38" r="5" fill="#d8b7d9"/>',
 sport:'<path d="m65 20 25 33 25-33" stroke="#d98f84" stroke-width="14"/><circle cx="90" cy="78" r="37" fill="#efce77"/><circle cx="90" cy="78" r="28" stroke="#d4ad56"/><path d="m90 48 7 12 14 2-10 10 2 14-13-7-13 7 2-14-10-10 14-2Z" fill="#fff0c8"/>',
 music:'<path d="M74 85V34l52-12v50M74 47l52-12" stroke-width="9"/><ellipse cx="60" cy="89" rx="21" ry="15" fill="#e7adc7"/><ellipse cx="112" cy="77" rx="21" ry="15" fill="#e7adc7"/><path d="m36 35 6 7 9-1-5 8 2 8-8-4-8 4 2-9-5-6 9-1Z" fill="#efd68c"/>',
 film:'<rect x="44" y="46" width="92" height="67" rx="7" fill="#b7bee9"/><path d="m42 25 90-9 3 23-91 9Z" fill="#e8dfc6"/><path d="m52 23 12 20m14-23 12 20m14-23 12 20" stroke="#768795" stroke-width="9"/><path d="m84 66 24 16-24 16Z" fill="#fff4dc"/>'
 };
 if(!motifs[region])return '';
 const eyes=mood==='win'?'<path d="M79 79q4-5 8 0m7 0q4-5 8 0"/>':'<circle cx="83" cy="79" r="3" fill="#293f40"/><circle cx="98" cy="79" r="3" fill="#293f40"/>';
 return `<svg class="tour-landmark tour-landmark-${region}" viewBox="0 0 180 140" fill="none" aria-hidden="true"><ellipse cx="90" cy="121" rx="60" ry="9" fill="#30493f" opacity=".16"/><g stroke="#3c5554" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${motifs[region]}</g>${region==='geography'||region==='animals'?`<g fill="none" stroke="#293f40" stroke-width="2.5" stroke-linecap="round">${eyes}<path d="M85 91q6 6 12 0"/></g>`:''}<path d="m143 55 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff0c8"/></svg>`;
}
