DANSK QUIZDATA – 49.599 SPØRGSMÅL
====================================

INDHOLD
quiz_da.parquet  – samme grundfelter som den uploadede fil; egnet til dataimport.
quiz_da.json     – ét JSON-array med alle spørgsmål.
quiz_da.jsonl    – ét JSON-objekt pr. linje; egnet til streaming og større importer.
quiz_da_audit.jsonl – originaldata, kildereparationer, oversættelsesplan og
                      oversættelsesbeviser for hver række, inklusive ledsagespørgsmål.
kvalitetskontrol.json – tal, kontrolresultater og kildehenvisninger.
laesmig.txt     – denne vejledning.

Alle tre quizfiler har de samme 49.599 rækker i samme rækkefølge.
De er alternative filformater, ikke forskellige sæt spørgsmål.

FELTER
category       Dansk kategorinavn.
question       Dansk spørgsmålstekst. Engelske ord/citater kan være bevaret,
               når de er selve genstanden for en sproglig opgave.
choices        Præcis fire ikke-tomme, forskellige svarmuligheder.
answer         Den korrekte svartekst, identisk med choices[answer_index].
id             Oprindeligt rækkenummer, startende med 1.
category_id    Oprindelig engelsk kategorikode.
answer_index   0 = A, 1 = B, 2 = C, 3 = D.
answer_letter  A, B, C eller D.
source_row_ids Oprindelige rækkenumre. Første nummer er altid rækkens eget id.
question_type  multiple_choice, paired_true_false eller paired_yes_no.
needs_review   Sandt, hvis et konkret kontrolsignal er registreret.
review_notes   Kontrolbemærkninger og eventuelle noter om kildereparationer.

SÅDAN ER FIRE SVARMULIGHEDER SIKRET
42.921 rækker er almindelige multiple choice-spørgsmål.
5.878 rækker er sammensat af to sandt/falsk-udsagn.
800 rækker er sammensat af to ja/nej-spørgsmål.

Et oprindeligt binært spørgsmål er kombineret med et andet spørgsmål fra samme
kategori og af samme type. De fire svar repræsenterer de fire mulige kombinationer.
Begge spørgsmåls oprindelige facit afgør det nye facit. Det primære spørgsmål er
bevaret én gang pr. oprindelig række; ledsagespørgsmål kan forekomme flere gange.
Konstruktionen gør de oprindelige binære opgaver til reelle firevalgsopgaver.

Hvis forskellige engelske svar blev oversat til samme danske tekst, er deres
engelske originaler tilføjet i parentes, og rækken er markeret til kontrol.
Dette skete i 73 rækker.

KONTROL OG BEGRÆNSNINGER
Alle rækker er automatisk kontrolleret for præcis fire forskellige svar,
ikke-tomme felter, sammenhæng mellem facit og svarindeks samt bevaret række-id.
Der er ingen automatisk tilbagevenden til engelsk ved manglende oversættelser:
alle planlagte oversættelsessegmenter skulle være til stede før eksport.

Oversættelsen er hovedsageligt maskinoversat, med målrettede rettelser.
Der er ikke foretaget manuel korrekturlæsning eller faktatjek af samtlige
49.599 spørgsmål.
Originalen indeholder også ældre oplysninger, fejl, manglende kontekst og
beskadiget tekst. Flaget needs_review er et hjælpemiddel, ikke et kvalitetsstempel:
fravær af en markering betyder ikke, at indholdet er garanteret korrekt.
3.235 rækker har en konkret kontrolmarkering.

For stavning, anagrammer, rim og lignende kan den engelske original være nødvendig
for at besvare spørgsmålet. Derfor medfølger original ordlyd ved sådanne opgaver,
medmindre en manuel formulering allerede bevarer de nødvendige engelske eksempler.

KILDE, ATTRIBUTION OG LICENS
Originalt datasæt: OpenTriviaQA, uberspot og bidragydere.
https://github.com/uberspot/OpenTriviaQA
Parquet-distribution: kth8/OpenTriviaQA.
https://huggingface.co/datasets/kth8/OpenTriviaQA

Upstream-projektet angiver Creative Commons Attribution-ShareAlike 4.0
International (CC BY-SA 4.0):
https://creativecommons.org/licenses/by-sa/4.0/
Licenstekst: https://github.com/uberspot/OpenTriviaQA/blob/master/LICENSE

Hugging Face-kortet angiver CC BY 4.0, mens originalprojektet udtrykkeligt angiver
CC BY-SA 4.0. Denne bearbejdning viderefører originalprojektets attribution og
ShareAlike-vilkår. Ændringer: dansk oversættelse, genopretning af oprindelig
spørgsmålstekst, rettelse af ugyldige svarmuligheder, sammensætning af binære
spørgsmål og tilføjelse af kontrol- og sporbarhedsoplysninger.

Detaljer om hver ændring og begge kilder til sammensatte spørgsmål findes i
quiz_da_audit.jsonl. Originalfilens felter er bevaret der under original_source.
