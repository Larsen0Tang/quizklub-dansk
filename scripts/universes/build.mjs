// Builds »Nævn en figur fra …« for DreamWorks and other well-known stories. Run before score-animation.mjs.
//  - dreamworks.txt / film-tv.txt: hand-written lists; each name ends with how many of 100 would say it
//  - casts.json: names from Fandom wikis (CC BY-SA), so minor characters also count as right answers
// Usage: node scripts/universes/build.mjs   (casts.json is refreshed by hand)
import fs from 'node:fs';
import { questionPoints, spreadPoints } from '../sand/scoring.mjs';
import { normalizePointlessAnswer as norm } from '../../dist/pointless-match.js';
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const casts = JSON.parse(read('./casts.json'));
const JUNK = /\b(family|clan|coven|structure|species|people|army|league|house$|gang|prototype|incidental|hitler|peyo|triceratops|tyrannosaurus|shepherd|dancers|crowd|unnamed|unidentified|unknown|gifted|vs\.|anti-|birds of prey|telltale|illumination|movie universe)\b|^(vampires?|shape-shifters?|volturi|romans|kingsguard|minotaur|hedgehog|lion|dwarf|satyr|wolf|tiger|fox|reindeer|goblin|squib|house-elf|marauders|marsupials|humans?|elves|orcs?|slaves?|the party|the terriers|mummy|santa claus|link|wii|death eaters|jellyfish forest|gal pals|creatures?)$|house$/i;
const cats = JSON.parse(read('./dreamworks-cats.json')), report = process.argv.includes('--report');
const pages = new Map(Object.keys(cats).map(p => [norm(p.replace(/ \(.*\)/, '')), p]));
const FAME = { shrek: 10, madagascar: 9, panda: 9, drage: 9, trolls: 8, bossbaby: 8 };
const TRAITS = [
  ['villain', 1, 'Nævn en skurk fra en DreamWorks-film.', ['Villains', 'Main Antagonists'], '', '', ''],
  ['royal', 1, 'Nævn en DreamWorks-figur, der er kongelig.', ['Royalty'], 'shrek/Fiona shrek/Shrek trolls/Poppy madagascar/Alex', 'madagascar/Alex', 'Konger, dronninger, prinser, prinsesser og faraoer, også ved ægteskab.'],
  ['bird', 2, 'Nævn en fugl fra en DreamWorks-film.', ['Birds'], '', '', 'Pingviner tæller også.'],
  ['cat', 1, 'Nævn et kattedyr fra en DreamWorks-film.', ['Felines'], '', '', 'Huskatte, løver, tigre, leoparder og andre store katte.'],
  ['dog', 2, 'Nævn en hund, ulv eller ræv fra en DreamWorks-film.', ['Canines'], '', '', ''],
  ['fish', 2, 'Nævn en DreamWorks-figur, der lever i vand.', ['Fish', 'Aquatic animals'], 'madagascar/Gloria', '', 'Fisk, hajer, flodheste, blæksprutter og andre vanddyr.'],
  ['fly', 1, 'Nævn en DreamWorks-figur, der kan flyve.', ['Birds', 'Dragons'], 'bee/Barry bee/Adam bee/Moseblod guardians/Jack_Frost guardians/Tandfeen guardians/Ole_Lukøje guardians/Julemanden guardians/Mørkemanden guardians/Babytand megamind/Metro_Man megamind/Tighten megamind/Hjernebotterne shrek/Dragen shrek/Den_gode_fe shrek/Dragæslerne shrek/Peter_Pan wildrobot/Roz mva/Insektosaurus trolls/Skyfyren wildrobot/Vontra bee/Ken', 'madagascar/Skipper madagascar/Kowalski madagascar/Rico madagascar/Menig panda/Hr._Ping bee/Ken', 'Med vinger, magi eller maskine.'],
  ['magic', 2, 'Nævn en DreamWorks-figur med magiske kræfter.', ['Magic Users'], '', '', ''],
  ['child', 1, 'Nævn et barn fra en DreamWorks-film.', ['Kids'], 'wildrobot/Blanknæb bossbaby/Boss_Baby croods/Sandy', 'madagascar/Alex madagascar/Marty madagascar/Gloria madagascar/Melman drage/Nattens_Raseri madagascar/Fossaerne', 'Også dyreunger og babyer.'],
  ['parent', 1, 'Nævn en mor eller far fra en DreamWorks-film.', ['Parents'], '', 'bossbaby/Boss_Baby drage/Stenknold bossbaby/Jimbo bossbaby/Staci bossbaby/Trillingerne trolls/Skyfyren puss/Jack_og_Jill', ''],
  ['thief', 2, 'Nævn en tyv fra en DreamWorks-film.', ['Thieves'], '', '', 'Figurer, der stjæler noget i en af filmene.'],
  ['woman', 1, 'Nævn en kvindelig figur fra en DreamWorks-film.', ['Females'], '', '', 'Både mennesker, dyr og trolde.'],
];
function dreamworksTraits({ items, questions, scopes, slot }) {
  const own = items.map((e, i) => { const page = [e.text, ...e.aliases].map(t => pages.get(norm(t))).find(Boolean); return { e, i, film: e.id.split(':')[1], cats: new Set(page ? cats[page] : []) }; });
  const get = r => own.find(x => x.film === r.split('/')[0] && x.e.text === r.split('/')[1].replace(/_/g, ' ')) || (() => { throw Error('Unknown ' + r); })();
  // The same person in two films (Shrek and Den bestøvlede kat) is one answer.
  const refs = s => new Set(s.split(' ').filter(Boolean).map(get));
  for (const [id, d, q, want, add, drop, note] of TRAITS) {
    const plus = refs(add), minus = refs(drop), names = new Set();
    const list = own.filter(x => !minus.has(x) && (plus.has(x) || want.some(c => x.cats.has(c))) && !names.has(norm(x.e.text)) && names.add(norm(x.e.text)));
    const pts = questionPoints(list.map(x => Math.min(11, 11 * Math.sqrt((x.e.pct ?? 0) / 100) * Math.pow((FAME[x.film] || 7) / 10, 0.8))), { cap: 12, focus: 1.8 });
    questions.push({ i: 'dwtrait_' + id, u: 'dwchar', c: 0, d, q, s: slot(scopes, (note ? note + ' ' : '') + 'Alle figurer fra DreamWorks’ tegnefilm tæller. Danske og engelske navne gælder.'), f: 'dwtrait_' + id, a: list.flatMap((x, k) => [x.i, pts[k]]), th: 'figurtræk', sg: 'dwtrait_' + id });
    if (report) console.log('\n## ' + id + ' (' + list.length + '): ' + list.sort((a, b) => b.e.pct - a.e.pct).map(x => x.e.text).join(', '));
  }
}
const FILES = [
  { out: 'dreamworks-characters.json', src: 'dreamworks.txt', key: 'dwchar', category: () => 'DreamWorks' },
  { out: 'story-characters.json', src: 'film-tv.txt', key: 'story', category: id => id === 'mario' ? 'Spil og popkultur' : /^(asterix|tintin|mumi|smurf|emilp)$/.test(id) ? 'Kultur og litteratur' : 'Film og tv' },
];
for (const F of FILES) {
  const lines = read('./' + F.src).trim().split(/\r?\n/), items = [], questions = [], scopes = [], categories = [];
  const slot = (list, v) => { let i = list.indexOf(v); if (i < 0) i = list.push(v) - 1; return i; };
  for (let i = 0; i < lines.length; i += 2) {
    const [id, title, fame, d, wiki, scope] = lines[i].slice(1).split('|'), own = [], seen = new Map();
    for (const part of lines[i + 1].split('; ')) {
      const m = part.match(/^(.*) (\d+)$/);
      if (!m) throw Error(`${id}: cannot read »${part}«`);
      const [text, ...aliases] = m[1].split('|').map(s => s.trim());
      if (seen.has(norm(text))) { // the same name again: keep the better known one
        console.log(`${id}: »${text}« is already ${seen.get(norm(text)).text}`); continue;
      }
      const e = { text, aliases, pct: +m[2] };
      own.push(e); seen.set(norm(text), e);
    }
    // A shared nickname belongs to the character whose main name it is, otherwise to the best known.
    for (const e of own) e.aliases = [...new Set(e.aliases)].filter(a => { const k = norm(a), o = seen.get(k); if (o && o !== e) return false; seen.set(k, e); return k !== norm(e.text); });
    const tail = casts[wiki] || casts[id] || [];
    for (const [page, size] of tail) {
      const name = page.replace(/ \(.*\)/, '').replace(/["“”]/g, '').trim();
      if (JUNK.test(page) || seen.has(norm(name)) || name.length < 2) continue;
      const parts = name.split(' '), first = parts.length === 2 && !/^(the|mr\.?|mrs\.?|ms\.?|miss|dr\.?|sir|lord|lady|king|queen|prince|princess|captain|officer|uncle|aunt|baby|old|young|little|big|general|chief|mayor|professor|doctor|agent|judge|father|mother|brother|sister|ser|maester|septa|madam|madame|great|giant)$/i.test(parts[0]) ? parts[0] : null;
      const e = { text: name, aliases: [], pct: Math.min(0.9, size / 60000) };
      if (/^The /.test(name) && !seen.has(norm(name.slice(4)))) e.aliases.push(name.slice(4));
      if (first && first.length > 2 && !seen.has(norm(first))) { e.aliases.push(first); seen.set(norm(first), e); }
      own.push(e); seen.set(norm(name), e);
    }
    const n = own.length, pts = spreadPoints(own.map(e => e.pct), { floor: 1 });
    // No two known characters share a number: walk down the list and step one below the one above.
    let last = 99; const low = [];
    for (const i of own.map((_, i) => i).sort((a, b) => pts[b] - pts[a] || own[b].pct - own[a].pct)) {
      if (pts[i] > 5 && last > 6) last = pts[i] = Math.min(pts[i], last - 1);
      else if (own[i].pct >= 1) low.push(i);
    }
    // The rest of the hand-written names share 5 to 2 points by how well known they are.
    low.forEach((i, k) => { pts[i] = Math.min(pts[i], 5 - Math.floor(4 * k / low.length)); });
    if (n >= 14) own.map((e, i) => i).sort((a, b) => own[a].pct - own[b].pct).slice(0, Math.max(1, Math.round(Math.min(n, 60) * 0.06))).forEach(i => { if (own[i].pct < 4) pts[i] = 0; });
    const base = items.length;
    items.push(...own.map((e, k) => ({ id: `${F.key}:${id}:${k}`, text: e.text, aliases: e.aliases, pct: e.pct })));
    questions.push({ i: `${F.key}_${id}`, u: F.key, c: slot(categories, F.category(id)), d: +d, q: `Nævn en figur fra ${title}.`, s: slot(scopes, scope ? scope + ' Danske og engelske navne gælder.'.repeat(/Danske/.test(scope) ? 0 : 1) : 'Alle navngivne figurer tæller, også fra fortsættelser og serier. Danske og engelske navne gælder.'), f: `${F.key}_${id}`, a: own.flatMap((_, k) => [base + k, pts[k]]), th: 'figurer', sg: id });
  }
  if (F.key === 'dwchar') dreamworksTraits({ items, questions, scopes, slot });
  fs.writeFileSync(new URL('../../dist/data/' + F.out, import.meta.url), JSON.stringify({ format: 'pointless-sand-3', categories, scopes, universes: { [F.key]: items.map(({ pct, ...e }) => e) }, questions }));
  console.log(`${F.out}: ${questions.length} questions, ${items.length} characters.`);
}
