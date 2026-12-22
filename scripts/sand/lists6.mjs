// Closed "party" questions with a hand-set estimate per answer: the number after @ is how
// many of 100 Danish players would say it. Every list is the complete set. A name marked !
// is a common wrong guess, so the game can answer "passer ikke".
// key | category | level (1 let … 4 ekspert) | question | scope, then one line of answers.
const RAW = String.raw`
# spice_girls | Musik og underholdning | 1 | Nævn et medlem af Spice Girls. | De fem originale medlemmer. Fornavn, fulde navn eller kunstnernavn (fx Posh Spice) tæller.
Victoria Beckham|Victoria|Victoria Adams|Posh Spice|Posh@81, Mel B|Melanie Brown|Scary Spice|Scary@58, Geri Halliwell|Geri|Geri Horner|Ginger Spice|Ginger@52, Mel C|Melanie C|Melanie Chisholm|Sporty Spice|Sporty@55, Emma Bunton|Emma|Baby Spice|Baby@44
# ballroom | Musik og underholdning | 2 | Nævn en af de ti danse i konkurrencedans (standard og latin). | De fem standarddanse og de fem latinamerikanske danse, som bruges i sportsdans og Vild med dans. Lindyhop, salsa og polka tæller ikke.
Tango@67, Cha-cha-cha|Cha cha|Cha cha cha@63, Vals|Langsom vals|Engelsk vals@54, Jive@47, Quickstep@43, Rumba@41, Samba@49, Wienervals|Wiener vals@38, Paso doble|Pasodoble@29, Slowfox|Foxtrot|Slow foxtrot@24, Salsa!, Lindyhop!, Polka!, Lambada!, Bachata!
# allergens | Mad og drikke | 2 | Nævn en af de 14 allergener, der skal oplyses om mad i EU. | EU’s 14 allergener på varedeklarationer og menukort. Jordbær, chokolade og citrus er ikke på listen.
Nødder|Mandler|Hasselnødder|Valnødder@74, Mælk|Laktose|Mælkeprotein@71, Gluten|Hvede|Korn med gluten@69, Æg@57, Skaldyr|Rejer|Krebsdyr@53, Jordnødder|Peanuts@48, Fisk@39, Soja|Sojabønner@31, Selleri@17, Sesam|Sesamfrø@21, Sennep@14, Bløddyr|Muslinger@9, Sulfitter|Svovldioxid|Sulfit@6, Lupin@3, Jordbær!, Chokolade!, Tomat!, Kiwi!
# trivial | Hverdag og leg | 2 | Nævn en af de seks kategorier i det klassiske Trivial Pursuit. | Kategorierne i den klassiske danske Genus-udgave.
Geografi@72, Historie@68, Sport og fritid|Sport|Fritid@66, Underholdning@49, Videnskab og natur|Videnskab|Natur@47, Kunst og litteratur|Litteratur|Kunst|Kunst og kultur@37
# mm_colours | Mad og drikke | 1 | Nævn en af de seks faste farver i en pose M&M’s. | De seks standardfarver. Sæsonfarver og specialposer tæller ikke.
Rød@83, Gul@79, Blå@71, Grøn@74, Orange@52, Brun@58, Lilla!, Lyserød!, Hvid!, Sort!
# rubik | Hverdag og leg | 1 | Nævn en af farverne på en klassisk Rubiks terning. | De seks farver på den originale Rubik’s Cube.
Rød@86, Blå@81, Grøn@77, Gul@74, Hvid@57, Orange@49, Sort!, Lilla!, Lyserød!
# new_york | Lande og flag | 2 | Nævn en af New Yorks fem bydele (boroughs). | De fem boroughs. Harlem, Soho og Chinatown er kvarterer i Manhattan og tæller ikke.
Manhattan@87, Brooklyn@84, Bronx|The Bronx@66, Queens@59, Staten Island@27, Harlem!, Soho!, Chinatown!, Tribeca!, Long Island!, New Jersey!
# canary | Lande og flag | 1 | Nævn en af de otte beboede Kanariske Øer. | De syv hovedøer og La Graciosa. Mallorca og Ibiza hører til Balearerne, og Madeira er portugisisk.
Gran Canaria@84, Tenerife@81, Lanzarote@63, Fuerteventura@52, La Palma@28, La Gomera|Gomera@19, El Hierro|Hierro@7, La Graciosa|Graciosa@2, Mallorca!, Ibiza!, Madeira!, Menorca!
# great_lakes | Lande og flag | 3 | Nævn en af de fem store søer i Nordamerika (The Great Lakes). | De fem søer på grænsen mellem USA og Canada.
Lake Michigan|Michigan|Michigansøen@58, Lake Superior|Superior|Øvresø@36, Lake Ontario|Ontario|Ontariosøen@42, Lake Erie|Erie|Eriesøen@33, Lake Huron|Huron|Huronsøen@22
# nordic | Lande og flag | 1 | Nævn et af Nordens otte lande og selvstyrende områder. | De fem nordiske lande samt Grønland, Færøerne og Åland, som alle har deres eget flag. Skåne og Svalbard tæller ikke.
Danmark@88, Sverige@86, Norge@84, Finland@73, Island@67, Grønland@44, Færøerne@41, Åland|Ålandsøerne@13, Svalbard!, Skåne!, Estland!
# dk_universities | Danmark | 2 | Nævn et af Danmarks otte universiteter. | De otte universiteter under universitetsloven. Professionshøjskoler og kunstskoler tæller ikke. Forkortelser (fx DTU) tæller.
Københavns Universitet|KU@77, Aarhus Universitet|AU|Århus Universitet@73, Syddansk Universitet|SDU|Odense Universitet@61, Aalborg Universitet|AAU|Ålborg Universitet@56, Danmarks Tekniske Universitet|DTU@54, Roskilde Universitet|RUC|Roskilde Universitetscenter@47, Copenhagen Business School|CBS|Handelshøjskolen i København@43, IT-Universitetet|ITU|IT-Universitetet i København@16
# dk_parks | Danmark | 2 | Nævn en af Danmarks fem nationalparker. | Nationalparkerne indviet 2008–2018. Rold Skov og Dyrehaven er ikke nationalparker. Nationalparken i Grønland er ikke med.
Nationalpark Thy|Thy@66, Nationalpark Vadehavet|Vadehavet@61, Mols Bjerge|Nationalpark Mols Bjerge|Mols@53, Kongernes Nordsjælland|Nationalpark Kongernes Nordsjælland@21, Skjoldungernes Land|Nationalpark Skjoldungernes Land@17, Rold Skov!, Dyrehaven!, Møns Klint!, Skagen!
# cph_districts | Danmark | 2 | Nævn en af Københavns ti officielle bydele. | Københavns Kommunes ti bydele. Frederiksberg er sin egen kommune, og Christianshavn hører til Indre By.
Nørrebro@79, Østerbro@74, Vesterbro|Vesterbro-Kongens Enghave|Kongens Enghave|Sydhavnen@72, Valby@43, Indre By@46, Amager Øst|Amager@34, Amager Vest|Amager@31, Vanløse@29, Brønshøj-Husum|Brønshøj|Husum@24, Bispebjerg@19, Frederiksberg!, Christianshavn!, Hellerup!, Hvidovre!
# far_til_fire | Film og tv | 1 | Nævn et medlem af familien i Far til fire. | Far og de fire børn. Onkel Anders og naboerne tæller ikke.
Lille Per|Per@84, Far@77, Søs@63, Ole@52, Mie@47, Onkel Anders!, Mor!, Buller!
# famous_five | Kultur og litteratur | 2 | Nævn en af »De 5« i Enid Blytons bøger. | De fire børn og hunden. Danske og engelske navne tæller.
Tim|Timmy|Hunden Tim@61, Georg|George|Georgina|Georgine@58, Anne@54, Julian@48, Richard|Dick@37
# decathlon | Sport | 2 | Nævn en af de ti øvelser i tikamp. | Tikamp for mænd i atletik. Hver løbedistance er sit eget svar.
100 meter|100 m|100 meter løb@51, Længdespring@63, Kuglestød@54, Højdespring@57, 400 meter|400 m|400 meter løb@21, 110 meter hæk|110 m hæk|Hækkeløb|Hæk@34, Diskoskast|Diskos@42, Stangspring@39, Spydkast|Spyd@59, 1500 meter|1500 m|1500 meter løb@28, Hammerkast!, Trespring!, Maraton!, 200 meter!, 800 meter!
# gymnastics | Sport | 3 | Nævn et redskab, der bruges i OL-idrætsgymnastik. | De otte redskaber for mænd og kvinder tilsammen. Trampolin og rytmisk gymnastik er egne discipliner.
Gulv|Gulvøvelse@43, Ringe|Ringene@62, Bom|Balancebom|Bommen@58, Barre|Parallelbarre@37, Reck@28, Bensving|Bøjlehest|Hest med bøjler@31, Forskudt barre|Forskudte barrer@34, Spring|Hest|Springbord|Hestespring@39, Trampolin!, Bånd!, Tøndebånd!
# handball_positions | Sport | 2 | Nævn en position på et håndboldhold. | De syv positioner i angrebet, målmanden inklusive.
Målmand|Målvogter|Keeper@79, Stregspiller|Streg@71, Playmaker|Midterback|Center@62, Venstre fløj@57, Højre fløj@55, Venstre back@44, Højre back@42, Angriber!, Libero!, Kantspiller!
# ballon_dor | Sport | 3 | Nævn en mandlig vinder af Ballon d’Or fra 2000 til 2025. | Vinderne af Ballon d’Or (herrer) fra år 2000 til og med 2025. Efternavn er nok.
Lionel Messi|Messi@84, Cristiano Ronaldo|CR7|Ronaldo@82, Ronaldinho@41, Kaká|Kaka@29, Luka Modrić|Modric|Luka Modric@38, Karim Benzema|Benzema@34, Rodri@23, Ousmane Dembélé|Dembélé|Dembele@27, Ronaldo Nazário|Ronaldo|Ronaldo Nazario|Ronaldo fra Brasilien|Den brasilianske Ronaldo@19, Fabio Cannavaro|Cannavaro@14, Michael Owen|Owen@11, Andrij Sjevtjenko|Shevchenko|Andriy Shevchenko|Sjevtjenko@9, Pavel Nedvěd|Nedved|Pavel Nedved@7, Luís Figo|Figo|Luis Figo@16, Zinedine Zidane|Zidane!, Neymar!, Kylian Mbappé|Mbappé|Mbappe!, Erling Haaland|Haaland!, Robert Lewandowski|Lewandowski!
# tdf_winners | Sport | 3 | Nævn en vinder af Tour de France fra 1996 til 2025. | Den officielle vinderliste for herrer. Lance Armstrong er slettet og tæller ikke; 2006 gik til Pereiro og 2010 til Schleck. Efternavn er nok.
Bjarne Riis|Riis@78, Jonas Vingegaard|Vingegaard@81, Tadej Pogačar|Pogacar|Tadej Pogacar|Pogačar@72, Jan Ullrich|Ullrich@31, Chris Froome|Froome@43, Alberto Contador|Contador@39, Marco Pantani|Pantani@26, Bradley Wiggins|Wiggins@22, Geraint Thomas@18, Egan Bernal|Bernal@16, Andy Schleck|Schleck@21, Cadel Evans|Evans@14, Vincenzo Nibali|Nibali@12, Carlos Sastre|Sastre@8, Óscar Pereiro|Pereiro|Oscar Pereiro@4, Lance Armstrong|Armstrong!, Michael Rasmussen!, Primož Roglič|Roglic!
# pl_winners | Sport | 2 | Nævn en klub, der vandt Premier League mellem 1993 og 2025. | De syv klubber, der har vundet Premier League fra starten (1992/93) til og med sæsonen 2024/25. Tottenham og Newcastle har aldrig vundet den.
Manchester United|Man United|Man U|Man Utd@79, Liverpool|Liverpool FC@77, Manchester City|Man City@73, Chelsea|Chelsea FC@64, Arsenal|Arsenal FC@66, Leicester City|Leicester@47, Blackburn Rovers|Blackburn@18, Tottenham|Spurs!, Newcastle!, Everton!, Leeds!, Aston Villa!, Nottingham Forest!
# nba | Sport | 3 | Nævn et NBA-hold. | De 30 hold i den nordamerikanske basketballliga. By eller kælenavn er nok (Lakers og Clippers kræver kælenavn).
Los Angeles Lakers|Lakers|LA Lakers|Los Angeles@76, Chicago Bulls|Bulls|Chicago@74, Golden State Warriors|Warriors|Golden State@47, Boston Celtics|Celtics|Boston@49, Miami Heat|Miami@42, New York Knicks|Knicks|New York@39, Cleveland Cavaliers|Cavaliers|Cavs|Cleveland@27, Dallas Mavericks|Mavericks|Mavs|Dallas@25, San Antonio Spurs|San Antonio|Spurs@20, Houston Rockets|Rockets|Houston@18, Toronto Raptors|Raptors|Toronto@21, Brooklyn Nets|Nets|Brooklyn@15, Orlando Magic|Orlando@16, Philadelphia 76ers|76ers|Sixers|Philadelphia@14, Los Angeles Clippers|Clippers|LA Clippers|Los Angeles@17, Milwaukee Bucks|Bucks|Milwaukee@19, Phoenix Suns|Suns|Phoenix@12, Denver Nuggets|Nuggets|Denver@13, Detroit Pistons|Pistons|Detroit@11, Oklahoma City Thunder|Thunder|Oklahoma City|OKC@10, Utah Jazz|Utah@9, Atlanta Hawks|Hawks|Atlanta@8, Indiana Pacers|Pacers|Indiana@7, Portland Trail Blazers|Trail Blazers|Portland|Blazers@6, Memphis Grizzlies|Grizzlies|Memphis@5, Washington Wizards|Wizards|Washington@6, Minnesota Timberwolves|Timberwolves|Minnesota@4, Sacramento Kings|Sacramento@4, New Orleans Pelicans|Pelicans|New Orleans@3, Charlotte Hornets|Hornets|Charlotte@5, New York Yankees!, Seattle SuperSonics|Seattle!
# poker | Hverdag og leg | 2 | Nævn en pokerhånd. | De ti hænder i almindelig poker, fra højeste kort til royal flush.
Royal flush|Royal straight flush@66, Fuldt hus|Full house@71, Flush@58, Straight@55, Et par|Par|Ét par@52, To par@46, Tre ens@44, Fire ens@38, Straight flush@33, Højeste kort|Højt kort|High card@17
# cluedo_weapon | Hverdag og leg | 2 | Nævn et af de seks mordvåben i det klassiske Cluedo. | Våbnene i den klassiske udgave af brætspillet.
Reb|Rebet@61, Kniv|Dolk|Dolken|Kniven@68, Revolver|Pistol|Revolveren|Pistolen@64, Lysestage|Lysestagen@57, Blyrør|Rør|Jernrør|Blyrøret@36, Skruenøgle|Svensknøgle|Skruenøglen@41, Gift!, Økse!, Hammer!
# horse_gaits | Dyr | 2 | Nævn en af den islandske hests fem gangarter. | De fem gangarter hos en femgænger.
Galop@78, Trav@74, Tølt|Tolt@59, Skridt@67, Pas|Flyvende pas|Paskgang|Pasgang@34, Hop!, Løb!
# guitar | Musik og underholdning | 2 | Nævn en tone, som en løs streng på en almindelig guitar er stemt i. | Standardstemning E–A–D–G–H–E. H hedder B på engelsk.
E@72, A@63, D@58, G@61, H|B@42, C!, F!
# voice_types | Musik og underholdning | 3 | Nævn en af korets og operaens seks klassiske stemmetyper. | De seks hovedtyper fra høj til dyb.
Sopran@74, Bas@66, Tenor@71, Alt@52, Baryton|Bariton@34, Mezzosopran|Mezzo@21, Falset!
# swift_albums | Musik og underholdning | 2 | Nævn et studiealbum af Taylor Swift. | De 12 studiealbum til og med The Life of a Showgirl (2025). »Taylor’s Version« er samme svar som originalen.
1989@62, Reputation@49, Lover@53, Folklore@47, Midnights@44, Red@56, Fearless@51, Evermore@33, Speak Now@39, The Tortured Poets Department|Tortured Poets Department|TTPD@29, The Life of a Showgirl|Life of a Showgirl@37, Taylor Swift|Debut@23, Shake It Off!, Love Story!, Blank Space!
# coldplay_albums | Musik og underholdning | 3 | Nævn et studiealbum af Coldplay. | De ti studiealbum til og med Moon Music (2024).
Parachutes@43, A Rush of Blood to the Head|Rush of Blood to the Head@38, X&Y|X and Y|X og Y@34, Viva la Vida|Viva la Vida or Death and All His Friends@57, Mylo Xyloto@27, Ghost Stories@22, A Head Full of Dreams|Head Full of Dreams@24, Everyday Life@11, Music of the Spheres@31, Moon Music@19, Yellow!, Fix You!, Paradise!, Clocks!
# beyonce_albums | Musik og underholdning | 3 | Nævn et solo-studiealbum af Beyoncé. | De otte studiealbum til og med Cowboy Carter (2024).
Lemonade@58, Dangerously in Love@37, I Am... Sasha Fierce|I Am Sasha Fierce|Sasha Fierce@41, Renaissance@44, Cowboy Carter@47, Beyoncé|Beyonce@29, 4|Four@16, B'Day|Bday|B Day@13, Halo!, Crazy in Love!, Single Ladies!
# narnia | Kultur og litteratur | 3 | Nævn en af de syv bøger om Narnia. | C.S. Lewis’ syv bøger. Danske og engelske titler tæller.
Løven, heksen og garderobeskabet|Løven heksen og garderobeskabet|The Lion, the Witch and the Wardrobe@71, Prins Caspian|Prince Caspian@46, Morgenvandreren|Morgenvandrerens rejse|Rejsen med Morgenvandreren|The Voyage of the Dawn Treader@31, Sølvstolen|The Silver Chair@18, Hesten og drengen|Drengen og hesten|The Horse and His Boy@9, Troldmandens nevø|The Magician's Nephew@14, Det sidste slag|The Last Battle@12
# hunger_games | Film og tv | 2 | Nævn en af de fem Hunger Games-film udgivet 2012–2023. | Biograffilmene til og med Sangfugle og slanger (2023). Danske og engelske titler tæller.
The Hunger Games|Hunger Games|Dødsspillet@74, Catching Fire|The Hunger Games: Catching Fire|Hunger Games: Catching Fire@57, Mockingjay – Part 1|Mockingjay Part 1|Mockingjay del 1|Mockingjay 1|Mockingjay@44, Mockingjay – Part 2|Mockingjay Part 2|Mockingjay del 2|Mockingjay 2|Mockingjay@41, The Ballad of Songbirds & Snakes|Balladen om sangfugle og slanger|The Ballad of Songbirds and Snakes|Sangfugle og slanger|Songbirds and Snakes@28
# hp_houses | Film og tv | 1 | Nævn et kollegium på Hogwarts eller kollegiets grundlægger. | De fire kollegier og de fire troldmænd og hekse, de er opkaldt efter. Grundlæggerens fulde navn er sit eget svar.
Gryffindor@91, Slytherin@87, Hufflepuff@73, Ravenclaw@69, Godric Gryffindor|Godric@24, Salazar Slytherin|Salazar@27, Helga Hufflepuff|Helga@14, Rowena Ravenclaw|Rowena@12
# hp_films | Film og tv | 1 | Nævn en af de otte Harry Potter-film. | De otte film fra 2001 til 2011. »Harry Potter og« kan udelades. Dansk eller engelsk titel.
De vises sten|Harry Potter og de vises sten|Harry Potter and the Philosopher's Stone|Harry Potter and the Sorcerer's Stone@72, Hemmelighedernes kammer|Harry Potter og Hemmelighedernes Kammer|Harry Potter and the Chamber of Secrets|Chamber of Secrets@59, Fangen fra Azkaban|Harry Potter og fangen fra Azkaban|Harry Potter and the Prisoner of Azkaban|Prisoner of Azkaban@64, Flammernes pokal|Harry Potter og Flammernes Pokal|Harry Potter and the Goblet of Fire|Goblet of Fire@56, Fønixordenen|Harry Potter og Fønixordenen|Harry Potter and the Order of the Phoenix|Order of the Phoenix@43, Halvblodsprinsen|Harry Potter og Halvblodsprinsen|Harry Potter and the Half-Blood Prince|Half-Blood Prince@39, Dødsregalierne del 1|Harry Potter og Dødsregalierne - del 1|Dødsregalierne 1|Deathly Hallows Part 1|Dødsregalierne@34, Dødsregalierne del 2|Harry Potter og Dødsregalierne - del 2|Dødsregalierne 2|Deathly Hallows Part 2|Dødsregalierne@31
# tolkien_films | Film og tv | 2 | Nævn en af Peter Jacksons seks film om Ringenes Herre og Hobbitten. | De to trilogier (2001–2003 og 2012–2014). Dansk eller engelsk undertitel.
Eventyret om Ringen|The Fellowship of the Ring|Fellowship of the Ring|Ringens broderskab@54, De to tårne|The Two Towers|Two Towers@63, Kongen vender tilbage|The Return of the King|Return of the King@61, En uventet rejse|An Unexpected Journey|Hobbitten: En uventet rejse@36, Dragens ødemark|The Desolation of Smaug|Desolation of Smaug|Smaugs ødemark|Hobbitten: Dragens ødemark@29, Femhæreslaget|The Battle of the Five Armies|Slaget om de fem hære|Battle of the Five Armies|Hobbitten: Femhæreslaget@24
# infinity_stones | Film og tv | 3 | Nævn en af de seks Infinity Stones i Marvels Avengers-film. | Engelske eller danske navne. Stenens farve tæller ikke.
Time|Tid|Time Stone|Tidsstenen@62, Mind|Sind|Mind Stone|Sindsstenen@51, Power|Kraft|Power Stone|Kraftstenen|Magt@54, Soul|Sjæl|Soul Stone|Sjælestenen@56, Space|Rum|Space Stone|Rumstenen@43, Reality|Virkelighed|Reality Stone|Virkelighedsstenen@38
# bigbang | Film og tv | 2 | Nævn en af de syv hovedpersoner i The Big Bang Theory. | De syv faste venner. Tegneseriehandleren Stuart tæller ikke. Fornavn er nok.
Sheldon|Sheldon Cooper@91, Leonard|Leonard Hofstadter@77, Penny@79, Howard|Howard Wolowitz@62, Raj|Rajesh|Raj Koothrappali@57, Amy|Amy Farrah Fowler@48, Bernadette@43, Stuart!, Wil Wheaton!
# himym | Film og tv | 2 | Nævn en af de fem venner i How I Met Your Mother. | De fem hovedpersoner. »Mor« Tracy tæller ikke. Fornavn er nok.
Barney|Barney Stinson@84, Ted|Ted Mosby@79, Robin|Robin Scherbatsky@64, Marshall|Marshall Eriksen@61, Lily|Lily Aldrin@58, Tracy!, Ranjit!
# family_guy | Film og tv | 2 | Nævn et medlem af familien Griffin i Family Guy. | De seks i huset, hunden inklusive. Naboerne tæller ikke.
Peter|Peter Griffin@83, Stewie|Stewie Griffin@77, Brian|Brian Griffin@71, Lois|Lois Griffin@64, Meg|Meg Griffin@49, Chris|Chris Griffin@44, Quagmire!, Cleveland!, Joe!
# money_heist | Film og tv | 3 | Nævn en af røvernes bynavne i første sæson af Papirhuset (La Casa de Papel). | De otte røvere inde i Møntfabrikken. Lederen »Professoren« er ikke et bynavn, og Palermo, Bogota og Stockholm kommer først senere.
Tokyo@81, Berlin@72, Nairobi@67, Rio@58, Denver@54, Moskva|Moscow@39, Helsinki@43, Oslo@31, Professoren!, Palermo!, Lissabon!, Stockholm!, Bogota!
# stark_kids | Film og tv | 3 | Nævn et af Ned og Catelyn Starks fem børn i Game of Thrones. | De fem ægtefødte Stark-børn. Jon Snow er ikke Catelyns barn og tæller ikke.
Arya|Arya Stark@84, Sansa|Sansa Stark@79, Bran|Bran Stark|Brandon@62, Robb|Robb Stark@58, Rickon|Rickon Stark@29, Jon Snow!, Theon!, Lyanna!
# wonka | Film og tv | 2 | Nævn et af de fem børn med en guldbillet i Charlie og chokoladefabrikken. | De fem vindere. Fornavn er nok; danske og engelske navne tæller.
Charlie Bucket|Charlie@88, Augustus Gloop|Augustus|August@51, Veruca Salt|Veruca@43, Violet Beauregarde|Violet@39, Mike Teavee|Mike|Mike Tee-Vee@31, Willy Wonka!
# ninjago | Film og tv | 1 | Nævn en af de seks ninjaer i LEGO Ninjago. | De seks oprindelige ninjaer til og med Nya. Mester Wu og Garmadon tæller ikke.
Kai@63, Lloyd@69, Jay@57, Cole@54, Zane@52, Nya@49, Wu!, Garmadon!, Pixal!
# emil | Kultur og litteratur | 1 | Nævn en, der bor på Katholt i Emil fra Lønneberg. | De seks på gården: familien, karlen og pigen. Krøsa-Maja bor i sin egen hytte og tæller ikke. Dyrene tæller ikke.
Emil@86, Ida|Lille Ida@72, Alfred@67, Lina|Line@44, Anton|Anton Svensson|Emils far|Far@34, Alma|Alma Svensson|Emils mor|Mor@26, Krøsa-Maja!
# mario_kart | Spil og popkultur | 2 | Nævn en figur, man kunne køre som i Mario Kart 64. | De otte kørere i spillet fra 1996.
Mario@88, Luigi@79, Yoshi@69, Princess Peach|Peach|Prinsesse Peach@67, Bowser@64, Donkey Kong|DK@57, Toad@61, Wario@49, Waluigi!, Daisy!, Rosalina!, Koopa Troopa!
# smash64 | Spil og popkultur | 4 | Nævn en af de 12 kæmpere i det første Super Smash Bros. (Nintendo 64). | De otte startfigurer og de fire, man kunne låse op.
Mario@77, Pikachu@63, Link@58, Donkey Kong@52, Kirby@49, Yoshi@43, Luigi@39, Samus|Samus Aran@36, Fox|Fox McCloud@29, Jigglypuff@21, Captain Falcon|Falcon@19, Ness@12, Bowser!, Zelda!, Peach!, Sonic!
# nintendo | Spil og popkultur | 2 | Nævn en af Nintendos otte store spillekonsoller til tv’et. | Hovedkonsollerne fra NES til Switch 2. Game Boy, DS og 3DS er håndholdte og tæller ikke.
Wii|Nintendo Wii@79, Switch|Nintendo Switch@76, Nintendo 64|N64@61, GameCube|Nintendo GameCube@53, NES|Nintendo Entertainment System|8-bit Nintendo|Nintendo 8-bit@57, Super Nintendo|SNES|Super NES|Super Nintendo Entertainment System@49, Wii U@28, Switch 2|Nintendo Switch 2@37, Game Boy|Gameboy!, Nintendo DS|DS!, PlayStation!, Xbox!
# eevee | Spil og popkultur | 3 | Nævn en af Eevees otte udviklinger i Pokémon. | De otte former, Eevee kan udvikle sig til. Eevee selv tæller ikke.
Vaporeon@54, Jolteon@58, Flareon@56, Umbreon@49, Espeon@44, Sylveon@41, Leafeon@34, Glaceon@32, Eevee!
# vitamins | Krop og sundhed | 2 | Nævn et af de 13 vitaminer. | A, C, D, E, K og de otte B-vitaminer. Skriv nummeret på B-vitaminet (eller navnet, fx folsyre).
C-vitamin|C|Vitamin C|Ascorbinsyre@88, D-vitamin|D|Vitamin D@84, A-vitamin|A|Vitamin A|Retinol@66, B12|B12-vitamin|Vitamin B12@62, E-vitamin|E|Vitamin E@47, K-vitamin|K|Vitamin K@43, B6|B6-vitamin|Vitamin B6|Pyridoxin@31, Folsyre|B9|B9-vitamin|Vitamin B9|Folat@24, B1|B1-vitamin|Vitamin B1|Thiamin@19, B2|B2-vitamin|Vitamin B2|Riboflavin@16, B3|B3-vitamin|Vitamin B3|Niacin@11, Biotin|B7|B7-vitamin|Vitamin B7@8, Pantotensyre|B5|B5-vitamin|Vitamin B5@7
# prefixes | Tal og matematik | 3 | Nævn et af de 24 SI-præfikser (som kilo). | Præfikser foran enheder, fx kilo i kilometer. Navnet tæller, ikke symbolet.
Kilo@86, Milli@74, Centi@71, Mega@63, Giga@66, Deci@54, Mikro|Micro@49, Nano@46, Tera@43, Hekto|Hecto@31, Piko|Pico@21, Peta@19, Deka|Deca@14, Femto@8, Exa@9, Zetta@5, Yotta@6, Atto@4, Zepto@2, Yocto@2, Ronna@1, Quetta@1, Ronto@0, Quecto@0
# roman | Tal og matematik | 1 | Nævn et af de syv bogstaver, der bruges som romertal. | Romertal: tegnene for 1, 5, 10, 50, 100, 500 og 1000.
X@89, V@84, I@81, M@49, C@46, L@38, D@29, W!, Y!, Z!
# moonwalkers | Videnskab og rummet | 3 | Nævn en astronaut, der har gået på Månen. | De 12 Apollo-astronauter fra 1969 til 1972. Michael Collins blev i kredsløb. Efternavn er nok.
Neil Armstrong|Armstrong@92, Buzz Aldrin|Aldrin|Edwin Aldrin@73, Alan Shepard|Shepard@17, Eugene Cernan|Gene Cernan|Cernan@14, Charles Duke|Charlie Duke|Duke@8, John Young|Young@10, Pete Conrad|Conrad|Charles Conrad@9, Alan Bean|Bean@6, David Scott|Dave Scott|Scott@5, Edgar Mitchell|Mitchell@4, James Irwin|Jim Irwin|Irwin@3, Harrison Schmitt|Jack Schmitt|Schmitt@7, Michael Collins|Collins!, Jurij Gagarin|Gagarin!, Jim Lovell|Lovell!, John Glenn|Glenn!, Andreas Mogensen!
# quarks | Videnskab og rummet | 4 | Nævn en af de seks slags kvarker. | De seks »smage« i partikelfysikkens standardmodel, med engelske navne.
Up|Op@61, Down|Ned@58, Strange|Sær@44, Charm@39, Top@33, Bottom|Beauty|Bund@29
# plagues | Kultur og litteratur | 3 | Nævn en af Egyptens ti plager i Bibelen. | De ti plager i Anden Mosebog.
Græshopper@71, Frøer|Padder@54, Blod|Vand til blod|Nilen bliver til blod@49, De førstefødtes død|Førstefødte dør|De førstefødte|Førstefødtes død@46, Mørke@34, Hagl|Haglvejr@27, Myg|Lus@22, Fluer|Bremser@24, Bylder|Byld@19, Kvægpest|Dyrepest|Pest@29, Oversvømmelse!, Rotter!, Edderkopper!
# word_classes | Sprog og bogstaver | 2 | Nævn en af de ti traditionelle ordklasser. | De ti klassiske ordklasser i dansk grammatik. Dansk eller latinsk betegnelse.
Navneord|Substantiv|Substantiver@84, Udsagnsord|Verbum|Verber|Verbum@82, Tillægsord|Adjektiv|Adjektiver@77, Biord|Adverbium|Adverbier@41, Stedord|Pronomen|Pronominer@49, Forholdsord|Præposition|Præpositioner@44, Bindeord|Konjunktion|Konjunktioner@37, Talord|Numerale|Numeralier@31, Udråbsord|Interjektion|Interjektioner@17, Kendeord|Artikel|Artikler@14, Grundled!, Genstandsled!
# beaufort | Videnskab og rummet | 4 | Nævn en vindstyrke på DMI’s Beaufort-skala. | De 13 trin fra stille til orkan. 
Orkan@81, Stille|Vindstille@52, Storm@77, Hård vind@34, Frisk vind@36, Let vind@31, Svag vind@23, Jævn vind@28, Næsten stille@9, Stiv kuling|Kuling@41, Hård kuling|Kuling@38, Stormende kuling|Kuling@33, Stærk storm@26, Tornado!
# euro_big5 | Musik og underholdning | 2 | Nævn et af de fem lande, der har været »Big Five« ved Eurovision. | De fem store bidragydere, som er gået direkte i finalen.
Storbritannien|England|UK@64, Tyskland@67, Frankrig@59, Italien@49, Spanien@46, Sverige!, Danmark!, Israel!
# dk_eurovision | Musik og underholdning | 2 | Nævn en kunstner, der vandt Dansk Melodi Grand Prix mellem 2010 og 2025. | De 16 vindere, der blev kåret til at repræsentere Danmark. Efternavn eller kunstnernavn er nok. (2020: Ben & Tan.)
Emmelie de Forest|Emmelie@67, Basim@49, Rasmussen|Jonas Flodager Rasmussen@37, Lighthouse X@21, A Friend in London@33, Chanée & N'evergreen|Chanée og N'evergreen|Chanee og Nevergreen|Chanée|N'evergreen@29, Soluna Samay|Soluna@24, Anti Social Media@14, Anja Nissen|Anja@26, Leonora@31, Ben & Tan|Ben og Tan@23, Fyr & Flamme|Fyr og Flamme@52, Reddi|REDDI@16, Reiley@34, Saba@27, Sissal@36, Brødrene Olsen|Olsen Brothers!, Hot Eyes|Kirsten og Søren!, Birthe Kjær!
`;
const slug = s => s.toLocaleLowerCase('da').replace(/[^\p{L}\p{N}]+/gu, '-');
export const PARTY = RAW.trim().split(/^# /m).filter(Boolean).map(block => {
  const nl = block.indexOf('\n'), [key, category, level, question, scope] = block.slice(0, nl).split(' | ').map(s => s.trim());
  // Commas inside a title are followed by a lower-case word or "the Witch"; entries end in @n or !.
  const items = [...block.slice(nl + 1).trim().matchAll(/\s*([^@!]+?)(?:@(\d+)|!)(?:,|$)/g)].map(([, names, pct], ord) => {
    const [text, ...aliases] = names.split('|').map(x => x.trim());
    return { id: key + ':' + slug(text), text, aliases, ord, tier: 3, pct: pct === undefined ? undefined : Number(pct), tags: pct === undefined ? ['decoy'] : [] };
  });
  return { key, category, level: Number(level), question, scope, items };
});
