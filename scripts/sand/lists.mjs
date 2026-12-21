// Hand-curated answer universes for the sand-pit Pointless mode.
// Entry syntax: "Name|alias|alias@tier#tag#tag". Tier 1–10 = how quickly an
// average Danish player thinks of it (10 = everyone, 1 = almost nobody).
export function parse(block, prefix) {
  return block.split(/[,\n]/).map(s => s.trim()).filter(Boolean).map((s, ord) => {
    const [main, ...tags] = s.split('#');
    const [names, tier = '3'] = main.split('@');
    const [text, ...aliases] = names.split('|').map(x => x.trim());
    const id = prefix + ':' + text.toLocaleLowerCase('da').replace(/[^\p{L}\p{N}]+/gu, '-');
    return { id, text, aliases, tier: Number(tier), ord, tags: tags.map(t => t.trim()) };
  });
}

export const FISH = parse(`
torsk|kabliau|torskefisk@10, laks|vildlaks|atlanterhavslaks@10, sild|sild@9, makrel@8, rødspætte|rødspætter@8, ål@8, tun|tunfisk@9, haj|hajer@9,
aborre@7, gedde@7, ørred@7, karpe@7, guldfisk@8, klovnefisk|nemofisk@7, piranha|pirayafisk|piratfisk@6, rokke@6, sardin|sardiner@6, ansjos|ansjoser@6,
hornfisk@5, rødfisk|uer@4, rimte|ide@1, asp@1, kuller@5, sej|mørksej|lyssej@5, hellefisk@4, helleflynder@4, pighvar@4, slethvar@3, skrubbe|skrubber@4, ising@3, tunge|søtunge@4,
rødtunge@2, flynder@4, sværdfisk@6, søhest|søheste@6, kuglefisk|pufferfisk|fugu@5, klumpfisk@3, muræne@4, barracuda@4, hammerhaj@6, hvidhaj|stor hvid haj@6,
hvalhaj@5, tigerhaj@4, blåhaj@3, pighaj@2, brugde|brugdehaj@2, makohaj|mako@3, sildehaj@1, sandart|zander@4, brasen@2, skalle@3, rudskalle@1, suder@2,
karusse@2, løje@1, elritse@1, grundling@1, smerling@1, flire@1, hork@1, stalling@2, helt@1, snæbel@1, sik@1, smelt@2, stør@4, malle|mallefisk@3,
havkat@4, stenbider|kulso|rognkjeks@4, makrelgedde@1, dorade|guldbrasen@2, dværgmalle@1, ulk@3, fjæsing|fjesing@2, kutling|sandkutling@1, tobis|tobiser@2, brisling|sprat@3, lodde@2, strømming@2, lange@2, brosme@1,
kulmule@1, hvilling|hvidling@2, knurhane@2, havtaske@3, multe@2, mulle@1, berggylt@1, rødnæb@1, kvabbe@1, ålekvabbe@1, hundestejle|stejle|trepigget hundestejle|nipigget hundestejle@2, tangnål@1,
nålefisk@1, tangsnarre@1, regnbueørred@3, bækørred|bækforel@2, havørred|laksørred@3, søørred@2, fjeldørred|fjeldørred@1, forel@3, guppy@4, neonfisk|neontetra@3,
sværddrager@2, zebrafisk|zebradanio@1, ciklide|cichlide@2, gurami@1, kampfisk|betta@2, skalar|scalare@2, molly@1, platy@1, diskosfisk|diskos@1, pansermalle@1,
sugemalle@1, tetra@1, koi|koikarpe@3, flyvefisk@3, lungefisk@1, marlin@2, sejlfisk@1, tilapia@2, pangasius@1, mantarokke|manta@3, savfisk@2,
kirurgfisk@1, papegøjefisk@2, dragefisk@1, havmus@1, sanktpetersfisk@1, dyndspringer@1, havbars|bars|bas@2, hestemakrel@1, havkarusse@1, tangspræl@1,
sømrokke|pigrokke@1, havål@1, el-ål|elektrisk ål|elål@2, blæksprutte-fisk@0
`, 'fish').filter(a => a.tier > 0);

