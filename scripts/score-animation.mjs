// Sets the points in the Disney and DreamWorks packs (run after scripts/sand/build.mjs).
//  - films: one familiarity per film (editorial level + word frequency), then the shared point model
//  - characters and songs: the hand-set estimates below, "how many of 100 would say it", in the order
//    the answers have in the pack.
// Usage: node scripts/score-animation.mjs
import fs from 'node:fs';
import { POPULARITY, familiarity, questionPoints, spreadPoints } from './sand/scoring.mjs';
const HAND = `
disney-broad:princess 78 74 47 71 58 55 38 43 14 52 17 34 5
disney-broad:princess-film 76 71 57 73 62 47 44 49 21 52 18 39 7
disney-broad:sange-frost 88 63 31 22 6 34 49 17 8 13 26 11 10 7 5
disney-broad:sange-vaiana-encanto 58 74 52 33 12 29 19 8 14 24 21 17 6
disney-broad:figurer-woody-riley 84 81 47 43 39 28 33 36 17 25 19 41 22 45 14
disney-broad:figurer-biler 91 79 41 34 37 29 13 18 8 15 11
disney-broad:figurer-encanto 76 81 24 11 14 27 9 16 53 58 36 31 34
disney-broad:sange-skurke 56 27 19 33 48 22 11 39 14 8
disney-broad:sange-prinsesser 34 29 46 22 9 13 24 17 6 11 38 15
disney-broad:figurer-nemo 27 18 22 9 13 25 19 47 15 11 42 34
disney-broad:figurer-monsters-inc 83 86 64 43 17 35 21 14 6
disney-broad:figurer-ratatouille 71 52 66 37 43 24 29 8
disney-broad:figurer-coco 74 57 36 41 19 11 22 27 62 5
disney-broad:figurer-de-utrolige 88 72 54 57 39 46 51 43 14 6
disney-broad:figurer-graesroedderne 64 31 35 27 22 38 12 8 9 15 6 18 16 47 11 10
disney-broad:figurer-biler-2 84 89 38 42 29 17 12 7 5 9
disney-broad:sange-fire-klassikere 61 44 78 52 29 33 18 13 37 15 69 41
disney-broad:stemmer-fire-klassikere 7 16 5 4 22 13 19 3 34 43 2 47 26 8 17 29
disney-broad:figurer-luca 82 61 48 27 22 14 9 17 11 19
disney-broad:figurer-sjael 71 63 12 21 14 18 27 8 5 23
disney-broad:figurer-op 79 68 57 44 26 51
disney-broad:figurer-foelelser-inderst-inde-2 84 71 77 73 62 56 38 47 43
disney-broad:figurer-find-dory 92 85 63 47 24 31 14 9 7
disney-broad:figurer-toy-story-3 88 86 49 44 17 21 26 19 8 11 5 7 37
disney-broad:figurer-monsters-university 87 85 41 29 19 14 24 22 11
disney-broad:figurer-disney-heste 14 22 27 19 56 16 52 4
disney-broad:figurer-disney-insekter 29 31 12 17 8 35 22 74
disney-broad:figurer-syv-dvaerge 57 63 74 48 43 52 66
disney-broad:figurer-lilo-stitch 90 93 52 27 36 31 29 11 16
disney-broad:figurer-mulan 94 47 76 29 24 22 19 33
disney-broad:sange-disney-festsange 62 14 11 71 9 27 48 43 6
disney-broad:sange-loever-aladdin 39 22 44 36 57 63 47 34 81 41 7
disney-broad:sange-vaiana-2 5 17 3 46 8 6 24 28 37 7 4 22
dreamworks:shrek-songs 82 71 46 24 27 9 12 14 6 4 7
dreamworks:shrek2-songs 67 58 61 34 9 22 4 7 11 8 3 6 26
dreamworks:trolls-songs 86 57 44 38 22 17 8 11 31 27 24 9 5 4
dreamworks:trolls-world-tour-songs 41 52 47 33 26 38 21 17 9 5 7 14 3 11 8 6 12 10
dreamworks:trolls-band-songs 63 29 44 14 22 31 11 19 8 5 9 17
dreamworks:trolls-music-tribes 81 84 62 57 48 52
dreamworks:madagascar-animals 77 71 64 58 53 49 41 37
dreamworks:croods-families 53 61 29 34 24 46 17 14 19
dreamworks:panda-masters 91 63 54 58 47 39 33 36
dreamworks:guardian-team 74 69 61 52 43 31
dreamworks:bad-guys-crew 84 67 71 52 46 22
dreamworks:monster-team 56 63 34 27 39 18
dreamworks:egypt-album 68 47 22 31 17 26 14 11 5 3 4 19 2 1 9 16 6
dreamworks:spirit-album 71 38 49 34 21 14 17 26 8 29 12 6 5
dreamworks:dragons-guide 93 46 37 16 33 52 35 19 11 1 3 9 4 14 5 17 13 6 12 7 8 6 2 18 15 10 0
dreamworks:dragon-vikings 92 78 47 52 36 34 49 31 28
dreamworks:puss-last-wish-figurer 94 57 43 49 27 29 24 32 46
dreamworks:wild-robot-figurer 83 48 17 24 41 14
`;
const hand = new Map(HAND.trim().split('\n').map(l => { const [id, ...n] = l.trim().split(' '); return [id, n.map(Number)]; }));
const url = f => new URL('../dist/data/' + f, import.meta.url);
const packs = Object.fromEntries(['birthday-pointless.json', 'dreamworks-pointless.json'].map(f => [f, JSON.parse(fs.readFileSync(url(f), 'utf8'))]));
const isHand = q => /sange|figurer|stemmer/.test(q.theme);

