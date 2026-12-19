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
        "Lad det ske|Hakuna Matata|Mirabel|Bruno|Vi taler ikke om Bruno"
    ),
    61: (
        "Rød|Encanto|Bambi|Dumbo|Op|Coco|Inderst inde|Zootropolis|Peter Pan|"
        "Ratatouille|De utrolige|Lady og Vagabonden|WALL-E|Lilo & Stitch|"
        "Frost 2|Toy Story 2|Toy Story 3|Toy Story 4|Biler 2|Biler 3|"
        "Monsters, Inc.|Monsters University|Modig|Find Dory|Hercules|"
        "Pocahontas|Tarzan|To på flugt|Prinsessen og frøen|"
        "Aurora|Jasmin|Rapunzel|Merida|Tiana|Glæde|Vrede|Riley|Rex|"
        "Skal vi ikke lave en snemand?|Hvor langt min verden når|Selv tak"
    ),
    18: (
        "Melody Time|Make Mine Music|Fun and Fancy Free|Saludos Amigos|"
        "De tre caballeros|Det suser i sivene og Søvnige Ådal|"
        "Lille Kylling|Min skøre familie Robinson|Dinosaurerne|"
        "Mads og Mikkel 2|Bjørnebrødre 2|Bambi 2|Tarzan 2|"
        "Siameserkattesangen|Et sørøverliv|Kom nu frem"
    ),
}
_SCORE = {name.casefold(): points for points, names in _TIERS.items()
          for name in names.split("|") if name}


def rarity_score(name: str) -> int:
    return _SCORE.get(name.casefold(), 37)