export const BIRDS = parse(`
ørn@9#rov, kongeørn@5#rov, havørn@5#rov, fiskeørn@3#rov, falk@6#rov, tårnfalk@4#rov, vandrefalk@4#rov, musvåge@5#rov, våge@2#rov, høg@3#rov,
duehøg@2#rov, spurvehøg@3#rov, glente|rød glente@3#rov, grib@4#rov, kondor@4#rov, kærhøg|rørhøg@2#rov, hvepsevåge@1#rov, ugle@8#rov#ugle,
hornugle@3#rov#ugle, natugle@3#rov#ugle, slørugle@3#rov#ugle, sneugle@4#rov#ugle, stor hornugle|stor-hornugle@2#rov#ugle, kirkeugle@1#rov#ugle,
perleugle@1#rov#ugle, mosehornugle@1#rov#ugle, spurveugle@1#rov#ugle,
spurv|gråspurv@8, kvækerfinke@1, fluesnapper|broget fluesnapper|grå fluesnapper@1, kortnæbbet gås@1, dværgfalk@1, engpiber@1, skovspurv@2, solsort@8, musvit@6, blåmejse@6, mejse@4, sortmejse@1, topmejse@1, halemejse@2, sumpmejse@1, rødhals|rødkælk@6,
stær@6, krage|gråkrage@8, ravn@6, råge@4, allike@4, skade|husskade@6, skovskade@3, nøddekrige@1, svale|landsvale@7, bysvale@2, digesvale@2,
mursejler|mursvale@3, due@8, ringdue|skovdue@4, tyrkerdue@2, turteldue@3, brevdue@3, fredsdue@1, bogfinke@5, finke@4, grønirisk|svenske@2,
stillids@3, dompap@4, gulspurv@3, kernebider@1, korsnæb@1, sisken|grønsisken@2, tornirisk@1, lærke|sanglærke@5, vibe@5, viber@0, gøg@6,
spætte@5, flagspætte@3, grønspætte@3, sortspætte@1, spætmejse@2, nattergal@5, drossel|sangdrossel@3, misteldrossel@1, vindrossel@1,
sjagger@1, rødstjert@2, husrødstjert@1, vipstjert|hvid vipstjert@3, gærdesmutte@4, fuglekonge@3, silkehale@2, pirol|guldpirol@1, isfugl@4,
hærfugl@2, biæder@1, stenpikker@1, bynkefugl@1, sanger@1, gærdesanger@1, havesanger@1, munk@1, løvsanger@2, rørsanger@1, tornsanger@1,
nøddeskrike@0, lunde|søpapegøje@5, alk@2, lomvie@2, tejst@1, mallemuk@1, stormfugl@1, albatros@5, pelikan@7, flamingo@8, papegøje@8,
ara@4, kakadue@5, undulat@6, parakit@3, nymfeparakit@2, kanariefugl@6, struds@8, emu@5, kiwi@5, pingvin@9, kejserpingvin@4, kongepingvin@2, kasuar@2, nandu@1, takahe@1, moa@1, æselpingvin|gentoopingvin@1, adeliepingvin|adéliepingvin@1, humboldtpingvin@1, brillepingvin|afrikansk pingvin@1,
påfugl@7, fasan@6, agerhøne@3, vagtel@4, rype@3, tjur@2, urfugl@1, perlehøne@2, kalkun@7, høne|høns@8, hane@7, kylling@6, and@9,
gråand@4, ælling@3, edderfugl@4, gravand@1, krikand@1, pibeand|brunnakke@1, skeand@1, spidsand@1, taffeland@1, troldand@1, hvinand@1,
sortand@1, havlit@1, skallesluger@1, gås|gæs@8, grågås@3, kanadagås|canadagås@2, bramgås@2, knortegås@1, tamgås@1, svane|knopsvane@8,
sangsvane@2, sortsvane|sort svane@2, måge|mågen@8, sølvmåge@3, hættemåge@3, stormmåge@1, sildemåge@1, svartbag@1, ride|riden@1,
terne|havterne@3, skarv@4, hejre|fiskehejre@6, stork@8, marabustork|marabu@2, trane@5, ibis@3, rørdrum@2, blishøne@3, grønbenet rørhøne|rørhøne@1,
vandrikse@1, strandskade@3, klyde@2, hjejle@2, præstekrave@2, rødben@1, ryle@2, sneppe|skovsneppe@2, bekkasin@2, spove|storspove@1, regnspove@1,
stenvender@1, lappedykker@2, lom@1, kolibri@7, tukan@6, flamingoen@0, paradisfugl@2, lyrehale@1, næsehornsfugl@2, sekretærfugl@1, kakapo@1,
dronte|dodo@4, gejrfugl@1, fregatfugl@1, sule@1, kardinal@2, ravnen@0, kragen@0, natravn@1, spottefugl@1, væverfugl@1, zebrafinke@1, kragefugl@0
`, 'bird').filter(a => a.tier > 0);

