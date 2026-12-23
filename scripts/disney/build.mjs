// Builds dist/data/disney-characters.json: »Nævn en figur fra …« for every film and questions across all
// films (blue eyes, royalty, magic …). Run after scripts/sand/build.mjs and before scripts/score-animation.mjs.
// Sources: characters-*.txt (Danish names, how well known, visible traits; written by hand) and wiki.json
// (casts and categories from Disney Wiki, CC BY-SA) so minor characters count as right answers too.
import fs from 'node:fs';
import { questionPoints, spreadPoints } from '../sand/scoring.mjs';
import { normalizePointlessAnswer as norm } from '../../dist/pointless-match.js';
import { CATS, TRAITS, SCOPE } from './traits.mjs';
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const wiki = JSON.parse(read('./wiki.json')), report = process.argv.includes('--report');
const SAME = { 'lightyear/Buzz Lightyear': 'toystory/Buzz Lightyear', 'lightyear/Zurg': 'toystory/Zurg', 'goof/Fedtmule': 'mickey/Fedtmule', 'goof/Max': 'mickey/Max', 'goof/Sorteper': 'mickey/Sorteper', 'mickey/Figaro': 'pinocchio/Figaro' };
const SKIP = /^(Tyrannosaurus Rex|Triceratops|Parasaurolophus|Apatosaurus|Dimetrodon|Diplodocus|Virgin Mary|Totoro|List of |Vultures?$|Forest Animals|Unicorns|Trolls|Centaurs|Merpeople|Wolves|Theme Song Guy|Geri|Trailer Folk|Pet Shop Owner|Man$|Tarzan Chimp|Fluffy|Skullasaurus|Rachel|Killjoy|Irate|.*Extras)/;
const PIXAR = 'Pixar';

const films = [], chars = new Map();
let film;
for (const line of [1, 2, 3, 4, 5].flatMap(i => read(`./characters-${i}.txt`).split(/\r?\n/)).filter(Boolean)) {
  if (line[0] === '@') { const [id, title, short, fame, d, studio, cast] = line.slice(1).split('|'); film = { id, title, short, fame: +fame, d: +d, studio, cast: wiki.casts[cast] || [], list: [] }; films.push(film); continue; }
  const m = line.match(/^(.*?) (\d+)((?: [a-z]{2}-?)*)\s*(-skip)?\s*(?:=(.*))?$/);
  if (!m) throw Error('Cannot read: ' + line);
  if (m[4]) continue;
  const [text, ...aliases] = m[1].split('|'), key = film.id + '/' + text, page = m[5] && (wiki.pages[m[5]] ? m[5] : film.cast.find(t => t.replace(/ \(.*\)/, '') === m[5]));
  const tags = m[3].trim().split(' ').filter(Boolean), same = SAME[key] && chars.get(SAME[key]);
  if (same) { for (const t of tags) same.tags.add(t); film.list.push([same, +m[2]]); if (page) film.used = (film.used || new Set()).add(page); continue; }
  if (chars.has(key)) throw Error('Twice: ' + key);
  const c = { key, text, aliases, films: [film], pct: +m[2], fame: film.fame, tags: new Set(tags), page, hand: true, studio: film.studio };
  chars.set(key, c); film.list.push([c, +m[2]]);
}
const get = (ref, where) => { const [f, n] = ref.split('/'), c = chars.get(f + '/' + n.replace(/_/g, ' ')) || chars.get(SAME[f + '/' + n.replace(/_/g, ' ')]); if (!c) { const film = films.find(x => x.id === f), hit = film?.list.find(([c]) => [c.text, ...c.aliases].some(t => norm(t) === norm(n.replace(/_/g, ' ')))); if (!hit) { unknown.push(where + ' ' + ref); return null; } return hit[0]; } return c; };
const unknown = [];

