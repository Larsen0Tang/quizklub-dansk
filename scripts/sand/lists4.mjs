// Fun, fully closed lists for party questions (popculture, school knowledge,
// Danish classics). Every list is complete, so a wrong answer really is wrong.
// Syntax as in lists.mjs: "navn|alias@kendthed#tag". Kendthed 1–10.
import { parse } from './lists.mjs';

export const OLSEN = parse(`
Olsen-Banden|Olsenbanden|Olsen Banden@7, Olsen-Banden på spanden@4, Olsen-Banden i Jylland@6, Olsen-Bandens store kup@4,
Olsen-Banden går amok@6, Olsen-Bandens sidste bedrifter@3, Olsen-Banden på sporet@3, Olsen-Banden ser rødt@5,
Olsen-Banden deruda'|Olsen-Banden deruda@5, Olsen-Banden går i krig@4, Olsen-Banden overgiver sig aldrig@3,
Olsen-Bandens flugt over plankeværket@3, Olsen-Banden over alle bjerge@3, Olsen-Bandens sidste stik@4
`, 'olsen');

export const HP_BOOKS = parse(`
Harry Potter og De Vises Sten|De Vises Sten|Philosopher's Stone|Sorcerer's Stone@9,
Harry Potter og Hemmelighedernes Kammer|Hemmelighedernes Kammer|Chamber of Secrets@7,
Harry Potter og Fangen fra Azkaban|Fangen fra Azkaban|Prisoner of Azkaban@7,
Harry Potter og Flammernes Pokal|Flammernes Pokal|Goblet of Fire@6,
Harry Potter og Fønixordenen|Fønixordenen|Order of the Phoenix@5,
Harry Potter og Halvblodsprinsen|Halvblodsprinsen|Half-Blood Prince@5,
Harry Potter og Dødsregalierne|Dødsregalierne|Deathly Hallows@6
`, 'hpbook');

export const WEASLEY = parse(`
Ron|Ron Weasley|Ronald Weasley@10, Ginny|Ginny Weasley|Ginevra Weasley@7, Fred|Fred Weasley@6, George|George Weasley@6,
Percy|Percy Weasley@4, Bill|Bill Weasley@3, Charlie|Charlie Weasley@3, Molly|Molly Weasley@4, Arthur|Arthur Weasley@4
`, 'weasley');

export const FRIENDS = parse(`
Rachel|Rachel Green@8, Ross|Ross Geller@8, Monica|Monica Geller@7, Chandler|Chandler Bing@7, Joey|Joey Tribbiani@8, Phoebe|Phoebe Buffay@6
`, 'friends');

export const SIMPSONS = parse(`Homer|Homer Simpson@10, Bart|Bart Simpson@9, Marge|Marge Simpson@8, Lisa|Lisa Simpson@7, Maggie|Maggie Simpson@5`, 'simpson');

export const RAINBOW = parse(`rød@10, gul@9.8, grøn@9.8, blå@9.8, orange@9, violet|lilla@7.5, indigo@4.5`, 'rainbow');

export const SENSES = parse(`syn|synet|synssans|se@8, hørelse|hørelsen|høresans|høre@8, lugtesans|lugt|lugtesansen|lugte@7, smagssans|smag|smagssansen|smage@7, følesans|følesansen|føle|berøring|følelse@6`, 'sense');

export const FINGERS = parse(`tommelfinger|tommel|tommelen|tommeltot|tommeltotten@9, pegefinger@7, langefinger|langfinger@6, ringfinger@6, lillefinger@8`, 'finger');

export const WONDERS_OLD = parse(`
Keopspyramiden|Cheopspyramiden|Den Store Pyramide|Pyramiderne i Giza|Pyramiden i Giza|Pyramiderne@8, Babylons hængende haver|De hængende haver|Hængende haver@6,
Zeusstatuen i Olympia|Zeusstatuen@3, Artemistemplet i Efesos|Artemistemplet@2, Mausoleet i Halikarnassos|Mausoleet@2,
Kolossen på Rhodos|Kolossen@5, Fyrtårnet i Alexandria|Fyrtårnet på Faros|Faros@4
`, 'wonder');