export const MAMMALS = parse(`
hund@10, kat@10, hest@10, ko@10, gris|svin@10, får@9, ged@8, kanin@9, mus@9, rotte@8, hamster@7, marsvin@6, æsel@7, muldyr@4, lama@6,
alpaka@5, kamel@7, dromedar@4, okse@5, tyr@6, kalv@4, lam@4, føl@3, hvalp@3, killing@3, pony@5, yak@3, bøffel@5, bison@5, vandbøffel@2,
elefant@10, giraf@9, løve@10, tiger@10, zebra@9, flodhest@8, næsehorn@8, krokodille-pattedyr@0, abe@9, gorilla@7, chimpanse@7, orangutang@6,
bavian@5, gibbon@3, mandril@3, lemur@4, kapucinerabe@2, makak@2, brøleabe@2, silkeabe@1, egernabe@1, rhesusabe@1, isbjørn@8, bjørn@9,
brun bjørn|brunbjørn@3, grizzly|grizzlybjørn@4, panda|kæmpepanda@7, rød panda|lille panda@3, koala@7, kænguru@8, wallaby@2, vombat@2, næbdyr@4,
myrepindsvin@2, pungrotte@2, tasmansk djævel@2, ulv@8, ræv@8, fjeldræv|polarræv@3, sølvræv@1, prærieulv|coyote@3, sjakal@3, dingo@3, hyæne@5,
mårhund@2, gepard@6, leopard@6, jaguar@5, puma@5, los@4, panter@4, sneleopard@3, ozelot@2, serval@1, karakal@1, vildkat@2, hjort@6, rådyr@6,
krondyr|kronhjort@3, dådyr@3, elg@6, rensdyr@6, sikahjort@1, gazelle@4, antilope@5, gnu@4, impala@2, okapi@2, tapir@2, vildsvin@5, vortesvin@3,
moskusokse@2, gemse@2, stenbuk@2, muflon@1, egern@8, rødt egern@0, jordegern@2, murmeldyr@2, præriehund@2, bæver@6, pindsvin@8, muldvarp@6,
spidsmus@2, hasselmus@1, markmus@2, husmus@2, lemming@3, surikat|meerkat@4, mangust|mungo@2, sortrotte@1, brunrotte@1, skovmus@1, syvsover@1, hulepindsvin@1, menneske@2, chinchilla@3, ørkenrotte@2, flagermus@7, vampyrflagermus@2, hare@7, snehare@1,
grævling@5, odder@5, mink@3, mår@2, skovmår@1, husmår@1, ilder@2, fritte@1, væsel@3, hermelin|lækat|hermelinen@2, jærv@2, skunk|stinkdyr@4, vaskebjørn@5,
næsebjørn@2, dovendyr@5, bæltedyr@4, myresluger@4, skældyr@2, hval@9, blåhval@6, pukkelhval@5, kaskelot|kaskelothval@3, spækhugger@6,
narhval@4, hvidhval|beluga@3, vågehval@2, finhval@1, grindehval|grind@2, gråhval@1, grønlandshval@1, nordkaper@1, delfin@9, tumler@1,
sæl@8, gråsæl@1, spættet sæl@1, hvalros@6, søløve@5, søelefant@2, søko@2, manat@1, menneske@0
`, 'mammal').filter(a => a.tier > 0);

