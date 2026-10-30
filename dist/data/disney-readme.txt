DISNEY-QUIZ — 5.000 SPØRGSMÅL PÅ DANSK
Version 1.0 · 30. oktober 2026

INDHOLD

Pakken indeholder præcis 5.000 spørgsmål. Hvert spørgsmål har fire
svarmuligheder, A–D, og ét markeret korrekt svar.

1 — Meget let: 1.000 spørgsmål, ID DISNEY-00001 til DISNEY-01000.
2 — Let:       1.000 spørgsmål, ID DISNEY-01001 til DISNEY-02000.
3 — Middel:    1.000 spørgsmål, ID DISNEY-02001 til DISNEY-03000.
4 — Svær:      1.000 spørgsmål, ID DISNEY-03001 til DISNEY-04000.
5 — Ekspert:   1.000 spørgsmål, ID DISNEY-04001 til DISNEY-05000.

På hvert niveau er A korrekt 250 gange, B 250 gange, C 250 gange og
D 250 gange. Rækkefølgen af spørgsmål og svar er blandet. Facit er
ikke knyttet til en fast svarposition.

FILFORMATER

Disney_5000_spoergsmaal.xlsx
  Excel-fil med en introduktion og en fane pr. sværhedsgrad.
  Filtre gør det muligt at vælge bestemte film og emner.
  A: ID. B: spørgsmål. C–F: de fire svarmuligheder.
  G: korrekt bogstav. H: korrekt svar i fuld tekst.
  I: film eller emne. J: kategori. K: kildereference.
  Skjul G–K, når arket vises til deltagere. Emne og kildelink kan
  indeholde filmnavne eller årstal, som afslører svaret.

Disney_5000_spoergsmaal.csv
  De samme 5.000 spørgsmål i én tabel. Filen er semikolonsepareret
  UTF-8 med BOM, så æ, ø og å fungerer ved almindelig Excel-import.
  Første række er kolonnenavne. Der er 13 kolonner:
  ID; Sværhedsgrad; Niveau; Kategori; Film eller emne; Spørgsmål;
  A; B; C; D; Korrekt bogstav; Korrekt svar; Kildereference.
  Vælg UTF-8 og semikolon, hvis dit program spørger ved import.

Disney_5000_spoergsmaal.json
  Et objekt med metadata og en questions-liste på 5.000 elementer.
  Hvert spørgsmål indeholder:
    id                — stabilt ID inden for denne version
    difficulty        — heltal fra 1 til 5
    difficulty_label  — dansk navn på sværhedsgraden
    category          — emnegruppe
    work              — film, serie eller andet emne
    question          — selvstændig dansk spørgsmålstekst
    options           — objekt med felterne A, B, C og D
    correct_option    — bogstavet A, B, C eller D
    correct_answer    — det korrekte svar i fuld tekst
    source_url        — en relevant opslagsreference
  Vis question og options i selve spillet. Vis først facit, når
  deltageren har svaret. work og source_url er redaktionelle metadata.

Laes_mig.txt
  Denne vejledning.

SVÆRHEDSGRADER

Meget let: Kendte hovedfigurer, dyr og central grundhandling.
Let: Figurnavne, relationer, sange og velkendte steder.
Middel: Flere handlingsdetaljer, årstal og viden på tværs af universer.
Svær: Mindre figurer, bestemte scener og produktionshistorie.
Ekspert: Originalstemmer, filmskabere og detaljer for erfarne fans.

Niveauerne er redaktionelle skøn, ikke målt med spillerdata. En fan
af en bestemt film kan opleve dens svære spørgsmål som lette, mens
et enkelt spørgsmål om en ukendt serie kan føles svært. Justér
gerne niveauerne til dit publikum, hvis du bruger banken gentagne gange.

EMNER

Banken dækker klassiske og moderne Disney-animationsfilm, Pixar,
kortfilm, spillefilm med skuespillere, Disney Channel, Disney Junior,
Andeby og Mickey, Muppets, Walt Disney, selskabets historie,
forlystelsesparker og parader. Sange og musik indgår især under de
tilhørende film. Den særskilte kategori Disney-sange indeholder
spørgsmålet med de to linjer, som brugeren selv leverede.

Der er 263 forskellige film-/emneangivelser. Optællingen omfatter
også serier, figurer og historiske emner; det er ikke 263 unikke film.

FØLGENDE ER KONTROLLERET

- Præcis 5.000 spørgsmål og præcis 1.000 på hvert niveau.
- 5.000 forskellige spørgsmålstekster efter normalisering af
  store/små bogstaver og tegnsætning.
- Fire forskellige, ikke-tomme svarmuligheder pr. spørgsmål.
- Ét facitfelt, som matcher det markerede svar bogstav for bogstav.
- 250 korrekte A-, B-, C- og D-svar på hvert niveau.
- De samme ID'er, spørgsmål og facit i Excel, CSV og JSON.
- Redaktionel gennemgang, målrettede faktatjek og stikprøver på
  tværs af delbankerne. Fundne navnefejl, uklare formuleringer,
  svarlækager og gentagne fakta er rettet eller fjernet.

KILDER OG AFGRÆNSNING

Kildelinkene er opslagsreferencer, især officielle sider fra Disney,
D23 og Pixar samt danske figur- og filmopslag. Linket ved et
spørgsmål er ikke et løfte om, at netop den detalje står ordret på
den linkede oversigtsside. Udvalgte fakta og danske navne er
efterprøvet, men alle 5.000 svar er ikke individuelt kildeverificeret.
Enkelte spørgsmål kan fortsat kræve en redaktionel vurdering.

Versionsangivelser adskiller animationsfilm fra genindspilninger.
Ved spørgsmål om stemmer angives den oprindelige engelske version,
når det er den, der spørges til. Danske figurnavne bruges, og nogle
navne har et engelsk alias i parentes, hvor danske kilder varierer.

Udgivelsesår følger den udgivelse, der står i spørgsmålet. En amerikansk
premiere kan have et andet år end en dansk premiere. Værkfeltets årstal
er metadata og skal skjules ved spørgsmål om premiereår.

Spørgsmålet om Disneys første animationsfilm er afgrænset til den
første lange animationsfilm. Disney producerede kortfilm tidligere.
Spørgsmålet om Disneylands åbningsår handler om parken i Californien.

Paradespørgsmål er historiske eller handler om indhold. De er ikke
et løfte om, at en bestemt parade opføres på en given besøgsdato.

BRUG I EN QUIZ

Vælg eksempelvis 10 spørgsmål pr. niveau til en runde på 50 spørgsmål,
eller filtrér på en film for en temarunde. Hvis du omarrangerer
svarmulighederne i et andet system, skal correct_option opdateres,
så det stadig peger på correct_answer. Gem ID sammen med dine egne
rettelser, så du kan finde spørgsmålet igen efter sortering.
