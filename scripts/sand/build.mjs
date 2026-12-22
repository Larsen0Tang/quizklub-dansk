// Builds dist/data/pointless-sand.json: Krillion-style "find the rare answer"
// questions in Danish. Every answer list is the COMPLETE set of entries in a
// closed universe that satisfy the question, so anything else really is wrong.
//
// Points model (like the TV show): 100 people get 100 seconds to list as many
// answers as they can; points = % who wrote that answer. Each entry has a fame
// tier (1–10) = share of people who would list it for the whole category; a
// narrow question makes people find more of its answers (k > 1), a letter
// puzzle makes it harder (k < 1).
// Usage: node scripts/sand/build.mjs
import fs from 'node:fs';
import * as L from './lists.mjs';
import * as L2 from './lists2.mjs';
import * as L3 from './lists3.mjs';
import * as L4 from './lists4.mjs';
import * as L5 from './lists5.mjs';
import { PARTY } from './lists6.mjs';
import { POPULARITY, familiarity, questionPoints, spreadPoints } from './scoring.mjs';
import { expandPointlessPack } from '../../dist/pointless-bank.js';
import { reviewedQuestion } from '../../dist/question-review.js';
import * as F from './fame.mjs';
const H = JSON.parse(fs.readFileSync(new URL('./harvest.json', import.meta.url), 'utf8'));

// ---------- helpers ----------
const slug = s => s.replace(/♀/g, '-f').replace(/♂/g, '-m').toLocaleLowerCase('da').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const sets = s => new Set(s.split(','));
const letters = s => s.toLocaleLowerCase('da').replace(/[^a-zæøåäöüéèáíóúñçð]/g, '');
const anyName = (e, f) => e.names.some(n => f(n, letters(n)));
const startsWith = ch => e => anyName(e, (n, l) => l.startsWith(ch));
const endsWith = suf => e => anyName(e, (n, l) => l.endsWith(suf));
const contains = ch => e => anyName(e, (n, l) => l.includes(ch));
const lacks = ch => e => anyName(e, (n, l) => !l.includes(ch));
const lengthIs = k => e => anyName(e, (n, l) => l.length === k);
const lengthAtMost = k => e => anyName(e, (n, l) => l.length <= k);
const lengthAtLeast = k => e => anyName(e, (n, l) => l.length >= k);
const tag = t => e => e.tags.has(t);
const not = f => e => !f(e);
const and = (...fs) => e => fs.every(f => f(e));
const oneName = p => e => anyName(e, (n, l) => p(l)); // all letter rules on ONE spelling
const UP = ch => ch.toLocaleUpperCase('da');
const ALPHABET = [...'abcdefghijklmnopqrstuvwxyzæøå'];
const NAME_SCOPE = 'Det er stavningen af det danske navn, der tæller. Mellemrum, bindestreger og punktummer tæller ikke som bogstaver.';
const item = (o, tags = []) => ({ aliases: [], ...o, names: o.names || [o.text, ...(o.aliases || [])], tags: new Set([...(o.tags || []), ...tags].filter(Boolean)) });
const fromList = (list, ...tags) => list.map(e => item({ ...e, decoy: e.tags.includes('decoy') }, tags));

// ---------- scoring (see scoring.mjs) ----------
const known = new Map();
/** Continuous familiarity of every entry in a universe, from its level plus real statistics. */
function levelsOf(key, uni) {
  if (!known.has(key)) known.set(key, familiarity(uni.items, Object.fromEntries(uni.items.map(e => [e.id, POPULARITY[key + '/' + e.id] ?? 0]))));
  return known.get(key);
}
function score(answers, q, relSize = answers.length, uni = {}) {
  if (answers.every(a => a.pct !== undefined)) return spreadPoints(answers.map(a => a.pct), { floor: answers.some(a => a.pct === 0) ? 0 : 1 });
  const level = levelsOf(q.u, uni);
  const tiers = answers.map(a => {
    const own = level.get(a.id) ?? a.tier, moved = own - (Object.getPrototypeOf(a) === Object.prototype ? a.tier : own);
    const base = q.boost?.[a.text] ?? (typeof q.tierOf === 'function' ? q.tierOf(a) : a.tier);
    return base + moved * (q.boost?.[a.text] || typeof q.tierOf === 'function' ? 0.6 : 1) + (q.shift || 0);
  });
  const hard = ['contains', 'lacks', 'combo', 'pos'].includes(q.kind);
  const cap = q.cap ?? uni.cap ?? (q.nameBased ? (hard ? 4 : 5.5) : 10);
  const focus = q.nameBased ? 1.6 : Math.min(2.6, 1.6 + 0.35 * Math.log2(Math.max(1, relSize / answers.length)));
  return questionPoints(tiers, { cap, focus });
}

