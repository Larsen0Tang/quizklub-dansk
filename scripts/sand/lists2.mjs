// More closed universes for the sand-pit Pointless mode. Same syntax as lists.mjs:
// "Name|alias@tier#tag". Entries tagged #decoy are NOT answers to anything: they
// are common wrong guesses, listed so the game can say "passer ikke".
import { parse } from './lists.mjs';

// Walt Disney Animation Studios' canon (1937–2025). Pixar entries are decoys.
export const DISNEY = parse(`
Snehvide og de syv små dværge|Snehvide|Snow White|Snow White and the Seven Dwarfs@9, Pinocchio@8, Fantasia@5, Dumbo@8, Bambi@9,
Saludos Amigos@1, De tre caballeros|The Three Caballeros|Tre caballeros@1, Make Mine Music@1, Fun and Fancy Free@1, Melody Time@1,
Ichabod og Mr. Toad|The Adventures of Ichabod and Mr. Toad|Ichabod@1, Askepot|Cinderella@9, Alice i Eventyrland|Alice in Wonderland@8,
Peter Pan@9, Lady og Vagabonden|Lady and the Tramp@8, Tornerose|Sleeping Beauty@7, 101 dalmatinere|101 Dalmatians|Hundrede og en dalmatiner@8,
Sværdet i stenen|The Sword in the Stone@5, Junglebogen|The Jungle Book@9, Aristocats|The Aristocats@6, Robin Hood@7,
Peter Plys (1977)|Peter Plys|The Many Adventures of Winnie the Pooh|Peter Plys' fantastiske eventyr@4, Bernard og Bianca|The Rescuers@6,
Mads og Mikkel|The Fox and the Hound@6, Taran og den magiske gryde|The Black Cauldron|Taran@2, Basil – mesterdetektiven|Basil|The Great Mouse Detective@2,
Oliver & Co.|Oliver og Co|Oliver and Company@4, Den lille havfrue|The Little Mermaid@9, Bernard og Bianca i Australien|The Rescuers Down Under@2,
Skønheden og udyret|Beauty and the Beast@8, Aladdin@9, Løvernes konge|The Lion King|Løvernes Konge@10, Pocahontas@6,
Klokkeren fra Notre Dame|The Hunchback of Notre Dame|Klokkeren@6, Hercules|Herkules@6, Mulan@7, Tarzan@7, Fantasia 2000@1, Dinosaur@2,
Kejserens nye flip|The Emperor's New Groove@4, Atlantis – Det forsvundne rige|Atlantis|Atlantis: The Lost Empire@3, Lilo & Stitch|Lilo og Stitch@7,
Skatteplaneten|Treasure Planet@2, Brødrene Bjørn|Brother Bear@3, Home on the Range@1, Chicken Little@3, Familien Robinson|Meet the Robinsons@2,
Bolt@4, Prinsessen og frøen|The Princess and the Frog@5, Rapunzel – De sammenfiltrede|Rapunzel|Tangled@7, Peter Plys (2011)|Peter Plys|Winnie the Pooh@2,
Vilde Rolf|Wreck-It Ralph@4, Frost|Frozen@10, Big Hero 6@5, Zootropolis|Zootopia@6, Vaiana|Moana@7,
Vilde Rolf 2|Vilde Rolf smadrer internettet|Ralph Breaks the Internet@3, Frost 2|Frozen 2|Frozen II@8, Raya og den sidste drage|Raya|Raya and the Last Dragon@3,
Encanto@6, Strange World@1, Ønsket|Wish@3, Vaiana 2|Moana 2@5, Zootropolis 2|Zootopia 2@4,
Toy Story@0#decoy, Find Nemo|Finding Nemo@0#decoy, Biler|Cars@0#decoy, Coco@0#decoy, Op|Up@0#decoy, Inderst inde|Inside Out@0#decoy,
Monsters Inc.|Monsters Inc@0#decoy, De Utrolige|The Incredibles@0#decoy, Ratatouille@0#decoy, Mary Poppins@0#decoy, Shrek@0#decoy,
Madagascar@0#decoy, Ice Age|Istid@0#decoy, Kung Fu Panda@0#decoy, Grusomme mig|Despicable Me@0#decoy
`, 'disney');

export const ZODIAC = parse(`
Vædderen|Vædder|Aries@7, Tyren|Tyr|Taurus@7, Tvillingerne|Tvilling|Gemini@7, Krebsen|Krebs|Cancer@6, Løven|Løve|Leo@8, Jomfruen|Jomfru|Virgo@6,
Vægten|Vægt|Libra@6, Skorpionen|Skorpion|Scorpio@7, Skytten|Skytte|Sagittarius@6, Stenbukken|Stenbuk|Capricorn@6, Vandmanden|Vandmand|Aquarius@6,
Fiskene|Fisk|Fisken|Pisces@7, Slangebæreren|Ophiuchus@0#decoy
`, 'zodiac');

