# Disney/Pixar Pointless

The closed film universe is the union of the 62 films dated through 2023 in [Walt Disney Animation Studios](https://www.disneyanimation.com/films/) and the 27 from [Pixar](https://www.pixar.com/feature-films/). Studio *catalog* years are used (Fantasia 2000 is cataloged as 2000 by WDAS). The Danish display title drives all letter and word clues; original titles released untranslated in Denmark remain unchanged. The English catalog name remains an accepted alias, not a way to qualify a title. Danish release titles also include Disney+'s Min skøre familie Robinson and Dinosaurerne. These lists also include the studios' cataloged hybrid and streaming films. The princess roster is the 13 characters on [Disney Princess](https://princess.disney.com/), and its corresponding first films. Subjective villain questions are archived rather than presented as exhaustive.

Use `python3 quiz-data/build-disney-broad.py`, use the resulting data as `quiz-data/pointless-broad-base.json`, then run `python3 quiz-data/expand-pointless.py` and `node --test tests/*.test.mjs` in a staging copy before installing. The matcher’s compact `dist/birthday-film-index.js` mirrors the film names and aliases and includes a few known newer titles as explicit negatives. If adding a localized title, update the catalog, title lists, and matcher’s index together.

The independent audit derives the facit from the visible prompts over the catalog, not from the generator's sets. It also checks every listed alias and verifies that recognized non-eligible films are never corrected into a valid answer. Scores are estimates, not surveys.

Numbered animated video features use the 15 qualifying releases on [Disney D23’s Video list](https://d23.com/a-to-z/video/); this does not represent every DisneyToon production, nor every unnumbered sequel. In the Disney-or-Pixar bank these are explicitly included; studio-only questions remain restricted. Song and character questions are independently bounded by their stated soundtrack or official character roster, with Danish display names where the localized release uses one. Run `python3 quiz-data/build-numbered-videos.py` before rebuilding the bank when the supplemental video list changes.

## Spilleklar kuratering

Vi udgiver et lille katalog-reservelager, ikke alle automatisk mulige dato-, bogstav- og titelkombinationer. De faste, verificerede figurer og sange udgør et flertal. Nye afgrænsninger følger Pixars navngivne figurprofiler, komplette D23-gallerier eller Walt Disney Records' officielle albumudgaver. Ved medley, reprise eller alternative indspilninger forklarer spørgsmålet eller ledetråden, hvad der regnes som ét svar. D23- og Pixar-siderne definerer facit; almindelige danske og engelske navne kvalificerer den samme figur.

## Svarvarianter og point

Kortformen *Kvik på eventyr i London* følger [Disney+](https://www.disneyplus.com/da-fo/browse/entity-6d030186-6960-4cdf-8fe1-a4f04685fc7f). *Cinderella III* er kortformen af den [officielle engelske titel](https://www.disneyplus.com/en-dk/browse/entity-ff10f40d-f3c1-46eb-830d-4db03b336f30). Reprisen *Rensdyr er bedre end mennesker (forts.)* fremgår af [Walt Disney Records’ danske udgivelse](https://bibliotek.dk/materiale/frost-ii-originalt-dansk-soundtrack/work-of%3A870970-basis%3A47409322) og tæller som samme svar i Frost-spørgsmålet.

Pointene for Disney/Pixar er redaktionelle spilpoint, ikke målte procentandele. Begge byggere bruger de samme faste kendskabsniveauer i `pointless_familiarity.py`; de beregnes ikke ud fra udgivelsesår, rækkefølge eller de øvrige svar. Ikke-vurderede svar får den neutrale mellemgruppe.

### Manual source notes: Danish release titles and scope

- [Disney+ lists *Pocahontas 2: Rejsen til England*](https://www.disneyplus.com/da-dk/browse/entity-43ea045c-6003-4099-ba55-fa00b5f2dd2e), not the literal translation of its US subtitle. The title and letter clues use the Danish display title. The earlier subtitle stays an identification alias; it doesn't drive letter or word clues.
- [*Peter Plys: Nye eventyr i Hundredemeterskoven*, 2011](https://www.disneyplus.com/da-fo/browse/entity-12f24f7f-e650-4fa2-93ff-50e339c56b22) is distinct from the 1977 film. The short *Peter Plys* still identifies the 2011 film in this pack. [*Lilo & Stitch 2*](https://www.disneyplus.com/da-fo/browse/entity-75793e68-892b-4c84-b095-43d6de2835ef) uses its Danish Disney+ display title.
- [*Bad Guys 2: De er super barske*](https://www.nfbio.dk/film/bad-guys-2-de-er-super-barske) is accepted alongside its short title, separately from the original film.
- For broad Disney/Pixar film clues, the visible question names Walt Disney Animation and Pixar; the one exception is explicitly numbered animation on [D23’s video list](https://d23.com/a-to-z/video/). Unnumbered video sequels and Disney live-action productions are not part of that universe.
- Source checks also compared the [official Disney Princess roster](https://princess.disney.com/), the [Disney Academy Award archive](https://d23.com/a-to-z/academy-awards/), the [DreamWorks dragon roster](https://www.dreamworks.com/how-to-train-your-dragon/explore) and selected [Danish song and performer credits](https://bibliotek.dk/materiale/danske-disney-hits/work-of:870970-basis:25766105) with the actual answer lists. This was a targeted source audit, not a row-by-row check of the general library.

### Spiltest: variation, accept og point

Standardpakken holder 98 tvetydige Disney-stavekort ude af spillet; spørgsmålene er bevaret i kildedata til gennemgang. Standardspillet tager faktaspørgsmål før stavekort. Tegnefilmpakkerne tager figurer, sange og filmviden først, og en almindelig blandet runde trækker fra begge studier.

Vaiana/Moana og Encanto får samme point, når begge er i facit på det samme filmspørgsmål. Det er en redaktionel kalibrering, ikke kendskab målt ved en afstemning. Engelske og danske aliaser henviser til samme svar, når titlen er knyttet entydigt til den samme film; en efterfølger bliver ikke automatisk til originalen. På de få bevarede bogstavspørgsmål afgør den angivne danske titel bogstavet.
