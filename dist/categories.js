// One shared set of exclusions, independent of game, pack, replay and controller.
export const CATEGORY_STORAGE_KEY='quizklub-disabled-categories-v1';
export const CATEGORY_GROUPS=[
 {id:'sport',name:'Sport',icon:'★',detail:'Fodbold, Formel 1 og andre sportsgrene'},
 {id:'geography',name:'Geografi & flag',icon:'◎',detail:'Lande, byer, flag og verdensarv'},
 {id:'disney',name:'Disney & Pixar',icon:'✦',detail:'Figurer, film, sange, parker og tv'},
 {id:'dreamworks',name:'DreamWorks',icon:'◈',detail:'Shrek, Kung Fu Panda og Sådan træner du din drage'},
 {id:'popculture',name:'Popkultur',icon:'▣',detail:'Samlet valg: film, tv, musik, gaming og Disney'},
 {id:'film',name:'Film & tv',icon:'▤',detail:'Film, serier, skuespillere og Oscar'},
 {id:'music',name:'Musik & optræden',icon:'♫',detail:'Sange, musikere, instrumenter og scene'},
 {id:'gaming',name:'Spil & gaming',icon:'◇',detail:'Computerspil, Pokémon og leg'},
 {id:'history',name:'Historie',icon:'⌛',detail:'Fortid, begivenheder og historiske personer'},
 {id:'nature',name:'Dyr & natur',icon:'♧',detail:'Dyreliv, planter, natur og vejr'},
 {id:'science',name:'Videnskab & teknologi',icon:'⚗',detail:'Opfindelser, grundstoffer, rum og Nobelpriser'},
 {id:'language',name:'Sprog, bøger & ordsprog',icon:'❞',detail:'Litteratur, sprog, eventyr og ordsprog'},
 {id:'religion',name:'Religion & tro',icon:'☼',detail:'Religioner, trosretninger og traditioner'},
 {id:'food',name:'Mad & drikke',icon:'♨',detail:'Mad, smag, køkken og drikkevarer'},
 {id:'everyday',name:'Hverdag & hobby',icon:'⌂',detail:'Hjem, fritid, ferier og små dilemmaer'},
 {id:'fantasy',name:'Fantasi & magi',icon:'✧',detail:'Superkræfter, magiske ting og sære steder'},
 {id:'friends',name:'Venner & præferencer',icon:'♡',detail:'Personlige valg i Vennekender og Nabolaget'},
 {id:'logic',name:'Logik & tal',icon:'∑',detail:'1 %-gåder, talrækker og logiske regler'},
 {id:'observation',name:'Observation',icon:'◉',detail:'Visuelle mønstre og Udkigsposten'},
 {id:'memory',name:'Hukommelse',icon:'▥',detail:'Huskeopgaver og Mindernes Allé'},
 {id:'estimation',name:'Estimation',icon:'↔',detail:'Skøn over antal, mål og andele'},
 {id:'general',name:'Blandet viden',icon:'?',detail:'Almen viden og spørgsmål med blandede emner'}
];
const known=new Set(CATEGORY_GROUPS.map(c=>c.id));
const clean=x=>String(x??'').toLocaleLowerCase('da').normalize('NFD').replace(/\p{M}/gu,'');
const rawKey=category=>'detail:'+String(category||'Andet');
const cache=new WeakMap();
export function normalizeDisabled(value){return [...new Set((Array.isArray(value)?value:[]).filter(x=>typeof x==='string'&&(known.has(x)||x.startsWith('detail:'))))].sort();}
export function loadCategories(storage){try{return normalizeDisabled(JSON.parse(storage.getItem(CATEGORY_STORAGE_KEY)||'[]'));}catch{return [];}}
export function saveCategories(storage,disabled){const next=normalizeDisabled(disabled);storage.setItem(CATEGORY_STORAGE_KEY,JSON.stringify(next));return next;}
export function toggleCategory(disabled,id){return normalizeDisabled(disabled.includes(id)?disabled.filter(x=>x!==id):[...disabled,id]);}
export function questionCategories(q){
 if(cache.has(q))return cache.get(q);
 const tags=new Set(),cat=clean(q.category),text=clean([q.question,q.work].filter(Boolean).join(' '));
 const add=(id,yes)=>{if(yes)tags.add(id);};
 add('sport',/\bsport|fodbold|formel 1/.test(cat)||/\b(fodbold|football|soccer|olympiske|olympic|basketball|handball|handbold|tennis|cricket|premier league|super bowl|fifa|formula one|formel 1)\b/.test(text));
 add('geography',q.source_module==='geography'||/geografi|geography|^verden$|byomrader|kommuner|regioner|verdensarv|^flag$|landegrænser|lande og|byer i|hovedstæder|^danmark$/.test(cat)||/\b(fødested|fødeland|hovedstad|verdensdel|kontinent)\b|hvilke?[nt]? (land|lande|by|byer)\b/.test(text)||Object.keys(q.predicate||{}).some(k=>/country|countries|continent|nationality/.test(k)));
 add('disney',q.source==='disney'||/disney|pixar|muppets|andeby/.test(cat)||/\b(disney|pixar|mickey|minnie|donald duck|anders and|andeby|muppets|toy story|løvernes konge|lion king|aladdin|pocahontas|elsa og anna|frozen|snehvide|snow white|askepot|cinderella|skønheden og udyret|beauty and the beast|finding nemo|find nemo|bambi|dumbo|moana|vaiana|encanto|zootopia|zootropolis)\b/.test(text));
 add('dreamworks',cat==='dreamworks'||clean(q.studioLabel)==='dreamworks'||q.source==='dreamworks-pointless'||/\bdreamworks\b/.test(text));
 add('film',/film|animation|^tv$|disney-tv|disney junior|disney-klassikere|^pixar$/.test(cat)||/\b(film|filmen|movie|movies|tv-serie|skuespiller|skuespillerinde|oscar)\b/.test(text));
 add('music',['sange','filmmusik','stemmer'].includes(q.theme)||/musik|sange/.test(cat)||/\b(sangeren|sangerinden|musiker|music|album|bandet|sangen|popstjerne)\b/.test(text));
 add('gaming',/computerspil|pokemon|spil og leg|leg og fritid/.test(cat)||/\b(pokemon|playstation|nintendo|xbox|minecraft|computerspil|video game)\b/.test(text));
 add('history',/historie/.test(cat));
 add('nature',/dyr|natur/.test(cat));
 add('science',/videnskab|teknologi|grundstoffer|stjerner|nobel|opfindelser|rumfart|^tal og matematik$|^krop og sundhed$/.test(cat));
 add('language',/litteratur|sprog|ordsprog|ord og bogstaver|^eventyr$/.test(cat)||/\blitteratur\b/.test(text));
 add('religion',/religion|tro$|^mytologi$/.test(cat));
 add('food',/mad|drikke|smag/.test(cat));
 add('everyday',/hobby|hverdag|hjem|udseende|talenter|fester|ferier|transport|tøj og ting|kendte firmaer|leg og fritid/.test(cat));
 add('fantasy',/eventyrlige|magiske|mysterier|superkræfter/.test(cat));
 add('friends',q.kind==='personal'||q.source==='personal'||/venner|vennekendskab/.test(cat));
 add('logic',q.kind==='logic'||q.source==='logic'||/hjernevridere|tal & farver|^logik$/.test(cat));
 add('observation',/observation|visuel|visuelle/.test(cat));
 add('memory',/hukommelse/.test(cat));add('estimation',/estimation/.test(cat));
 add('general',/almen viden|bedømte|nyeste|for børn|personer|underholdning/.test(cat));
 add('popculture',tags.has('disney')||tags.has('dreamworks')||tags.has('film')||tags.has('music')||tags.has('gaming')||/underholdning|kendte personer/.test(cat));
 if(!tags.size)tags.add('general');tags.add(rawKey(q.category));
 const result=[...tags];cache.set(q,result);return result;
}
const mixedCategories=new Set(['Almen viden','Bedømte spørgsmål','Nyeste spørgsmål','For børn','Personer','Hobbyer','Underholdning','Verden']);
export function questionAllowed(q,disabled=[]){
 const off=disabled instanceof Set?disabled:new Set(disabled);if(!off.size)return true;
 // Old broad source buckets have unreliable topic labels. Do not use them to
 // fill a filtered game and silently bring excluded subjects back.
 if(q.source==='general'&&mixedCategories.has(q.category)&&[...off].some(id=>known.has(id)))return false;
 return !questionCategories(q).some(id=>off.has(id));
}
export function filterQuestions(bank,disabled=[]){const off=new Set(disabled);return bank.filter(q=>questionAllowed(q,off));}
const regionTopics={university:[],lookout:['observation'],memory:['memory'],logic:['logic'],estimate:['estimation','logic'],neighbourhood:['friends'],geography:['geography'],flags:['geography'],history:['history'],proverbs:['language'],animals:['nature'],science:['science'],sport:['sport'],music:['music','popculture'],film:['film','popculture']};
const regionCategories={lookout:'Observation',memory:'Hukommelse',logic:'Logik',estimate:'Estimation',neighbourhood:'Vennekendskab',flags:'Flag',proverbs:'Ordsprog'};
export function regionAllowed(id,disabled=[]){return !(regionTopics[id]||[]).some(x=>disabled.includes(x))&&!disabled.includes(rawKey(regionCategories[id]));}
export function sessionCategoriesAllowed(s,disabled=[]){
 if(!s?.questions?.every(q=>questionAllowed(q,disabled)))return false;
 if(s.game==='tour'&&Object.keys(regionTopics).some(id=>regionAllowed(id,s.disabledCategories||[])&&!regionAllowed(id,disabled)))return false;
 return true;
}
export function categoryDetails(manifest){const names=new Set(['Dyr','Mad & drikke','Hverdag','Natur','Enkel geografi','Eventyr','Tal & farver',...Object.values(regionCategories)]);for(const p of manifest?.packs||[])for(const c of p.categories||[])names.add(typeof c==='string'?c:c.name);return [...names].sort((a,b)=>a.localeCompare(b,'da')).map(name=>({id:rawKey(name),name}));}
