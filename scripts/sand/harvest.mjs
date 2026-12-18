// One-off: extract the complete, source-backed answer universes from the old
// Pointless packs into a compact file the new question builder works from.
// Usage: node scripts/sand/harvest.mjs  (needs the old dist/data/pointless*.json)
import fs from 'node:fs';
const read = f => JSON.parse(fs.readFileSync(new URL('../../dist/data/' + f, import.meta.url), 'utf8'));
const all = [...read('pointless.json'), ...read('pointless-everyday.json')];
const by = Object.fromEntries(all.map(q => [q.id, q]));
const ids = id => new Set(by[id].answers.map(a => a.id.split(':')[1]));
const strip = a => ({ text: a.text, aliases: [...new Set((a.aliases || []).filter(x => x && x !== a.text))] });

// Countries (195): names from the old v3 universe, attributes from complete sets.
const countryQ = by['pointless3:geo_all_states'];
const regionSets = {
  africa: 'pointless3:geo_region_africa', asia: 'pointless3:geo_region_asia', europe: 'pointless3:geo_region_europe',
  americas: 'pointless3:geo_region_americas', oceania: 'pointless3:geo_region_oceania',
  south_america: 'pointless3:geo_intermediate_region_south_america', caribbean: 'pointless3:geo_intermediate_region_caribbean',
  southern_europe: 'pointless3:geo_subregion_southern_europe', western_asia: 'pointless3:geo_subregion_western_asia',
  eastern_africa: 'pointless3:geo_intermediate_region_eastern_africa', western_africa: 'pointless3:geo_intermediate_region_western_africa'
};
const tags = {};
for (const [tag, id] of Object.entries(regionSets)) tags[tag] = ids(id);
for (const c of ['africa', 'europe', 'asia']) tags['landlocked_' + c] = ids('pointless3:geo_landlocked_' + c);
tags.borders_russia = ids('pointless4:geo_border_RUS');
tags.borders_china = ids('pointless4:geo_border_CHN');
const islandQ = all.find(q => q.predicate?.type === 'neighbor_count' && q.predicate.equals === 0);
tags.no_land_border = new Set(islandQ.answers.map(a => a.id.split(':')[1]));
for (const q of all.filter(q => q.id.startsWith('pointless4:geo_flag_'))) tags['flag_' + q.id.slice('pointless4:geo_flag_'.length)] = ids(q.id);
const capitals = {};
for (const q of all) for (const a of q.answers) if (a.id.startsWith('v4capital:')) { const [, code, slug] = a.id.split(':'); (capitals[code] ??= {})[slug] = strip(a); }
const countries = countryQ.answers.map(a => {
  const code = a.id.split(':')[1];
  return { code, ...strip(a), tags: Object.keys(tags).filter(t => tags[t].has(code)).sort(), capitals: Object.values(capitals[code] || {}) };
});

const list = id => by[id].answers.map(strip);
const out = {
  note: 'Harvested from the earlier Pointless packs (sources listed in dist/data/ATTRIBUTION.txt).',
  countries,
  municipalities: by['pointless3:dk_all_municipalities'].answers.map(a => ({ ...strip(a), text: a.text.replace(/ Kommune$/, ''), region: Object.entries({ '084': 'hovedstaden', '085': 'sjaelland', '083': 'syddanmark', '082': 'midtjylland', '081': 'nordjylland' }).find(([code]) => by['pointless3:dk_municipality_region_' + code]?.answers.some(b => b.id === a.id))?.[1] || 'nordjylland' })),
  towns: { over10000: list('pointless3:dk_urban_national_10000'), over25000: list('pointless3:dk_urban_national_25000'), over50000: list('pointless3:dk_urban_national_50000') },
  elements: list('pointless3:element_all'),
  elementOneLetter: list('pointless3:element_one_letter_symbol').map(a => a.text),
  pokemonGen1: list('pointless3:pk_generation_1'),
  pokemonGen1Types: Object.fromEntries(all.filter(q => /^pointless3:pk_type_\d+$/.test(q.id)).map(q => [q.question.match(/typen (\w+)/)[1], q.answers.map(a => a.text)])),
  monarchs: list('pointless4:history_dk_monarchs_all'),
  primeMinisters: list('pointless4:history_dk_prime_ministers_all'),
  usPresidents: list('pointless4:history_us_presidents_all'),
  nobelDenmark: list('pointless3:nobel_birth_dk'),
  unescoDenmark: list('pointless3:unesco_country_dk'),
  animals: Object.fromEntries(all.filter(q => /^pointless4:animal_group_/.test(q.id)).map(q => [q.id.slice('pointless4:animal_group_'.length), q.answers.map(strip)])),
  everyday: Object.fromEntries(all.filter(q => q.predicate?.family === 'dannet_everyday' && q.predicate.kind === 'all').map(q => [q.predicate.group, { question: q.question, answers: q.answers.map(strip) }]))
};
fs.writeFileSync(new URL('./harvest.json', import.meta.url), JSON.stringify(out));
console.log('countries', countries.length, 'tags', Object.keys(tags).length, 'animals', Object.keys(out.animals).join(','), '\neveryday', Object.entries(out.everyday).map(([k, v]) => k + ':' + v.answers.length).join(' '));