// ---------- universes ----------
const EU = sets('AUT,BEL,BGR,HRV,CYP,CZE,DNK,EST,FIN,FRA,DEU,GRC,HUN,IRL,ITA,LVA,LTU,LUX,MLT,NLD,POL,PRT,ROU,SVK,SVN,ESP,SWE');
const EURO = sets('AUT,BEL,BGR,HRV,CYP,EST,FIN,FRA,DEU,GRC,IRL,ITA,LVA,LTU,LUX,MLT,NLD,PRT,SVK,SVN,ESP');
const NATO = sets('ALB,BEL,BGR,CAN,HRV,CZE,DNK,EST,FIN,FRA,DEU,GRC,HUN,ISL,ITA,LVA,LTU,LUX,MNE,NLD,MKD,NOR,POL,PRT,ROU,SVK,SVN,ESP,SWE,TUR,GBR,USA');
const EUROVISION = sets('SWE,IRL,LUX,FRA,GBR,NLD,ISR,NOR,DNK,ITA,ESP,UKR,CHE,AUT,DEU,BEL,MCO,EST,LVA,TUR,GRC,FIN,SRB,RUS,AZE,PRT');
const WC_HOST = sets('URY,ITA,FRA,BRA,CHE,SWE,CHL,GBR,MEX,DEU,ARG,ESP,USA,KOR,JPN,ZAF,RUS,QAT,CAN');
const CLUBS = {
  arab: ['et medlem af Den Arabiske Liga', 'De 22 medlemmer af Den Arabiske Liga (inkl. Palæstina, Comorerne og Djibouti; Syrien er med igen).', 'DZA,BHR,COM,DJI,EGY,IRQ,JOR,KWT,LBN,LBY,MRT,MAR,OMN,PSE,QAT,SAU,SOM,SDN,SYR,TUN,ARE,YEM'],
  opec: ['et OPEC-land', 'De 12 medlemmer af OPEC i 2026 (Angola meldte sig ud i 2024, Qatar i 2019).', 'DZA,COG,GNQ,GAB,IRN,IRQ,KWT,LBY,NGA,SAU,ARE,VEN'],
  g20: ['et land i G20', 'De 19 lande i G20 (EU og Den Afrikanske Union er ikke lande).', 'ARG,AUS,BRA,CAN,CHN,FRA,DEU,IND,IDN,ITA,JPN,MEX,RUS,SAU,ZAF,KOR,TUR,GBR,USA'],
  spanish: ['et land med spansk som officielt sprog', 'Selvstændige lande, hvor spansk er officielt (eller de facto) nationalsprog. Puerto Rico er ikke et land.', 'ESP,MEX,GTM,HND,SLV,NIC,CRI,PAN,CUB,DOM,COL,VEN,ECU,PER,BOL,CHL,ARG,URY,PRY,GNQ'],
  portuguese: ['et land med portugisisk som officielt sprog', 'De 9 lande, hvor portugisisk er officielt sprog (inkl. Ækvatorialguinea og Østtimor).', 'PRT,BRA,AGO,MOZ,CPV,GNB,STP,TLS,GNQ'],
  euro: ['et EU-land, der betaler med euro', 'De 21 EU-lande med euroen i 2026 (Bulgarien kom med 1. januar 2026). Danmark og Sverige er ikke med.', [...EURO].join(',')],
  monarchy_eu: ['et europæisk land med en monark (konge, dronning, fyrste, storhertug eller pave) som statsoverhoved', 'Europas 12 monarkier: også Andorra (to medfyrster), Monaco, Liechtenstein, Luxembourg og Vatikanstaten.', 'DNK,NOR,SWE,GBR,NLD,BEL,LUX,ESP,MCO,LIE,AND,VAT'],
  summer_ol: ['et land, der har været vært for sommer-OL', 'Værtslande for sommer-OL 1896–2024. Moskva 1980 tæller som Rusland. Stockholm 1956 (ridning) tæller.', 'GRC,FRA,USA,GBR,SWE,BEL,NLD,DEU,FIN,AUS,ITA,JPN,MEX,CAN,RUS,KOR,ESP,CHN,BRA'],
  winter_ol: ['et land, der har været vært for vinter-OL', 'Værtslande for vinter-OL 1924–2026. Sarajevo 1984 tæller som Bosnien-Hercegovina.', 'FRA,CHE,USA,DEU,NOR,ITA,AUT,JPN,BIH,CAN,RUS,KOR,CHN']
};
const DANISH_NAMES = { NLD: ['Holland'], BLR: ['Hviderusland'], MMR: ['Myanmar', 'Burma'], SWZ: ['Swaziland'], TLS: ['Østtimor'], MKD: ['Makedonien'], ARE: ['Emiraterne', 'Forenede Arabiske Emirater'], CZE: ['Tjekkiet'], COD: ['Congo', 'DR Congo'], COG: ['Congo'], CAF: ['Centralafrikanske Republik'], DOM: ['Dominikanske Republik'], VAT: ['Vatikanet', 'Pavestaten'], BIH: ['Bosnien'], FSM: ['Mikronesien'] };
const EXTRA_ALIASES = { GBR: ['UK', 'England', 'Britannien', 'Det Forenede Kongerige', 'Great Britain'], USA: ['Amerika', 'De Forenede Stater', 'US', 'United States'], NLD: ['Holland'], BLR: ['Hviderusland'], MMR: ['Burma', 'Myanmar'], SWZ: ['Swaziland'], TLS: ['Østtimor', 'East Timor'], MKD: ['Makedonien', 'Makedonia'], ARE: ['Emiraterne', 'UAE', 'Forenede Arabiske Emirater'], COD: ['Congo', 'DR Congo', 'Kongo'], COG: ['Congo', 'Kongo'], BIH: ['Bosnien'], FSM: ['Mikronesien'], VAT: ['Vatikanet', 'Pavestaten'], CZE: ['Tjekkiet', 'Czechia'], CPV: ['Cabo Verde'], CIV: ["Côte d'Ivoire", 'Cote dIvoire'], KOR: ['Korea'], DNK: ['Danmark'], DEU: ['Vesttyskland'] };
// Hand-checked flag symbols the harvested tags miss: Burundi's saltire, sun discs (Japan, Bangladesh, Niger), Brunei's crescent.
const FLAG_FIX = { BDI: ['flag_feature_cross'], JPN: ['flag_feature_sun'], BGD: ['flag_feature_sun'], NER: ['flag_feature_sun'], BRN: ['flag_feature_crescent'] };
const countries = H.countries.map(c => {
  const tags = new Set([...c.tags, ...(FLAG_FIX[c.code] || [])]);
  for (const [k, set] of [['eu', EU], ['nato', NATO], ['eurovision', EUROVISION], ['wc_host', WC_HOST]]) if (set.has(c.code)) tags.add(k);
  for (const [k, [, , codes]] of Object.entries(CLUBS)) if (codes.split(',').includes(c.code)) tags.add('club_' + k);
  return { id: 'country:' + c.code, code: c.code, text: c.text, aliases: [...new Set([...c.aliases, ...(EXTRA_ALIASES[c.code] || [])])], names: [c.text, ...(DANISH_NAMES[c.code] || [])], tier: F.COUNTRY_FAME[c.code] ?? 3, tags };
});
const countryByCode = Object.fromEntries(countries.map(c => [c.code, c]));
const countriesPlus = [...countries, ...fromList(L.EXTRA_COUNTRIES, 'old')];
const capitalTier = (k, code) => [k.text, ...k.aliases].map(n => F.CAPITAL_FAME[n]).find(x => x) ?? Math.max(1, (countryByCode[code]?.tier ?? 3) - 3);
const REGIONS = ['africa', 'asia', 'europe', 'americas', 'oceania', 'south_america', 'caribbean'];
const capitals = H.countries.flatMap(c => c.capitals.map(k => item({ id: 'capital:' + c.code + ':' + slug(k.text), text: k.text, aliases: k.aliases.filter(a => !a.includes('(')), names: [k.text], tier: capitalTier(k, c.code) }, [c.code, ...REGIONS.filter(r => c.tags.includes(r)), EU.has(c.code) && 'eu'])));
const named = (list, fame, fallback) => list.map(e => item({ ...e, id: e.id || slug(e.text), names: [e.text], tier: [e.text, ...(e.aliases || [])].map(n => fame[n]).find(x => x) ?? fallback }));
const municipalities = named(H.municipalities.map(m => ({ ...m, id: 'kommune:' + slug(m.text), aliases: [m.text + ' Kommune', ...(m.text === 'Københavns' ? ['København', 'Københavns Kommune'] : [])], tags: [m.region] })), F.MUNICIPALITY_FAME, 3);
for (const m of municipalities) if (m.text === 'Københavns') m.names = ['København'];
const towns = named(H.towns.over10000.map(t => ({ ...t, id: 'town:' + slug(t.text), text: t.text.replace(/ \(.*\)$/, ''), aliases: [...t.aliases, ...(t.text === 'Hovedstadsområdet' ? ['København', 'Storkøbenhavn'] : [])], tags: [H.towns.over25000.some(b => b.text === t.text) && 'over25000', H.towns.over50000.some(b => b.text === t.text) && 'over50000'].filter(Boolean) })), F.TOWN_FAME, 3);
for (const t of towns) if (t.text === 'Hovedstadsområdet') t.names = ['København'];
const SYMBOLS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const oneLetter = new Set(H.elementOneLetter);
const elements = named(H.elements.map(e => { const symbol = SYMBOLS.find(s => e.aliases.includes(s)); return { ...e, id: 'element:' + slug(e.text), symbol, z: SYMBOLS.indexOf(symbol) + 1, tags: oneLetter.has(e.text) ? ['one_letter'] : [] }; }), F.ELEMENT_FAME, 3);
const pkTypes = H.pokemonGen1Types;
const pokemon = named(H.pokemonGen1.map(p => ({ ...p, id: 'pokemon:' + slug(p.text), tags: Object.keys(pkTypes).filter(t => pkTypes[t].includes(p.text)) })), F.POKEMON_FAME, 3);
const roman = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const ordinals = ['', 'første', 'anden', 'tredje', 'fjerde', 'femte', 'sjette', 'syvende', 'ottende', 'niende', 'tiende'];
const monarchs = named(H.monarchs.map(m => {
  const x = m.text.match(/^(\S+) (\d+)\.(.*)$/); const aliases = m.aliases.filter(a => !/^\S+$/.test(a) || a === m.text);
  if (x) { const [, name, num, rest] = x, n = Number(num); aliases.push(`${name} ${roman(n)}`, `${name} den ${n}.`, `${name} den ${ordinals[n]}`, `${name} ${n}`, ...(rest.trim() ? [`${name}${rest}`, `${name} ${roman(n)}${rest}`] : [])); }
  const extra = { 'Margrethe 2.': ['Dronning Margrethe', 'Margrethe'], 'Harald 1. Blåtand': ['Harald Blåtand', 'Blåtand'], 'Svend 1. Tveskæg': ['Svend Tveskæg', 'Tveskæg'], 'Valdemar 4. Atterdag': ['Valdemar Atterdag', 'Atterdag'], 'Margrete 1.': ['Margrete', 'Dronning Margrete'] }[m.text] || [];
  return { ...m, id: 'monarch:' + slug(m.text), aliases: [...new Set([...aliases, ...extra])] };
}), F.MONARCH_FAME, 3);
const bySurname = list => { const count = {}; for (const p of list) { const s = p.text.split(' ').at(-1); count[s] = (count[s] || 0) + 1; } return list.map(p => { const s = p.text.split(' ').at(-1); return { ...p, aliases: [...p.aliases, ...(count[s] === 1 ? [s] : [])] }; }); };
const PM_ALIASES = { 'Anker Jørgensen': ['Anker'], 'Thorvald Stauning': ['Stauning'], 'Lars Løkke Rasmussen': ['Løkke', 'Lars Løkke'], 'Anders Fogh Rasmussen': ['Fogh', 'Anders Fogh'], 'Poul Nyrup Rasmussen': ['Nyrup', 'Poul Nyrup'], 'Mette Frederiksen': ['Mette F'], 'Helle Thorning-Schmidt': ['Helle Thorning', 'Thorning'] };
const primeMinisters = named(bySurname(H.primeMinisters).map(p => ({ ...p, id: 'pm:' + slug(p.text), aliases: [...p.aliases, ...(PM_ALIASES[p.text] || [])] })), F.PM_FAME, 2);
const presidents = named(bySurname(H.usPresidents).map(p => ({ ...p, id: 'uspres:' + slug(p.text) })), F.US_PRESIDENT_FAME, 1);
const surnameOf = e => (e.aliases || []).find(a => /^[\p{L}-]+$/u.test(a) && e.text.includes(a)) || e.text.replace(/\s+Jr\.?$/, '').split(' ').at(-1);
for (const p of presidents) p.names = [surnameOf(p)];
const nobel = named(bySurname(H.nobelDenmark).map(p => ({ ...p, id: 'nobel:' + slug(p.text) })), F.NOBEL_DK_FAME, 2);
const animals = [...fromList(L.FISH, 'fish'), ...fromList(L.BIRDS, 'bird'), ...fromList(L.MAMMALS, 'mammal'), ...fromList(L.INSECTS, 'insect'), ...fromList(L.REPTILES, 'reptile'), ...fromList(L.OTHER_ANIMALS, 'other')];
const unesco = H.unescoDenmark.map(u => item({ id: 'unesco:' + slug(u.text), text: u.text, aliases: u.aliases, tier: { 'Kronborg Slot': 8, 'Roskilde Domkirke': 6, 'Jelling-monumenterne': 6, 'Vadehavet': 6, 'Stevns Klint': 5, 'Ilulissat Isfjord': 3, 'Brødremenighedens bosættelser': 3, 'Vikingetidens ringborge': 4, 'Parforcejagtlandskabet i Nordsjælland': 2 }[u.text] ?? 1, decoy: u.text === 'Møns Klint' }));
// Numbers with Danish words.
const ONES = ['', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten'];
const TENS = { 20: 'tyve', 30: 'tredive', 40: 'fyrre', 50: 'halvtreds', 60: 'tres', 70: 'halvfjerds', 80: 'firs', 90: 'halvfems' };
const numberWord = n => n === 100 ? 'hundrede' : n < 20 ? ONES[n] : (n % 10 ? ONES[n % 10] + 'og' : '') + TENS[n - n % 10];
const numberAliases = n => n > 100 ? [] : [numberWord(n), ...(n === 1 ? ['et', 'én'] : []), ...(n === 100 ? ['ethundrede', 'et hundrede', 'ét hundrede'] : [])];
const numbers = Array.from({ length: 5000 }, (_, i) => i + 1).map(n => item({ id: 'n:' + n, text: String(n), aliases: numberAliases(n), names: [String(n)], tier: 3, n }));
const numberWords = numbers.slice(0, 100).map(e => ({ ...e, names: [numberWord(e.n)], tier: e.n <= 10 ? 7 : e.n <= 20 ? 6 : e.n % 10 === 0 ? 5 : 3 }));

// Registry: key → { items, noun, scope, category, ... }.
const U = {
  country: { items: countries, noun: 'et land', category: 'Lande og flag', scope: 'Et land er et af verdens 195 lande (FN’s 193 medlemmer plus Palæstina og Vatikanstaten).', slices: true, min: 7 },
  countryplus: { items: countriesPlus, category: 'Sport' },
  capital: { items: capitals, noun: 'en hovedstad', category: 'Hovedstæder', scope: 'Verdens hovedstæder og regeringssæder (2025) for de 195 lande. Lande med flere hovedstæder tæller med dem alle.', slices: true, min: 7 },
  animal: { relSize: list => { const cls = ['fish', 'bird', 'mammal', 'insect', 'reptile', 'other'].filter(c => list.some(a => a.tags.has(c))); return animals.filter(a => cls.some(c => a.tags.has(c))).length; }, items: animals, noun: 'et dyr', category: 'Dyr', scope: 'Dyrenavne på dansk: pattedyr, fugle, fisk, insekter, krybdyr, padder og andre smådyr. Ord for unger, køn og husdyrroller (fx »hvalp« eller »hoppe«) tæller ikke som egne svar.', slices: true, min: 7 },
  kommune: { items: municipalities, noun: 'en dansk kommune', category: 'Danmark', scope: 'Danmarks 98 kommuner. Kommunens navn uden ordet »Kommune«; Københavns Kommune hedder København her.', slices: true, min: 6 },
  town: { items: towns, noun: 'en dansk by med mindst 10.000 indbyggere', category: 'Danmark', scope: 'Byområder med mindst 10.000 indbyggere 1. januar 2026 (Danmarks Statistik). Hovedstadsområdet tæller som én by (København).', slices: true, min: 6 },
  element: { items: elements, noun: 'et grundstof', category: 'Videnskab og rummet', scope: 'De 118 grundstoffer med deres danske navne (fx ilt, brint, kulstof, kvælstof).', slices: true, min: 7 },
  pokemon: { items: pokemon, noun: 'en af de første 151 Pokémon', category: 'Spil og popkultur', scope: 'De 151 Pokémon fra første generation (Pokédex-nummer 1–151) med engelske navne. Typen er standardformens typer.', slices: true, min: 7 },
  monarch: { items: monarchs, category: 'Historie' },
  pm: { items: primeMinisters.map(e => ({ ...e, names: [e.text.split(' ').at(-1)] })), noun: 'en dansk statsminister', category: 'Historie', scope: 'Danske regeringsledere fra 1848 til i dag (konseilspræsidenter tæller). Efternavnet tæller.', slices: true, min: 5, nameWord: 'efternavn' },
  uspres: { items: presidents, noun: 'en amerikansk præsident', category: 'Historie', scope: 'Alle USA’s præsidenter fra George Washington til i dag. Efternavnet tæller.', slices: true, min: 5, nameWord: 'efternavn' },
  nobel: { items: nobel, category: 'Videnskab og rummet' },
  usstate: { items: fromList(L.US_STATES), noun: 'en amerikansk delstat', category: 'Lande og flag', scope: 'USA’s 50 delstater. Washington D.C. og Puerto Rico er ikke delstater. Både dansk og engelsk navn tæller (Californien/California).', slices: true, min: 6 },
  uscapital: { items: fromList(L2.US_CAPITALS), noun: 'en hovedstad i en amerikansk delstat', category: 'Lande og flag', scope: 'De 50 delstaters hovedstæder. Den største by er ofte IKKE hovedstaden (New York, Los Angeles og Chicago er ikke hovedstæder).', slices: true, min: 6 },
  disney: { items: fromList(L2.DISNEY).map(e => ({ ...e, names: [e.text.replace(/ \((1977|2011)\)$/, '')] })), noun: 'en Disney-tegnefilm', category: 'Film og tv', scope: 'Walt Disney Animation Studios’ lange animationsfilm fra Snehvide (1937) til Zootropolis 2 (2025). Pixar-film, spillefilm med skuespillere og direkte-til-video-film tæller ikke. Dansk eller engelsk titel.', slices: true, min: 6 },
  pixar: { items: fromList(L.PIXAR), category: 'Film og tv' },
  princess: { items: fromList(L.PRINCESSES), category: 'Film og tv' },
  olympic: { items: fromList(L.OLYMPIC_CITIES), noun: 'en by, der har været vært for sommer-OL', category: 'Sport', scope: 'Værtsbyer for de olympiske sommerlege 1896–2024.', slices: true, min: 6 },
  winterol: { items: fromList(L2.WINTER_CITIES), noun: 'et sted, der har været vært for vinter-OL', category: 'Sport', scope: 'Værtsbyer for de olympiske vinterlege 1924–2026 (Milano-Cortina 2026 tæller som både Milano og Cortina).', slices: true, min: 6 },
  f1: { items: fromList(L.F1_CHAMPIONS).map(e => ({ ...e, names: [surnameOf(e)] })), noun: 'en verdensmester i Formel 1', category: 'Sport', scope: 'Kørermestre 1950–2025. Efternavnet tæller.', slices: true, min: 5, nameWord: 'efternavn' },
  cl: { items: fromList(L2.CL_WINNERS), noun: 'en klub, der har vundet Mesterholdenes Europa Cup eller Champions League', category: 'Sport', scope: 'Alle vindere af Mesterholdenes Europa Cup og Champions League 1956–2025 for herrer.', slices: true, min: 6 },
  natoalpha: { items: fromList(L.NATO_ALPHABET), noun: 'et ord fra NATO’s stavealfabet', category: 'Sprog og bogstaver', scope: 'De 26 kodeord fra Alfa til Zulu.', slices: true, min: 6 },
  greek: { items: fromList(L.GREEK_LETTERS), noun: 'et græsk bogstav', category: 'Sprog og bogstaver', scope: 'De 24 bogstaver fra alfa til omega. Danske og engelske stavemåder tæller.', slices: true, min: 6 },
  matador: { items: fromList(L.MATADOR_STREETS), noun: 'en gade eller plads fra Matador', category: 'Hverdag og leg', scope: 'De 22 gader og pladser på den klassiske danske Matador-plade.', slices: true, min: 6 },
  greekgods: { items: fromList(L.GREEK_GODS), noun: 'en af de olympiske guder i græsk mytologi', category: 'Mytologi', scope: 'De tolv olympiske guder plus Hestia og Dionysos. Hades tæller ikke.', slices: true, min: 5 },
  romangods: { items: fromList(L2.ROMAN_GODS), category: 'Mytologi' },
  letter: { items: fromList(L2.DANISH_LETTERS), category: 'Sprog og bogstaver' },
  norse: { items: fromList(L2.NORSE_GODS), noun: 'en gud eller gudinde fra nordisk mytologi', category: 'Mytologi', scope: 'Aser og vaner samt havguderne Ægir og Ran og dødsgudinden Hel. Jætter, uhyrer og dyr (fx Fenrisulven, Ymer, Sleipner) tæller ikke.', slices: true, min: 6 },
  solar: { items: fromList(L.SOLAR), noun: 'en planet eller dværgplanet i vores solsystem', category: 'Videnskab og rummet', scope: 'De 8 planeter og de 5 dværgplaneter (Pluto, Ceres, Eris, Haumea, Makemake). Dansk navn tæller.', slices: true, min: 5 },
  zodiac: { items: fromList(L2.ZODIAC), noun: 'et stjernetegn', category: 'Hverdag og leg', scope: 'De 12 stjernetegn i den vestlige astrologi. Med eller uden bestemt form (Løven/Løve).', slices: true, min: 6 },
  chess: { items: fromList(L2.CHESS_CHAMPIONS).map(e => ({ ...e, names: [e.text === 'Gukesh Dommaraju' ? 'Gukesh' : e.text === 'Ding Liren' ? 'Ding' : surnameOf(e)] })), noun: 'en verdensmester i skak', category: 'Sport', scope: 'Verdensmestre for herrer fra Steinitz (1886) til Gukesh (2024). Efternavnet tæller (dansk stavemåde, fx Spasskij).', slices: true, min: 5, nameWord: 'efternavn' },
  peak: { items: fromList(L2.EIGHT_THOUSANDERS), category: 'Lande og flag' },
  lotr: { items: fromList(L2.FELLOWSHIP), category: 'Film og tv' },
  dwarf: { items: fromList(L2.DWARFS), category: 'Film og tv' },
  band: { items: fromList(L2.BAND_MEMBERS), category: 'Musik og underholdning' },
  bundesland: { items: fromList(L2.GERMAN_STATES), noun: 'en tysk delstat', category: 'Lande og flag', scope: 'Tysklands 16 delstater (Bundesländer), inkl. bystaterne Berlin, Hamburg og Bremen. Dansk eller tysk navn.', slices: true, min: 6 },
  province: { items: fromList(L2.CANADA_PROVINCES), category: 'Lande og flag' },
  italyregion: { items: fromList(L2.ITALIAN_REGIONS), noun: 'en italiensk region', category: 'Lande og flag', scope: 'Italiens 20 regioner. Dansk eller italiensk navn.', slices: true, min: 6 },
  faroe: { items: fromList(L2.FAROE_ISLANDS), category: 'Danmark' },
  bond: { items: fromList(L2.BOND_FILMS), noun: 'en James Bond-film', category: 'Film og tv', scope: 'De 25 officielle Bond-film fra Dr. No (1962) til No Time to Die (2021). Engelske titler.', slices: true, min: 6 },
  unesco: { items: unesco, category: 'Danmark' },
  month: { items: fromList(L2.MONTHS), noun: 'en måned', category: 'Sprog og bogstaver', scope: 'Årets 12 måneder på dansk.', slices: true, min: 6 },
  number: { items: numbers, category: 'Tal og matematik' },
  si: { items: fromList(L2.SI_UNITS), category: 'Videnskab og rummet' },
  holiday: { items: fromList(L2.DK_HOLIDAYS), category: 'Hverdag og leg' },
  yatzy: { items: fromList(L2.YATZY), category: 'Hverdag og leg' },
  numword: { items: numberWords, noun: 'et tal fra 1 til 100', category: 'Tal og matematik', scope: 'Tallet skrives som dansk talord uden mellemrum (fx 21 = enogtyve, 50 = halvtreds, 100 = hundrede). Svar gerne med cifre.', slices: true, min: 6, nameWord: 'talord' },
  // Everyday universes (difficulty levels).
  fruit: { items: fromList(L3.FRUITS), noun: 'en frugt', category: 'Mad og drikke', scope: 'Frugter og bær på dansk, også eksotiske. Nødder, oliven, tomat, agurk og rabarber tæller ikke som frugt her.', slices: true, min: 5, level: 1 },
  veg: { items: fromList(L3.VEGETABLES), noun: 'en grøntsag', category: 'Mad og drikke', scope: 'Grøntsager, rodfrugter, kål, salater, løg, bælgfrugter og svampe på dansk. Frugt og krydderurter tæller ikke.', slices: true, min: 5, level: 1 },
  colour: { items: fromList(L3.COLOURS), noun: 'en farve', category: 'Hverdag og leg', scope: 'Farvenavne på dansk, også nuancer (fx turkis, bordeaux, marineblå).', slices: true, min: 5, level: 1 },
  body: { items: fromList(L3.BODY), noun: 'en del af kroppen', category: 'Krop og sundhed', scope: 'Kropsdele, organer og knogler på dansk. Blod, sved og tårer tæller ikke.', slices: true, min: 5, level: 1 },
  clothes: { items: fromList(L3.CLOTHES), noun: 'et stykke tøj eller fodtøj', category: 'Hverdag og leg', scope: 'Tøj, fodtøj, hovedbeklædning, slips og bælter. Tasker, smykker, ure, briller og paraplyer tæller ikke.', slices: true, min: 5, level: 1 },
  sport: { items: fromList(L3.SPORTS), noun: 'en sportsgren', category: 'Sport', scope: 'Sportsgrene og discipliner på dansk (fx håndbold, længdespring, skiskydning).', slices: true, min: 5, level: 1 },
  instrument: { items: fromList(L3.INSTRUMENTS), noun: 'et musikinstrument', category: 'Musik og underholdning', scope: 'Musikinstrumenter på dansk. Stemmen og en mikrofon er ikke instrumenter.', slices: true, min: 5, level: 1 },
  vehicle: { items: fromList(L3.VEHICLES), noun: 'et transportmiddel', category: 'Hverdag og leg', scope: 'Køretøjer, både, skibe, tog og fly. Elevatorer og rulletrapper tæller ikke.', slices: true, min: 5, level: 1 },
  tree: { items: fromList(L3.TREES), noun: 'et træ', category: 'Natur', scope: 'Træarter og velkendte trætyper på dansk. Bambus er et græs og tæller ikke.', slices: true, min: 5, level: 1 },
  flower: { items: fromList(L3.FLOWERS), noun: 'en blomst', category: 'Natur', scope: 'Blomster og blomstrende planter på dansk. Græs, kaktus og brændenælde tæller ikke.', slices: true, min: 5, level: 1 },
  spice: { items: fromList(L3.SPICES), noun: 'en krydderurt eller et krydderi', category: 'Mad og drikke', scope: 'Krydderurter og krydderier. Salt, sukker og saucer tæller ikke.', slices: true, min: 5, level: 2 },
  job: { items: fromList(L3.JOBS), noun: 'et job', category: 'Hverdag og leg', scope: 'Erhverv og jobtitler på dansk (fx lærer, tømrer, pilot). Kongelige titler tæller ikke.', slices: true, min: 5, level: 1 },
  dog: { items: fromList(L3.DOGS), noun: 'en hunderace', category: 'Dyr', scope: 'Hunderacer på dansk eller engelsk. Ulv og ræv er ikke hunderacer.', slices: true, min: 5, level: 2 },
  car: { items: fromList(L3.CAR_BRANDS), noun: 'et bilmærke', category: 'Hverdag og leg', scope: 'Bilmærker, også nedlagte som Saab og Trabant. Modelnavne og rene motorcykelmærker tæller ikke.', slices: true, min: 5, level: 2 },
  dino: { items: fromList(L3.DINOSAURS), noun: 'en dinosaur', category: 'Dyr', scope: 'Dinosaurer (slægtsnavne, fx Triceratops). Flyveøgler (Pteranodon), havøgler (Mosasaurus) og mammutter er ikke dinosaurer.', slices: true, min: 5, level: 2 },
  lang: { items: fromList(L3.LANGUAGES), noun: 'et sprog', category: 'Sprog og bogstaver', scope: 'Sprog på dansk (fx tysk, swahili). »Amerikansk« og »belgisk« er ikke selvstændige sprog.', slices: true, min: 5, level: 2 },
  tool: { items: fromList(L3.TOOLS), noun: 'et stykke værktøj', category: 'Hverdag og leg', scope: 'Håndværktøj, elværktøj og haveredskaber. Søm, skruer og møtrikker er ikke værktøj.', slices: true, min: 5, level: 1 },
  furniture: { items: fromList(L3.FURNITURE), noun: 'et møbel eller en ting til indretning', category: 'Hverdag og leg', scope: 'Møbler og løse ting til indretning (lamper, spejle, tæpper, puder). Hvidevarer, toiletter og tv tæller ikke.', slices: true, min: 5, level: 1 },
  kitchen: { items: fromList(L3.KITCHEN), noun: 'en ting i køkkenet', category: 'Mad og drikke', scope: 'Køkkenredskaber, bestik, service og køkkenmaskiner. Mad og madvarer tæller ikke.', slices: true, min: 5, level: 1 },
  shape: { items: fromList(L3.SHAPES), noun: 'en geometrisk figur', category: 'Tal og matematik', scope: 'Flade figurer og rumlige figurer (fx trekant, kugle). Punkt og linje tæller ikke.', slices: true, min: 5, level: 1 },
  dkisland: { items: fromList(L3.DK_ISLANDS), noun: 'en dansk ø med fastboende', category: 'Danmark', scope: 'Danske øer, hvor der bor folk i dag (inkl. Sjælland, Fyn og Vendsyssel-Thy). Grønland og Færøerne tæller ikke; ubeboede øer som Saltholm og Sprogø heller ikke.', slices: true, min: 5, level: 3 },
  andersen: { items: fromList(L3.ANDERSEN), noun: 'et eventyr af H.C. Andersen', category: 'Kultur og litteratur', scope: 'Eventyr og historier skrevet af H.C. Andersen. Brødrene Grimms eventyr (fx Rødhætte, Askepot) tæller ikke.', slices: true, min: 5, level: 3 }
};
// Fun closed party lists (lists4.mjs, lists5.mjs).
Object.assign(U, {
  turtle: { items: fromList(L5.TURTLES), noun: "en Ninja Turtle", category: "Film og tv", scope: "De fire Teenage Mutant Ninja Turtles og deres mester, rotten Splinter. April O’Neil tæller ikke.", level: 1, min: 5 },
  avenger: { items: fromList(L5.AVENGERS), noun: "en af de første Avengers", category: "Film og tv", scope: "De seks Avengers i filmen The Avengers (2012). Heltenavn eller rigtigt navn. Senere medlemmer som Spider-Man tæller ikke.", level: 2, min: 5 },
  scooby: { items: fromList(L5.SCOOBY), noun: "et medlem af Scooby-Doo-banden", category: "Film og tv", scope: "De fem i Mystery Inc.: Scooby-Doo, Shaggy, Fred, Daphne og Velma. Scrappy-Doo tæller ikke.", level: 1, min: 5 },
  bondactor: { items: fromList(L5.BOND_ACTORS), noun: "en James Bond-skuespiller", category: "Film og tv", scope: "De seks skuespillere, der har spillet Bond i de officielle Eon-film (1962–2021). Efternavn er nok.", level: 2, min: 5 },
  reindeer: { items: fromList(L5.REINDEER), noun: "et af julemandens rensdyr", category: "Hverdag og leg", scope: "Julemandens ni rensdyr fra digtet og sangen: Rudolf og de otte andre (engelske navne).", level: 2, min: 5 },
  bigfive: { items: fromList(L5.BIG_FIVE), noun: "et af »The Big Five«", category: "Dyr", scope: "Safariens »Big Five«: løve, leopard, elefant, næsehorn og bøffel.", level: 2, min: 5 },
  platonic: { items: fromList(L5.PLATONIC), noun: "et platonisk legeme", category: "Tal og matematik", scope: "De fem regulære polyedre (platoniske legemer).", level: 4, min: 5 },
  sin: { items: fromList(L5.SINS), noun: "en af de syv dødssynder", category: "Kultur og litteratur", scope: "De syv dødssynder: hovmod, grådighed, misundelse, vrede, utugt, frådseri og dovenskab. Almindelige danske synonymer tæller.", level: 2, min: 5 },
  apostle: { items: fromList(L5.APOSTLES), noun: "en af Jesu tolv apostle", category: "Kultur og litteratur", scope: "De tolv apostle i Det Nye Testamente. Jakob og Simon dækker begge apostle med det navn. Matthias, der afløste Judas, tæller også. Paulus var ikke en af de tolv.", level: 3, min: 5 },
  ausstate: { items: fromList(L5.AUS_STATES), noun: "en australsk delstat eller et territorium", category: "Lande og flag", scope: "Australiens seks delstater og to fastlandsterritorier. Dansk eller engelsk navn.", level: 3, min: 5 },
  coin: { items: fromList(L5.DK_COINS), noun: "en dansk mønt", category: "Danmark", scope: "De seks danske mønter i omløb: 50 øre, 1, 2, 5, 10 og 20 kroner. Tallet er nok.", level: 1, min: 5 },
  note: { items: fromList(L5.DK_NOTES), noun: "en dansk pengeseddel", category: "Danmark", scope: "De fem danske pengesedler: 50, 100, 200, 500 og 1000 kroner. Tallet er nok.", level: 1, min: 5 },
  ptype: { items: fromList(L5.POKE_TYPES), noun: "en Pokémon-type", category: "Spil og popkultur", scope: "De 18 typer i Pokémon-spillene. Engelsk eller dansk navn.", level: 3, min: 5 },
  pawpatrol: { items: fromList(L5.PAW_PATROL), noun: "en Paw Patrol-figur fra første sæson", category: "Film og tv", scope: "Ryder og de seks oprindelige hvalpe: Chase, Marshall, Skye, Rubble, Rocky og Zuma. Senere hvalpe som Everest tæller ikke.", level: 1, min: 5 },
  bsb: { items: fromList(L5.BACKSTREET), noun: "et medlem af Backstreet Boys", category: "Musik og underholdning", scope: "De fem medlemmer af Backstreet Boys. Fornavn eller fulde navn.", level: 2, min: 5 },
  ocean: { items: fromList(L5.OCEANS), noun: "et verdenshav", category: "Lande og flag", scope: "De fem verdenshave. Middelhavet, Nordsøen og andre randhave tæller ikke.", level: 1, min: 5 },
  fabsix: { items: fromList(L5.FAB_SIX), noun: "en af Disneys »seks store«", category: "Film og tv", scope: "Disneys klassiske seks: Mickey, Minnie, Anders And, Andersine, Fedtmule og Pluto. Rip, Rap, Rup og Joakim tæller ikke.", level: 1, min: 5 },
  peppa: { items: fromList(L5.PEPPA), noun: "et medlem af familien Gris", category: "Film og tv", scope: "Familien Gris i Gurli Gris (Peppa Pig): Gurli, Gustav, Mor og Far Gris samt Bedstemor og Bedstefar Gris.", level: 1, min: 5 },
  olsengang: { items: fromList(L5.OLSEN_GANG), noun: "en fra Olsen-Banden eller Kjelds familie", category: "Film og tv", scope: "Banden (Egon, Benny og Kjeld) samt Kjelds kone Yvonne og søn Børge. Dynamit-Harry tæller ikke.", level: 1, min: 5 },
  royalkid: { items: fromList(L5.ROYAL_KIDS), noun: "et medlem af kongefamilien på Amalienborg", category: "Danmark", scope: "Kong Frederik X, dronning Mary og deres fire børn. Fornavn er nok. Dronning Margrethe og prins Joachims familie tæller ikke.", level: 1, min: 5 },
  olsen: { items: fromList(L4.OLSEN), noun: "en Olsen-Banden-film", category: "Film og tv", scope: "De 14 danske Olsen-Banden-film fra 1968 til 1998. Norske og svenske versioner tæller ikke.", level: 2, min: 5 },
  hpbook: { items: fromList(L4.HP_BOOKS), noun: "en Harry Potter-bog", category: "Film og tv", scope: "De 7 Harry Potter-romaner af J.K. Rowling. Dansk eller engelsk titel; »Harry Potter og« kan udelades.", level: 2, min: 5 },
  weasley: { items: fromList(L4.WEASLEY), noun: "et medlem af familien Weasley", category: "Film og tv", scope: "Molly og Arthur Weasley og deres syv børn. Svigerbørn og børnebørn tæller ikke. Fornavn er nok.", level: 2, min: 5 },
  friends: { items: fromList(L4.FRIENDS), noun: "en af de seks venner i Friends", category: "Film og tv", scope: "De seks hovedpersoner i tv-serien Friends (1994–2004). Fornavn er nok.", level: 2, min: 5 },
  simpson: { items: fromList(L4.SIMPSONS), noun: "et medlem af familien Simpson", category: "Film og tv", scope: "De fem i kernefamilien Simpson. Bedstefar Abe og tanterne tæller ikke.", level: 1, min: 5 },
  rainbow: { items: fromList(L4.RAINBOW), cap: 30, noun: "en farve i regnbuen", category: "Hverdag og leg", scope: "De syv klassiske regnbuefarver: rød, orange, gul, grøn, blå, indigo og violet.", level: 1, min: 5 },
  sense: { items: fromList(L4.SENSES), cap: 30, noun: "en af de fem sanser", category: "Krop og sundhed", scope: "De fem klassiske sanser: syn, hørelse, lugtesans, smagssans og følesans.", level: 1, min: 5 },
  finger: { items: fromList(L4.FINGERS), cap: 30, noun: "en finger", category: "Krop og sundhed", scope: "Hændernes fem fingre med deres danske navne.", level: 1, min: 5 },
  wonder: { items: fromList(L4.WONDERS_OLD), noun: "et af den antikke verdens syv underværker", category: "Historie", scope: "Oldtidens syv underværker. Kun Keopspyramiden står endnu.", level: 3, min: 5 },
  newwonder: { items: fromList(L4.WONDERS_NEW), noun: "et af verdens nye syv underværker", category: "Historie", scope: "De »nye syv underværker« fra afstemningen i 2007.", level: 2, min: 5 },
  piece: { items: fromList(L4.CHESS_PIECES), cap: 30, noun: "en skakbrik", category: "Hverdag og leg", scope: "De seks slags brikker i skak. Springer kaldes også hest.", level: 1, min: 5 },
  cz: { items: fromList(L4.CHINESE_ZODIAC), noun: "et dyr i den kinesiske dyrekreds", category: "Hverdag og leg", scope: "De 12 dyr i den kinesiske dyrekreds.", level: 2, min: 5 },
  continent: { items: fromList(L4.CONTINENTS), cap: 30, noun: "et kontinent", category: "Lande og flag", scope: "De syv kontinenter: Europa, Asien, Afrika, Nordamerika, Sydamerika, Oceanien/Australien og Antarktis.", level: 1, min: 5 },
  dkregion: { items: fromList(L4.DK_REGIONS), noun: "en dansk region", category: "Danmark", scope: "Danmarks fem regioner siden 2007.", level: 2, min: 5 },
  onedirection: { items: fromList(L4.ONE_DIRECTION), noun: "et medlem af One Direction", category: "Musik og underholdning", scope: "De fem medlemmer af One Direction (Zayn Malik tæller med). Fornavn eller efternavn.", level: 2, min: 5 },
  m31: { items: fromList(L4.MONTHS_31), noun: "en måned med 31 dage", category: "Sprog og bogstaver", scope: "De syv måneder med 31 dage.", level: 1, min: 5 },
  ring: { items: fromList(L4.OLYMPIC_RINGS), cap: 30, noun: "en farve i de olympiske ringe", category: "Sport", scope: "Ringenes fem farver: blå, gul, sort, grøn og rød. Den hvide baggrund tæller ikke.", level: 2, min: 5 },
  pooh: { items: fromList(L4.POOH), noun: "en figur fra Peter Plys", category: "Film og tv", scope: "Figurerne fra A.A. Milnes bøger om Peter Plys (Hundredemeterskoven). Hvalpen og Lumpy fra senere film tæller ikke.", level: 1, min: 5 },
  starwars: { items: fromList(L4.STAR_WARS), noun: "en Star Wars-film fra hovedsagaen", category: "Film og tv", scope: "De ni film i Skywalker-sagaen (Episode I–IX). Spin-offs som Rogue One tæller ikke. Dansk eller engelsk titel eller episodenummer.", level: 3, min: 5 },
  weekday: { items: fromList(L4.WEEKDAYS), cap: 30, noun: "en ugedag", category: "Sprog og bogstaver", scope: "Ugens syv dage på dansk.", level: 1, min: 5 },
  taste: { items: fromList(L4.TASTES), cap: 30, noun: "en grundsmag", category: "Mad og drikke", scope: "De fem grundsmage: sød, sur, salt, bitter og umami.", level: 2, min: 5 },
  solfege: { items: fromList(L4.SOLFEGE), cap: 30, noun: "en tone i do-re-mi-skalaen", category: "Musik og underholdning", scope: "Solmisationens syv toner: do, re, mi, fa, sol, la, ti (si).", level: 2, min: 5 },
});
// Unions of everyday lists give new, broad letter questions.
// One entry per thing: »kniv« in both kitchen and tools is one answer, and an alias that is
// another entry's own name (grilltang's »tang«) is dropped.
const union = (...keys) => {
  const k = s => s.toLocaleLowerCase('da'), list = keys.flatMap(key => U[key].items.filter(e => !e.decoy)), seen = new Set(), names = new Set(list.map(e => k(e.text)));
  return list.filter(e => !seen.has(k(e.text)) && seen.add(k(e.text))).map(e => { const aliases = e.aliases.filter(a => !names.has(k(a))); return aliases.length === e.aliases.length ? e : { ...e, aliases, names: e.names.filter(n => n === e.text || !names.has(k(n))) }; });
};
Object.assign(U, {
  food: { items: union('fruit', 'veg'), noun: 'en frugt eller grøntsag', category: 'Mad og drikke', scope: U.fruit.scope.split('.')[0] + '. ' + U.veg.scope, slices: true, min: 6, level: 1 },
  home: { items: union('furniture', 'kitchen', 'tool'), noun: 'en ting, man kan finde i et hjem (møbler, køkkenting eller værktøj)', category: 'Hverdag og leg', scope: 'Møbler og indretning, køkkenredskaber og -maskiner samt værktøj og haveredskaber.', slices: true, min: 6, level: 1 },
  plants: { items: union('tree', 'flower'), noun: 'et træ eller en blomst', category: 'Natur', scope: U.tree.scope + ' ' + U.flower.scope, slices: true, min: 6, level: 1 },
  wear: { items: union('clothes', 'body'), noun: 'en kropsdel eller et stykke tøj', category: 'Krop og sundhed', scope: U.body.scope + ' ' + U.clothes.scope, slices: true, min: 6, level: 1 }
});
// How much general knowledge a universe needs: 1 = everyone (kids too), 2 = most people, 3 = topic knowledge.
const LEVEL = { country: 1, animal: 1, letter: 1, solar: 1, month: 1, numword: 1, countryplus: 2, capital: 2, kommune: 2, town: 2, element: 2, pokemon: 2, usstate: 2, disney: 2, pixar: 2, princess: 2, matador: 2, greekgods: 2, zodiac: 2, lotr: 2, dwarf: 2, band: 2, number: 2, holiday: 2, yatzy: 2 };
for (const [k, u] of Object.entries(U)) u.level ??= LEVEL[k] ?? 3;

// ---------- questions ----------
const Q = [];
const add = spec => Q.push(spec);
const C = { u: 'country', category: 'Lande og flag' };
const CS = U.country.scope;
const REG_SCOPE = {
  africa: 'Afrika følger FN’s geografiske inddeling.', asia: 'Asien følger FN’s inddeling: Tyrkiet, Cypern og Mellemøsten er med, Rusland er ikke.', europe: 'Europa følger FN’s inddeling: Rusland er med, Tyrkiet og Cypern regnes til Asien.',
  americas: 'Nord-, Mellem- og Sydamerika samt Caribien (FN’s inddeling).', oceania: 'Australien, New Zealand og østaterne i Stillehavet.', south_america: 'Sydamerika følger FN’s inddeling (12 lande; Fransk Guyana er ikke et land).',
  caribbean: 'Kun selvstændige lande; fx Puerto Rico og Curaçao tæller ikke.', western_africa: 'Vestafrika følger FN’s inddeling.', eastern_africa: 'Østafrika følger FN’s inddeling (bl.a. Kenya, Etiopien, Madagaskar, Mozambique og Zimbabwe).',
  southern_europe: 'Sydeuropa følger FN’s inddeling (bl.a. Balkan, Italien, Spanien, Portugal, Grækenland og Malta).', western_asia: 'Vestasien følger FN’s inddeling og omfatter også Tyrkiet, Cypern, Georgien, Armenien og Aserbajdsjan. Egypten og Iran er ikke med.',
  landlocked_africa: 'Indlandsstater i Afrika ifølge FN.', landlocked_asia: 'Indlandsstater i Asien ifølge FN (kyst til Det Kaspiske Hav tæller ikke som havkyst).', landlocked_europe: 'Indlandsstater i Europa ifølge FN.',
  borders_russia: 'Landgrænser, også Kaliningrad. Søgrænser tæller ikke.', borders_china: 'Landgrænser. Taiwan, Hongkong og Macao er ikke lande i denne liste.', no_land_border: 'Typisk ø-nationer. Grænser til havet tæller ikke.'
};
const REG_PHRASE = { africa: 'et land i Afrika', asia: 'et land i Asien', europe: 'et land i Europa', americas: 'et land i Nord-, Mellem- eller Sydamerika (inkl. Caribien)', oceania: 'et land i Oceanien', south_america: 'et land i Sydamerika', caribbean: 'et land i Caribien', western_africa: 'et land i Vestafrika', eastern_africa: 'et land i Østafrika', southern_europe: 'et land i Sydeuropa', western_asia: 'et land i Vestasien (Mellemøsten og Kaukasus)', landlocked_africa: 'et afrikansk land uden kyst ud til havet', landlocked_asia: 'et asiatisk land uden kyst ud til havet', landlocked_europe: 'et europæisk land uden kyst ud til havet', borders_russia: 'et land, der grænser op til Rusland', borders_china: 'et land, der grænser op til Kina', no_land_border: 'et land, der ikke har landgrænse til noget andet land' };
const REG_ADJ = { africa: 'et afrikansk land', asia: 'et asiatisk land', europe: 'et europæisk land', americas: 'et land i Amerika' };
// Hand-picked classics first (their ids are kept stable).
for (const [r, ph] of Object.entries(REG_PHRASE)) add({ ...C, family: 'country-region', id: 'country_' + r, question: `Nævn ${ph}.`, scope: CS + ' ' + REG_SCOPE[r], filter: tag(r) });
add({ ...C, family: 'country-two-words', id: 'country_words', question: 'Nævn et land, hvis navn består af mindst to ord.', scope: CS + ' Bindestreg tæller som at skrive ordene sammen, så Guinea-Bissau og Bosnien-Hercegovina er ét ord. Det danske navn i facit gælder.', filter: e => /\s/.test(e.text), nameBased: true });
add({ ...C, family: 'country-club', id: 'country_eu', question: 'Nævn et EU-land.', scope: 'De 27 medlemslande af Den Europæiske Union i 2026. Storbritannien er ikke med længere.', filter: tag('eu') });
add({ ...C, family: 'country-club', id: 'country_nato', question: 'Nævn et NATO-land.', scope: 'De 32 medlemslande af NATO i 2026 (Sverige og Finland er med).', filter: tag('nato') });
for (const [k, [phrase, scope]] of Object.entries(CLUBS)) add({ ...C, category: /ol$/.test(k) ? 'Sport' : 'Lande og flag', family: 'country-club', id: 'country_club_' + k, question: `Nævn ${phrase}.`, scope, filter: tag('club_' + k) });
add({ u: 'countryplus', category: 'Musik og underholdning', family: 'eurovision', id: 'eurovision_winners', question: 'Nævn et land, der har vundet Eurovision Song Contest.', scope: 'Alle vinderlande fra 1956 til og med 2025. Jugoslavien (1989) tæller.', filter: e => e.tags.has('eurovision') || e.text === 'Jugoslavien', boost: { Danmark: 9, Sverige: 9, Irland: 7, Norge: 7, Ukraine: 6, Israel: 5, Italien: 5, Holland: 4, Nederlandene: 4, Østrig: 5, Schweiz: 5, Finland: 6, Estland: 4, Letland: 3, Tyrkiet: 4, Grækenland: 4, Serbien: 3, Rusland: 4, Aserbajdsjan: 2, Portugal: 4, Luxembourg: 3, Frankrig: 4, Storbritannien: 5, Tyskland: 5, Spanien: 3, Belgien: 3, Monaco: 2, Jugoslavien: 1 } });
add({ ...C, category: 'Sport', family: 'wc-host', id: 'country_wc_host', question: 'Nævn et land, der har været vært for VM i fodbold for herrer.', scope: 'Værtslande 1930–2026. Vesttyskland tæller som Tyskland, England som Storbritannien. Sydkorea og Japan delte 2002; USA, Canada og Mexico delte 2026.', filter: tag('wc_host'), shift: -0.5, boost: { Qatar: 8, Rusland: 8, Brasilien: 8, Sydafrika: 7, Tyskland: 8 } });
add({ u: 'countryplus', category: 'Sport', family: 'football-winners', id: 'football_wc_winners', question: 'Nævn et land, der har vundet VM i fodbold for herrer.', scope: 'Verdensmestre 1930–2022. Vesttyskland tæller som Tyskland og England som Storbritannien.', filter: e => ['BRA', 'DEU', 'ITA', 'ARG', 'FRA', 'URY', 'GBR', 'ESP'].includes(e.code), boost: { Brasilien: 9, Tyskland: 8.5, Argentina: 8.5, Frankrig: 8, Italien: 7, Spanien: 6, Storbritannien: 4, Uruguay: 2 } });
add({ u: 'countryplus', category: 'Sport', family: 'football-winners', id: 'football_euro_winners', question: 'Nævn et land, der har vundet EM i fodbold for herrer.', scope: 'Europamestre 1960–2024. Vesttyskland tæller som Tyskland. Sovjetunionen og Tjekkoslovakiet tæller.', filter: e => ['ESP', 'DEU', 'ITA', 'FRA', 'NLD', 'DNK', 'GRC', 'PRT'].includes(e.code) || ['Sovjetunionen', 'Tjekkoslovakiet'].includes(e.text), boost: { Danmark: 9.5, Spanien: 8, Grækenland: 7, Portugal: 7, Frankrig: 6, Tyskland: 6, Italien: 6, Nederlandene: 4, Sovjetunionen: 1, Tjekkoslovakiet: 1.5 } });
// Flags.
const COL = { blue: 'blå', green: 'grøn', red: 'rød', white: 'hvid', black: 'sort', yellow: 'gul' };
const COLN = { blue: 'blåt', green: 'grønt', red: 'rødt', white: 'hvidt', black: 'sort', yellow: 'gult' };
const FEAT = { star: 'mindst én stjerne', cross: 'et kors', crescent: 'en halvmåne', sun: 'en sol', coat_of_arms: 'et våbenskjold eller emblem', horizontal: 'vandrette striber', vertical: 'lodrette striber' };
function flagPhrase(t) {
  let m;
  if ((m = t.match(/^color_(\w+)$/))) return `et land med farven ${COL[m[1]]} i flaget`;
  if ((m = t.match(/^colors_(\w+)_(\w+)$/))) return `et land med både ${COL[m[1]]} og ${COL[m[2]]} i flaget`;
  if ((m = t.match(/^without_(\w+)$/))) return `et land uden ${COL[m[1]]} i flaget`;
  if ((m = t.match(/^exact_(.+)$/))) { const c = m[1].split('_').map(x => COLN[x]); return `et land, hvis flag kun er ${c.slice(0, -1).join(', ')} og ${c.at(-1)}`; }
  if ((m = t.match(/^ncolors_(\d)$/))) return `et land med præcis ${m[1]} farver i flaget`;
  if ((m = t.match(/^(horizontal|vertical)_with_(\w+)$/))) return `et land med ${m[1] === 'horizontal' ? 'vandrette' : 'lodrette'} striber i flaget, hvor en af striberne er ${COL[m[2]]}`;
  if ((m = t.match(/^star_with_(\w+)$/))) return `et land med mindst én stjerne og farven ${COL[m[1]]} i flaget`;
  if ((m = t.match(/^region_(\w+)_(\w+)$/))) return `${REG_ADJ[m[1]]} med farven ${COL[m[2]]} i flaget`;
  if ((m = t.match(/^feature_(\w+)$/)) && FEAT[m[1]]) return `et land med ${FEAT[m[1]]} i flaget`;
  return null;
}
const FLAG_SCOPE = CS + ' Flagets hovedfarver og større symboler tæller (en rund sol-skive som Japans tæller som sol, et skrå kors som et kors); små detaljer i våbenskjolde tæller ikke. Lyseblå og mørkeblå er begge blå, og guld tæller som gul.';
const flagTags = [...new Set(countries.flatMap(c => [...c.tags].filter(t => t.startsWith('flag_'))))].sort();
const FAMOUS_FLAG = { Danmark: 2, Sverige: 1.5, Norge: 1.5, Finland: 1, Island: 1, Schweiz: 1, USA: 1, Storbritannien: 1, Japan: 1, Canada: 1, Tyskland: 0.5, Frankrig: 0.5, Italien: 0.5, Grækenland: 0.5, Tyrkiet: 0.5, Brasilien: 0.5 };
for (const t of flagTags) { const ph = flagPhrase(t.slice(5)); if (ph) add({ ...C, family: 'flag-' + t.split('_')[1], id: 'flag_' + t.slice(5), question: `Nævn ${ph}.`, scope: FLAG_SCOPE, filter: tag(t), slice: true, tierOf: a => a.tier - 1.5 + (FAMOUS_FLAG[a.text] || 0) }); }

// Capitals.
const CAP_REG = { africa: 'en hovedstad i Afrika', asia: 'en hovedstad i Asien', europe: 'en hovedstad i Europa', americas: 'en hovedstad i Nord-, Mellem- eller Sydamerika', oceania: 'en hovedstad i Oceanien', south_america: 'en hovedstad i Sydamerika', caribbean: 'en hovedstad i et caribisk land', eu: 'en hovedstad i et EU-land' };
for (const [r, ph] of Object.entries(CAP_REG)) add({ u: 'capital', category: 'Hovedstæder', family: 'capital-region', id: r === 'eu' ? 'capital_europe' : 'capital_' + r, question: `Nævn ${ph}.`, scope: U.capital.scope + ' ' + (REG_SCOPE[r] || 'De 27 EU-lande i 2026.'), filter: tag(r) });

// Animals.
const A = { u: 'animal', category: 'Dyr' };
const AS = U.animal.scope;
const CLASS = { fish: ['en fisk', 'Kun rigtige fisk: hvaler, blæksprutter, rejer og søstjerner er ikke fisk.'], bird: ['en fugl', 'Fuglearter og velkendte fuglegrupper.'], mammal: ['et pattedyr', 'Pattedyr, også hvaler, sæler og flagermus.'], insect: ['et insekt', 'Insekter har seks ben: edderkopper, skorpioner, flåter og bænkebidere er ikke insekter.'], reptile: ['et krybdyr eller en padde', 'Krybdyr (slanger, øgler, krokodiller, skildpadder) og padder (frøer, tudser, salamandre).'] };
for (const [c, [noun, sc]] of Object.entries(CLASS)) add({ ...A, family: 'animal-class', id: c === 'insect' ? 'insect_all' : c === 'reptile' ? 'reptile_all' : c + '_all', question: `Nævn ${noun}.`, scope: AS + ' ' + sc, filter: tag(c) });
add({ ...A, family: 'fish-short', id: 'fish_max4', question: 'Nævn en fisk med højst 4 bogstaver.', scope: AS + ' ' + CLASS.fish[1] + ' ' + NAME_SCOPE, filter: and(tag('fish'), lengthAtMost(4)), nameBased: true });
add({ ...A, family: 'fish-shark', id: 'fish_shark', question: 'Nævn en fisk med »haj« eller »rokke« i navnet.', scope: AS + ' ' + NAME_SCOPE, filter: and(tag('fish'), e => anyName(e, n => /haj|rokke/i.test(n))), nameBased: true });
add({ ...A, family: 'bird-raptor', id: 'bird_raptor', question: 'Nævn en rovfugl eller ugle.', scope: AS + ' Ørne, falke, høge, våger, glenter, gribbe, kondorer og ugler.', filter: tag('rov') });
add({ ...A, family: 'bird-flightless', id: 'bird_flightless', question: 'Nævn en fugl, som ikke kan flyve.', scope: 'Fugle, der som art ikke kan flyve: strudsefugle, pingviner og enkelte øfugle (også uddøde som dronten og gejrfuglen).', filter: e => ['struds', 'emu', 'kiwi', 'pingvin', 'kejserpingvin', 'kongepingvin', 'dronte', 'gejrfugl', 'kakapo', 'kasuar', 'nandu', 'takahe', 'moa', 'æselpingvin', 'adeliepingvin', 'humboldtpingvin', 'brillepingvin'].includes(e.text), boost: { pingvin: 9.5, struds: 9.5, emu: 7, kiwi: 7, dronte: 6, kejserpingvin: 5, kongepingvin: 3, gejrfugl: 2, kakapo: 2 } });
add({ ...A, family: 'mammal-cat', id: 'mammal_cat', question: 'Nævn et dyr fra kattefamilien.', scope: 'Kattedyr: fra tamkat til løve. Hunløve og killing er ikke egne svar.', filter: e => ['kat', 'løve', 'tiger', 'gepard', 'leopard', 'jaguar', 'puma', 'los', 'panter', 'sneleopard', 'ozelot', 'serval', 'karakal', 'vildkat'].includes(e.text), shift: 1 });
add({ ...A, family: 'mammal-sea', id: 'mammal_sea', question: 'Nævn et pattedyr, der lever i havet.', scope: 'Hvaler, delfiner, sæler, hvalros, søløver, søelefanter og søkøer. Isbjørnen og odderen tæller ikke.', filter: e => e.tags.has('mammal') && e.text !== 'hvalp' && /hval|delfin|spækhugger|tumler|kaskelot|nordkaper|grind|beluga|sæl|hvalros|søløve|søelefant|søko|manat/i.test(e.text), shift: 1 });
add({ ...A, family: 'insect-bite', id: 'insect_bite', question: 'Nævn et insekt, der kan stikke eller bide mennesker.', scope: 'Insekter, der stikker eller bider/suger blod på mennesker.', filter: e => ['myre', 'bi', 'hveps', 'myg', 'humlebi', 'loppe', 'lus', 'væggelus', 'bremse', 'hestebremse', 'tsetseflue', 'malariamyg', 'skovmyre', 'hærmyre'].includes(e.text), shift: 1 });
add({ ...A, family: 'snake', id: 'reptile_snake', question: 'Nævn en slange.', scope: 'Slangearter og slangegrupper. Stålorm er en øgle uden ben og tæller ikke.', filter: tag('slange'), shift: 1 });
add({ ...A, family: 'animal-black-white', id: 'animal_black_white', question: 'Nævn et dyr, der er sort og hvidt.', scope: 'Dyr, hvis typiske udseende er sort og hvidt (eller sort, hvidt og en lille smule anden farve).', filter: e => ['zebra', 'panda', 'pingvin', 'kejserpingvin', 'spækhugger', 'skade', 'lunde', 'stork', 'tapir', 'skunk', 'grævling', 'strandskade', 'vibe', 'alk', 'lomvie', 'tejst', 'kongepingvin', 'ko'].includes(e.text), boost: { zebra: 9.5, panda: 9, pingvin: 9, ko: 7, spækhugger: 7, skunk: 6, skade: 5, grævling: 5 } });

// Denmark.
const DK = 'Danmark';
for (const [r, name, n] of [['nordjylland', 'Region Nordjylland', 11], ['midtjylland', 'Region Midtjylland', 19], ['syddanmark', 'Region Syddanmark', 22], ['sjaelland', 'Region Sjælland', 17], ['hovedstaden', 'Region Hovedstaden', 29]]) add({ u: 'kommune', category: DK, family: 'kommune-region', id: 'kommune_' + r, question: `Nævn en kommune i ${name}.`, scope: `De ${n} kommuner i ${name}.`, filter: tag(r), shift: 1 });
add({ u: 'kommune', category: DK, family: 'kommune-island', id: 'kommune_island', question: 'Nævn en dansk kommune, der ligger på en ø uden bro til fastlandet.', scope: 'Kommuner, der helt består af øer uden fast forbindelse (bro/dæmning) til Jylland, Fyn eller Sjælland.', filter: e => ['Bornholm', 'Samsø', 'Ærø', 'Fanø', 'Læsø'].includes(e.text), min: 5, boost: { Bornholm: 9.5, Samsø: 7, Ærø: 6, Fanø: 6, Læsø: 5 } });
add({ u: 'town', category: DK, family: 'town', id: 'town_25000', question: 'Nævn en dansk by med mindst 25.000 indbyggere.', scope: 'Byområder med mindst 25.000 indbyggere 1. januar 2026 (Danmarks Statistik). Hovedstadsområdet tæller som én by (København).', filter: tag('over25000') });
add({ u: 'town', category: DK, family: 'town', id: 'town_10000', question: 'Nævn en dansk by med mindst 10.000 indbyggere.', scope: U.town.scope, filter: () => true });
add({ u: 'faroe', category: DK, family: 'faroe', id: 'faroe_islands', question: 'Nævn en af Færøernes 18 øer.', scope: 'De 18 øer i Færøerne. Færøsk eller dansk navn (fx Streymoy/Strømø). Byer som Tórshavn er ikke øer.', filter: () => true, shift: 0.5 });
add({ u: 'unesco', category: DK, family: 'unesco', id: 'unesco_dk', question: 'Nævn et sted i Rigsfællesskabet på UNESCO’s verdensarvsliste.', scope: 'De 12 verdensarvssteder i Danmark og Grønland (2025). Møns Klint er biosfærereservat, ikke verdensarv. Vikingeborgene tæller som ét svar.', filter: e => !e.decoy, min: 8 });
add({ u: 'monarch', category: 'Historie', family: 'monarch', id: 'monarch_all', question: 'Nævn en dansk konge eller dronning.', scope: 'Danske regenter fra Gorm den Gamle til Frederik 10. Skriv gerne nummeret, fx »Christian 4.« eller »Christian IV«. Et navn uden nummer (fx »Frederik«) er ikke nok, når der er flere.', filter: () => true });
add({ u: 'monarch', category: 'Historie', family: 'monarch', id: 'monarch_not_cf', question: 'Nævn en dansk regent, der hverken hed Christian eller Frederik.', scope: 'Danske regenter fra Gorm den Gamle til Frederik 10. Skriv gerne tilnavnet eller nummeret.', filter: e => !/^(Christian|Frederik)\b/.test(e.text) });
add({ u: 'monarch', category: 'Historie', family: 'monarch-name', id: 'monarch_christian', question: 'Nævn en dansk konge ved navn Christian (med nummer).', scope: 'Christian 1. til Christian 10. Skriv nummeret, fx »Christian 4.« eller »Christian IV«.', filter: e => /^Christian \d/.test(e.text), boost: { 'Christian 4.': 10, 'Christian 10.': 6, 'Christian 9.': 5, 'Christian 7.': 4, 'Christian 2.': 3, 'Christian 3.': 3, 'Christian 5.': 3, 'Christian 1.': 3, 'Christian 6.': 2.5, 'Christian 8.': 2 } });
add({ u: 'monarch', category: 'Historie', family: 'monarch-name', id: 'monarch_frederik', question: 'Nævn en dansk konge ved navn Frederik (med nummer).', scope: 'Frederik 1. til Frederik 10. Skriv nummeret, fx »Frederik 9.« eller »Frederik IX«.', filter: e => /^Frederik \d/.test(e.text), boost: { 'Frederik 10.': 9.5, 'Frederik 9.': 7, 'Frederik 7.': 5, 'Frederik 8.': 3, 'Frederik 6.': 3, 'Frederik 2.': 2.5, 'Frederik 3.': 3, 'Frederik 4.': 2.5, 'Frederik 5.': 2.5, 'Frederik 1.': 3 } });
add({ u: 'pm', category: 'Historie', family: 'pm', id: 'pm_all', question: 'Nævn en dansk statsminister.', scope: 'Danske regeringsledere fra 1848 til i dag (konseilspræsidenter tæller). Efternavn er nok, hvis det er entydigt.', filter: () => true });
add({ u: 'uspres', category: 'Historie', family: 'uspres', id: 'uspres_all', question: 'Nævn en amerikansk præsident.', scope: 'Alle USA’s præsidenter fra George Washington til i dag. Efternavn er nok, hvis det er entydigt (Bush, Adams, Roosevelt og Johnson kræver fornavn).', filter: () => true });
add({ u: 'nobel', category: 'Videnskab og rummet', family: 'nobel', id: 'nobel_dk', question: 'Nævn en dansker, der har fået en Nobelpris.', scope: 'Nobelpristagere til og med 2025, der er født i Kongeriget Danmark (inkl. Sigrid Undset, født i Kalundborg).', filter: () => true });
// Lists.
const whole = (u, category, family, id, question, scope, extra = {}) => add({ u, category, family, id, question, scope, filter: e => !e.decoy, ...extra });
whole("olsen", "Film og tv", "fun-olsen", "fun_olsen", "Nævn en af de danske Olsen-Banden-film.", U.olsen.scope);
whole("hpbook", "Film og tv", "fun-hpbook", "fun_hpbook", "Nævn en af de syv Harry Potter-bøger.", U.hpbook.scope);
whole("weasley", "Film og tv", "fun-weasley", "fun_weasley", "Nævn et medlem af familien Weasley i Harry Potter (forældre og børn).", U.weasley.scope);
whole("friends", "Film og tv", "fun-friends", "fun_friends", "Nævn en af de seks hovedpersoner i Friends.", U.friends.scope);
whole("simpson", "Film og tv", "fun-simpson", "fun_simpson", "Nævn et medlem af familien Simpson (de fem i huset).", U.simpson.scope);
whole("rainbow", "Hverdag og leg", "fun-rainbow", "fun_rainbow", "Nævn en af regnbuens syv farver.", U.rainbow.scope);
whole("sense", "Krop og sundhed", "fun-sense", "fun_sense", "Nævn en af de fem sanser.", U.sense.scope);
whole("finger", "Krop og sundhed", "fun-finger", "fun_finger", "Nævn en af håndens fem fingre ved navn.", U.finger.scope);
whole("wonder", "Historie", "fun-wonder", "fun_wonder", "Nævn et af oldtidens syv underværker.", U.wonder.scope);
whole("newwonder", "Historie", "fun-newwonder", "fun_newwonder", "Nævn et af verdens nye syv underværker (kåret i 2007).", U.newwonder.scope);
whole("piece", "Hverdag og leg", "fun-piece", "fun_piece", "Nævn en slags brik i skak.", U.piece.scope);
whole("cz", "Hverdag og leg", "fun-cz", "fun_cz", "Nævn et af de 12 dyr i den kinesiske dyrekreds.", U.cz.scope);
whole("continent", "Lande og flag", "fun-continent", "fun_continent", "Nævn et af verdens syv kontinenter.", U.continent.scope);
whole("dkregion", "Danmark", "fun-dkregion", "fun_dkregion", "Nævn en af Danmarks fem regioner.", U.dkregion.scope);
whole("onedirection", "Musik og underholdning", "fun-onedirection", "fun_onedirection", "Nævn et medlem af One Direction.", U.onedirection.scope);
whole("m31", "Sprog og bogstaver", "fun-m31", "fun_m31", "Nævn en måned med 31 dage.", U.m31.scope);
whole("ring", "Sport", "fun-ring", "fun_ring", "Nævn en af farverne i de olympiske ringe.", U.ring.scope);
whole("pooh", "Film og tv", "fun-pooh", "fun_pooh", "Nævn en figur fra Peter Plys og Hundredemeterskoven.", U.pooh.scope);
whole("starwars", "Film og tv", "fun-starwars", "fun_starwars", "Nævn en af de ni film i Star Wars-hovedsagaen (Episode I–IX).", U.starwars.scope);
whole("weekday", "Sprog og bogstaver", "fun-weekday", "fun_weekday", "Nævn en af ugens syv dage.", U.weekday.scope);
whole("turtle", "Film og tv", "fun-turtle", "fun_turtle", "Nævn en af Ninja Turtles eller deres mester.", U.turtle.scope);
whole("avenger", "Film og tv", "fun-avenger", "fun_avenger", "Nævn en af de seks Avengers fra den første Avengers-film (2012).", U.avenger.scope);
whole("scooby", "Film og tv", "fun-scooby", "fun_scooby", "Nævn et medlem af Scooby-Doo-banden (Mystery Inc.).", U.scooby.scope);
whole("bondactor", "Film og tv", "fun-bondactor", "fun_bondactor", "Nævn en skuespiller, der har spillet James Bond i de officielle film.", U.bondactor.scope);
whole("reindeer", "Hverdag og leg", "fun-reindeer", "fun_reindeer", "Nævn et af julemandens ni rensdyr.", U.reindeer.scope);
whole("bigfive", "Dyr", "fun-bigfive", "fun_bigfive", "Nævn et af safariens »Big Five«-dyr.", U.bigfive.scope);
whole("platonic", "Tal og matematik", "fun-platonic", "fun_platonic", "Nævn et af de fem platoniske legemer.", U.platonic.scope);
whole("sin", "Kultur og litteratur", "fun-sin", "fun_sin", "Nævn en af de syv dødssynder.", U.sin.scope);
whole("apostle", "Kultur og litteratur", "fun-apostle", "fun_apostle", "Nævn en af Jesu tolv apostle.", U.apostle.scope);
whole("ausstate", "Lande og flag", "fun-ausstate", "fun_ausstate", "Nævn en australsk delstat eller et af de to fastlandsterritorier.", U.ausstate.scope);
whole("coin", "Danmark", "fun-coin", "fun_coin", "Nævn en dansk mønt, der er i omløb i dag (værdien).", U.coin.scope);
whole("note", "Danmark", "fun-note", "fun_note", "Nævn en dansk pengeseddel (værdien).", U.note.scope);
whole("ptype", "Spil og popkultur", "fun-ptype", "fun_ptype", "Nævn en af de 18 typer i Pokémon.", U.ptype.scope);
whole("pawpatrol", "Film og tv", "fun-pawpatrol", "fun_pawpatrol", "Nævn Ryder eller en af de seks første hvalpe i Paw Patrol.", U.pawpatrol.scope);
whole("bsb", "Musik og underholdning", "fun-bsb", "fun_bsb", "Nævn et medlem af Backstreet Boys.", U.bsb.scope);
whole("ocean", "Lande og flag", "fun-ocean", "fun_ocean", "Nævn et af de fem verdenshave.", U.ocean.scope);
whole("fabsix", "Film og tv", "fun-fabsix", "fun_fabsix", "Nævn en af Disneys seks klassiske figurer (Mickey og vennerne).", U.fabsix.scope);
whole("peppa", "Film og tv", "fun-peppa", "fun_peppa", "Nævn et medlem af familien Gris fra Gurli Gris (forældre, børn og bedsteforældre).", U.peppa.scope);
whole("olsengang", "Film og tv", "fun-olsengang", "fun_olsengang", "Nævn en af de tre i Olsen-Banden eller en fra Kjelds familie.", U.olsengang.scope);
whole("royalkid", "Danmark", "fun-royalkid", "fun_royalkid", "Nævn kong Frederik, dronning Mary eller et af deres fire børn.", U.royalkid.scope);
// Closed country groups, checked against the full country list.
const addCountrySet = (id, codes, question, scope, level) => {
  const set = new Set(codes.split(' ')), found = countries.filter(c => set.has(c.code)).length;
  if (found !== set.size) throw new Error(`country set ${id}: ${found}/${set.size} codes found`);
  add({ ...C, family: 'country-' + id, id: 'country_set_' + id, question, scope, level, min: 5, filter: e => set.has(e.code) });
};
addCountrySet("g7", "USA JPN DEU GBR FRA ITA CAN", "Nævn et af G7-landene.", "G7: USA, Japan, Tyskland, Storbritannien, Frankrig, Italien og Canada. EU tæller ikke som land.", 2);
addCountrySet("unp5", "USA RUS CHN GBR FRA", "Nævn et af de fem permanente medlemmer af FN’s Sikkerhedsråd.", "De fem med vetoret: USA, Rusland, Kina, Storbritannien og Frankrig.", 2);
addCountrySet("german", "DEU AUT CHE LIE LUX BEL", "Nævn et land, hvor tysk er et officielt sprog på landsplan.", "Tyskland, Østrig, Schweiz, Liechtenstein, Luxembourg og Belgien. Regionale sprog (fx Sydtyrol i Italien) tæller ikke.", 2);
addCountrySet("nordic", "DNK NOR SWE FIN ISL", "Nævn et af de fem nordiske lande.", "Danmark, Norge, Sverige, Finland og Island. Færøerne, Grønland og Åland er ikke selvstændige lande.", 1);
addCountrySet("equator", "ECU COL BRA STP GAB COG COD UGA KEN SOM MDV IDN KIR", "Nævn et land, som ækvator går igennem.", "De 13 lande, hvis land eller farvand ækvator krydser: Ecuador, Colombia, Brasilien, São Tomé og Príncipe, Gabon, Republikken Congo, DR Congo, Uganda, Kenya, Somalia, Maldiverne, Indonesien og Kiribati.", 3);
addCountrySet("danube", "DEU AUT SVK HUN HRV SRB ROU BGR MDA UKR", "Nævn et land, som floden Donau løber igennem eller langs.", "De ti lande ved Donau: Tyskland, Østrig, Slovakiet, Ungarn, Kroatien, Serbien, Rumænien, Bulgarien, Moldova og Ukraine.", 3);
addCountrySet("baltic", "DNK SWE FIN RUS EST LVA LTU POL DEU", "Nævn et land med kyst til Østersøen.", "De ni lande med kyst til Østersøen (inkl. Den Botniske og Finske Bugt). Kattegat og Øresund regnes med til Østersøen.", 2);
addCountrySet("med", "ESP FRA MCO ITA SVN HRV BIH MNE ALB GRC TUR SYR LBN ISR PSE EGY LBY TUN DZA MAR MLT CYP", "Nævn et land med kyst til Middelhavet.", "De 22 lande med kyst til Middelhavet, inkl. Adriaterhavet og Det Ægæiske Hav (Palæstina via Gaza). Kyst til Sortehavet eller Atlanterhavet alene tæller ikke.", 2);
addCountrySet("spanish", "ESP MEX COL ARG PER VEN CHL ECU GTM CUB BOL DOM HND PRY SLV NIC CRI PAN URY GNQ", "Nævn et land, hvor spansk er officielt sprog.", "De 20 lande med spansk som officielt sprog. Puerto Rico er ikke et selvstændigt land; i USA og Andorra er spansk ikke officielt på landsplan.", 2);
addCountrySet("portuguese", "PRT BRA AGO MOZ CPV GNB STP TLS GNQ", "Nævn et land, hvor portugisisk er officielt sprog.", "De ni lande med portugisisk som officielt sprog: Portugal, Brasilien, Angola, Mozambique, Kap Verde, Guinea-Bissau, São Tomé og Príncipe, Østtimor og Ækvatorialguinea. Macao er ikke et land.", 3);
addCountrySet("euro", "AUT BEL HRV CYP EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD PRT SVK SVN ESP BGR", "Nævn et EU-land, der har euro som valuta.", "Eurozonen i 2026: de 21 EU-lande med euro (Bulgarien fra 2026). Lande uden for EU, der bruger euro (fx Monaco og Montenegro), tæller ikke.", 2);
addCountrySet("brics", "BRA RUS IND CHN ZAF", "Nævn et af de fem oprindelige BRICS-lande.", "B-R-I-C-S: Brasilien, Rusland, Indien, Kina og Sydafrika. Senere medlemmer tæller ikke.", 2);
whole("taste", "Mad og drikke", "fun-taste", "fun_taste", "Nævn en af de fem grundsmage.", U.taste.scope);
whole("solfege", "Musik og underholdning", "fun-solfege", "fun_solfege", "Nævn en af tonerne i do-re-mi-skalaen.", U.solfege.scope);
whole('matador', 'Hverdag og leg', 'matador', 'matador_streets', 'Nævn en gade eller plads fra brætspillet Matador.', 'De 22 gader og pladser på den klassiske danske Matador-plade. Rederier, bryggerier og felter som »Start« tæller ikke.');
whole('usstate', 'Lande og flag', 'usstate', 'usstate_all', 'Nævn en amerikansk delstat.', U.usstate.scope);
whole('uscapital', 'Lande og flag', 'uscapital', 'uscapital_all', 'Nævn en hovedstad i en amerikansk delstat.', U.uscapital.scope);
whole('pixar', 'Film og tv', 'pixar', 'pixar_films', 'Nævn en Pixar-film.', 'Pixars spillefilm fra Toy Story (1995) til og med Toy Story 5 (2026). Kortfilm og Flyvemaskiner-filmene tæller ikke. Dansk eller engelsk titel.');
whole('disney', 'Film og tv', 'disney', 'disney_films', 'Nævn en Disney-tegnefilm fra Walt Disney Animation Studios.', U.disney.scope);
whole('princess', 'Film og tv', 'princess', 'disney_princesses', 'Nævn en officiel Disney-prinsesse.', 'Disney Princess-figurerne i 2026: de 13 officielle. Elsa og Anna fra Frost er ikke en del af den officielle Disney Princess-række.');
whole('olympic', 'Sport', 'olympics', 'olympic_cities', 'Nævn en by, der har været vært for sommer-OL.', U.olympic.scope);
whole('winterol', 'Sport', 'olympics-winter', 'winter_olympic_cities', 'Nævn en by, der har været vært for vinter-OL.', U.winterol.scope);
whole('f1', 'Sport', 'f1', 'f1_champions', 'Nævn en verdensmester i Formel 1.', 'Kørermestre 1950–2025. Efternavn er nok, hvis det er entydigt (Hill og Rosberg kræver fornavn).');
whole('cl', 'Sport', 'cl', 'cl_winners', 'Nævn en klub, der har vundet Mesterholdenes Europa Cup eller Champions League.', U.cl.scope);
whole('chess', 'Sport', 'chess', 'chess_champions', 'Nævn en verdensmester i skak.', 'Ubestridte og FIDE-/klassiske verdensmestre for herrer fra Steinitz (1886) til Gukesh (2024). Efternavn er nok.');
whole('natoalpha', 'Sprog og bogstaver', 'nato-alpha', 'nato_alphabet', 'Nævn et ord fra NATO’s stavealfabet.', U.natoalpha.scope);
whole('greek', 'Sprog og bogstaver', 'greek', 'greek_letters', 'Nævn et bogstav i det græske alfabet.', U.greek.scope);
whole('greekgods', 'Mytologi', 'gods', 'greek_gods', 'Nævn en af de olympiske guder i græsk mytologi.', 'De tolv olympiske guder plus Hestia og Dionysos (som skiftes om den tolvte plads). Hades bor i underverdenen og tæller ikke.');
whole('norse', 'Mytologi', 'norse', 'norse_gods', 'Nævn en gud eller gudinde fra nordisk mytologi.', U.norse.scope);
whole('solar', 'Videnskab og rummet', 'solar', 'planets_dwarfs', 'Nævn en planet eller dværgplanet i vores solsystem.', 'De 8 planeter og de 5 dværgplaneter, som IAU anerkender (Pluto, Ceres, Eris, Haumea og Makemake). Måner og Solen tæller ikke.');
whole('zodiac', 'Hverdag og leg', 'zodiac', 'zodiac_all', 'Nævn et stjernetegn.', U.zodiac.scope);
whole('peak', 'Lande og flag', 'peak', 'eight_thousanders', 'Nævn et af verdens 14 bjerge over 8.000 meter.', 'De 14 »8000’ere« i Himalaya og Karakoram. Mont Blanc, Kilimanjaro og andre lavere bjerge tæller ikke.');
whole('lotr', 'Film og tv', 'lotr', 'lotr_fellowship', 'Nævn et medlem af Ringens Broderskab i Ringenes Herre.', 'De ni, der drager ud fra Kløvedal. Bilbo, Gollum og Arwen er ikke med. Dansk eller engelsk navn.');
whole('dwarf', 'Film og tv', 'dwarf', 'seven_dwarfs', 'Nævn en af de syv små dværge fra Disneys Snehvide.', 'Dværgenes danske navne fra Disney-filmen (engelske navne tæller også, fx Grumpy = Gnavpot).');
whole('band', 'Musik og underholdning', 'band', 'band_members', 'Nævn et medlem af The Beatles, ABBA, Spice Girls eller Queen.', 'Alle, der har været fast medlem (også Pete Best og Stuart Sutcliffe fra The Beatles). Kunstnernavne som Posh Spice tæller.');
whole('bundesland', 'Lande og flag', 'bundesland', 'german_states', 'Nævn en tysk delstat.', U.bundesland.scope);
whole('province', 'Lande og flag', 'province', 'canada_provinces', 'Nævn en canadisk provins eller et canadisk territorium.', 'Canadas 10 provinser og 3 territorier. Byer som Toronto tæller ikke.');
whole('italyregion', 'Lande og flag', 'italyregion', 'italian_regions', 'Nævn en italiensk region.', U.italyregion.scope);
whole('bond', 'Film og tv', 'bond', 'bond_films', 'Nævn en James Bond-film.', U.bond.scope);
whole('romangods', 'Mytologi', 'romangods', 'roman_gods', 'Nævn en romersk gud, der svarer til en af de græske olympiske guder.', 'De romerske navne på de olympiske guder (fx Jupiter = Zeus, Venus = Afrodite). Pluto (Hades) og Saturn er ikke med.');
whole('letter', 'Sprog og bogstaver', 'vowel', 'danish_vowels', 'Nævn en vokal i det danske alfabet.', 'De 9 danske vokaler: a, e, i, o, u, y, æ, ø og å.', { min: 9 });
whole('si', 'Videnskab og rummet', 'si', 'si_units', 'Nævn en af de 7 SI-grundenheder.', 'De syv grundenheder i SI-systemet. Afledte enheder som watt, volt og liter tæller ikke. Navn eller symbol.');
whole('holiday', 'Hverdag og leg', 'holiday', 'dk_holidays', 'Nævn en officiel dansk helligdag (2026).', 'De 10 officielle helligdage i 2026. Store bededag er afskaffet. Juleaften, nytårsaften og grundlovsdag er ikke helligdage.');
whole('yatzy', 'Hverdag og leg', 'yatzy', 'yatzy_boxes', 'Nævn et felt på en dansk Yatzy-blok.', 'De 15 kombinationsfelter på den klassiske danske Yatzy-blok (enere til seksere og et par til Yatzy). Bonus og sum tæller ikke.');
add({ u: 'band', category: 'Musik og underholdning', family: 'band', id: 'band_queen_beatles', question: 'Nævn et medlem af Queen eller The Beatles.', scope: 'Alle faste medlemmer, også Pete Best og Stuart Sutcliffe.', filter: e => e.tags.has('beatles') || e.tags.has('queen') });
add({ u: 'band', category: 'Musik og underholdning', family: 'band', id: 'band_abba_spice_queen', question: 'Nævn et medlem af ABBA, Spice Girls eller Queen.', scope: 'De faste medlemmer. Kunstnernavne som Posh Spice tæller.', filter: e => e.tags.has('abba') || e.tags.has('spice') || e.tags.has('queen') });
add({ u: 'pm', category: 'Historie', family: 'pm-party', id: 'pm_social_democrats', question: 'Nævn en socialdemokratisk statsminister.', scope: 'Statsministre fra Socialdemokratiet: fra Thorvald Stauning til Mette Frederiksen. Efternavn er nok, hvis det er entydigt.', filter: e => ['Thorvald Stauning', 'Vilhelm Buhl', 'Hans Hedtoft', 'Hans Christian Svane Hansen', 'Viggo Kampmann', 'Jens Otto Krag', 'Anker Jørgensen', 'Poul Nyrup Rasmussen', 'Helle Thorning-Schmidt', 'Mette Frederiksen'].includes(e.text), min: 10, shift: 0.5 });
const PRES_AFTER_1945 = ['Harry S. Truman', 'Dwight D. Eisenhower', 'John F. Kennedy', 'Lyndon B. Johnson', 'Richard M. Nixon', 'Gerald R. Ford', 'James Earl “Jimmy” Carter', 'Ronald Reagan', 'George H.W. Bush', 'William J. Clinton', 'George W. Bush', 'Barack Obama', 'Donald J. Trump', 'Joseph R. Biden Jr.'];
const PRES_1900_1945 = ['Theodore Roosevelt', 'William H. Taft', 'Woodrow Wilson', 'Warren G. Harding', 'Calvin Coolidge', 'Herbert Hoover', 'Franklin D. Roosevelt'];
add({ u: 'uspres', category: 'Historie', family: 'uspres-era', id: 'uspres_after_1945', question: 'Nævn en amerikansk præsident, der tiltrådte efter 2. verdenskrig (1945 eller senere).', scope: 'Fra Harry S. Truman (1945) til i dag. Bush og Johnson kræver fornavn.', filter: e => PRES_AFTER_1945.includes(e.text), min: 14 });
add({ u: 'uspres', category: 'Historie', family: 'uspres-era', id: 'uspres_1800s', question: 'Nævn en amerikansk præsident, der tiltrådte før år 1900.', scope: 'Fra George Washington (1789) til William McKinley (1897). Adams og Harrison kræver fornavn.', filter: e => !PRES_AFTER_1945.includes(e.text) && !PRES_1900_1945.includes(e.text), min: 20 });
add({ u: 'uspres', category: 'Historie', family: 'uspres-era', id: 'uspres_1900_1945', question: 'Nævn en amerikansk præsident, der tiltrådte mellem 1900 og 1944.', scope: 'Fra Theodore Roosevelt (1901) til Franklin D. Roosevelt (1933). Roosevelt kræver fornavn.', filter: e => PRES_1900_1945.includes(e.text), min: 7 });
add({ u: 'band', category: 'Musik og underholdning', family: 'band', id: 'band_beatles_abba', question: 'Nævn et medlem af The Beatles eller ABBA.', scope: 'Alle faste medlemmer, også Pete Best og Stuart Sutcliffe.', filter: e => e.tags.has('beatles') || e.tags.has('abba'), min: 8 });
// Closed party questions with hand-set estimates (lists6.mjs).
for (const p of PARTY) {
  U[p.key] = { items: p.items.map(e => ({ ...item(e), decoy: e.tags.includes('decoy') })), category: p.category, level: p.level, min: 5 };
  add({ u: p.key, category: p.category, family: 'party-' + p.key, id: 'fun_' + p.key, question: p.question, scope: p.scope, filter: e => !e.decoy });
}
// Elements.
const E = { u: 'element', category: 'Videnskab og rummet' };
const ES = U.element.scope;
add({ ...E, family: 'element-symbol', id: 'element_one_letter', question: 'Nævn et grundstof, hvis kemiske symbol kun er ét bogstav.', scope: 'Fx H for brint og O for ilt. Der er 14 af dem.', filter: tag('one_letter') });
add({ ...E, family: 'element-table', id: 'element_first20', question: 'Nævn et af de første 20 grundstoffer i det periodiske system.', scope: 'Atomnummer 1 (brint) til 20 (calcium).', filter: e => e.z >= 1 && e.z <= 20, shift: 0.5 });
add({ ...E, family: 'element-table', id: 'element_first10', question: 'Nævn et af de første 10 grundstoffer i det periodiske system.', scope: 'Atomnummer 1 (brint) til 10 (neon).', filter: e => e.z >= 1 && e.z <= 10, shift: 0.5 });
add({ ...E, family: 'element-group', id: 'element_noble', question: 'Nævn en ædelgas.', scope: 'Gruppe 18 i det periodiske system: helium, neon, argon, krypton, xenon, radon og oganesson.', filter: e => [2, 10, 18, 36, 54, 86, 118].includes(e.z), min: 7, boost: { neon: 9, helium: 9, argon: 7, krypton: 6, xenon: 5, radon: 5, oganesson: 1 } });
add({ ...E, family: 'element-group', id: 'element_alkali_halogen', question: 'Nævn et alkalimetal eller et halogen.', scope: 'Alkalimetaller (gruppe 1 uden brint): lithium, natrium, kalium, rubidium, cæsium, francium. Halogener (gruppe 17): fluor, chlor, brom, jod, astat, tennessin.', filter: e => [3, 11, 19, 37, 55, 87, 9, 17, 35, 53, 85, 117].includes(e.z), shift: 0.5 });
add({ ...E, family: 'element-person', id: 'element_person', question: 'Nævn et grundstof opkaldt efter en person.', scope: 'Grundstoffer, hvis navn kommer af en persons navn (fx bohrium efter Niels Bohr). Samarium og gadolinium tæller (opkaldt via mineraler efter Samarskij og Gadolin).', filter: e => ['curium', 'einsteinium', 'fermium', 'mendelevium', 'nobelium', 'lawrencium', 'rutherfordium', 'seaborgium', 'bohrium', 'meitnerium', 'roentgenium', 'copernicium', 'oganesson', 'samarium', 'gadolinium'].includes(e.text), min: 12, boost: { einsteinium: 7, nobelium: 6, bohrium: 6, curium: 5, mendelevium: 4, copernicium: 4, fermium: 3, rutherfordium: 3, roentgenium: 2, meitnerium: 2, lawrencium: 2, seaborgium: 1, oganesson: 1, samarium: 1, gadolinium: 1 } });
add({ ...E, family: 'element-symbol', id: 'element_symbol_mismatch', question: 'Nævn et grundstof, hvis kemiske symbol IKKE starter med samme bogstav som det danske navn.', scope: 'Fx Fe for jern og O for ilt. ' + ES, filter: e => e.symbol && e.symbol[0].toLowerCase() !== letters(e.text)[0], shift: 1 });
for (const ch of 'ABCNPST') add({ ...E, family: 'element-symbol', id: 'element_symbol_' + ch.toLowerCase(), question: `Nævn et grundstof, hvis kemiske symbol starter med ${ch}.`, scope: 'Det kemiske symbol (fx Cu for kobber) skal starte med bogstavet. Svar med grundstoffets navn eller symbol.', filter: e => e.symbol?.[0] === ch, slice: true });
// Pokémon types.
const PTYPE = { Water: 'vand', Fire: 'ild', Grass: 'græs', Electric: 'elektrisk', Psychic: 'psykisk', Poison: 'gift', Normal: 'normal', Flying: 'flyvende', Ground: 'jord', Rock: 'sten', Bug: 'insekt', Fighting: 'kamp', Ghost: 'spøgelse', Ice: 'is', Dragon: 'drage', Fairy: 'fe', Steel: 'stål', Dark: 'mørke' };
for (const t of Object.keys(pkTypes)) add({ u: 'pokemon', category: 'Spil og popkultur', family: 'pokemon-type', id: 'pokemon_gen1_' + t.toLowerCase(), question: `Nævn en Pokémon fra de første 151 med typen ${PTYPE[t] || t} (${t}).`, scope: U.pokemon.scope, filter: tag(t), slice: true, shift: 0.5 });
add({ u: 'pokemon', category: 'Spil og popkultur', family: 'pokemon', id: 'pokemon_gen1', question: 'Nævn en af de første 151 Pokémon.', scope: U.pokemon.scope, filter: () => true });
// Numbers (fully computable, so always complete).
const N = { u: 'number', category: 'Tal og matematik', family: 'number' };
const isPrime = n => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every(d => n % d);
const tiers = map => e => map[e.n] ?? 2;
const NUM_SCOPE = 'Svar med cifre eller som dansk talord.';
add({ ...N, family: 'number-prime', id: 'number_primes_100', question: 'Nævn et primtal under 100.', scope: 'Primtal er kun delelige med 1 og sig selv. 1 er ikke et primtal. ' + NUM_SCOPE, filter: e => e.n < 100 && isPrime(e.n), tierOf: e => e.n < 10 ? 9 : e.n < 20 ? 7 : e.n < 40 ? 4.5 : e.n === 97 ? 3.5 : e.n < 60 ? 3 : 2 });
add({ ...N, family: 'number-square', id: 'number_squares_400', question: 'Nævn et kvadrattal fra 1 til 400.', scope: 'Et kvadrattal er et heltal ganget med sig selv (fx 9 = 3 × 3). ' + NUM_SCOPE, filter: e => e.n <= 400 && Number.isInteger(Math.sqrt(e.n)), tierOf: tiers({ 1: 6, 4: 8, 9: 8, 16: 8, 25: 8, 36: 7, 49: 7, 64: 7, 81: 6.5, 100: 8, 121: 4, 144: 5, 169: 3, 196: 2.5, 225: 3, 256: 3, 289: 2, 324: 2, 361: 2, 400: 4 }) });
add({ ...N, family: 'number-table', id: 'number_7_table', question: 'Nævn et tal fra 1 til 100 i 7-tabellen.', scope: 'Tal, der går op i 7 (7, 14, 21 …). ' + NUM_SCOPE, filter: e => e.n <= 100 && e.n % 7 === 0, tierOf: tiers({ 7: 9, 14: 8, 21: 8, 28: 7, 35: 7, 42: 7, 49: 6, 56: 5, 63: 5, 70: 6, 77: 5, 84: 3, 91: 2.5, 98: 2.5 }) });
add({ ...N, family: 'number-table', id: 'number_13_table', question: 'Nævn et tal fra 1 til 100 i 13-tabellen.', scope: 'Tal, der er deleligt med 13. ' + NUM_SCOPE, filter: e => e.n <= 100 && e.n % 13 === 0, tierOf: tiers({ 13: 8, 26: 7, 39: 6, 52: 5, 65: 4, 78: 3, 91: 2 }) });
add({ ...N, family: 'number-fib', id: 'number_fibonacci', question: 'Nævn et Fibonacci-tal under 1000.', scope: 'Fibonacci-følgen: 1, 1, 2, 3, 5, 8 … hvor hvert tal er summen af de to foregående. ' + NUM_SCOPE, filter: e => [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987].includes(e.n), tierOf: tiers({ 1: 8, 2: 7, 3: 7, 5: 7, 8: 6.5, 13: 6, 21: 5, 34: 4, 55: 4, 89: 3, 144: 3, 233: 2, 377: 1.5, 610: 1.5, 987: 1.5 }) });
add({ ...N, family: 'number-power', id: 'number_powers_2', question: 'Nævn en potens af 2 fra 1 til 5000.', scope: 'Tallene 1, 2, 4, 8, 16 … (2 ganget med sig selv). 1 = 2⁰ tæller. ' + NUM_SCOPE, filter: e => (e.n & (e.n - 1)) === 0, tierOf: tiers({ 1: 4, 2: 8, 4: 8, 8: 8, 16: 8, 32: 7, 64: 7, 128: 6, 256: 6, 512: 5, 1024: 5, 2048: 3, 4096: 2.5 }) });
add({ ...N, family: 'number-divisor', id: 'number_divisors_360', question: 'Nævn et tal, der går op i 360.', scope: '360 skal kunne deles med tallet uden rest (1 og 360 tæller). ' + NUM_SCOPE, filter: e => e.n <= 360 && 360 % e.n === 0, tierOf: tiers({ 1: 5, 2: 8, 3: 7, 4: 7, 5: 7, 6: 7, 8: 6, 9: 6, 10: 8, 12: 6, 15: 5, 18: 4, 20: 5, 24: 3, 30: 5, 36: 4, 40: 4, 45: 4, 60: 5, 72: 2.5, 90: 6, 120: 4, 180: 6, 360: 6 }) });
add({ ...N, family: 'number-cube', id: 'number_cubes', question: 'Nævn et kubiktal fra 1 til 1000.', scope: 'Et kubiktal er et heltal ganget med sig selv tre gange (fx 27 = 3 × 3 × 3). ' + NUM_SCOPE, filter: e => e.n <= 1000 && Number.isInteger(Math.round(Math.cbrt(e.n))) && Math.round(Math.cbrt(e.n)) ** 3 === e.n, tierOf: tiers({ 1: 5, 8: 8, 27: 7, 64: 6, 125: 5, 216: 3, 343: 2.5, 512: 3, 729: 2, 1000: 6 }) });
add({ ...N, family: 'number-triangle', id: 'number_triangular', question: 'Nævn et trekanttal fra 1 til 100.', scope: 'Trekanttal: 1, 3, 6, 10, 15 … (1+2+3+…). ' + NUM_SCOPE, filter: e => e.n <= 100 && Number.isInteger((Math.sqrt(8 * e.n + 1) - 1) / 2), tierOf: tiers({ 1: 5, 3: 6, 6: 7, 10: 7, 15: 5, 21: 4, 28: 3, 36: 3, 45: 2.5, 55: 3, 66: 2, 78: 2, 91: 2 }) });
add({ ...N, family: 'number-digitsum', id: 'number_digitsum_10', question: 'Nævn et tal fra 1 til 100, hvis tværsum er 10.', scope: 'Tværsum = cifrene lagt sammen (fx 37 → 3 + 7 = 10). ' + NUM_SCOPE, filter: e => e.n <= 100 && String(e.n).split('').reduce((s, d) => s + +d, 0) === 10, tierOf: tiers({ 19: 7, 28: 5, 37: 5, 46: 4, 55: 6, 64: 4, 73: 3, 82: 2.5, 91: 4 }) });

// Everyday universes: the whole list plus clean sub-groups.
const TAGQ = {
  fruit: { citrus: 'en citrusfrugt', bær: 'et bær' },
  veg: { rod: 'en rodfrugt (en grøntsag, der vokser under jorden)', kål: 'en kålsort', bælg: 'en bælgfrugt (bønner, ærter, linser)', løg: 'en slags løg', salat: 'en salattype' },
  colour: { blå: 'en blå nuance', rød: 'en rød nuance', grøn: 'en grøn nuance', metal: 'en metallisk farve' },
  body: { ansigt: 'en del af ansigtet eller munden', indre: 'et organ eller en del inde i kroppen', knogle: 'en knogle', ydre: 'en del af kroppen, man kan se udefra' },
  clothes: { fod: 'en slags fodtøj', hoved: 'noget, man har på hovedet', overdel: 'et stykke tøj til overkroppen', underdel: 'et stykke tøj til underkroppen', yder: 'en slags overtøj (jakker og frakker)', bade: 'noget badetøj' },
  sport: { bold: 'en boldsport', vand: 'en vandsport', kamp: 'en kampsport', ketsjer: 'en ketsjersport', motor: 'en motorsport', sne: 'en sportsgren, der dyrkes på sne', is: 'en sportsgren, der dyrkes på is' },
  instrument: { strenge: 'et strengeinstrument', blæse: 'et blæseinstrument', slag: 'et slagtøjsinstrument', tangent: 'et instrument med tangenter' },
  vehicle: { vand: 'noget, der sejler', luft: 'noget, der flyver', skinner: 'noget, der kører på skinner', land: 'et køretøj, der kører på land' },
  tree: { nål: 'et nåletræ', løv: 'et løvtræ', frugt: 'et frugttræ' },
  flower: { forår: 'en forårsblomst', vild: 'en vild blomst, der gror i den danske natur' },
  spice: { urt: 'en krydderurt', krydderi: 'et krydderi (fx tørret og malet)' },
  car: { europa: 'et europæisk bilmærke', asien: 'et asiatisk bilmærke', usa: 'et amerikansk bilmærke' },
  dino: { kød: 'en kødædende dinosaur', plante: 'en planteædende dinosaur' },
  lang: { europa: 'et sprog, der hører hjemme i Europa', asien: 'et sprog, der hører hjemme i Asien', afrika: 'et sprog, der hører hjemme i Afrika' },
  shape: { flad: 'en flad (todimensionel) figur', rum: 'en rumlig (tredimensionel) figur' }
};
Object.assign(TAGQ, { tool: { have: 'et haveredskab', el: 'et stykke elværktøj', måle: 'et måleredskab' }, furniture: { sidde: 'noget, man kan sidde på', sove: 'noget, man kan sove eller ligge i', opbevaring: 'et møbel til opbevaring' }, kitchen: { bestik: 'en slags bestik eller kniv', service: 'en slags service (noget, man spiser eller drikker af)', maskine: 'en køkkenmaskine eller et hvidevareapparat', bage: 'noget, man bruger til at bage med', koge: 'en gryde eller pande' } });
// Open-ended groups (»noget, man har på hovedet«) can never have a complete list, so right answers would be refused: not asked.
for (const [u, tags] of Object.entries({ veg: ['bælg'], colour: ['blå', 'rød', 'grøn', 'metal'], clothes: ['fod', 'hoved', 'overdel', 'underdel', 'yder', 'bade'], sport: ['motor'], vehicle: ['land', 'luft'], flower: ['forår', 'vild'], tool: ['have', 'el', 'måle'], furniture: ['sidde', 'sove', 'opbevaring'], kitchen: ['bestik', 'service', 'maskine', 'bage', 'koge'] })) for (const t of tags) delete TAGQ[u][t];
for (const key of ['tool', 'furniture', 'kitchen', 'fruit', 'veg', 'colour', 'body', 'clothes', 'sport', 'instrument', 'vehicle', 'tree', 'flower', 'spice', 'job', 'dog', 'car', 'dino', 'lang', 'shape', 'dkisland', 'andersen']) {
  const u = U[key];
  add({ u: key, category: u.category, family: key + '-all', id: key + '_all', question: `Nævn ${u.noun}.`, scope: u.scope, filter: () => true, cons: 0 });
  for (const [t, noun] of Object.entries(TAGQ[key] || {})) add({ u: key, category: u.category, family: key + '-group', id: key + '_' + slug(t), question: `Nævn ${noun}.`, scope: u.scope, filter: tag(t), min: 5, shift: 0.5, cons: 0.5 });
}

// ---------- generated slices (letters, lengths, endings, combos) ----------
const nameNoun = u => u.nameWord ? `hvis ${u.nameWord}` : 'hvis navn';
function slicesFor(key, uni, base = null) {
  const items = uni.items.filter(e => !e.decoy && (!base || base.filter(e)));
  const noun = base ? base.noun : uni.noun, scope = (base ? base.scope : uni.scope) + ' ' + NAME_SCOPE, fam = key + (base ? '-' + base.key : ''), idp = key + (base ? '_' + base.key : '');
  const out = [], U0 = items.length, maxN = Math.min(70, Math.max(uni.min, Math.floor(U0 * 0.5)));
  const push = (id, family, question, filter, kind) => out.push({ u: key, category: base?.category || uni.category, family, id: idp + '_' + id, question, scope, filter: base ? and(base.filter, filter) : filter, nameBased: true, kind, slice: true, shift: base?.shift, tierOf: base?.tierOf });
  const count = f => items.filter(f).length, ok = (f, lo = uni.min, hi = maxN) => { const n = count(f); return n >= lo && n <= hi; };
  const hn = nameNoun(uni);
  function combos() {
    const nw2 = uni.nameWord ? uni.nameWord + 'et' : 'navnet';
    for (const a of ALPHABET) {
      const sa = startsWith(a), na = count(sa); if (na < uni.min * 2) continue;
      for (const b of ALPHABET) { const f = oneName(l => l.startsWith(a) && l.endsWith(b)); if (ok(f)) push(`start_${a}_end_${b}`, fam + ':startend', `Nævn ${noun}, ${hn} starter med ${UP(a)} og ender på ${UP(b)}.`, f, 'combo'); }
      for (const b of ALPHABET) if (b !== a) { const f = oneName(l => l.startsWith(a) && l.slice(1).includes(b)); const n = count(f); if (ok(f) && n <= na - 3) push(`start_${a}_has_${b}`, fam + ':starthas', `Nævn ${noun}, ${hn} starter med ${UP(a)} og også har bogstavet ${UP(b)} i sig.`, f, 'combo'); }
      for (let k = 3; k <= 14; k++) { const f = oneName(l => l.startsWith(a) && l.length <= k), n = count(f); if (n >= uni.min && n >= na * 0.35 && n <= na * 0.65) { push(`start_${a}_max_${k}`, fam + ':startlen', `Nævn ${noun}, ${hn} starter med ${UP(a)} og har højst ${k} bogstaver.`, f, 'combo'); const g = oneName(l => l.startsWith(a) && l.length >= k + 1); if (ok(g)) push(`start_${a}_min_${k + 1}`, fam + ':startlen', `Nævn ${noun}, ${hn} starter med ${UP(a)} og har mindst ${k + 1} bogstaver.`, g, 'combo'); break; } }
    }
    if (U0 >= 100) for (const a of ALPHABET) { const ea = endsWith(a), na = count(ea); if (na < uni.min * 2) continue;
      for (const b of 'aeioursntlkgdm') if (b !== a) { const f = oneName(l => l.endsWith(a) && l.slice(0, -1).includes(b)); const n = count(f); if (ok(f) && n <= na - 3) push(`end_${a}_has_${b}`, fam + ':endhas', `Nævn ${noun}, ${hn} ender på ${UP(a)} og har bogstavet ${UP(b)} et sted i sig.`, f, 'combo'); } }
    for (const a of ALPHABET) for (const b of ALPHABET) if (b > a) { const sa = startsWith(a), sb = startsWith(b), na = count(sa), nb = count(sb), f = e => sa(e) || sb(e);
      if (na >= 2 && nb >= 2 && Math.min(na, nb) < uni.min && ok(f)) push(`start_${a}_or_${b}`, fam + ':startor', `Nævn ${noun}, ${hn} starter med ${UP(a)} eller ${UP(b)}.`, f, 'start'); }
    void nw2;
  }
  function posSlices() {
    for (const ch of ALPHABET) { const f = e => anyName(e, (n, l) => l[1] === ch); if (ok(f)) push('second_' + ch, fam + ':pos', `Nævn ${noun}, ${hn} har ${UP(ch)} som andet bogstav.`, f, 'pos'); }
    for (const ch of ALPHABET) { const f = e => anyName(e, (n, l) => l.length > 2 && l.at(-2) === ch); if (ok(f)) push('penult_' + ch, fam + ':pos', `Nævn ${noun}, ${hn} har ${UP(ch)} som næstsidste bogstav.`, f, 'pos'); }
    for (const ch of 'aeiourstnl') if (ok(lacks(ch), uni.min, Math.min(70, Math.floor(U0 * 0.6)))) push('lacks_' + ch, fam + ':lacks', `Nævn ${noun} UDEN bogstavet ${UP(ch)} i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lacks(ch), 'lacks');
  }
  // Two-letter openings (»Sk-«, »Br-«): easy and plentiful in big lists.
  const pre = {}; for (const e of items) for (const n of e.names) { const l = letters(n); if (l.length > 3) pre[l.slice(0, 2)] = 1; }
  for (const p of Object.keys(pre)) { const f = e => anyName(e, (n, l) => l.startsWith(p) && l !== p); if (ok(f) && count(f) < count(startsWith(p[0]))) push('pre_' + p, fam + ':pre', `Nævn ${noun}, ${hn} starter med »${UP(p[0])}${p[1]}«.`, f, 'start'); }
  for (const ch of ALPHABET) if (ok(startsWith(ch))) push('start_' + ch, fam + ':start', `Nævn ${noun}, ${hn} starter med ${UP(ch)}.`, startsWith(ch), 'start');
  if (base) { // combos: letters, endings and lengths inside the subset
    for (const ch of ALPHABET) if (ok(endsWith(ch))) push('end_' + ch, fam + ':end', `Nævn ${noun}, ${hn} ender på ${UP(ch)}.`, endsWith(ch), 'end');
    if (U0 >= 25) for (const ch of ALPHABET) if (ok(contains(ch), uni.min, Math.floor(U0 * 0.45))) push('contains_' + ch, fam + ':contains', `Nævn ${noun} med bogstavet ${UP(ch)} et sted i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, contains(ch), 'contains');
    for (let k = 3; k <= 14; k++) if (ok(lengthIs(k))) push('len_' + k, fam + ':len', `Nævn ${noun} med præcis ${k} bogstaver i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lengthIs(k), 'len');
    if (U0 >= 40) { posSlices(); }
    if (U0 >= 50) combos();
    return out;
  }
  for (const ch of ALPHABET) if (ok(endsWith(ch))) push('end_' + ch, fam + ':end', `Nævn ${noun}, ${hn} ender på ${UP(ch)}.`, endsWith(ch), 'end');
  const sufCount = {};
  for (const e of items) for (const n of e.names) { const l = letters(n); for (let k = 2; k <= 5; k++) if (l.length > k + 1) sufCount[l.slice(-k)] = (sufCount[l.slice(-k)] || 0) + 1; }
  for (const suf of Object.keys(sufCount).filter(s => s.length >= 3 || /[^aeiouyæøå]/.test(s))) if (ok(and(endsWith(suf), e => anyName(e, (n, l) => l !== suf)), uni.min, 40)) push('suffix_' + suf, fam + ':suffix', `Nævn ${noun}, ${hn} ender på »-${suf}«.`, and(endsWith(suf), e => anyName(e, (n, l) => l !== suf)), 'end');
  for (const ch of ALPHABET) if (ok(contains(ch), uni.min, Math.min(maxN, Math.floor(U0 * 0.45)))) push('contains_' + ch, fam + ':contains', `Nævn ${noun} med bogstavet ${UP(ch)} et sted i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, contains(ch), 'contains');
  for (const ch of 'aeiou') if (ok(lacks(ch), uni.min, Math.min(70, Math.floor(U0 * 0.6)))) push('lacks_' + ch, fam + ':lacks', `Nævn ${noun} UDEN bogstavet ${UP(ch)} i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lacks(ch), 'lacks');
  for (let k = 2; k <= 16; k++) {
    if (ok(lengthIs(k))) push('len_' + k, fam + ':len', `Nævn ${noun} med præcis ${k} bogstaver i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lengthIs(k), 'len');
    if (ok(lengthAtMost(k), uni.min, 25) && !ok(lengthAtMost(k - 1), uni.min, 25)) push('max_' + k, fam + ':len', `Nævn ${noun} med højst ${k} bogstaver i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lengthAtMost(k), 'len');
    if (ok(lengthAtLeast(k), uni.min, 25) && !ok(lengthAtLeast(k + 1), uni.min, 25)) push('min_' + k, fam + ':len', `Nævn ${noun} med mindst ${k} bogstaver i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, lengthAtLeast(k), 'len');
  }
  const nw = uni.nameWord ? uni.nameWord + 'et' : 'navnet';
  for (const ch of ALPHABET) { const f = e => anyName(e, (n, l) => l[1] === ch); if (ok(f)) push('second_' + ch, fam + ':pos', `Nævn ${noun}, ${hn} har ${UP(ch)} som andet bogstav.`, f, 'pos'); }
  for (const ch of ALPHABET) { const f = e => anyName(e, (n, l) => l[2] === ch); if (ok(f)) push('third_' + ch, fam + ':pos', `Nævn ${noun}, ${hn} har ${UP(ch)} som tredje bogstav.`, f, 'pos'); }
  for (const ch of ALPHABET) { const f = e => anyName(e, (n, l) => l.length > 2 && l.at(-2) === ch); if (ok(f)) push('penult_' + ch, fam + ':pos', `Nævn ${noun}, ${hn} har ${UP(ch)} som næstsidste bogstav.`, f, 'pos'); }
  for (const ch of 'rnstlkdgm') if (ok(lacks(ch), uni.min, Math.min(70, Math.floor(U0 * 0.6)))) push('lacks_' + ch, fam + ':lacks', `Nævn ${noun} UDEN bogstavet ${UP(ch)} i ${nw}.`, lacks(ch), 'lacks');
  const PAIRL = [...'aeiouyærnstlkdgmbp'];
  for (let i = 0; i < PAIRL.length; i++) for (let j = i + 1; j < PAIRL.length; j++) { const a = PAIRL[i], b = PAIRL[j], f = oneName(l => l.includes(a) && l.includes(b)); if (ok(f, uni.min, Math.min(maxN, Math.floor(U0 * 0.3)))) push(`both_${a}_${b}`, fam + ':both', `Nævn ${noun} med både ${UP(a)} og ${UP(b)} i ${nw}.`, f, 'combo'); }
  const vowels = e => anyName(e, (n, l) => /[aeiouyæøå]$/.test(l)); if (ok(vowels)) push('end_vowel', fam + ':end', `Nævn ${noun}, ${hn} ender på en vokal.`, vowels, 'end');
  combos();
  const dbl = e => anyName(e, (n, l) => /(.)\1/.test(l)); if (ok(dbl)) push('double', fam + ':double', `Nævn ${noun} med to ens bogstaver lige efter hinanden i ${uni.nameWord ? uni.nameWord + 'et' : 'navnet'}.`, dbl, 'contains');
  const same = e => anyName(e, (n, l) => l.length > 1 && l[0] === l.at(-1)); if (ok(same, uni.min - 1)) push('samestartend', fam + ':same', `Nævn ${noun}, ${hn} starter og slutter med samme bogstav.`, same, 'contains');
  return out;
}
const SUBSETS = {
  country: [['africa', 'et afrikansk land'], ['asia', 'et asiatisk land'], ['europe', 'et europæisk land'], ['americas', 'et land i Amerika']].map(([t, noun]) => ({ key: t, noun, filter: tag(t), scope: CS + ' ' + REG_SCOPE[t] })),
  capital: [['africa', 'en afrikansk hovedstad'], ['asia', 'en asiatisk hovedstad'], ['europe', 'en europæisk hovedstad'], ['americas', 'en hovedstad i Amerika']].map(([t, noun]) => ({ key: t, noun, filter: tag(t), scope: U.capital.scope + ' ' + REG_SCOPE[t] })),
  usstate: [{ key: 'two', noun: 'en amerikansk delstat med to ord i navnet', filter: e => /\s/.test(e.aliases[0] || e.text), scope: U.usstate.scope }],
  animal: Object.entries(CLASS).map(([t, [noun, sc]]) => ({ key: t, noun, filter: tag(t), scope: AS + ' ' + sc })),
  pokemon: Object.keys(pkTypes).filter(t => pkTypes[t].length >= 12).map(t => ({ key: t.toLowerCase(), noun: `en Pokémon fra de første 151 med typen ${PTYPE[t]}`, filter: tag(t), scope: U.pokemon.scope })),
  body: [['ydre', 'en ydre kropsdel'], ['indre', 'en indre kropsdel eller et organ']].map(([t, noun]) => ({ key: t, noun, filter: tag(t), scope: U.body.scope })),
  lang: [{ key: 'europa', noun: 'et europæisk sprog', filter: tag('europa'), scope: U.lang.scope }],
  car: [{ key: 'europa', noun: 'et europæisk bilmærke', filter: tag('europa'), scope: U.car.scope }],
  job: [],
  kommune: [['midtjylland', 'Region Midtjylland'], ['syddanmark', 'Region Syddanmark'], ['sjaelland', 'Region Sjælland'], ['hovedstaden', 'Region Hovedstaden']].map(([t, n]) => ({ key: t, noun: `en kommune i ${n}`, filter: tag(t), scope: U.kommune.scope, shift: 1 }))
};
for (const [key, uni] of Object.entries(U)) if (uni.slices) { for (const s of slicesFor(key, uni)) add(s); for (const b of SUBSETS[key] || []) for (const s of slicesFor(key, uni, b)) add(s); }
// Region × flag-colour and region × letter-count combos for countries.
for (const r of ['africa', 'asia', 'europe', 'americas']) for (const [c, da] of Object.entries(COL)) add({ ...C, family: 'flag-region', id: `flag_${r}_${c}`, question: `Nævn ${REG_ADJ[r]} med farven ${da} i flaget.`, scope: FLAG_SCOPE + ' ' + REG_SCOPE[r], filter: and(tag(r), tag('flag_color_' + c)), slice: true, tierOf: a => a.tier - 1.5 + (FAMOUS_FLAG[a.text] || 0) });
for (const r of ['africa', 'asia', 'europe', 'americas']) for (const [c, da] of Object.entries(COL)) add({ ...C, family: 'flag-region-without', id: `flag_${r}_no_${c}`, question: `Nævn ${REG_ADJ[r]} UDEN farven ${da} i flaget.`, scope: FLAG_SCOPE + ' ' + REG_SCOPE[r], filter: and(tag(r), not(tag('flag_color_' + c))), slice: true, tierOf: a => a.tier - 1.5 + (FAMOUS_FLAG[a.text] || 0) });

// Region × two flag colours.
const PAIRS = [['red', 'white'], ['red', 'green'], ['red', 'blue'], ['white', 'blue'], ['white', 'green'], ['red', 'yellow'], ['green', 'yellow'], ['blue', 'yellow'], ['red', 'black'], ['green', 'black'], ['white', 'black'], ['yellow', 'black'], ['blue', 'green']];
for (const r of ['africa', 'asia', 'europe', 'americas']) for (const [a, b] of PAIRS) add({ ...C, family: 'flag-region-pair', id: `flag_${r}_${a}_${b}`, question: `Nævn ${REG_ADJ[r]} med både ${COL[a]} og ${COL[b]} i flaget.`, scope: FLAG_SCOPE + ' ' + REG_SCOPE[r], filter: and(tag(r), tag('flag_color_' + a), tag('flag_color_' + b)), slice: true, tierOf: x => x.tier - 1.5 + (FAMOUS_FLAG[x.text] || 0) });
// Neighbours (land borders, 2026; overseas territories count, e.g. France–Brazil via French Guiana).
const NEIGHBOURS = {
  DEU: ['Tyskland', 'DNK,POL,CZE,AUT,CHE,FRA,LUX,BEL,NLD'], FRA: ['Frankrig', 'BEL,LUX,DEU,CHE,ITA,MCO,AND,ESP,BRA,SUR'], BRA: ['Brasilien', 'ARG,BOL,COL,GUY,PRY,PER,SUR,URY,VEN,FRA'],
  AUT: ['Østrig', 'DEU,CZE,SVK,HUN,SVN,ITA,CHE,LIE'], TUR: ['Tyrkiet', 'GRC,BGR,GEO,ARM,AZE,IRN,IRQ,SYR'], SAU: ['Saudi-Arabien', 'JOR,IRQ,KWT,QAT,ARE,OMN,YEM'],
  COD: ['Den Demokratiske Republik Congo', 'COG,CAF,SSD,UGA,RWA,BDI,TZA,ZMB,AGO'], TZA: ['Tanzania', 'KEN,UGA,RWA,BDI,COD,ZMB,MWI,MOZ'], HUN: ['Ungarn', 'AUT,SVK,UKR,ROU,SRB,HRV,SVN'],
  POL: ['Polen', 'DEU,CZE,SVK,UKR,BLR,LTU,RUS'], UKR: ['Ukraine', 'POL,SVK,HUN,ROU,MDA,BLR,RUS'], SRB: ['Serbien', 'HUN,ROU,BGR,MKD,MNE,BIH,HRV'], ITA: ['Italien', 'FRA,CHE,AUT,SVN,SMR,VAT'],
  IRN: ['Iran', 'IRQ,TUR,ARM,AZE,TKM,AFG,PAK'], AFG: ['Afghanistan', 'IRN,TKM,UZB,TJK,CHN,PAK'], ZAF: ['Sydafrika', 'NAM,BWA,ZWE,MOZ,SWZ,LSO'], ZMB: ['Zambia', 'COD,TZA,MWI,MOZ,ZWE,BWA,NAM,AGO'],
  NER: ['Niger', 'DZA,LBY,TCD,NGA,BEN,BFA,MLI'], SDN: ['Sudan', 'EGY,LBY,TCD,CAF,SSD,ETH,ERI'], PER: ['Peru', 'ECU,COL,BRA,BOL,CHL'], ARG: ['Argentina', 'CHL,BOL,PRY,BRA,URY']
};
for (const [code, [name, list]] of Object.entries(NEIGHBOURS)) add({ ...C, family: 'country-border', id: 'country_border_' + code.toLowerCase(), question: `Nævn et land, der grænser op til ${name}.`, scope: CS + ' Landgrænser i 2026. Grænser via oversøiske områder tæller (fx Frankrig–Brasilien via Fransk Guyana). Søgrænser tæller ikke.', filter: e => list.split(',').includes(e.code), min: 5, shift: 1 });
// More numbers.
for (const t of [3, 4, 6, 8, 9, 11, 12, 15, 17, 19]) { const max = t <= 4 ? 50 : 100; add({ ...N, family: 'number-table', id: `number_${t}_table`, question: `Nævn et tal fra 1 til ${max} i ${t}-tabellen.`, scope: `Tal, der er delelige med ${t}. ` + NUM_SCOPE, filter: e => e.n <= max && e.n % t === 0, tierOf: e => Math.max(1.5, 9 - (e.n / t - 1) * (12 / (max / t))) + (e.n % 10 === 0 ? 1 : 0), slice: true }); }
add({ ...N, family: 'number-prime', id: 'number_primes_100_200', question: 'Nævn et primtal mellem 100 og 200.', scope: 'Primtal er kun delelige med 1 og sig selv. ' + NUM_SCOPE, filter: e => e.n > 100 && e.n < 200 && isPrime(e.n), tierOf: e => e.n === 101 ? 8 : e.n < 120 ? 4 : e.n === 199 ? 4 : e.n < 150 ? 2.5 : 1.5, slice: true });
add({ ...N, family: 'number-prime', id: 'number_primes_50', question: 'Nævn et primtal under 50.', scope: 'Primtal er kun delelige med 1 og sig selv. 1 er ikke et primtal. ' + NUM_SCOPE, filter: e => e.n < 50 && isPrime(e.n), tierOf: e => e.n < 10 ? 9 : e.n < 20 ? 7.5 : e.n === 47 ? 4.5 : e.n < 32 ? 5 : 3.5, slice: true });
add({ ...N, family: 'number-square', id: 'number_squares_100_1000', question: 'Nævn et kvadrattal mellem 100 og 1000.', scope: 'Et kvadrattal er et heltal ganget med sig selv (fx 144 = 12 × 12). 100 tæller ikke. ' + NUM_SCOPE, filter: e => e.n > 100 && e.n < 1000 && Number.isInteger(Math.sqrt(e.n)), tierOf: tiers({ 121: 7, 144: 8, 169: 5, 196: 4, 225: 5, 256: 5, 289: 3, 324: 2.5, 361: 2.5, 400: 6, 441: 2, 484: 2, 529: 1.5, 576: 1.5, 625: 4, 676: 1.5, 729: 2, 784: 1.5, 841: 1.5, 900: 6, 961: 1.5 }), slice: true });
add({ ...N, family: 'number-digits', id: 'number_digit_7', question: 'Nævn et tal fra 1 til 100 med cifferet 7.', scope: 'Tallet skal indeholde cifferet 7 (fx 17 eller 70). ' + NUM_SCOPE, filter: e => e.n <= 100 && String(e.n).includes('7'), tierOf: e => e.n === 7 ? 9 : e.n === 77 ? 7 : e.n === 17 || e.n === 70 ? 6 : e.n < 30 ? 4 : e.n >= 70 && e.n < 80 ? 3 : 2, slice: true });
add({ ...N, family: 'number-digits', id: 'number_palindrome_3', question: 'Nævn et tre-cifret palindromtal (der læses ens forfra og bagfra).', scope: 'Fra 101 til 999 (fx 121 eller 343). ' + NUM_SCOPE, filter: e => e.n >= 100 && e.n <= 999 && String(e.n) === [...String(e.n)].reverse().join(''), tierOf: e => /^(\d)\1\1$/.test(String(e.n)) ? 6 : [101, 121, 202, 303, 141, 131, 151, 212, 323].includes(e.n) ? 4 : String(e.n)[1] === '0' ? 3 : 1.5, slice: true });
add({ ...N, family: 'number-divisor', id: 'number_divisors_100', question: 'Nævn et tal, der går op i 100.', scope: '100 skal kunne deles med tallet uden rest (1 og 100 tæller). ' + NUM_SCOPE, filter: e => e.n <= 100 && 100 % e.n === 0, tierOf: tiers({ 1: 6, 2: 9, 4: 7, 5: 8, 10: 9, 20: 7, 25: 8, 50: 9, 100: 6 }), slice: true });
add({ ...N, family: 'number-divisor', id: 'number_divisors_60', question: 'Nævn et tal, der går op i 60.', scope: '60 skal kunne deles med tallet uden rest (1 og 60 tæller). ' + NUM_SCOPE, filter: e => e.n <= 60 && 60 % e.n === 0, tierOf: tiers({ 1: 5, 2: 8, 3: 7, 4: 6, 5: 7, 6: 7, 10: 8, 12: 6, 15: 6, 20: 6, 30: 8, 60: 5 }), slice: true });

// ---------- build, check, write ----------
for (const [name, fame, list] of [['MUNICIPALITY', F.MUNICIPALITY_FAME, municipalities], ['TOWN', F.TOWN_FAME, towns], ['ELEMENT', F.ELEMENT_FAME, elements], ['POKEMON', F.POKEMON_FAME, pokemon], ['MONARCH', F.MONARCH_FAME, monarchs], ['PM', F.PM_FAME, primeMinisters], ['US_PRESIDENT', F.US_PRESIDENT_FAME, presidents], ['NOBEL', F.NOBEL_DK_FAME, nobel], ['CAPITAL', F.CAPITAL_FAME, capitals]]) { const known = new Set(list.flatMap(e => [e.text, ...e.aliases])); const miss = Object.keys(fame).filter(k => !known.has(k)); if (miss.length) console.log('FAME KEYS NOT FOUND in ' + name + ': ' + miss.join(', ')); }
const norm = s => String(s).normalize('NFKC').toLocaleLowerCase('da').replace(/[^\p{L}\p{N}]+/gu, '');
const DUP_OK = /^(congo|kongo|rasmussen|bush|georgebush|adams|johnson|roosevelt|harrison|bohr|peterplys|mel|nidoran)$/;
const SUBSET_IDS = new Set(Object.values(SUBSETS).flat().map(b => b.key));
const out = [], warnings = [], seenSets = new Set(), seenIds = new Set(), usedUniverses = new Set();
let rejected = { small: 0, big: 0, noCommon: 0, noDeep: 0, dupe: 0 };
// Name questions (letters, length, words in the name) are judged on the name the player TYPES:
// a name that fits is right even if it is an alias (Holland for "starter med H"), and a name that
// does not fit is wrong even when another name of the same thing would (Nederlandene).
const abbrev = s => /^[A-ZÆØÅ.]{2,4}$/.test(s);
// Everything a player may type for a thing; curated Danish names (e.names) are typeable too.
const typedTerms = e => [...new Set([e.text, ...e.aliases, ...(e.names || [])])];
function nameAnswers(q, uni) {
  const answers = [], terms = new Map();
  for (const e of uni.items) {
    if (e.decoy) continue;
    // Only the curated names count for letters (Danish names for countries and capitals, not Athens/Algiers).
    // Curated names compare without case, spaces and hyphens (Øst-Timor = Østtimor).
    const squash = s => s.toLocaleLowerCase('da').replace(/[\s-]+/g, '');
    const all = typedTerms(e), ok = [], curatedKeys = new Set((e.names || all).map(squash)), curated = { has: s => curatedKeys.has(squash(s)) };
    const fits = s => { const probe = Object.create(e); probe.names = [s]; return q.filter(probe); };
    // A plural or definite form (hajer, mandariner) only counts when its base form also fits.
    const lower = all.map(s => s.toLocaleLowerCase('da'));
    const baseOf = i => lower.find((b, j) => j !== i && b.length >= 2 && lower[i].startsWith(b) && /^(e|er|r|s|n|ne|en|et|erne|ene|ere)$/.test(lower[i].slice(b.length)));
    // Parenthesised forms and »X Kommune« are descriptions, not names.
    // »Myanmar (Burma)« is judged as »Myanmar«.
    const nameLike = s => !abbrev(s) && !/ kommune$/i.test(s), bare = s => s.replace(/\s*\([^)]*\)/g, '').trim();
    all.forEach((s, i) => { if (!nameLike(s) || !curated.has(s) || !fits(bare(s))) return; const base = baseOf(i); if (base !== undefined && !fits(base)) return; ok.push(i); });
    // A foreign name (Sweden) identifies the thing: it counts when the Danish standard name fits.
    const primary = all.indexOf((e.names || [])[0] ?? e.text), standardFits = ok.includes(primary);
    if (standardFits) all.forEach((s, i) => { if (!curated.has(s) && !ok.includes(i)) ok.push(i); });
    ok.sort((a, b) => a - b);
    if (!ok.length) continue;
    // Known by a side name only: fewer people would think of it.
    if (!standardFits) { const p = Object.create(e); p.tier = Math.min(e.tier ?? 3, 2); answers.push(p); } else answers.push(e);
    if (ok.length < all.length) terms.set(e.id, ok);
  }
  return { answers, terms };
}
// Questions that are puzzles about spelling positions, negations or school tables are not fun: they are left out.
const DULL_KIND = /:(pos|double|same|startend|startor|starthas|endhas|both|lacks|startlen|pre)$/;
const RARE_LETTERS = /_contains_[cqwxyzæøå]$/;
// Lengths are only fun when short; endings when they are a real word part (-haj, -løg, -land) or the list is one everybody knows.
const WORD_PARTS = /»-(haj|hval|svin|bjørn|abe|mus|ugle|måge|fisk|fugl|kat|hund|slange|bille|and|bær|kål|løg|salat|bønne|melon|rød|blå|grøn|brun|gul|ben|knogle|muskel|kirtel|sko|støvler|hat|jakke|bukser|trøje|kjole|bold|løb|ning|gymnastik|horn|fløjte|tromme|guitar|båd|tog|cykel|bil|bus|vogn|skib|fly|træ|gran|fyr|pil|peber|ien|land|stan|erne|ansk|esisk|ist|iker|lærer|læge|mand|leder|tekniker|saks|hammer|sav|nøgle|tang|stol|bord|seng|lampe|skab|ske|kniv|gryde|pande|skål|maskine|inge|borg|sund|havn|holm|ium|gen|tor|saurus|kant|city)«/;
const MASHUP = new Set(['home', 'plants', 'wear']);
const DULL_SHAPE = q => (/:len$/.test(q.family) && !/præcis [345] bogstaver/.test(q.question)) || (/:suffix$/.test(q.family) && !WORD_PARTS.test(q.question)) || (/:end$/.test(q.family) && !['country', 'capital'].includes(q.u))
  || /ender på en vokal/.test(q.question) || (q.family.includes(':') && MASHUP.has(q.u)) || (/:(contains|len)$/.test(q.family) && ['tree', 'flower', 'spice', 'dino', 'shape', 'andersen', 'monarch', 'norse', 'natoalpha'].includes(q.u))
  || ['flag-region-pair', 'flag-region-without'].includes(q.family) || /^flag_(star|vertical|horizontal)_with_/.test(q.id) || /^flag_(americas|asia|europe|africa)_/.test(q.id)
  || (/^country_border_/.test(q.id) && !/_(deu|fra|ita|aut|bra|pol|tur|ukr|arg|zaf)$/.test(q.id));
