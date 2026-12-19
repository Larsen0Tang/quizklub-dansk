"""Stable editorial rarity tiers for the Disney/Pixar Pointless bank.

These are game points, not recognition rates. Identity alone determines the
tier: release year, list order and the list of other correct answers do not.
"""
_TIERS = {
    82: (
        "Løvernes konge|Frost|Aladdin|Toy Story|Biler|Find Nemo|"
        "Snehvide og de syv små dværge|Askepot|Den lille havfrue|Mulan|"
        "Vaiana|Skønheden og Udyret|Junglebogen|Tornerose|Pinocchio|"
        "Snehvide|Ariel|Belle|Woody|Buzz Lightyear|Lynet McQueen|Bumle|"
        "Lad det ske|Hakuna Matata|Mirabel|Bruno|Vi taler ikke om Bruno|"
        "En verden af liv|Havet er skønt|Brille|Sulley|Mike Wazowski|Hr. Utrolig|Remy|Miguel|Bruce|Thomas Eje"
    ),
    61: (
        "Rød|Encanto|Bambi|Dumbo|Op|Coco|Inderst inde|Zootropolis|Peter Pan|"
        "Ratatouille|De utrolige|Lady og Vagabonden|WALL-E|Lilo & Stitch|"
        "Frost 2|Toy Story 2|Toy Story 3|Toy Story 4|Biler 2|Biler 3|"
        "Monsters, Inc.|Monsters University|Modig|Find Dory|Hercules|"
        "Pocahontas|Tarzan|To på flugt|Prinsessen og frøen|"
        "Aurora|Jasmin|Rapunzel|Merida|Tiana|Glæde|Vrede|Riley|Rex|"
        "Skal vi ikke lave en snemand?|Hvor langt min verden når|Selv tak|"
        "Bøh|Randall Boggs|Linguini|Anton Ego|Dante|Ernesto de la Cruz|Elastipigen|Dash|Frozone|Jack-Jack|Flik|Prinsesse Atta|Hopper|Finn McMissile|Francesco Bernoulli|Gælle|Crush|Anker|Jeg blir meget snart majestæt|Leve som dem|Når du ser et stjerneskud|Det rent og skært nødvendige|Ove Sprogøe|Henrik Kofoed|Lars Thiesgaard|Sissel Kyrkjebø|Til sommer|Ud i ukendt land|Familien Madrigal|Venter på miraklet sker|Presset|Gør jer klar|Gaston|Leve som dem|Sally|Doc Hudson|Luisa|Isabela|Antonio"
    ),
    18: (
        "Melody Time|Make Mine Music|Fun and Fancy Free|Saludos Amigos|"
        "De tre caballeros|Det suser i sivene og Søvnige Ådal|"
        "Lille Kylling|Min skøre familie Robinson|Dinosaurerne|"
        "Mads og Mikkel 2|Bjørnebrødre 2|Bambi 2|Tarzan 2|"
        "Siameserkattesangen|Et sørøverliv|Kom nu frem|George Sanderson|Celia|Django|Emile|Chicharrón|Pepita|Gilbert Huph|Mirage|Molt|Rosie|Siddeley|Grem|Strint|Chum|Småskavanker|Du ved hvem du er|Elefanternes march|Alexander Glæsel|Peter Jorde|Det er sikkert og vist|Hvor går jeg hen herfra?|Hvad mere mon jeg kunne?|Boble|Gurgle|Sarge|Fillmore|Félix"
    ),
}
_SCORE = {name.casefold(): points for points, names in _TIERS.items()
          for name in names.split("|") if name}


def rarity_score(name: str) -> int:
    return _SCORE.get(name.casefold(), 37)