export const CHESS_CHAMPIONS = parse(`
Wilhelm Steinitz|Steinitz@1, Emanuel Lasker|Lasker@2, José Raúl Capablanca|Capablanca@2, Aleksandr Aljechin|Alexander Alekhine|Aljechin|Alekhine@2,
Max Euwe|Euwe@1, Mikhail Botvinnik|Botvinnik|Botvinnik@2, Vasilij Smyslov|Vasily Smyslov|Smyslov@1, Mikhail Tal|Tal@2, Tigran Petrosjan|Tigran Petrosian|Petrosjan|Petrosian@1,
Boris Spasskij|Boris Spassky|Spasskij|Spassky@4, Bobby Fischer|Fischer@7, Anatolij Karpov|Anatoly Karpov|Karpov@6, Garri Kasparov|Garry Kasparov|Kasparov@8,
Vladimir Kramnik|Kramnik@3, Viswanathan Anand|Anand@4, Magnus Carlsen|Carlsen@9, Ding Liren@2, Gukesh Dommaraju|Gukesh|D. Gukesh@3,
Hikaru Nakamura|Nakamura@0#decoy, Fabiano Caruana|Caruana@0#decoy, Bent Larsen@0#decoy, Judit Polgár|Polgar@0#decoy
`, 'chess');

export const EIGHT_THOUSANDERS = parse(`
Mount Everest|Everest|Chomolungma|Sagarmatha@10, K2@7, Kangchenjunga|Kanchenjunga@2, Lhotse@2, Makalu@1, Cho Oyu@1, Dhaulagiri@1, Manaslu@1,
Nanga Parbat@2, Annapurna@3, Gasherbrum I|Hidden Peak@1, Broad Peak@1, Gasherbrum II@1, Shishapangma|Xixabangma@1,
Mont Blanc@0#decoy, Kilimanjaro@0#decoy, Matterhorn@0#decoy, Elbrus@0#decoy, Aconcagua@0#decoy, Denali|Mount McKinley@0#decoy, Mount Fuji|Fuji@0#decoy
`, 'peak');

export const FELLOWSHIP = parse(`
Frodo|Frodo Sækker|Frodo Baggins@10, Sam|Samvis Gammegod|Samwise|Sam Gamgee@8, Gandalf@10, Aragorn|Klovn|Strider@8, Legolas@8, Gimli@7,
Boromir@5, Merry|Meriadoc|Meriadoc Brandebuk@5, Pippin|Peregrin|Peregrin Toc|Peregrin Took@5,
Bilbo|Bilbo Sækker@0#decoy, Gollum|Sméagol@0#decoy, Saruman@0#decoy, Sauron@0#decoy, Arwen@0#decoy, Elrond@0#decoy, Faramir@0#decoy,
Galadriel@0#decoy, Éowyn|Eowyn@0#decoy, Théoden|Theoden@0#decoy, Tom Bombadil@0#decoy
`, 'lotr');

export const DWARFS = parse(`
Brille|Doc@6, Gnavpot|Grumpy@7, Lystig|Happy@5, Søvnig|Sleepy@5, Prosit|Sneezy@6, Flovmand|Bashful@4, Dumpe|Dopey@5,
Snehvide|Snow White@0#decoy, Glad@0#decoy
`, 'dwarf');

export const BAND_MEMBERS = parse(`
John Lennon|Lennon|John@8#beatles, Paul McCartney|McCartney|Paul@8#beatles, George Harrison|Harrison|George@5#beatles, Ringo Starr|Ringo@7#beatles,
Pete Best@1#beatles, Stuart Sutcliffe@1#beatles,
Agnetha Fältskog|Agnetha|Agneta|Fältskog@5#abba, Björn Ulvaeus|Björn|Bjørn|Ulvaeus@4#abba, Benny Andersson|Benny@4#abba, Anni-Frid Lyngstad|Frida|Anni-Frid|Lyngstad@4#abba,
Victoria Beckham|Victoria Adams|Posh Spice|Posh|Victoria@7#spice, Mel B|Melanie Brown|Scary Spice|Scary@4#spice, Mel C|Melanie Chisholm|Sporty Spice|Sporty@3#spice,
Emma Bunton|Baby Spice|Baby|Emma@3#spice, Geri Halliwell|Geri Horner|Ginger Spice|Ginger|Geri@4#spice,
Freddie Mercury|Mercury|Freddie@8#queen, Brian May@5#queen, Roger Taylor@3#queen, John Deacon@2#queen, Mick Jagger@0#decoy, Bono@0#decoy, Elvis Presley|Elvis@0#decoy, Yoko Ono@0#decoy
`, 'band');

