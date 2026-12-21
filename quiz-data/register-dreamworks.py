import json,pathlib,sys
root=pathlib.Path(__file__).resolve().parent.parent
d=root/'dist/data'
p=d/'manifest.json'
manifest=json.loads(p.read_text())
disney=next(x for x in manifest['packs'] if x['id']=='birthday-pointless')
questions=json.loads(pathlib.Path(sys.argv[1]).read_text())
assert len(questions)>=12 and len({q['id'] for q in questions})==len(questions)
for q in questions:
 assert q['category']=='DreamWorks' and q['broad'] and q['closedSet'] and q['answer_set_complete']
 q['kind']='rarity'
 q['answer_count']=len(q['answers'])
 (terms,ids)=([a['text'] for a in q['answers']],[a['id'] for a in q['answers']])
 assert len(set(terms))==len(set(ids))==len(terms)>=5
 assert q['sourceUrls'] and q['sourceUrl'].startswith('https://')
(d/'dreamworks-pointless.json').write_text(json.dumps(questions,ensure_ascii=False,separators=(',',':'))+'\n')
count=len(questions)
cats=[dict(name='DreamWorks',count=count)]
p1=dict(id='dreamworks-pointless',title='DreamWorks',files=['dreamworks-pointless.json'],count=count,defaultCount=count,friendlyCount=count,reviewCount=0,categories=cats,kind='rarity')
both=disney['count']+count
p2=dict(id='pointless-animation',title='Disney/Pixar + DreamWorks',files=['birthday-pointless.json','dreamworks-pointless.json'],count=both,defaultCount=both,friendlyCount=both,reviewCount=0,categories=disney['categories']+cats,kind='rarity')
for entry in (p1,p2):
 old=next((x for x in manifest['packs'] if x['id']==entry['id']),{})
 if 'dataRevision' in old:entry['dataRevision']=old['dataRevision']
manifest['packs']=[x for x in manifest['packs'] if x['id'] not in {p1['id'],p2['id']}]+[p1,p2]
physical=[x for x in manifest['packs'] if x['id'] not in {'pointless-animation','pointless-mixed'}]
manifest['total']=sum(x['count'] for x in physical)
manifest['defaultTotal']=sum(x['defaultCount'] for x in physical)
p.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