export const INSECTS = parse(`
flue|stueflue@9, myre@9, bi|honningbi@9, hveps|gedehams@8, myg|stikmyg@8, sommerfugl@9, mariehøne@8, bille@6, græshoppe@7, guldsmed@6,
humlebi@6, loppe@6, lus@6, kakerlak@6, termit@4, cikade@3, fårekylling@4, knæler|bedende knæler@3, møl@5, ørentvist@4, stankelben@5,
skarnbasse@3, oldenborre@2, hjortebille|eghjort@2, næsehornsbille@2, bænkebider-insekt@0, bladlus@3, væggelus@3, ildflue|sankthansorm@3,
døgnflue@3, vårflue@1, bremse|klæg@3, hestebremse@1, bananflue@3, tæge|bærtæge|skjoldtæge@2, sølvkræ@2, myreløve@1, kvægmyg|mitte@1, spyflue@2, møgflue@1, svirreflue|svæveflue@1, tsetseflue@2, malariamyg@2,
dansemyg@1, sølvfisk@3, skøjteløber@2, rygsvømmer@1, vandkalv@1, kålsommerfugl@2, citronsommerfugl@2, admiral@1, dagpåfugleøje|påfugleøje@2,
nældens takvinge@1, dødningehoved@1, natsværmer|natsommerfugl@2, silkesommerfugl|silkeorm@2, skovmyre@1, hærmyre@1, træbuk@1, coloradobille@1,
snudebille@1, løbebille@1, gødningsbille@1, skarabæ@2, vandrende pind|pindsvinsinsekt|pindeinsekt@2, springhale@1, thrips@1, guldbasse@1
`, 'insect').filter(a => a.tier > 0);

export const REPTILES = parse(`
slange@9#slange, krokodille@9, alligator@7, skildpadde@9, firben@6, øgle@6, kamæleon@7, leguan@5, gekko@5, komodovaran|komodo-drage@4,
varan@2, kaiman@2, gavial@1, hugorm@6#slange, snog@3#slange, kobra|brilleslange@6#slange, klapperslange@5#slange, anakonda@5#slange,
pyton|pytonslange@6#slange, boa|kvælerslange@5#slange, mamba|sort mamba@3#slange, havslange@1#slange, æskulapsnog@1#slange, stålorm@2,
havskildpadde@3, landskildpadde|kæmpeskildpadde@2, frø@8#padde, tudse@6#padde, skrubtudse@2#padde, løvfrø@2#padde, salamander@5#padde,
salamander-padde@0, vandsalamander@1#padde, axolotl@3#padde, pilegiftfrø|giftfrø@2#padde, ochsenfrø@0
`, 'reptile').filter(a => a.tier > 0);

export const OTHER_ANIMALS = parse(`
edderkop@9, skorpion@6, tarantel|fugleedderkop@4, flåt|skovflåt@5, mide@3, krabbe@7, hummer@7, reje@7, krebs|flodkrebs@4, jomfruhummer@3,
eremitkrebs@2, krill@3, bænkebider@4, blæksprutte@8, snegl@7, dræbersnegl@4, vinbjergsnegl@2, musling@6, blåmusling@3, østers@6, kammusling@2,
vandmand@7, søstjerne@6, søpindsvin@4, regnorm@6, orm@5, igle@4, koral@3, svamp-dyr@0, tusindben@4, skolopender@1
`, 'other').filter(a => a.tier > 0);