export const GERMAN_STATES = parse(`
Bayern|Bavaria@8, Berlin@6, Hamburg@6, Bremen@4, Slesvig-Holsten|Schleswig-Holstein@8, Niedersachsen|Nedersaksen|Lower Saxony@5,
Nordrhein-Westfalen|Nordrhein Westfalen|NRW@4, Hessen@4, Baden-Württemberg|Baden-Wurttemberg@4, Sachsen|Saksen@4, Thüringen|Thuringen@3,
Brandenburg@3, Mecklenburg-Vorpommern|Mecklenburg@4, Sachsen-Anhalt|Saksen-Anhalt@2, Rheinland-Pfalz|Rheinland Pfalz@2, Saarland@2,
München@0#decoy, Frankfurt@0#decoy, Köln@0#decoy, Holsten@0#decoy, Slesvig@0#decoy, Pfalz@0#decoy, Ruhr|Ruhrområdet@0#decoy
`, 'bundesland');

export const CANADA_PROVINCES = parse(`
Québec|Quebec@6, Ontario@6, British Columbia|Britisk Columbia@5, Alberta@4, Manitoba@2, Saskatchewan@2, Nova Scotia@3, New Brunswick@2,
Newfoundland og Labrador|Newfoundland|Newfoundland and Labrador@3, Prince Edward Island@2, Yukon@3, Northwest Territories|Nordvestterritorierne@1, Nunavut@2,
Toronto@0#decoy, Vancouver@0#decoy, Montreal@0#decoy, Alaska@0#decoy, Labrador@0#decoy
`, 'province');

export const ITALIAN_REGIONS = parse(`
Toscana|Tuscany@8, Sicilien|Sicilia|Sicily@8, Sardinien|Sardegna|Sardinia@7, Lombardiet|Lombardia|Lombardy@5, Piemonte|Piedmont@4, Veneto|Venetien@3,
Ligurien|Liguria@3, Emilia-Romagna@3, Umbrien|Umbria@3, Marche@1, Lazio@3, Abruzzo|Abruzzerne@2, Molise@1, Campania|Kampanien@3,
Apulien|Puglia@4, Basilicata@1, Calabrien|Calabria@4, Valle d'Aosta|Aostadalen|Aosta@1, Trentino-Sydtyrol|Trentino-Alto Adige|Sydtyrol|Trentino@3,
Friuli-Venezia Giulia|Friuli@1, Rom|Roma@0#decoy, Milano@0#decoy, Venedig@0#decoy, Napoli|Neapel@0#decoy, Firenze|Firenze@0#decoy, Capri@0#decoy, Elba@0#decoy
`, 'italyregion');

export const FAROE_ISLANDS = parse(`
Streymoy|Strømø@6.5, Eysturoy|Østerø@5, Vágar|Vågø|Vagar@5, Suðuroy|Suderø|Syderø|Suduroy@5, Sandoy|Sandø@4, Borðoy|Bordø|Bordoy@1, Viðoy|Viderø|Vidoy@1,
Kunoy|Kunø@1, Kalsoy|Kalsø@2, Svínoy|Svinø|Svinoy@1, Fugloy|Fuglø@1, Nólsoy|Nolsø|Nolsoy@2, Hestur|Hestø@1, Koltur@1, Skúvoy|Skuø|Skuvoy@1,
Stóra Dímun|Store Dimon|Stora Dimun@1, Lítla Dímun|Lille Dimon|Litla Dimun@1, Mykines@4, Tórshavn|Thorshavn@0#decoy, Klaksvík|Klaksvig@0#decoy
`, 'faroe');

export const WINTER_CITIES = parse(`
Chamonix@3, St. Moritz|Sankt Moritz|St Moritz@4, Lake Placid@2, Garmisch-Partenkirchen|Garmisch@3, Oslo@6, Cortina d'Ampezzo|Cortina@3,
Squaw Valley|Palisades Tahoe@1, Innsbruck@5, Grenoble@2, Sapporo@3, Sarajevo@4, Calgary@4, Albertville@3, Lillehammer@9, Nagano@4,
Salt Lake City@5, Torino|Turin@5, Vancouver@6, Sotji|Sochi|Sotchi@7, Pyeongchang|Pyeong Chang|PyeongChang@5, Beijing|Peking@6,
Milano|Milan|Milano-Cortina|Milano Cortina@4, Falun@0#decoy, Östersund@0#decoy, Kitzbühel@0#decoy, Val d'Isère@0#decoy, Holmenkollen@0#decoy
`, 'wintercity');