// One list of films with a hand-set level each (1–10, how well Danish players know it).
const levelsFile = new URL('./film-levels.json', import.meta.url);
const saved = JSON.parse(fs.readFileSync(levelsFile, 'utf8'));
const films = new Map();
for (const pack of Object.values(packs)) for (const q of pack) if (!isHand(q)) for (const a of q.answers) if (!films.has(a.text)) {
  const tier = saved[a.text];
  if (!tier) throw Error('No level for ' + a.text);
  films.set(a.text, { id: 'film/' + a.text, text: a.text, tier });
}
const known = familiarity([...films.values()], POPULARITY, 0.5);
// Puzzles about the letters of the Danish title are retired.
const B = 'disney-broad:', D = 'dreamworks:';
const RETIRED = new Set(['disney-pool-3', 'disney-pool-4', 'disney-pool-5', 'disney-pool-8', 'disney-pool-9',
  // Overlapping year lists, and lists nobody at a party knows.
  'disney-pool-1', 'disney-pool-2', 'disney-pool-13', 'disney-pool-14',
  ...['letters-A', 'letters-G', 'letters-Q', 'videofilm', 'renewal', 'two-periods', 'golden', 'pixar-era', 'stemmer-fire-klassikere'].map(x => B + x),
  ...['early-dreamworks', 'films-0407', 'egypt-album', 'spirit-album', 'trolls-world-tour-songs', 'trolls-band-songs'].map(x => D + x),
  // »Figures with their own profile on Pixar's site«: replaced by »Nævn en figur fra …« with every character.
  ...['woody-riley', 'biler', 'biler-2', 'nemo', 'monsters-inc', 'ratatouille', 'coco', 'de-utrolige', 'graesroedderne', 'luca', 'sjael', 'op', 'find-dory', 'toy-story-3', 'monsters-university', 'disney-heste', 'disney-insekter', 'lilo-stitch', 'mulan'].map(x => B + 'figurer-' + x),
  ...['madagascar-animals', 'croods-families', 'panda-masters', 'guardian-team', 'bad-guys-crew', 'monster-team', 'dragon-vikings', 'puss-last-wish-figurer', 'wild-robot-figurer'].map(x => D + x)]);