const DULL = q => DULL_SHAPE(q) || (['disney', 'pixar'].includes(q.u) && q.family.includes(':')) || DULL_KIND.test(q.family) || (/:contains$/.test(q.family) && !RARE_LETTERS.test(q.id)) || /UDEN farven| uden (rød|hvid|blå|grøn|gul|sort) i flaget/.test(q.question)
  || /^number_(\d+_table|digit|squares_mid|primes_100_|primes_50|triang|powers|cubes)/.test(q.id) || (q.family === 'number-table') || /^element_(symbol_[a-z]$|alkali)/.test(q.id) || q.u === 'numword'
  || (/^flag/.test(q.family) && !q.slice && / i Amerika | asiatisk | afrikansk /.test(q.question) && / både | farven (hvid|sort)/.test(q.question));
const OPEN_ENDED = new Set(['animal_black_white', 'fish_shark', 'reptile_snake', 'numword']);
let retired = 0;
for (const q of Q) {
  if (DULL(q) || OPEN_ENDED.has(q.id)) { retired++; continue; }
  const uni = U[q.u]; const named = q.nameBased ? nameAnswers(q, uni) : null; const answers = named ? named.answers : uni.items.filter(e => !e.decoy && q.filter(e));
  if (seenIds.has(q.id)) continue;
  const min = q.min ?? uni.min ?? 6;
  if (answers.length < min) { if (!q.slice) warnings.push(`SKIP ${q.id}: only ${answers.length} answers`); rejected.small++; continue; }
  if (q.slice && answers.length > 80) { rejected.big++; continue; }
  const key = q.u + ':' + answers.map(a => a.id).sort().join(','); if (seenSets.has(key)) { rejected.dupe++; continue; }
  const scores = score(answers, q, uni.relSize ? uni.relSize(answers) : uni.items.filter(e => !e.decoy).length, uni), top = Math.max(...scores), low = Math.min(...scores);
  const lvl1 = (q.level ?? uni.level) === 1;
  if (q.slice && top < (lvl1 ? 15 : 18)) { rejected.noCommon++; if (process.argv.includes('--why')) console.log('noCommon', q.id, top, low); continue; }
  if (q.slice && low > (lvl1 ? 12 : 6)) { rejected.noDeep++; if (process.argv.includes('--why')) console.log('noDeep', q.id, top, low); continue; }
  if (q.cons === 0.5 && top < 18) { rejected.noCommon++; continue; }
  if (!q.slice && top < 20) warnings.push(`WEAK ${q.id}: top score ${top}`);
  const seen = new Map();
  for (const a of uni.items) for (const t of [a.text, ...a.aliases]) { const k = norm(t); if (seen.has(k) && seen.get(k) !== a.id && !DUP_OK.test(k) && answers.some(x => x.id === a.id || x.id === seen.get(k))) warnings.push(`DUP ${q.id}: "${t}" ${seen.get(k)} / ${a.id}`); seen.set(k, a.id); }
  seenSets.add(key); seenIds.add(q.id); usedUniverses.add(q.u);
  const reach = scores.reduce((s, x) => s + x, 0) / 100, level = q.level ?? uni.level;
  const cons = q.cons ?? (q.slice ? ({ start: 1, end: 1.1, len: 1, contains: 1.3, lacks: 1.4, pos: 1.5, combo: 2 }[q.kind] ?? 1) + (q.id.split('_').length > 3 && SUBSET_IDS.has(q.id.split('_')[1]) ? 0.5 : 0) : 0.4);
  out.push({ id: 'sand:' + q.id, family: q.family, category: q.category, question: q.question, scope: q.scope, universe: q.u, name_based: !!q.nameBased, terms: named?.terms, answers: answers.map((a, i) => [a.id, scores[i]]), level, cons, reach, hard: 1.7 * (level - 1) + 0.9 * cons - 1.2 * Math.log2(Math.max(0.25, reach)) });
}
// ---------- difficulty (quotas are upper limits) ----------
const QUOTA = { 1: 1500, 2: 1100, 3: 500, 4: 250 }, DNAME = { 1: 'Let', 2: 'Normal', 3: 'Svær', 4: 'Ekspert' };
const byHard = [...out].sort((a, b) => a.hard - b.hard);
if (process.argv.includes('--stats')) { const t = {}; for (const q of out) { const k = `L${q.level} c${q.cons <= 1.5 ? 'single' : 'combo'} r${q.reach >= 0.9 ? 'hi' : 'lo'}`; t[k] = (t[k] || 0) + 1; } console.log(t); const u = {}; for (const q of out) u[q.universe] = (u[q.universe] || 0) + 1; console.log(u); }
// Hand-made classics keep a place: decide them first.
// Variety caps: no question type above 20 % and no topic above 12 % of a level (relaxed only if a level cannot fill).
const kindOf = q => q.family.split(':')[1] || 'hand';
const pick = (list, n, ok) => {
  const res = [], kinds = {}, unis = {};
  for (const [kCap, uCap] of [[0.2, 0.12], [0.25, 0.18], [0.4, 0.25], [1, 1]]) for (const q of list) {
    if (res.length >= n) break;
    if (q.difficulty || !ok(q)) continue;
    const k = kindOf(q); if ((kinds[k] || 0) >= n * kCap || (unis[q.universe] || 0) >= n * uCap) continue;
    kinds[k] = (kinds[k] || 0) + 1; unis[q.universe] = (unis[q.universe] || 0) + 1; q.difficulty = -1; res.push(q);
  }
  return res;
};
// Hand-made questions are always kept, in the level that fits them.
for (const q of out) if (!q.family.includes(':')) {
  const d = q.level === 1 && q.reach >= 0.9 ? 1 : q.level <= 2 ? (q.reach >= 0.6 ? 2 : 3) : q.reach >= 1 ? 3 : 4;
  q.difficulty = -1; q.handLevel = d; QUOTA[d]--;
}
const handBy = d => out.filter(q => q.handLevel === d);const easy = pick(byHard, QUOTA[1], q => q.level === 1 && (q.cons <= 1.5 && q.reach >= 0.9 || ['startlen', 'starthas', 'startend'].includes(kindOf(q)) && q.reach >= 1.4));
const expert = pick([...byHard].reverse(), QUOTA[4], q => q.level >= 2 || q.cons >= 2);
const hardQ = pick([...byHard].reverse(), QUOTA[3], q => q.level >= 2 || q.cons >= 1.5);
const normal = pick(byHard, QUOTA[2], q => q.level <= 2);
for (const [d, list] of [[1, easy], [2, normal], [3, hardQ], [4, expert]]) for (const q of [...list, ...handBy(d)]) q.difficulty = d;
const dropped = out.filter(q => !q.difficulty).length;
const kept = out.filter(q => q.difficulty);
out.length = 0; out.push(...kept);
console.log('Difficulty: ' + [1, 2, 3, 4].map(d => DNAME[d] + ' ' + out.filter(q => q.difficulty === d).length).join(', ') + ` (dropped ${dropped})`);
for (const d of [1, 2, 3, 4]) { const l = out.filter(q => q.difficulty === d); console.log('  ' + DNAME[d] + ' sample: ' + Array.from({ length: 6 }, (_, i) => l[Math.floor(i * l.length / 6)]?.question).join(' | ')); }const universes = Object.fromEntries([...usedUniverses].map(k => [k, U[k].items.map(e => { const aliases = typedTerms(e).slice(1); return { id: e.id, text: e.text, ...(aliases.length ? { aliases } : {}) }; })]));
// Compact format 3: answers are [index in universe, score] pairs flattened; scopes and categories are tables.
const uIndex = Object.fromEntries(Object.entries(universes).map(([k, list]) => [k, new Map(list.map((e, i) => [e.id, i]))]));
const scopes = [...new Set(out.map(q => q.scope))], categories = [...new Set(out.map(q => q.category))];
const sIdx = new Map(scopes.map((s, i) => [s, i])), cIdx = new Map(categories.map((s, i) => [s, i]));
const compact = out.map(q => ({ i: q.id.slice(5), f: q.family, c: cIdx.get(q.category), q: q.question, s: sIdx.get(q.scope), u: q.universe, ...(q.name_based ? { n: 1 } : {}), ...(q.terms?.size ? { t: Object.fromEntries(q.answers.map(([id], k) => [k, q.terms.get(id)]).filter(([, v]) => v)) } : {}), d: q.difficulty, a: q.answers.flatMap(([id, sc]) => [uIndex[q.universe].get(id), sc]) }));
fs.writeFileSync(new URL('../../dist/data/pointless-sand.json', import.meta.url), JSON.stringify({ format: 'pointless-sand-3', difficulties: DNAME, universes, scopes, categories, questions: compact }));
// Questions paused by review (needsReview) stay in the file but are not played by default.
const paused = expandPointlessPack(JSON.parse(fs.readFileSync(new URL('../../dist/data/pointless-sand.json', import.meta.url), 'utf8'))).map(reviewedQuestion).filter(q => q.needsReview);
const pausedDisney = paused.filter(q => /disney/i.test(q.id + q.family)).length;
const manifestUrl = new URL('../../dist/data/manifest.json', import.meta.url), manifest = JSON.parse(fs.readFileSync(manifestUrl, 'utf8'));
const pack = manifest.packs.find(p => p.id === 'pointless'), cats = {};
const before = { count: pack.count, defaultCount: pack.defaultCount, reviewCount: pack.reviewCount ?? 0 };
for (const q of out) cats[q.category] = (cats[q.category] || 0) + 1;
const diffCounts = Object.fromEntries([1, 2, 3, 4].map(d => [DNAME[d], out.filter(q => q.difficulty === d).length]));
Object.assign(pack, { difficulties: diffCounts, title: 'Pointless · sandgraven', file: 'pointless-sand.json', files: ['pointless-sand.json'], count: out.length, defaultCount: out.length - paused.length, friendlyCount: out.length - paused.length, reviewCount: paused.length, categories: Object.entries(cats).sort(([a], [b]) => a.localeCompare(b, 'da')).map(([name, count]) => ({ name, count, friendlyCount: count })), notes: ['Komplette facitlister fra lukkede lister (lande, kommuner, grundstoffer, dyrelister m.m.).', 'Pointene er modellerede skøn over, hvor mange der ville komme på svaret, ikke en spørgeundersøgelse.', ...(paused.length ? [`${paused.length} ældre ${pausedDisney === paused.length ? 'Disney-spørgsmål om titelstavning' : 'spørgsmål'} er sat på pause, fordi deres sprogregler ikke gav et entydigt facit.`] : [])] });
// Combined packs that reuse the sand file (pointless-mixed) and the totals move by the same amount.
const delta = { count: pack.count - before.count, defaultCount: pack.defaultCount - before.defaultCount, reviewCount: pack.reviewCount - before.reviewCount };
for (const p of manifest.packs) if (p !== pack && (p.files || [p.file]).includes('pointless-sand.json')) {
  p.count += delta.count; p.defaultCount += delta.defaultCount; if (p.friendlyCount != null) p.friendlyCount += delta.defaultCount; if (p.reviewCount != null) p.reviewCount += delta.reviewCount;
}
if (manifest.total != null) { manifest.total += delta.count; manifest.defaultTotal += delta.defaultCount; }
fs.writeFileSync(manifestUrl, JSON.stringify(manifest, null, 1));
const all = out.flatMap(q => q.answers.map(a => a[1]));
console.log(warnings.join('\n'));
console.log('Left out as dull: ' + retired);
console.log(`\n${out.length} questions written. Rejected: ${JSON.stringify(rejected)}`);
console.log(`Answers: ${all.length}, zero share ${(all.filter(s => !s).length / all.length * 100).toFixed(1)}%, questions with a zero: ${out.filter(q => q.answers.some(a => !a[1])).length}`);
console.log('Per category: ' + JSON.stringify(cats));
if (process.argv.includes('--list')) for (const q of out) { const s = [...q.answers].sort((a, b) => b[1] - a[1]); const txt = id => U[q.universe].items.find(e => e.id === id).text; console.log(`${q.id} (${q.answers.length}) ${q.question} | top: ${s.slice(0, 3).map(a => txt(a[0]) + ' ' + a[1]).join(', ')} | low: ${s.slice(-2).map(a => txt(a[0]) + ' ' + a[1]).join(', ')}`); }
