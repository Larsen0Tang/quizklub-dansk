DEN DANSKE LOGIKSTIGE — 10.000 SPØRGSMÅL
Version 1.0 · 30. oktober 2026

INDHOLD

10.000 danske spørgsmål med præcis fire forskellige svarmuligheder, ét facit
og en kort forklaring. Opgaverne bygger på de oplysninger og regler, der står
i spørgsmålet. De kræver ikke paratviden om film, sport, historie eller personer.

Banken indeholder 73 brede opgavefamilier og 161 skabeloner eller regelvarianter.
De 10.000 poster er forskellige opgaver/formuleringer med variationer i blandt
andet bogstaver, figurer, oplysninger, placeringer og tal. De er ikke 10.000
uafhængigt opfundne gådeidéer. Ingen officielle TV-spørgsmål er importeret.

SVÆRHEDSSTIGEN

90 %      700 spørgsmål
80 %      700 spørgsmål
70 %      700 spørgsmål
60 %      700 spørgsmål
50 %      700 spørgsmål
45 %      700 spørgsmål
40 %      700 spørgsmål
35 %      700 spørgsmål
30 %      700 spørgsmål
25 %      700 spørgsmål
20 %      700 spørgsmål
15 %      700 spørgsmål
10 %      700 spørgsmål
 5 %      600 spørgsmål
 1 %      300 spørgsmål
I alt  10.000 spørgsmål

Procenterne er redaktionelt anslåede sværhedstrin. De er ikke målte
løsningsprocenter, og banken er ikke prøvet på en repræsentativ spillergruppe.
Nabotrinnene kan overlappe i oplevet sværhed, og tidligere erfaring med en
opgavetype kan gøre en ellers svær variant meget lettere.

Med fire svarmuligheder har et helt tilfældigt gæt 25 % chance for at være
rigtigt. »1 %« er derfor en niveaubetegnelse her, ikke en påstand om, at kun
1 % vil vælge det rigtige svar blandt de fire muligheder.

FILER

quiz_10000_da.json
  Hele banken til import i et spil. UTF-8. Én objektstruktur med metadata og
  en questions-liste. Indeholder også strukturerede figurer og indlejret SVG,
  hvor de findes. Kan bruges uden separate billedfiler.

quiz_10000_da.csv
  Hele banken i en tabel. Semikolon som skilletegn og UTF-8 med BOM, så danske
  bogstaver fungerer ved import i Excel. Flere linjer i et spørgsmål er
  almindelige citerede CSV-felter. Brug en rigtig CSV-læser, ikke split(';').

quiz_10000_da.xlsx
  Oversigt og alle spørgsmål med filtrering, fire svar i hver sin kolonne,
  facit og forklaring. Beregnet til gennemlæsning og udvælgelse.

100_faerdige_runder.json
  100 runder på 15 spørgsmål med ét spørgsmål fra hvert procenttrin.
  Ingen bred opgavefamilie gentages inden for en runde. Ingen spørgsmål
  genbruges mellem disse 100 runder. Filen henviser til id'er i hovedbanken.
  De øvrige 8.500 spørgsmål kan bruges som reserve eller i nye runder.

opgavefamilier.json
  Oversigt over skabeloner, brede familier, antal, niveauer og eksempel-id.

svg/
  Separate kopier af de 2.962 figurer, navngivet efter spørgsmålets id.
  De samme billeder er indlejret i JSON-filen. Billederne supplerer teksten;
  den fulde opgave står altid i question.

kontrolrapport.json og kontrol/
  Kontrolresultater, opgavedata og Python-kode til at genberegne facit og
  kontrollere filernes sammenhæng. Det er valgfrit materiale til udvikling.

DATAFELTER I JSON

id                 Stabilt id, fx DK1P-00001.
level_percent      Heltal, fx 90, 45 eller 1. Lavere tal er et sværere trin.
difficulty_status  estimated_unpiloted: et skøn, ikke empirisk kalibreret.
category           Beskrivende opgavetype på dansk.
family             Bred opgavefamilie. Brug denne til at undgå gentagelser.
template_id        Den mere præcise skabelon eller regelvariant.
question           Hele spørgsmålet. Bevar linjeskift.
options            Liste med præcis fire tekster: A, B, C, D i den rækkefølge.
correct_index      Nulbaseret facit: 0=A, 1=B, 2=C, 3=D.
correct_letter     Samme facit som bogstav A, B, C eller D.
answer             Den korrekte svartekst.
explanation        Kort forklaring, som først bør vises efter besvarelsen.
display            Visningsanvisning om linjeskift og tekstgitre.
visual             Valgfrit grid/text-objekt med figurens data.
visual_svg         Valgfrit, selvstændigt SVG-billede af figuren.

VISNING I SPILLET

Bevar linjeskift i question, og vis gitterlinjer med en skrifttype med fast
tegnbredde. Brug eksempelvis CSS white-space: pre-wrap. SVG kan vises som et
billede ved siden af eller under instruktionen. Hele question skal stadig
være tilgængelig, så ingen instruktioner går tabt.

Farvefelter bruger ■ som sort og · som hvidt, når spørgsmålet angiver det.
Der bruges også pile og symboler; vælg en skrifttype, der indeholder dem.
I SVG betyder en mørk hel celle ■ og en tom hvid celle ·. Nummereringen i
figurens margin starter med række 1 øverst og kolonne 1 til venstre.

Banken fordeler facit præcis ligeligt: 2.500 A, 2.500 B, 2.500 C og 2.500 D.
Hvis spillet blander svarmulighederne igen, skal correct_index, correct_letter
og den nye rækkefølge opdateres sammen. Facit må ikke vises på spillernes skærm
før afgørelsen. Læg forklaringer og kontrolgrundlag i værts-/serverdelen, hvis
spillet kræver beskyttelse mod, at klienten kan læse svarene på forhånd.

RUNDESAMMENSÆTNING

Vælg ét spørgsmål pr. trin og højst ét med samme family i én runde. Gem sete
id'er mellem runderne. Det reducerer risikoen for, at et tidligere spørgsmål
afslører fremgangsmåden til det næste. Samme bank kan bruges individuelt eller
med fælles drøftelse på et hold. Spørgsmålene kræver kun valg mellem A–D.

KVALITETSKONTROL

Samtlige 10.000 valgte facit er genberegnet ud fra opgavedata. Alle poster har
fire forskellige svarmuligheder, og facit peger på præcis én af dem.
Opgaver med skjulte placeringer eller logiske løsninger kontrolleres for den
krævede entydighed. Identiske tekster og gentagelser af samme opgavedata er
sorteret fra. CSV og JSON sammenholdes felt for felt. De færdige runder
kontrolleres for niveauer, genbrug og gentagne familier.

Formuleringer, skabeloner og udvalgte algoritmer er desuden gennemgået
særskilt. Alle 10.000 varianter er ikke manuelt prøvespillet. Kontrollen
fastslår ikke de faktiske menneskelige løsningsprocenter.

Hvis du vil genkøre den medfølgende kontrol, kræves Python 3.10 eller nyere
og kun standardbiblioteket. Kør fra den udpakkede mappe:

  python3 kontrol/verificer_bank.py

Afprøv spørgsmålene på spillere og gem antal viste spørgsmål, rigtige svar
og svartid pr. id. Det giver et grundlag for at flytte opgaver mellem trin
efter jeres egen spillergruppe og tidsgrænse.