export const US_STATES = parse(`
Californien|California@10, Texas@10, Florida@10, New York@10, Alaska@9, Hawaii@9, Nevada@6, Arizona@6, Washington@7, Colorado@6, Utah@5,
Oregon@4, Montana@4, Idaho@3, Wyoming@3, New Mexico@4, Nebraska@3, Kansas@4, Oklahoma@4, North Dakota|Norddakota@3, South Dakota|Syddakota@3,
Minnesota@4, Iowa@3, Missouri@3, Wisconsin@3, Illinois@4, Michigan@4, Indiana@3, Ohio@5, Kentucky@4, Tennessee@4, Mississippi@4,
Alabama@4, Georgia@5, South Carolina|Sydcarolina@3, North Carolina|Nordcarolina@3, Virginia@4, West Virginia|Vestvirginia@2, Maryland@3,
Delaware@2, Pennsylvania@4, New Jersey@4, Connecticut@2, Rhode Island@2, Massachusetts@4, Vermont@2, New Hampshire@2, Maine@3,
Louisiana@5, Arkansas@2
`, 'usstate');

export const PIXAR = parse(`
Toy Story@10, Græsrødderne|A Bug's Life|Bugs Life@3, Toy Story 2@6, Monsters Inc.|Monsters Inc|Monstre A/S@8, Find Nemo|Finding Nemo@10,
De Utrolige|The Incredibles|Incredibles@7, Biler|Cars@9, Ratatouille@7, WALL·E|Wall-E|WALL-E|Wall E@6, Op|Up@6, Toy Story 3@5, Biler 2|Cars 2@4,
Modig|Brave@4, Monsters University@3, Inderst inde|Inside Out@7, Den gode dinosaur|The Good Dinosaur@2, Find Dory|Finding Dory@5,
Biler 3|Cars 3@3, Coco@7, De Utrolige 2|Incredibles 2|The Incredibles 2@3, Toy Story 4@4, Fremad|Onward@1, Sjæl|Soul@3, Luca@3,
Rødglødende|Turning Red@2, Lightyear@3, Elementært|Elemental@3, Inderst inde 2|Inside Out 2@5, Elio@1, Hoppers@1, Toy Story 5@4
`, 'pixar');

export const PRINCESSES = parse(`
Snehvide|Snow White@9, Askepot|Cinderella@9, Tornerose|Aurora|Sleeping Beauty@7, Ariel|Den lille havfrue@9, Belle|Skønheden@7, Jasmin|Jasmine@6,
Pocahontas@5, Mulan@6, Tiana@3, Rapunzel@8, Merida@3, Vaiana|Moana@6, Raya@1
`, 'princess');

export const OLYMPIC_CITIES = parse(`
Athen|Athens|Athena@6, Paris@8, St. Louis|Saint Louis|St Louis@1, London@9, Stockholm@5, Antwerpen|Antwerp@2, Amsterdam@3,
Los Angeles|LA@6, Berlin@6, Helsinki@2, Melbourne@2, Rom|Rome|Roma@3, Tokyo|Tokio@7, Mexico City|Mexico By|Ciudad de México@3,
München|Munich@5, Montreal|Montréal@3, Moskva|Moscow@4, Seoul@4, Barcelona@7, Atlanta@5, Sydney@7, Beijing|Peking@8, Rio de Janeiro|Rio@8
`, 'olympiccity');

export const NATO_ALPHABET = parse(`
Alfa|Alpha@9, Bravo@8, Charlie@8, Delta@7, Echo|Eko@6, Foxtrot@6, Golf@5, Hotel@5, India@4, Juliett|Juliet|Juliette@4, Kilo@4, Lima@4,
Mike@4, November@4, Oscar@5, Papa@4, Quebec@3, Romeo@5, Sierra@4, Tango@5, Uniform@2, Victor@4, Whiskey|Whisky@4, X-ray|Xray|X ray@4,
Yankee@4, Zulu@6
`, 'nato');