// A page shared by many hand-written characters (the circus bugs) says nothing about each of them.
const share = {}; for (const c of chars.values()) if (c.page) share[c.page] = (share[c.page] || 0) + 1;
for (const c of chars.values()) {
  const w = c.page && share[c.page] < 4 ? wiki.pages[c.page] : null;
  c.cats = new Set(w?.c || []);
  for (const t of ['be', 'ge']) if (w?.f.includes(t) && !c.tags.has(t + '-')) c.tags.add(t);
}
for (const [ref, cats] of CATS) { const c = get(ref, 'CATS'); if (c) for (const k of cats) c.cats.add(k); }
// Everybody else in the cast lists.
const handKeys = new Set([...chars.values()].flatMap(c => [c.text, ...c.aliases]).map(norm));
for (const f of films) {
  const used = new Set([...f.list.map(([c]) => c.page), ...(f.used || [])]);
  for (const page of f.cast) {
    if (used.has(page) || SKIP.test(page)) continue;
    const bare = page.replace(/ \(.*\)/, ''), w = wiki.pages[page];
    // The remake's version of somebody already on the list is the same answer.
    if (f.list.some(([c]) => [c.text, ...c.aliases].some(t => norm(t) === norm(bare)) || c.page?.replace(/ \(.*\)/, '') === bare)) continue;
    const key = 'w/' + page;
    let c = chars.get(key);
    if (!c) {
      const plain = bare.replace(/["“”]/g, '');
      const terms = [plain, ...(/^The /.test(plain) ? [plain.slice(4)] : []), ...(/^[A-Z][\w'’.-]+ [A-Z][\w'’-]+$/.test(plain) && !/^(King|Queen|Prince|Princess|Mr\.|Mrs\.|Ms\.|Dr\.|Sir|Lord|Lady|Captain|Officer|Uncle|Aunt|Baby|Old|Young|Little|Big|The|General|Chief|Mayor|Ambassador)/.test(plain) ? [plain.split(' ')[0]] : [])].filter(t => !handKeys.has(norm(t)));
      const text = terms.includes(plain) ? plain : `${plain} (${f.short})`;
      c = { key, text, aliases: terms.filter(t => t !== text), films: [f], pct: Math.min(4, w.n / 9000), fame: f.fame, tags: new Set(w.f), cats: new Set(w.c), page, hand: false, studio: f.studio };
      chars.set(key, c);
    } else c.films.push(f);
    f.list.push([c, Math.min(3, w.n / 12000)]);
  }
}
// Two characters with the same name get the film added.
const byName = new Map(); for (const c of chars.values()) { const k = norm(c.text); (byName.get(k) || byName.set(k, []).get(k)).push(c); }
for (const list of byName.values()) if (list.length > 1) for (const c of list) { c.aliases.unshift(c.text); c.text += ` (${c.films[0].short})`; }

const items = [...chars.values()].sort((a, b) => a.key < b.key ? -1 : 1), index = new Map(items.map((c, i) => [c, i]));
const scopes = [], scopeId = s => { let i = scopes.indexOf(s); if (i < 0) i = scopes.push(s) - 1; return i; };
const categories = ['Disney', PIXAR], questions = [];
const push = (id, d, q, scope, th, sg, list, pts, c) => questions.push({ i: id, u: 'dchar', c: categories.indexOf(c), d, q, s: scopeId(scope), f: id, a: list.flatMap((x, k) => [index.get(x), pts[k]]), th, sg });

for (const f of films) {
  const list = f.list.map(([c]) => c), raw = f.list.map(([, p]) => p);
  const n = list.length, zero = n >= 14 ? Math.max(1, Math.round(n * 0.06)) : 0;
  const pts = spreadPoints(raw, { floor: n <= 9 ? 2 : 1 });
  const rare = raw.map((_, i) => i).sort((a, b) => raw[a] - raw[b]).slice(0, zero);
  for (const i of rare) if (raw[i] < 4) pts[i] = 0;
  push('film_' + f.id, f.d, f.id === 'mickey' ? 'Nævn en figur fra Andeby eller Mickey Mouses verden.' : /film|serie/.test(f.title) ? `Nævn en figur fra ${f.title}.` : `Nævn en figur fra ${f.title}.`, `Alle navngivne figurer fra ${f.title} tæller, også fra fortsættelser. Danske og engelske navne gælder.`, 'figurer', f.id, list, pts, f.studio);
}
// How well known a character is across all films: the film's fame times the character's own.
const level = c => Math.min(11, 11 * Math.pow(c.pct / 100, 0.5) * Math.pow(c.fame / 10, 0.8)) * (c.hand ? 1 : 0.75);
const refs = s => (s || '').split(/\s+/).filter(x => x && !x.endsWith('-'));
for (const t of TRAITS) {
  const any = (c, cats) => cats?.some(k => c.cats.has(k)), out = new Set();
  const add = new Set(refs(t.add).map(r => get(r, t.id))), drop = new Set(refs(t.drop).map(r => get(r, t.id)));
  const names = new Set(refs(t.names).map(r => get(r, t.id))), inFilms = t.films && new Set(refs(t.films + ' ' + (t.filmsExtra || '')));
  for (const c of items) {
    if (t.studio && c.studio !== t.studio) continue;
    if (inFilms && !c.films.some(f => inFilms.has(f.id))) continue;
    if (!c.hand && t.tail === 0) continue;
    let ok = add.has(c) || names.has(c);
    if (!ok) {
      ok = !!t.all || (t.tag && c.tags.has(t.tag)) || any(c, t.cats) || (t.softIn && any(c, t.soft));
      if (ok && t.tag && c.tags.has(t.tag + '-')) ok = false;
      if (ok && t.and && !t.and.every(k => c.cats.has(k))) ok = false;
      if (ok && t.not && any(c, t.not) && !(t.tag && c.hand && c.tags.has(t.tag))) ok = false;
      if (ok && t.dropTag && t.dropTag.some(k => c.tags.has(k))) ok = false;
    }
    if (ok && !drop.has(c)) out.add(c);
    else if (t.wiki && new RegExp(`^(${t.wiki})$`).test(c.page || '')) out.add(c);
  }
  for (const r of refs(t.shift)) { const c = get(r, t.id); if (c && !add.has(c)) out.delete(c); }
  const list = [...out];
  if (list.length < 7) throw Error(t.id + ' has only ' + list.length);
  push('trait_' + t.id, t.d, t.q, (t.note ? t.note + ' ' : '') + SCOPE, 'figurtræk', 'trait_' + t.id, list, questionPoints(list.map(level), { cap: 12, focus: 1.8 }), t.studio || 'Disney');
  if (report) console.log(`\n## ${t.id} (${list.length}): ` + list.filter(c => c.hand).sort((a, b) => level(b) - level(a)).map(c => c.text).join(', ') + '\n   + ' + list.filter(c => !c.hand).slice(0, 25).map(c => c.text).join(', '));
}
if (unknown.length) throw Error('Unknown characters: ' + unknown.join(', '));
const pack = { format: 'pointless-sand-3', categories, scopes, universes: { dchar: items.map((c, i) => ({ id: 'dchar:' + i, text: c.text, aliases: [...new Set(c.aliases)].filter(a => a !== c.text) })) }, questions };
fs.writeFileSync(new URL('../../dist/data/disney-characters.json', import.meta.url), JSON.stringify(pack));
console.log(`${questions.length} questions (${films.length} films, ${TRAITS.length} traits), ${items.length} characters, ${items.filter(c => c.hand).length} by hand.`);