export const WONDERS_NEW = parse(`
Den Kinesiske Mur|Kinesiske Mur|Den kinesiske mur@9, Petra@4, Cristo Redentor|Kristusstatuen|Kristusstatuen i Rio|Kristus Forløseren@5,
Machu Picchu@6, Chichén Itzá|Chichen Itza@3, Colosseum|Colosseum i Rom|Kolosseum@7, Taj Mahal@7
`, 'newwonder');

export const CHESS_PIECES = parse(`konge|kongen@9, dronning|dronningen@9, tårn|tårnet@8, løber|løberen@6, springer|springeren|hest|hesten|ridder@7, bonde|bonden|bønder@7`, 'piece');

export const CHINESE_ZODIAC = parse(`rotte@6, okse@4, tiger@6, kanin|hare@4, drage@7, slange@5, hest@5, ged|får@3, abe@5, hane@4, hund@6, gris@5`, 'cz');

export const CONTINENTS = parse(`Europa@10, Asien@9, Afrika@9, Nordamerika@7, Sydamerika@7, Oceanien|Australien@6, Antarktis|Antarktika|Sydpolen@5`, 'continent');

export const DK_REGIONS = parse(`Region Hovedstaden|Hovedstaden@7, Region Sjælland|Sjælland@6, Region Syddanmark|Syddanmark@6, Region Midtjylland|Midtjylland@6, Region Nordjylland|Nordjylland@7`, 'dkregion');

export const ONE_DIRECTION = parse(`Harry Styles|Harry|Styles@9, Niall Horan|Niall|Horan@5, Liam Payne|Liam|Payne@5, Louis Tomlinson|Louis|Tomlinson@5, Zayn Malik|Zayn|Malik@5`, 'onedirection');

export const MONTHS_31 = parse(`januar@7, marts@6, maj@6, juli@7, august@6, oktober@6, december@8`, 'm31');

export const OLYMPIC_RINGS = parse(`blå@7, gul@7, sort@6, grøn@7, rød@7`, 'ring');

export const POOH = parse(`
Peter Plys|Plys|Winnie the Pooh|Peter@9, Grislingen|Grisling|Piglet@7, Tigerdyret|Tigger@7, Æslet|Æsel|Eeyore|Iæh@5,
Ugle|Owl@3, Kanin|Rabbit@4, Kængu|Kanga@3, Ru|Roo@3, Christopher Robin|Jakob Robin@6
`, 'pooh');

export const STAR_WARS = parse(`
Den usynlige fjende|The Phantom Menace|Episode I@4, Klonernes angreb|Attack of the Clones|Episode II@3, Sith-fyrstens hævn|Revenge of the Sith|Episode III@4,
Et nyt håb|A New Hope|Episode IV@6, Imperiet slår igen|The Empire Strikes Back|Episode V@6, Jediridderen vender tilbage|Return of the Jedi|Episode VI@5,
The Force Awakens|Kraften vågner|Episode VII@5, The Last Jedi|Den sidste jedi|Episode VIII@4, The Rise of Skywalker|Skywalkers genkomst|Episode IX@3
`, 'starwars');

export const WEEKDAYS = parse(`mandag@10, fredag@10, lørdag@9.8, søndag@9.8, tirsdag@9.5, onsdag@9.5, torsdag@9.3`, 'weekday');

export const TASTES = parse(`sødt|sød|sødme@8, surt|sur@7, salt|salty@8, bittert|bitter@6, umami@4`, 'taste');

export const SOLFEGE = parse(`do|doh@7, re@6, mi@6, fa@5, sol|so@5, la@5, ti|si@4`, 'solfege');
