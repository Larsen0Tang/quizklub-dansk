from pathlib import Path
from pointless_familiarity import rarity_score
import collections,json,re,string
h=Path(__file__).resolve().parent
data=h.parent/'dist/data'
initial=json.loads((h/'pointless-broad-base.json').read_text())
rows=[]
catalog=json.loads((h/'pointless-film-catalog.json').read_text())+json.loads((h/'numbered-videos.json').read_text())
for film in catalog:
 title=film['title']
 raw=title.lower().replace('’',"'")
 words=re.findall(r"[a-zæøå0-9]+(?:['-][a-zæøå0-9]+)*",raw.replace('&',' og '))
 letters=re.sub('[^a-zæøå]','',raw)
 rows.append(dict(y=film['year'],name=film['title'],aliases=film['aliases'],words=words,letters=letters,studio=film['studio']))
assert len(rows)==104 and len({r['name'] for r in rows})==104
title_rules='Brug titlen fra den danske version. Hvis filmen udkom under sit originale navn i Danmark, bruger vi det. Indledende ord som Den, De og Et tæller med. Tal og tegn springes over, når vi ser efter bogstaver. Engelske titler tæller stadig som svar, men ændrer ikke facit.'
word_rules=title_rules+' Tal og & tæller som ét ord hver. Bindestreger og apostroffer inde i et ord deler ikke ordet.'
date_rules='Studiernes officielle katalogår gælder; streamingpremierer tæller med. Afgrænsningen er til og med 2023.'
studio_starts={'both':'Disney Animation eller Pixar','disney':'Disney Animation, ikke Pixar','pixar':'kun Pixar'}
labels={'both':'DISNEY · PIXAR · NUMMEREREDE DISNEY-VIDEOFILM','disney':'KUN DISNEY ANIMATION','pixar':'KUN PIXAR'}
urls=['https://www.disneyanimation.com/films/','https://www.pixar.com/feature-films/']
seen={frozenset(a['text'] for a in q['answers']) for q in initial}
buckets=collections.defaultdict(list)
def take(studio,r):return studio=='both' or r['studio']==('Pixar' if studio=='pixar' else 'Disney Animation')
def candidate(theme,studio,clue,match,extra=title_rules):
 matchrows=[r for r in rows if take(studio,r) and match(r)]
 if not 10<=len(matchrows)<=52:return
 actual=frozenset(r['name'] for r in matchrows)
 if actual in seen:return
 # No counted copies with only one or two accepted films changed.
 if any(len(actual^other)<=2 for other in seen):return
 seen.add(actual)
 buckets[theme].append((studio,clue,matchrows,extra))
def each(theme,clue,fn,extra=title_rules,ss=('both','disney','pixar')):
 for st in ss:candidate(theme,st,clue,fn,extra)
def in_span(x,a,b):return a<=x<=b
years=[1937,1950,1960,1970,1980,1989,1995,2000,2005,2010,2015,2020,2023]
for a,b in [(1937,1959),(1937,1979),(1937,1989),(1950,1989),(1960,1999),(1970,1999),(1970,2009),(1980,2009),(1985,1999),(1985,2004),(1989,2004),(1990,2009),(1990,2019),(1995,2009),(1995,2019),(1995,2023),(2000,2009),(2000,2014),(2000,2019),(2005,2014),(2005,2019),(2005,2023),(2010,2019),(2012,2023),(2015,2023),(2016,2023)]:
 each('udgivelsesår',f'udgivet fra {a} til og med {b}',lambda r,a=a,b=b:in_span(r['y'],a,b),date_rules)
