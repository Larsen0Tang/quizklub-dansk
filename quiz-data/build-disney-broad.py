from pathlib import Path
from pointless_familiarity import rarity_score
import json,re,collections
h=Path(__file__).resolve().parent.parent;data=h/'dist/data'; source=h/'quiz-data'
films=[(int(l.split('|')[0]),l.split('|')[1]) for l in (source/'studio-titles.txt').read_text().splitlines() if l]
pixar_films=[(int(l.split('|')[0]),l.split('|')[1]) for l in (source/'pixar-titles.txt').read_text().splitlines() if l]
pixar_url='https://www.pixar.com/feature-films/'
video_url='https://d23.com/a-to-z/video/'
videos=[(int(l.split('|')[0]),l.split('|')[1]) for l in (source/'numbered-videos.txt').read_text().splitlines() if l]
studio_and_pixar=sorted(films+pixar_films+videos)
prin='Snehvide~Snow White;Askepot~Cinderella;Aurora~Tornerose~Sleeping Beauty;Ariel;Belle;Jasmin~Jasmine;Pocahontas;Mulan~Fa Mulan;Tiana;Rapunzel;Merida~Mérida;Vaiana~Moana;Raya'.split(';')
furl='https://www.disneyanimation.com/films/'
def rows_between(a,b):return [txt for y,txt in studio_and_pixar if a<=y<=b]
def listify(s):return s.split(';')
out=[]
def add(slug,theme,prompt,answers,scope,src=furl,level=None,min_answers=10):
 if len(answers)<min_answers:raise ValueError((slug,len(answers)))
 items=[]
 for i,s in enumerate(answers):
  text,*aliases=s.split('~')
  score=rarity_score(text)
  items.append(dict(id=slug+':'+str(i),text=text,aliases=aliases,score=score,estimated_score=score,zero_reviewed=True))
 out.append(dict(id='disney-broad:'+slug,theme=theme,category='Disney',question=prompt,scope=scope+' Danske og engelske navne eller titler tæller. Pointene for sjældenhed er skøn.',sourceUrl=src,closedSet=True,broad=True,answer_count=len(items),answer_set_complete=True,party_friendly=True,scoring_mode='simulation',answers=items,others=[]))
scope='Spillefilm fra Walt Disney Animation Studios eller Pixar i de to officielle animationskataloger. Katalogernes udgivelsesår gælder. Også film med streamingpremiere og katalogets blandinger af animation og realfilm.'
add('princess','figurer','Nævn en officiel Disney-prinsesse.',prin,'Disneys egen Disney Princess-gruppe. Anna og Elsa er Frost-figurer, men ikke i denne gruppe.','https://princess.disney.com/')
add('pre2000','klassikere','Nævn en animeret Disney-film fra før 2000.',rows_between(1937,1999),scope)
add('new2000','nyere film','Nævn en animeret Disney-film fra 2000 til og med 2023.',rows_between(2000,2023),scope)
add('golden','klassikere','Nævn en animeret Disney-film fra 1937 til og med 1967.',rows_between(1937,1967),scope)
add('eighties90','klassikere','Nævn en animeret Disney-film fra 1980’erne eller 1990’erne.',rows_between(1980,1999),scope)
add('renewal','nyere film','Nævn en animeret Disney-film fra 1989 til og med 2010.',rows_between(1989,2010),scope)
add('after2010','nyere film','Nævn en animeret Disney-film fra 2010 til og med 2023.',rows_between(2010,2023),scope)
add('two-periods','klassikere','Nævn en animeret Disney-film fra 1950’erne, 1960’erne eller 1970’erne.',rows_between(1950,1979),scope)
add('princess-film','figurer','Nævn en Disney-film, der introducerer en af de officielle Disney-prinsesser.',listify('Snehvide og de syv små dværge~Snow White and the Seven Dwarfs~Snehvide;Askepot~Cinderella;Tornerose~Sleeping Beauty;Den lille havfrue~The Little Mermaid;Skønheden og Udyret~Beauty and the Beast;Aladdin;Pocahontas;Mulan;Prinsessen og frøen~The Princess and the Frog;To på flugt~Tangled;Modig~Brave;Vaiana~Moana;Raya og den sidste drage~Raya and the Last Dragon'),'Den første animerede spillefilm med prinsessen. Pixar-filmen Modig tæller, fordi Merida er en officiel Disney-prinsesse.','https://princess.disney.com/')
# Danish title, with the official title used in Denmark where untranslated.
alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ'
def initial(x):
 return next(c for c in x.split('~')[0].upper() if c in alphabet)
for a,b in [('A','F'),('G','P'),('Q','Å')]:
 chunk=[x for _,x in studio_and_pixar if initial(x) in alphabet[alphabet.index(a):alphabet.index(b)+1]]
 add('letters-'+a,'titler','Nævn en film fra Disney Animation eller Pixar, hvis danske titel begynder med et bogstav fra '+a+' til '+b+'.',chunk,'Spillefilm fra Disney Animation eller Pixar gennem 2023. Den danske udgivelsestitel afgør bogstavet; hvis der ikke er en oversat titel, gælder det originale navn. Første ord tæller med. Tal og tegn springes over.')