export const GREEK_LETTERS = parse(`
alfa|alpha@10, beta@9, gamma@8, delta@8, epsilon@5, zeta@4, eta@3, theta|teta@4, iota|jota@3, kappa@4, lambda@6, my|mu|my@5, ny|nu@3,
xi|ksi@2, omikron|omicron@3, pi@9, rho|rho@3, sigma@6, tau@3, ypsilon|upsilon@3, phi|fi@4, chi|khi|ki@3, psi@3, omega@8
`, 'greek');

export const MATADOR_STREETS = parse(`
Rødovrevej@5, Hvidovrevej@5, Roskildevej@4, Valby Langgade@4, Allégade|Allegade@3, Frederiksberg Allé|Frederiksberg Alle@3, Bülowsvej|Bylowsvej|Bülowsvej@3,
Gammel Kongevej|Gl. Kongevej|Gl Kongevej@4, Bernstorffsvej|Bernstorffvej@2, Hellerupvej@3, Strandvejen|Strandvej@5, Trianglen@3, Østerbrogade@4,
Grønningen@2, Bredgade@4, Kongens Nytorv|Kgs. Nytorv|Kgs Nytorv@6, Østergade@4, Amagertorv@4, Vimmelskaftet@3, Nygade@3, Frederiksberggade@3,
Rådhuspladsen@9
`, 'matador');

export const GREEK_GODS = parse(`
Zeus@10, Hera@6, Poseidon@8, Demeter@3, Athene|Athena@6, Apollon|Apollo@6, Artemis@5, Ares@5, Afrodite|Aphrodite@7, Hefaistos|Hephaistos|Hefaestus@2,
Hermes@6, Dionysos|Dionysus@3, Hestia@1
`, 'olympian');

export const SOLAR = parse(`
Merkur|Mercury@7, Venus@8, Jorden|Tellus|Earth@9, Mars@10, Jupiter@9, Saturn@8, Uranus@6, Neptun|Neptune@6, Pluto@7, Ceres@1, Eris@1,
Haumea@1, Makemake@1
`, 'solar');

export const F1_CHAMPIONS = parse(`
Giuseppe Farina|Nino Farina|Farina@1, Juan Manuel Fangio|Fangio@3, Alberto Ascari|Ascari@1, Mike Hawthorn|Hawthorn@1, Jack Brabham|Brabham@2,
Phil Hill@1, Graham Hill@2, Jim Clark@2, John Surtees|Surtees@1, Denny Hulme|Hulme@1, Jackie Stewart@3, Jochen Rindt|Rindt@1,
Emerson Fittipaldi|Fittipaldi@2, James Hunt|Hunt@3, Niki Lauda|Lauda@6, Mario Andretti|Andretti@2, Jody Scheckter|Scheckter@1,
Alan Jones@1, Nelson Piquet|Piquet@3, Keke Rosberg@2, Alain Prost|Prost@5, Ayrton Senna|Senna@8, Nigel Mansell|Mansell@4,
Michael Schumacher|Schumacher@10, Damon Hill@3, Jacques Villeneuve|Villeneuve@2, Mika Häkkinen|Häkkinen|Hakkinen@5, Fernando Alonso|Alonso@6,
Kimi Räikkönen|Räikkönen|Raikkonen@5, Lewis Hamilton|Hamilton@10, Jenson Button|Button@4, Sebastian Vettel|Vettel@7, Nico Rosberg@4,
Max Verstappen|Verstappen@10, Lando Norris|Norris@5
`, 'f1champ');

export const EXTRA_COUNTRIES = parse(`Jugoslavien|Yugoslavia@2, Sovjetunionen|USSR|Sovjet|Soviet Union@2, Tjekkoslovakiet|Czechoslovakia@2`, 'oldcountry');