for a,b in [(1950,1990),(1960,2000),(1970,2010),(1980,2000),(1980,2010),(1980,2020),(1990,2010),(1990,2020),(2000,2010),(2000,2020),(1990,2000),(2010,2020)]:
 each('filmårtier',f'fra {a}’erne eller {b}’erne',lambda r,a=a,b=b:r['y']//10 in (a//10,b//10),date_rules)
alphabet='abcdefghijklmnopqrstuvwxyzæøå'
def letter_span(char,a,b):return char in alphabet[alphabet.index(a):alphabet.index(b)+1]
for a,b in [('v','å'),('r','ø'),('a','e'),('a','i'),('c','m'),('e','l'),('f','n'),('g','r'),('h','s'),('m','s'),('m','z'),('n','w'),('p','z'),('r','z'),('s','z')]:
 for theme,position,idx in [('første bogstav','første',0),('sidste bogstav','sidste',-1)]:
  each(theme,f'hvis danske titels {position} bogstav ligger fra {a.upper()} til {b.upper()}',lambda r,a=a,b=b,idx=idx:bool(r['letters']) and letter_span(r['letters'][idx],a,b))
for ch in 'abcdefghilmnoprstuwyæøå':
 each('bogstaver i titlen',f'hvis danske titel indeholder bogstavet {ch.upper()}',lambda r,ch=ch:ch in r['letters'])
for kind,names in [('vokal','aeiouyæøå'),('konsonant','bcdfghjklmnpqrstvwxz')]:
 for idx,what in [(0,'begynder'),(-1,'slutter')]:
  each('første og sidste bogstav',f'hvis danske titel {what} med en {kind}',lambda r,idx=idx,names=names:bool(r['letters']) and r['letters'][idx] in names)
for ch1,ch2 in [('a','i'),('a','o'),('e','i'),('e','o'),('r','t'),('l','n'),('s','t'),('m','n'),('a','t'),('e','l'),('r','s'),('a','l'),('o','n'),('n','d'),('e','d'),('t','y'),('o','r'),('ø','r'),('æ','n'),('å','e')]:
 each('bogstavpar',f'hvis danske titel indeholder både {ch1.upper()} og {ch2.upper()}',lambda r,a=ch1,b=ch2:a in r['letters'] and b in r['letters'])
for a,b in [(2,5),(3,7),(4,7),(5,8),(5,11),(6,12),(7,10),(7,13),(8,12),(9,14),(10,15),(12,17),(14,20),(16,28)]:
 each('titellængde',f'hvis danske titel har mellem {a} og {b} bogstaver (begge grænser medregnet)',lambda r,a=a,b=b:in_span(len(r['letters']),a,b))
for a,b in [(1,1),(2,2),(3,3),(4,9),(1,2),(2,3),(3,9),(2,9)]:
 clue=(f'har præcis {a} '+('ord' if a>1 else 'ord')) if a==b else (f'har mindst {a} ord' if b==9 else f'har {a} eller {b} ord')
 each('ord i titlen',f'hvis danske titel {clue}',lambda r,a=a,b=b:in_span(len(r['words']),a,b),word_rules)
for a,b in [(1937,1989),(1950,1999),(1989,2010),(1990,2019),(1995,2023),(2000,2019),(2000,2023),(2010,2023)]:
 for low,high in [('a','m'),('n','å')]:
  each('titel og år',f'udgivet {a}–{b}, hvis danske titel begynder med et bogstav fra {low.upper()} til {high.upper()}',lambda r,a=a,b=b,lo=low,hi=high:in_span(r['y'],a,b) and bool(r['letters']) and letter_span(r['letters'][0],lo,hi),date_rules+' '+title_rules,ss=('both','disney'))
 for wordlen,clue in [(1,'er ét ord'),(2,'har mindst to ord')]:
  each('ord og år',f'udgivet {a}–{b}, hvis danske titel {clue}',lambda r,a=a,b=b,v=wordlen:in_span(r['y'],a,b) and (len(r['words'])==1 if v==1 else len(r['words'])>=2),date_rules+' '+word_rules,ss=('both','disney'))
for n,k in [(2,0),(2,1),(3,0),(3,1),(3,2),(5,0),(5,1),(5,2),(5,3),(5,4)]:
 if n==2:clue='i et lige år' if k==0 else 'i et ulige år'
 else:continue
 each('årstal',f'udgivet {clue} fra 1989 til og med 2023',lambda r,n=n,k=k:r['y']>=1989 and r['y']%n==k,date_rules)

# Interleave all families while selecting. Maintain diverse candidate banks without repeated answer sets.
expanded=[]
idx=0
while len(expanded)<208 and any(buckets.values()):
 for theme,v in buckets.items():
  if not v:continue
  st,clue,records,extra=v.pop(0)
  idx+=1
  slug='disney-pool-'+str(idx)
  ans=[]
  for j,r in enumerate(records):
   est=rarity_score(r['name'])
   ans.append(dict(id=slug+':'+str(j),text=r['name'],aliases=list(dict.fromkeys(r['aliases'])),score=est,estimated_score=est,zero_reviewed=True))
  if st=='both':lead='Nævn en spillefilm fra Disney Animation eller Pixar'
  elif st=='disney':lead='Nævn en spillefilm fra Disney Animation'
  else:lead='Nævn en spillefilm fra Pixar'
  punctuation=', ' if clue.startswith('hvis') else ' '
  q=lead+punctuation+clue+'.'+(' Kun Disney Animation, ikke Pixar eller Disney-videofilm.' if st=='disney' else ' Kun Pixar, ikke Disney Animation.' if st=='pixar' else ' Nummererede Disney-videofilm på D23’s liste tæller også.')
  note='Kun spillefilm i studiernes kataloger til og med 2023.'
  if extra==date_rules:note='Studiernes katalogår gælder. Kun film til og med 2023.'
  if title_rules in extra:
   note='Dansk udgivelsestitel. Første ord tæller med. Film til og med 2023.'
   if 'bogstav' in clue and ('første' in clue or 'sidste' in clue or 'begynder' in clue):note+=' Se bort fra tal og tegn.'
   if word_rules in extra:note+=' & tæller som ét ord, ligesom tal; ord med bindestreg tæller som ét.'
   if 'vokal' in clue or 'konsonant' in clue:note+=' Vokaler: A, E, I, O, U, Y, Æ, Ø og Å.'
   if theme=='titellængde':note+=' Kun bogstaver tæller, ikke tal, tegn eller mellemrum.'
  sources=urls+['https://d23.com/a-to-z/video/'] if st=='both' else urls[:1] if st=='disney' else urls[1:]
  expanded.append(dict(id=slug,category='Disney',theme=theme,question=q,catalogUniverse='film',clueNote=note,includesNumberedVideos=st=='both',scope=extra+' Kun spillefilm fra studiernes officielle animationskataloger til og med 2023.'+(' Også nummererede animerede Disney-videofilm på D23’s liste.' if st=='both' else '')+' Sjældenhedspoint er skøn.',sourceUrl=sources[0],sourceUrls=sources,studioLabel=labels[st],closedSet=True,broad=True,answer_count=len(ans),answer_set_complete=True,party_friendly=True,scoring_mode='simulation',answers=ans,others=[]))
  if len(expanded)>=208:break
# Retain a small, deliberately sampled catalog-trivia reserve, not every generated permutation.
# IDs remain stable because the original enumeration is unchanged.
topic_limits={'udgivelsesår':2,'filmårtier':2,'første bogstav':1,'sidste bogstav':1,
 'bogstaver i titlen':1,'ord i titlen':1,'titellængde':1}
published=[]
kept=collections.Counter()
for q in expanded:
 theme=q['theme']
 if kept[theme] >= topic_limits.get(theme,0):continue
 kept[theme]+=1
 published.append(q)
allq=initial+published
assert sum(q['theme'] in {'figurer','sange'} for q in allq)>len(allq)/2
assert len({q['question'] for q in allq})==len(allq)
assert len({frozenset(a['text'] for a in q['answers']) for q in allq})==len(allq)
print(collections.Counter(q['theme'] for q in allq))
(data/'birthday-pointless.json').write_text(json.dumps(allq,ensure_ascii=False,separators=(',',':')))
m=data/'manifest.json';o=json.loads(m.read_text());full=next(x for x in o['packs'] if x['id']=='birthday-pointless');o['total']+=len(allq)-full['count']
cats=[dict(name='Disney',count=sum(q['category']=='Disney' for q in allq)),dict(name='Pixar',count=sum(q['category']=='Pixar' or (q['category']=='Disney' and q.get('studioLabel')=='KUN PIXAR') for q in allq))]
full.update(count=len(allq),defaultCount=len(allq),friendlyCount=len(allq),categories=cats)
mix=next(x for x in o['packs'] if x['id']=='pointless-mixed');orig=next(x for x in o['packs'] if x['id']=='pointless');mix.update(count=orig['count']+len(allq),defaultCount=orig['defaultCount']+len(allq),friendlyCount=orig['friendlyCount']+len(allq),categories=orig['categories']+cats);m.write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
print(cats)