export const CL_WINNERS = parse(`
Real Madrid@10, AC Milan|Milan@7, Bayern München|Bayern Munich|Bayern|FC Bayern@8, Liverpool@7, FC Barcelona|Barcelona|Barca|Barça@8, Ajax|Ajax Amsterdam@5,
Inter|Internazionale|Inter Milan|Inter Milano@4, Manchester United|Man United|Man Utd@7, Juventus|Juve@4, Benfica@3, Chelsea@5, Nottingham Forest@2,
FC Porto|Porto@3, Celtic@2, Hamburger SV|HSV|Hamburg@1, Steaua Bukarest|Steaua București|Steaua@1, Olympique Marseille|Marseille@2, Feyenoord@2,
Aston Villa@1, PSV Eindhoven|PSV@2, Røde Stjerne|Crvena Zvezda|Red Star Belgrade|Røde Stjerne Beograd@1, Borussia Dortmund|Dortmund|BVB@4,
Manchester City|Man City@6, Paris Saint-Germain|PSG|Paris SG@5,
Arsenal@0#decoy, Tottenham|Spurs@0#decoy, Atlético Madrid|Atletico Madrid@0#decoy, FC København|FCK@0#decoy, Brøndby@0#decoy, Valencia@0#decoy,
Napoli@0#decoy, AS Roma|Roma@0#decoy, Lazio@0#decoy, Newcastle@0#decoy, Bayer Leverkusen|Leverkusen@0#decoy, Sevilla@0#decoy, Galatasaray@0#decoy
`, 'clwinner');

export const NORSE_GODS = parse(`
Odin|Odín|Wotan@10, Thor|Tor|Tør@10, Loke|Loki@9, Frigg|Frigga@5, Freja|Freyja|Frøja@7, Frej|Freyr|Frøj@4, Balder|Baldur@6, Tyr|Týr@4,
Heimdal|Heimdall@5, Njord|Njörðr@3, Idun|Iduna@3, Brage|Bragi@2, Ull|Ullr@2, Høder|Hød|Höðr@2, Vidar|Víðarr@2, Vale|Váli@1, Sif@3,
Forsete|Forseti@1, Hel@4, Ran|Rán@2, Ægir|Aegir|Æger@3, Skade|Skaði@2, Gefion|Gefjon@3, Hermod|Hermóðr@1, Nanna@1, Saga@1, Eir@1, Fulla@1,
Ymer|Ymir@0#decoy, Surt|Surtr@0#decoy, Fenrisulven|Fenrir@0#decoy, Midgårdsormen@0#decoy, Sleipner|Sleipnir@0#decoy, Utgårdsloke@0#decoy,
Thrym@0#decoy, Mjølner@0#decoy, Zeus@0#decoy, Ra@0#decoy
`, 'norse');

export const BOND_FILMS = parse(`
Dr. No|Dr No|Agent 007 jagter Dr. No@5, From Russia with Love@4, Goldfinger@7, Thunderball@3, You Only Live Twice@3,
On Her Majesty's Secret Service@2, Diamonds Are Forever@3, Live and Let Die@4, The Man with the Golden Gun@3, The Spy Who Loved Me@3,
Moonraker@4, For Your Eyes Only@3, Octopussy@4, A View to a Kill@3, The Living Daylights@2, Licence to Kill|License to Kill@3,
GoldenEye|Golden Eye@6, Tomorrow Never Dies@4, The World Is Not Enough@4, Die Another Day@4, Casino Royale@7, Quantum of Solace@5,
Skyfall@7, Spectre@5, No Time to Die@6, Never Say Never Again@0#decoy, Kingsman@0#decoy, Mission: Impossible|Mission Impossible@0#decoy
`, 'bond');

