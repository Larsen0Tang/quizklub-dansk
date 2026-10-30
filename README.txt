QUIZKLUB — FIRE SPIL, ÉN SKÆRM

Privat webudgave:
https://quizklub-dansk-buzz.jona-larsen5340960.chatgpt.site

NEMMEST: ÅBN QUIZKLUB.HTML
Pak Quizklub-pakke.zip ud, og åbn Quizklub.html i Chrome eller Edge på en computer.
HTML-filen indeholder alle fire spil og alle spørgsmål. Der er ingen installation.
Gem filen samme sted, hvis du vil bevare browserens lokale spillerindstillinger.
USB-adgang afhænger af browserens tilladelser. Hvis den lokale fil ikke får USB-adgang,
kan serverudgaven i kildekodepakken bruges over localhost, eller en godkendt webudgave over HTTPS.
En indbygget app-browser kan ikke nødvendigvis åbne lokale HTML-filer. Brug din almindelige browser.

SPIL
Milliontrappen: 15 trin. Konkurrence med udgåede spillere eller fælles flertalsvalg.
1 %-klubben: 15 logiske opgaver. Alle bliver i konkurrencen. Samarbejde har tre fælles fejl.
Den varme kartoffel: Rigtigt svar sender bomben videre. Forkert svar koster 3 sekunder.
Vennekender: Hovedpersonen vælger i hemmelighed; de andre gætter. Lige mange ture til alle.

KOM I GANG
1. Åbn spillet i Chrome eller Edge på en computer.
2. Gå til Opsætning, vælg 1–4 spillere eller hold, og giv dem navne.
3. Sæt Buzz-sættets USB-stik i computeren. Klik Tilslut USB-buzzere, og vælg enheden.
4. Slip knapperne. Prøv alle fem knapper på hver handset i testvisningen.
5. Vælg et spil og Konkurrence eller Samarbejde. Sæt gerne browseren i fuld skærm (F11).
6. Blå=A, orange=B, grøn=C, gul=D. Rød betyder klar mellem runderne.

Ét sæt med fire PlayStation Buzz! håndcontrollere understøttes.
Holdte knapper afgiver kun ét svar. Flere farver samtidig afvises.
Den indbyggede hurtighedstest viser uafgjort, hvis røde tryk kommer i samme USB-pakke.
Spillet pauses, hvis en tilsluttet buzzer-enhed frakobles, eller fanen skjules.
Den faktiske controller-forbindelse skal afprøves med dit udstyr. HID-parseren er testet med syntetiske inputrapporter.
Indbyggede app-browsere kan blokere USB-adgang; brug den almindelige Chrome- eller Edge-browser.

TASTATUR TIL AFPRØVNING
Buzzer 1: Q W E R (A B C D); 1 er rød.
Buzzer 2: A S D F (A B C D); 2 er rød.
Buzzer 3: Z X C V (A B C D); 3 er rød.
Buzzer 4: 7 8 9 0 (A B C D); 4 er rød.
Mellemrum: pause/fortsæt. Enter: næste efter afsløring.
Tastaturet skal have fokus på spillet, ikke i et tekstfelt eller en rullemenu.
Skærmknapper svarer som spilleren valgt i rullemenuen under spørgsmålet.
Slå testknapper og tastatur fra i Opsætning, når I kun vil bruge buzzere.

SPØRGSMÅL
69.599 importerede spørgsmål: generelt 49.599, Disney 5.000, logik 10.000, præferencer 5.000.
Struktur og facitfelter er automatisk kontrolleret. Indholdet er ikke fuldt faktatjekket.
3.235 generelle spørgsmål har kildens kontrolmarkering og udelades fra spil.
Den generelle bank indeholder også fejl i ikke-markerede spørgsmål. Brug Spring spørgsmål over og Skjul fra mine spil.
Generelle spørgsmål har ingen sværhedsgrader. Disney har fem redaktionelt anslåede niveauer.
Milliontrappen bruger Disney som standard for progression. Vælges blandet viden, prioriteres spørgsmål med niveauer (Disney).
Vælges kun generel viden, er trappen tilfældigt blandet uden en garanteret sværhedsprogression.
1 %-procenterne er anslåede i den leverede pakke, ikke empirisk målte løsningsrater.
Logik og præferencer bruger deres dedikerede pakker; generel viden og Disney bruges i de to vidensspil.
Alle fire pakker kan gennemsøges i Spørgsmålsbanken. Kilder og licenser ligger i dist/data/ATTRIBUTION.txt.

GEMT PÅ COMPUTEREN
Navne, valg, skjulte spørgsmål og brugt-historik gemmes i localStorage.
Et igangværende spil gemmes i fanens sessionStorage og kan fortsættes efter genindlæsning i samme fane.
Der er ingen personlig kontodatabase, ingen telefoner og ingen synkronisering mellem computere.

KØR KILDEKODEPAKKEN SOM LOKAL SERVER (VALGFRIT)
Kræver Node.js 20 eller nyere. Ingen ekstra npm-pakker er nødvendige.
Pak hele ZIP-filen ud, og kør: node server.mjs
Åbn http://127.0.0.1:4173 i Chrome eller Edge.
Luk serveren med Ctrl+C. Dobbeltklik på index.html virker ikke med JSON-indlæsning og WebHID.
Spørgsmål ligger som almindelige JSON-filer i dist/data. Uden netværk bruges systemets reservefonte.

UDVIKLING OG TEST
Frontend: buildless HTML/CSS/JavaScript. Spilmotor: dist/engine.js. USB: dist/buzz.js.
Kør test: node --test tests/engine.test.mjs
Spilmotoren tester scoring, elimination, flertalsvalg, stemmelighed, ligelig rotation, timer/pauser,
USB-bitlayout, holdte knapper og strukturen af alle 69.599 spørgsmål.
Originale designikoner er SVG, og tv-programmernes grafik eller varemærker anvendes ikke som branding.
