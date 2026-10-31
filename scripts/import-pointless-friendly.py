#!/usr/bin/env python3
"""Add the 2026-10-31 user pack as data only; never execute ZIP contents.

Keep the earlier factual bank, require 12 distinct meanings, merge documented
DanNet synonyms, and curate broad opening prompts for the default party deck.
Rerunning with the same archive is deterministic.
"""
import argparse
import collections
import copy
import hashlib
import json
import re
import zipfile
from pathlib import Path

MARKER = '\n\nPOINTLESS — TILGÆNGELIGE SPØRGSMÅL 2026-10-31\n'
compact = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
digest = lambda v: hashlib.sha256(compact(v).encode()).hexdigest()

def terms(a):
    return list(dict.fromkeys(x for x in [a.get('text'), *a.get('aliases', [])] if isinstance(x, str) and x.strip()))

def friendly(q):
    """Editorial curation, not a measured probability of players knowing answers."""
    p, m = q['predicate'], q['source_module']
    common = sum(a['score'] >= 40 for a in q['answers'])
    if q['estimated_entry_difficulty'] != 'let' or common < 4:
        return False
    if m == 'everyday':
        return p.get('kind') == 'all'
    if m == 'animal_words':
        return not p.get('conditions')
    if m == 'foods':
        return True
    if m == 'geography':
        if p.get('type') in ['all_countries', 'landlocked', 'capitals']:
            return True
        return p.get('type') == 'flag' and len(p) == 2 and len(p.get('contains_colors', p.get('features_any', []))) == 1
    return m == 'science' and p.get('family') == 'elements' and p.get('kind') == 'all'

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('archive', type=Path)
    ap.add_argument('--repo', type=Path, default=Path(__file__).resolve().parents[1])
    args = ap.parse_args()
    with zipfile.ZipFile(args.archive) as z:
        bank = json.loads(z.read('pointless_dansk_1000_spil.json'))
        registry = json.loads(z.read('facitregister.json'))['entities']
        notices = z.read('KILDER_OG_LICENSER.txt').decode('utf-8-sig')
    assert bank['metadata']['schema_version'] == '4.0.0'
    out = args.repo / 'dist'
    questions = [q for q in json.loads((out/'data/pointless.json').read_text('utf-8')) if not q['id'].startswith('pointless4:')]
    for q in questions:
        q.pop('party_friendly', None)
    entity_path = out/'pointless-entities.js'
    raw = entity_path.read_text('utf-8').split('export const POINTLESS_ENTITIES=', 1)[1].strip().rstrip(';')
    entities = [e for e in json.loads(raw) if not e['id'].startswith('v4')]
    mapped = {}
    for entity_id, e in registry.items():
        synsets = sorted(e.get('facts', {}).get('dannet_synset_ids', []))
        if synsets:
            mapped[entity_id] = 'v4word:' + digest(synsets)[:24]
        else:
            prefix, _, rest = entity_id.partition(':')
            mapped[entity_id] = 'v4' + (prefix if rest else entity_id.split('_')[0]) + ':' + (rest or entity_id)
    grouped = {}
    for entity_id, e in registry.items():
        mid = mapped[entity_id]
        item = grouped.setdefault(mid, {'id': mid, 'text': e['text'], 'aliases': []})
        item['aliases'] = list(dict.fromkeys(item['aliases'] + terms(e)))
    # Ambiguities and question-specific aliases are retained, never expanded into
    # a constrained question's accepted spelling list.
    for q in bank['questions']:
        for a in q['answers']:
            e = grouped[mapped[a['id']]]
            e['aliases'] = list(dict.fromkeys(e['aliases'] + terms(a)))
        for alias, ids in q.get('global_ambiguities', {}).items():
            for aid in ids:
                e = grouped[mapped[aid]]
                if alias not in e['aliases']:
                    e['aliases'].append(alias)
    entities.extend(grouped.values())
    counts = collections.Counter()
    by_signature = {tuple(sorted(a['id'] for a in q['answers'])): q for q in questions}
    existing_source = {q['sourceId'] for q in questions}
    for src in bank['questions']:
        assert src['answer_set_complete'] is True
        if len(src['answers']) < 12:
            counts['below_12_source_answers'] += 1
            continue
        q = copy.deepcopy(src)
        groups = collections.defaultdict(list)
        for a in q['answers']:
            assert type(a['score']) is int and 0 <= a['score'] <= 100
            assert a['score'] == a['estimated_score']
            assert a['score'] != 0 or a['zero_reviewed']
            groups[mapped[a['id']]].append(a)
        if len(groups) < 12:
            counts['below_12_distinct_meanings'] += 1
            continue
        answers = []
        for mid, members in groups.items():
            # A rare synonym must not turn a familiar thing into a cheap answer.
            winner = max(members, key=lambda a: (a['score'], -len(a['text'])))
            a = copy.deepcopy(winner)
            a.update(id=mid, entity_id=mid, source_entity_id=winner['id'],
                     aliases=list(dict.fromkeys(t for x in members for t in terms(x))))
            if len(members) > 1:
                a['source_synonyms'] = [{'id': x['id'], 'text': x['text'], 'score': x['score']} for x in members]
                a['score_adjustment'] = 'same_meaning_highest_source_score'
                counts['merged_synonym_rows'] += len(members) - 1
            answers.append(a)
        if src['source_module'] in ['everyday', 'animal_words']:
            q['source_scope'] = src['scope']
            q['scope'] = re.sub(r'Hvert opslagsord er et svar;|Ét opslagsord er ét svar\.|sammensatte ord og registrerede synonymer tæller\.', '', src['scope'])
            q['scope'] += ' Quizklub: dokumenterede synonymer med samme betydning er ét svar og kan kun bruges én gang. De får samme point som det mest kendte navn. Eventuelle bogstavkrav skal stadig opfyldes af det danske navn.'
        q.update(answers=answers, answer_count=len(answers), sourceId=src['id'], id='pointless4:'+src['id'],
                 pack='pointless_dansk_1000_2026_10_31', kind='rarity', needsReview=False,
                 source_version=src['version'], source_answer_count=src['answer_count'])
        q['scoped_aliases'] = bool(re.search(r'bogstav|navn.*(begynder|slutter|indeholder)', q['question'], re.I))
        for field in ['entry_anchor_ids', 'accessible_anchor_ids']:
            q[field] = list(dict.fromkeys(mapped[x] for x in src.get(field, []) if mapped[x] in groups))
        q['global_ambiguities'] = {alias: list(dict.fromkeys(mapped[i] for i in ids)) for alias, ids in src.get('global_ambiguities', {}).items()}
        zeros = sorted((a for a in answers if a['score'] == 0), key=lambda a:a['id'])
        # Preserve the established rare-zero cap of 2%, including after merging.
        for a in zeros[len(answers)//50:]:
            a.update(source_score=0, source_estimated_score=0, source_zero_reviewed=True,
                     score=1, estimated_score=1, zero_reviewed=False, score_adjustment='rare_zero_cap_after_meaning_merge')
            counts['zero_adjustments'] += 1
        q['zero_answer_ids'] = [a['id'] for a in answers if a['score']==0]
        q['simulated_zero_count'] = len(q['zero_answer_ids'])
        q['lowest_score'] = min(a['score'] for a in answers)
        q['highest_score'] = max(a['score'] for a in answers)
        q['party_friendly'] = friendly(q)
        # Cross-bank dedup uses original IDs; merged dictionary meanings use
        # their stable synset key. Namespacing alone never makes a fresh set.
        signature = tuple(sorted(next(iter(members))['id'] if len(members)==1 else mid for mid,members in groups.items()))
        prior = by_signature.get(signature)
        if prior or src['id'] in existing_source:
            if prior and q['party_friendly']:
                prior['party_friendly'] = True
            counts['duplicate_answer_sets_or_source_ids'] += 1
            continue
        by_signature[signature] = q
        q['family'] = 'pointless-set:'+digest(signature)
        q['version'] = digest([q['source_version'], q['scope'], [(a['id'], a['score'], a['aliases']) for a in answers]])[:16]
        questions.append(q)
        counts['added_questions'] += 1
    # A straightforward broad country prompt is also a friendly opener.
    for q in questions:
        if q['sourceId'] == 'geo_all_states':
            q['party_friendly'] = True
    manifest_path = out/'data/manifest.json'
    manifest = json.loads(manifest_path.read_text('utf-8'))
    pack = next(p for p in manifest['packs'] if p['id']=='pointless')
    cats = collections.Counter(q['category'] for q in questions)
    friendly_cats = collections.Counter(q['category'] for q in questions if q.get('party_friendly'))
    pack.update(count=len(questions), defaultCount=len(questions), reviewCount=0,
                files=['pointless.json', 'pointless-everyday.json'],
                friendlyCount=sum(friendly_cats.values()),
                categories=[{'name': name, 'count': n, 'friendlyCount': friendly_cats[name]} for name,n in sorted(cats.items())])
    manifest['total'] = sum(p['count'] for p in manifest['packs'])
    manifest['defaultTotal'] = sum(p['defaultCount'] for p in manifest['packs'])
    report = {'archive':args.archive.name, 'sha256':hashlib.sha256(args.archive.read_bytes()).hexdigest(),
              'source_questions':len(bank['questions']), **counts, 'total_questions':len(questions),
              'friendly_questions':sum(friendly_cats.values()), 'friendly_categories':dict(friendly_cats),
              'editorial_policy':'At least 12 meanings; friendly prompts use broad everyday themes and at least four source-estimated familiar answers. This is editorial curation, not tested survey accessibility.'}
    (out/'data/pointless.json').write_text(compact([q for q in questions if q['id'].startswith('pointless3:')])+'\n','utf-8')
    (out/'data/pointless-everyday.json').write_text(compact([q for q in questions if q['id'].startswith('pointless4:')])+'\n','utf-8')
    entity_path.write_text('// Canonical source universes; see data/POINTLESS-SOURCES.txt.\nexport const POINTLESS_ENTITIES='+compact(entities)+';\n','utf-8')
    manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n','utf-8')
    text = ('Tilføjet brugerens nye pakke. Mindst 12 forskellige betydninger kræves. Dokumenterede DanNet-synonymer med identiske synsets er samlet; højeste eksisterende pointtal bruges for betydningen. '
            'Kun spørgsmålets kvalificerende navne kan opfylde bogstavkrav. Tidligere spørgsmål og point er bevaret. Ingen indeholdte scripts er kørt. '
            'Point er fortsat estimater; nulsvar er begrænset til højst 2 % af de forskellige svar. Originale id’er, pointtilpasninger, scope og versioner er gemt. '
            'For alle er et redaktionelt udvalg af brede, genkendelige emner. De øvrige spørgsmål findes under Hele banken.\n\n'+json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    for filename, suffix in [('POINTLESS-SOURCES.txt',text+'\nORIGINALE KILDER OG LICENSER\n'+notices+'\n\nKILDEREGISTER\n'+json.dumps(bank.get('sources',[]),ensure_ascii=False,indent=2)),('ATTRIBUTION.txt',text+'\nFuld kildeangivelse: POINTLESS-SOURCES.txt\n')]:
        path=out/'data'/filename
        base=path.read_text('utf-8').split(MARKER)[0]
        path.write_text(base+MARKER+suffix,'utf-8')
    (args.repo/'scripts/pointless-friendly-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf-8')
    print(json.dumps(report,ensure_ascii=True,indent=2))

if __name__=='__main__':
    main()