export const US_CAPITALS = parse(`
Montgomery@1, Juneau@1, Phoenix@5, Little Rock@1, Sacramento@5.5, Denver@5, Hartford@1, Dover@1, Tallahassee@3, Atlanta@6, Honolulu@6, Boise@1,
Springfield@3, Indianapolis@4, Des Moines@1, Topeka@1, Frankfort@1, Baton Rouge@1, Augusta@1, Annapolis@1, Boston@7, Lansing@1,
Saint Paul|St. Paul|St Paul@3, Jackson@1, Jefferson City@1, Helena@1, Lincoln@1, Carson City@1, Concord@1, Trenton@1, Santa Fe@3, Albany@3,
Raleigh@1, Bismarck@1, Columbus@3, Oklahoma City@4, Salem@1, Harrisburg@1, Providence@1, Columbia@1, Pierre@1, Nashville@4.5, Austin@5.5,
Salt Lake City@5, Montpelier@1, Richmond@1, Olympia@1, Charleston@1, Madison@1, Cheyenne@1,
New York@0#decoy, Los Angeles@0#decoy, Chicago@0#decoy, Miami@0#decoy, Las Vegas@0#decoy, San Francisco@0#decoy, Seattle@0#decoy,
Houston@0#decoy, Detroit@0#decoy, Philadelphia@0#decoy, Dallas@0#decoy, New Orleans@0#decoy, Orlando@0#decoy, San Diego@0#decoy,
Portland@0#decoy, Washington D.C.|Washington DC|Washington@0#decoy, Anchorage@0#decoy, Memphis@0#decoy
`, 'uscapital');

export const MONTHS = parse(`
januar@8, februar@8, marts@8, april@8, maj@8, juni@8, juli@8, august@8, september@8, oktober@8, november@8, december@8
`, 'month');

export const SI_UNITS = parse(`
meter|m@9, kilogram|kg@9, sekund|s@8, ampere|A@6, kelvin|K@6, mol@4, candela|cd@2,
liter@0#decoy, gram@0#decoy, watt@0#decoy, volt@0#decoy, newton@0#decoy, joule@0#decoy, celsius|grader celsius@0#decoy, ohm@0#decoy, hertz@0#decoy, pascal@0#decoy, minut@0#decoy, time@0#decoy
`, 'si');

export const DK_HOLIDAYS = parse(`
Nytårsdag|1. januar@7, Skærtorsdag@5, Langfredag@7, Påskedag|Påskesøndag|1. påskedag@7, 2. påskedag|Anden påskedag@6, Kristi himmelfartsdag|Kristi himmelfart|Himmelfartsdag@6,
Pinsedag|1. pinsedag|Pinsesøndag@6, 2. pinsedag|Anden pinsedag@5, Juledag|1. juledag@7, 2. juledag|Anden juledag@6,
Juleaften@0#decoy, Nytårsaften@0#decoy, Grundlovsdag@0#decoy, Store bededag@0#decoy, Fastelavn@0#decoy, Sankthans|Sankthansaften@0#decoy,
Mortensaften@0#decoy, Valentinsdag@0#decoy, Halloween@0#decoy, 1. maj@0#decoy, Mors dag@0#decoy, Fars dag@0#decoy, Påskeaften@0#decoy, Pinseaften@0#decoy
`, 'holiday');

export const YATZY = parse(`
Yatzy|Yahtzee@9, Fuldt hus|Fuld hus@7, Stor straight@6, Lille straight@6, Chance@6, Tre ens@5, Fire ens@5, Et par|1 par|Ét par@5, To par|2 par@4,
Enere|1'ere@4, Toere|2'ere@3, Treere|3'ere@3, Firere|4'ere@3, Femmere|5'ere@3, Seksere|6'ere@4, Bonus@0#decoy, Hus@0#decoy, Straight@0#decoy
`, 'yatzy');
export const ROMAN_GODS = parse(`
Jupiter@8, Juno@5, Neptun|Neptune|Neptunus@7, Ceres@2, Minerva@4, Apollo|Apollon@5, Diana@4, Mars@8, Venus@8, Vulcan|Vulkan|Vulcanus@4,
Merkur|Mercurius|Mercury@6, Bacchus@4, Vesta@2, Zeus@0#decoy, Pluto@0#decoy, Saturn@0#decoy, Janus@0#decoy, Amor|Cupido@0#decoy, Odin@0#decoy
`, 'romangod');

export const DANISH_LETTERS = parse(`
a@9#vokal, e@9#vokal, i@8#vokal, o@8#vokal, u@8#vokal, y@5#vokal, æ@4#vokal, ø@4#vokal, å@4#vokal,
b@0#decoy, c@0#decoy, d@0#decoy, f@0#decoy, g@0#decoy, h@0#decoy, j@0#decoy, k@0#decoy, l@0#decoy, m@0#decoy, n@0#decoy, p@0#decoy, q@0#decoy,
r@0#decoy, s@0#decoy, t@0#decoy, v@0#decoy, w@0#decoy, x@0#decoy, z@0#decoy
`, 'letter');