add('videofilm','filmserier','Nævn en af Disneys nummererede tegnefilm, som udkom direkte på video.', [f for _,f in videos],'Kun nummererede animerede spillefilm på Disneys D23-videoliste, inklusive Løvernes konge 3 (The Lion King 1½). Disney Animation- og Pixar-biograffilm tæller ikke.',video_url)
pixar=[title for _,title in pixar_films]
add('pixar','studier','Nævn en Pixar-spillefilm.',pixar,'Pixars officielle spillefilm fra Toy Story (1995) til og med Elemental (2023), inklusive film med streamingpremiere.',pixar_url)
out[-1]['category']='Pixar'
add('pixar-era','studier','Nævn en Pixar-spillefilm fra 2010 til og med 2023.',[title for year,title in pixar_films if year>=2010],'Pixars officielle spillefilm, inklusive film med streamingpremiere.',pixar_url)
out[-1]['category']='Pixar'

for q in out:
 slug=q['id'].split(':')[-1]
 if slug in ('pixar','pixar-era'):
  q['question']=('Nævn en spillefilm fra 1995 til 2023. Kun Pixar, ikke Disney Animation.' if slug=='pixar' else 'Nævn en spillefilm fra 2010 til 2023. Kun Pixar, ikke Disney Animation.')
  q['studioLabel']='KUN PIXAR'
 elif slug=='princess':
  q['question']='Nævn en figur fra den officielle Disney Princess-gruppe. Anna og Elsa tæller ikke.'
  q['studioLabel']='OFFICIELLE DISNEY-PRINSESSER'
 elif slug=='videofilm':
  q['studioLabel']='NUMMEREREDE DISNEY-VIDEOFILM'
  q['clueNote']='Fx en nummereret efterfølger. Kun titler på Disneys D23-videoliste.'
 elif slug=='princess-film':
  q['question']='Nævn en film, hvor en officiel Disney-prinsesse optræder for første gang. Disney Animation eller Pixar.'
  q['studioLabel']='DISNEY ANIMATION ELLER PIXAR'
 else:
  q['question']=q['question'].replace('en animeret Disney-film','en spillefilm fra Disney Animation eller Pixar').replace('en Disney-film, hvis','en film fra Disney Animation eller Pixar, hvis')
  q['studioLabel']='DISNEY ANIMATION ELLER PIXAR'
 if slug in {'pre2000','new2000','golden','eighties90','renewal','after2010','two-periods','letters-A','letters-G','letters-Q'}:
  q['sourceUrls']=[furl,pixar_url,video_url]
  q['question']=q['question'].replace('fra Disney Animation eller Pixar','fra Disney eller Pixar')
  q['studioLabel']='DISNEY · PIXAR · NUMMEREREDE DISNEY-VIDEOFILM'
  q['scope']+=' Nummererede animerede Disney-videofilm på Disneys D23-liste tæller også med.'
  q['includesNumberedVideos']=True
catalog={r['title']:r for r in json.loads((source/'pointless-film-catalog.json').read_text())}
facts=json.loads((source/'pointless-featured-facts.json').read_text())
for fact in facts:
 if 'filmTitles' in fact:
  answers=['~'.join([title,*catalog[title]['aliases']]) for title in fact['filmTitles']]
 else: answers=fact['answers'].split(';')
 add(fact['id'],fact['theme'],fact['question'],answers,fact['scope'],fact['sourceUrls'][0],min_answers=8)
 q=out[-1]
 q['sourceUrls']=fact['sourceUrls']
 q['factKey']=fact['id']
 q['subjectGroup']=fact['group']
 q['studioLabel']={'figurer':'FIGURER','sange':'SANGE PÅ DANSK','filmpriser':'FILMPRISER','stemmer':'DANSKE STEMMER'}.get(fact['theme'],'DISNEY & PIXAR')
 q['clueNote']=fact['scope']
 if 'filmTitles' in fact:q['catalogUniverse']='film'
for q in out:
 slug=q['id'].split(':')[-1]
 if q.get('factKey'):continue
 if slug!='princess':q['catalogUniverse']='film'
 if slug.startswith('letters-'):q['clueNote']='Dansk udgivelsestitel. Første ord tæller med. Se bort fra tal og tegn.'
 if slug in ('pre2000','new2000','golden','eighties90','renewal','after2010','two-periods'):
  q['clueNote']='Studiernes katalogår gælder. Kun film til og med 2023.'
p=data/'birthday-pointless.json';p.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
m=data/'manifest.json'; o=json.loads(m.read_text()); full=next(x for x in o['packs'] if x['id']=='birthday-pointless');o['total']+=len(out)-full['count']
cats=[dict(name=n,count=sum(q['category']==n for q in out)) for n in ('Disney','Pixar')]
full.pop('difficulties',None);full.update(count=len(out),defaultCount=len(out),friendlyCount=len(out),categories=cats)
mix=next(x for x in o['packs'] if x['id']=='pointless-mixed');orig=next(x for x in o['packs'] if x['id']=='pointless');mix.update(count=orig['count']+len(out),categories=orig['categories']+cats);m.write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
print(cats,[(q['id'],q['answer_count']) for q in out])