for (const f in packs) packs[f] = packs[f].filter(q => !RETIRED.has(q.id));
// The small print belongs under the question, not in it.
const VIDEO = ' Nummererede Disney-videofilm på D23’s liste tæller også.';
for (const q of Object.values(packs).flat()) if (q.question.includes(VIDEO)) { q.question = q.question.replace(VIDEO, ''); q.scope = ((q.scope || '').includes('D23') ? q.scope : (q.scope || '') + VIDEO).trim(); }
let answers = 0, tied = 0;
for (const [file, pack] of Object.entries(packs)) {
  for (const q of pack) {
    let pts;
    if (isHand(q)) {
      const raw = hand.get(q.id);
      if (raw?.length !== q.answers.length) throw Error(`${q.id}: ${raw?.length} estimates for ${q.answers.length} answers`);
      pts = spreadPoints(raw, { floor: raw.includes(0) ? 0 : 1 });
    } else pts = questionPoints(q.answers.map(a => known.get('film/' + a.text)), { cap: 12, focus: 1.8 });
    q.answers.forEach((a, i) => { a.score = a.estimated_score = pts[i]; if (!pts[i]) a.zero_reviewed = true; });
    const n = {}; for (const p of pts) n[p] = (n[p] || 0) + 1; answers += pts.length; tied += pts.filter(p => n[p] > 1).length;
  }
  fs.writeFileSync(url(file), JSON.stringify(pack));
}
console.log(`${answers} answers, ${tied} share a number with another answer in the same question.`);

// Every rarity pack gets fresh counts from its files, and the totals follow.
const FILES = {
  pointless: ['pointless-sand.json', 'story-characters.json'],
  'pointless-mixed': ['pointless-sand.json', 'story-characters.json', 'birthday-pointless.json', 'disney-characters.json'],
  'birthday-pointless': ['birthday-pointless.json', 'disney-characters.json'],
  'dreamworks-pointless': ['dreamworks-pointless.json', 'dreamworks-characters.json'],
  'pointless-animation': ['birthday-pointless.json', 'disney-characters.json', 'dreamworks-pointless.json', 'dreamworks-characters.json'],
};
const REVISION = 'pointless-characters-1', LEVELS = ['', 'Let', 'Normal', 'Svær', 'Ekspert'];
const manifestUrl = url('manifest.json'), manifest = JSON.parse(fs.readFileSync(manifestUrl, 'utf8'));
const cards = f => { const p = packs[f] || JSON.parse(fs.readFileSync(url(f), 'utf8')); return Array.isArray(p) ? p.map(q => ({ category: q.category })) : p.questions.map(q => ({ category: p.categories[q.c], level: LEVELS[q.d] })); };
const total = () => manifest.packs.filter(p => ['pointless', 'birthday-pointless', 'dreamworks-pointless'].includes(p.id)).reduce((s, p) => s + p.count, 0);
const before = total();
for (const p of manifest.packs) {
  if (!FILES[p.id]) continue;
  const list = FILES[p.id].flatMap(cards), cats = {};
  for (const q of list) cats[q.category] = (cats[q.category] || 0) + 1;
  delete p.file;
  p.files = FILES[p.id];
  p.count = p.defaultCount = p.friendlyCount = list.length;
  p.categories = Object.entries(cats).map(([name, count]) => ({ name, count, friendlyCount: count }));
  if (p.difficulties) { p.difficulties = {}; for (const l of LEVELS.slice(1)) p.difficulties[l] = list.filter(q => q.level === l).length; }
  p.dataRevision = REVISION;
}
const change = total() - before;
manifest.total += change; manifest.defaultTotal += change;
fs.writeFileSync(manifestUrl, JSON.stringify(manifest, null, 1));
