// Round 2 of fun, fully closed party lists. Syntax as in lists.mjs: "navn|alias@kendthed#tag".
// »@0#decoy« entries are real things that are NOT on the list, so typing them is judged wrong.
import { parse } from './lists.mjs';

export const TURTLES = parse(`Leonardo|Leo@8, Michelangelo|Mikey|Michaelangelo@7, Donatello|Donnie@6, Raphael|Raph|Rafael@6, Splinter|Mester Splinter@5, April O'Neil|April@0#decoy`, 'turtle');
export const AVENGERS = parse(`
Iron Man|Tony Stark|Ironman@9, Captain America|Steve Rogers@8, Thor@8, Hulk|The Hulk|Bruce Banner|Hulken@8, Black Widow|Natasha Romanoff|Natasha@6, Hawkeye|Clint Barton@4,
Spider-Man|Spiderman|Spider Man@0#decoy, Black Panther@0#decoy, Doctor Strange@0#decoy, Ant-Man@0#decoy, Nick Fury@0#decoy, Loki@0#decoy
`, 'avenger');
export const SCOOBY = parse(`Scooby-Doo|Scooby|Scooby Doo@9, Shaggy|Shaggy Rogers@7, Fred|Freddy|Fred Jones@5, Daphne|Daphne Blake@5, Velma|Velma Dinkley@6, Scrappy-Doo|Scrappy@0#decoy`, 'scooby');
export const BOND_ACTORS = parse(`
Sean Connery|Connery@9, Roger Moore|Moore@7, Daniel Craig|Craig@8, Pierce Brosnan|Brosnan@7, Timothy Dalton|Dalton@3, George Lazenby|Lazenby@2,
David Niven|Niven@0#decoy
`, 'bondactor');
export const REINDEER = parse(`Rudolf|Rudolph|Rudolf med den røde tud@10, Dasher@3, Dancer@3, Prancer@2, Vixen@2, Comet|Komet@3, Cupid|Amor@3, Donner|Donder@2, Blitzen|Blixen@2`, 'reindeer');
export const BIG_FIVE = parse(`løve|løven@9, elefant|elefanten@8, leopard|leoparden@4, næsehorn|næsehornet@6, bøffel|kafferbøffel|afrikansk bøffel|bøflen@3, giraf@0#decoy, flodhest@0#decoy, gepard@0#decoy, zebra@0#decoy, krokodille@0#decoy`, 'bigfive');
export const PLATONIC = parse(`tetraeder|tetraederet@4, terning|kube|hexaeder|heksaeder|kuben@8, oktaeder@4, dodekaeder@3, ikosaeder@3`, 'platonic');
export const SINS = parse(`hovmod|stolthed|hovmodighed@6, grådighed|griskhed|gerrighed|havesyge@6, misundelse@6, vrede@6, utugt|begær|liderlighed|lyst|vellyst@4, frådseri|fråseri|overspisning|ædedolk@4, dovenskab|ladhed@6`, 'sin');
export const APOSTLES = parse(`
Peter|Petrus|Simon Peter|Sankt Peter@9, Andreas@5, Jakob|Jakob den Ældre|Jakob den Yngre@6, Johannes@7, Filip|Philip|Filippus@4, Bartholomæus|Bartolomæus|Natanael@3,
Thomas|Tvivlende Thomas@6, Matthæus|Mattæus|Levi@6, Thaddæus|Judas Thaddæus|Lebbæus@2, Simon|Simon Zelotes|Simon Kananæeren@3, Judas|Judas Iskariot@8, Matthias@1,
Paulus@0#decoy, Lukas@0#decoy, Markus@0#decoy, Maria Magdalene@0#decoy
`, 'apostle');
export const AUS_STATES = parse(`
New South Wales@6, Victoria@6, Queensland@6, South Australia|Sydaustralien@4, Western Australia|Vestaustralien@4, Tasmanien|Tasmania@5,
Northern Territory|Nordterritoriet@3, Australian Capital Territory|Hovedstadsterritoriet@2
`, 'ausstate');
export const DK_COINS = parse(`50 øre|50-øre|halvtredsøre|50 ører|50@7.5, 1 krone|1 kr|enkrone|1-krone|1 kr.|1@9, 2 kroner|2 kr|tokrone|2-krone|2 kr.|2@8, 5 kroner|5 kr|femkrone|5-krone|5 kr.|5@8.5, 10 kroner|10 kr|tikrone|10-krone|10 kr.|10@8.5, 20 kroner|20 kr|tyvekrone|20-krone|20 kr.|20@8.5, 25 øre|25-øre@0#decoy`, 'coin');
export const DK_NOTES = parse(`50 kroner|50 kr|50-kroneseddel|halvtredser|50@6, 100 kroner|100 kr|100-kroneseddel|hundredkroneseddel|hundredlap|100@7, 200 kroner|200 kr|200-kroneseddel|200@6, 500 kroner|500 kr|500-kroneseddel|femhundredkroneseddel|500@7, 1000 kroner|1000 kr|1.000 kr|1000-kroneseddel|tusindkroneseddel|tusindlap|1000@7, 20 kroner@0#decoy`, 'note');
export const POKE_TYPES = parse(`
Normal@7, Fire|Ild@9, Water|Vand@9, Grass|Græs@8, Electric|Elektrisk|El@8, Ice|Is@5, Fighting|Kamp@4, Poison|Gift@5, Ground|Jord@4, Flying|Flyvende|Flyve@5,
Psychic|Psykisk@5, Bug|Insekt@4, Rock|Sten@5, Ghost|Spøgelse@5, Dragon|Drage@6, Dark|Mørke@3, Steel|Stål@3, Fairy|Fe@3
`, 'ptype');
export const PAW_PATROL = parse(`Chase@8, Marshall@7, Skye@7, Rubble@6, Rocky@5, Zuma@4, Ryder@5, Everest@0#decoy, Tracker@0#decoy, Rex@0#decoy, Liberty@0#decoy`, 'pawpatrol');
export const BACKSTREET = parse(`Nick Carter|Nick@6, Brian Littrell|Brian@4, Howie Dorough|Howie|Howie D@4, AJ McLean|AJ|A.J. McLean|A.J.@5, Kevin Richardson|Kevin@4`, 'bsb');
export const OCEANS = parse(`
Stillehavet|Stillehav|Det Stille Ocean|Pacific|Stillehavsoceanet@9, Atlanterhavet|Atlanten|Atlantic|Atlanterhav@9, Det Indiske Ocean|Indiske Ocean|Indiske Hav|Indiske Ocean|Indiskeocean@7,
Ishavet|Det Arktiske Ocean|Det Arktiske Hav|Arktiske Hav|Nordlige Ishav|Det Nordlige Ishav|Arktiske Ocean|Nordishavet|Polarhavet@5, Sydhavet|Det Sydlige Ocean|Sydlige Ishav|Det Sydlige Ishav|Antarktiske Ocean|Sydishavet@3,
Middelhavet@0#decoy, Nordsøen@0#decoy, Østersøen@0#decoy, Det Røde Hav@0#decoy
`, 'ocean');
export const FAB_SIX = parse(`Mickey Mouse|Mickey|Mickey Mus|Mickey Mouse@9, Minnie Mouse|Minnie|Minnie Mus@7, Anders And|Donald Duck|Donald@9, Andersine|Andersine And|Daisy Duck|Daisy@5, Fedtmule|Goofy@7, Pluto@7, Rip@0#decoy, Rap@0#decoy, Rup@0#decoy, Joakim von And|Onkel Joakim@0#decoy, Chip og Chap@0#decoy`, 'fabsix');
export const PEPPA = parse(`Gurli Gris|Gurli|Peppa|Peppa Pig|Peppa Gris@9, Gustav Gris|Gustav|George|George Pig@7, Mor Gris|Mommy Pig|Mummy Pig|Mor@6, Far Gris|Daddy Pig|Far@6, Bedstemor Gris|Granny Pig|Bedstemor@3, Bedstefar Gris|Grandpa Pig|Bedstefar@3, Frede Får@0#decoy`, 'peppa');
export const OLSEN_GANG = parse(`Egon Olsen|Egon@9, Benny|Benny Frandsen@8, Kjeld|Kjeld Jensen@8, Yvonne|Yvonne Jensen@6, Børge|Børge Jensen@4, Dynamit-Harry|Dynamit Harry@0#decoy, Hallandsen@0#decoy`, 'olsengang');
export const ROYAL_KIDS = parse(`Frederik|Kong Frederik|Frederik X|Frederik den Tiende@9, Mary|Dronning Mary@9, Christian|Kronprins Christian|Prins Christian@9, Isabella|Prinsesse Isabella@7, Vincent|Prins Vincent@6, Josephine|Prinsesse Josephine@6, Nikolai@0#decoy, Felix@0#decoy, Henrik@0#decoy, Athena@0#decoy, Margrethe|Dronning Margrethe@0#decoy, Joachim|Prins Joachim@0#decoy, Marie|Prinsesse Marie@0#decoy`, 'royalkid');
