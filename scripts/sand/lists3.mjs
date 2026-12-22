// Everyday and themed universes for the difficulty levels (Let/Normal/Svær/Ekspert).
// Syntax as in lists.mjs: "navn|alias@kendthed#tag". Kendthed 1–10.
import { parse } from './lists.mjs';

export const FRUITS = parse(`
æble|æbler@10#rød#grøn#hjem, banan|bananer@10#gul, appelsin|appelsiner@9#orange#citrus, pære|pærer@9#grøn#gul#hjem, jordbær@9#rød#bær#hjem,
vindrue|drue|druer|vindruer@8#grøn#lilla, citron|citroner@8#gul#citrus, ananas@8#gul#eksotisk, kiwi@8#grøn#eksotisk, mango@7#gul#orange#eksotisk,
blomme|blommer@7#lilla#hjem, fersken|ferskner@7#orange, kirsebær|vildkirsebær|fuglekirsebær@7#rød#hjem, morel|surkirsebær|moreller@2#rød, melon@7#grøn, vandmelon@8#grøn#rød, hindbær@7#rød#bær#hjem,
blåbær@7#blå#bær#hjem, lime@6#grøn#citrus, grapefrugt|grape@6#citrus#orange, abrikos|abrikoser@6#orange, nektarin|nektariner@5#orange,
mandarin|mandariner@6#orange#citrus, klementin|klementiner@6#orange#citrus, kokosnød|kokos@6#eksotisk, papaya@5#orange#eksotisk,
passionsfrugt@5#lilla#eksotisk, granatæble@5#rød#eksotisk, figen|figner@5#lilla, dadel|dadler@4, avocado@5#grøn, solbær@5#sort#bær#hjem,
ribs@5#rød#bær#hjem, stikkelsbær@4#grøn#bær#hjem, brombær@5#sort#bær#hjem, tranebær@4#rød#bær, hyben@3#rød#hjem, kumquat@2#orange#citrus#eksotisk,
litchi|litchis@4#eksotisk, stjernefrugt|carambola@3#gul#eksotisk, dragefrugt|pitaya@4#eksotisk, physalis@3#orange, honningmelon@4#gul,
cantaloupemelon|cantaloupe@3#orange, galiamelon@2#grøn, kvæde@2#gul#hjem, mispel@1, morbær@2#bær, hyldebær@3#sort#bær#hjem, multebær@2#bær,
tyttebær@3#rød#bær, rønnebær@2#rød#bær, havtorn|havtornbær@2#orange#bær, aronia|aroniabær@2#bær, gojibær|goji@3#rød#bær, acaibær|açaí|acai@2#bær,
guava@3#eksotisk, durian@2#eksotisk, rambutan@1#eksotisk, mangostan@1#eksotisk, jackfrugt@2#eksotisk, cherimoya@1#eksotisk, longan@1#eksotisk,
sharonfrugt|kaki|persimon@3#orange#eksotisk, pomelo@2#citrus, bergamot@1#citrus, yuzu@1#citrus, blodappelsin@3#citrus#rød, satsuma@2#citrus#orange,
tamarind@1#eksotisk, kaktusfigen@1#eksotisk, brødfrugt@1#eksotisk, kiwano@1#eksotisk, feijoa@1#eksotisk, nashi|nashipære@2, mirabel|mirabeller@2#gul#hjem,
reine claude|reineclaude@1#grøn#hjem, slåen|slåenbær@2#bær, boysenbær@1#bær, loganbær@1#bær, tangerin@2#citrus#orange, rosin|rosiner@3,
blåbær-aronia@0#decoy, tomat@0#decoy, agurk@0#decoy, rabarber@0#decoy, valnød@0#decoy, hasselnød@0#decoy, oliven@0#decoy
`, 'fruit');

export const VEGETABLES = parse(`
gulerod|gulerødder|gulerødder@10#rod#orange, kartoffel|kartofler@9#rod, agurk|agurker@9#grøn, tomat|tomater@9#rød, salat|hovedsalat@8#grøn#salat,
løg@8#løg, broccoli@9#grøn#kål, blomkål@8#kål, peberfrugt|peberfrugter|peber@8#rød, ærter|ært@8#grøn#bælg, majs|majskolbe@8#gul, hvidkål|kål@7#kål,
rødkål@7#kål, spinat@7#grøn, porre|porrer@7#løg#grøn, hvidløg@7#løg, squash|courgette|zucchini@7#grøn, aubergine@6, rødbede|rødbeder@7#rod#rød,
knoldselleri|selleri@6#rod, bladselleri|stilkselleri@5#grøn, radise|radiser@6#rod#rød, pastinak|pastinakker@5#rod, persillerod@4#rod, kålrabi@3#kål,
grønkål@6#kål#grøn, rosenkål@6#kål#grøn, spidskål@5#kål, savojkål@3#kål, kinakål@4#kål, pak choi|pak choy|bok choy@3#kål, bønner|bønne@7#bælg,
grønne bønner|haricots verts@5#bælg#grøn, hestebønner@3#bælg, kikærter@4#bælg, linser@4#bælg, sukkerærter@5#bælg#grøn, asparges@6#grøn, artiskok@4,
jordskok|jordskokker@4#rod, champignon|svampe|svamp@5, rabarber@5#rød, græskar@6#orange, hokkaido|hokkaidogræskar@3#orange, butternut|butternutsquash@3#orange,
søde kartofler|sød kartoffel|batat@5#rod#orange, ingefær@4#rod, fennikel@4, rucola@5#grøn#salat, icebergsalat|iceberg@5#grøn#salat, romainesalat|romaine@3#salat,
feldsalat|vårsalat@2#salat, endivie@2#salat, julesalat@3#salat, radicchio@2#salat, majroe|majroer@2#rod, kålroe|kålroer@3#rod, peberrod@3#rod,
skorzonerrod@2#rod, chili|chilipeber@5#rød, jalapeño|jalapeno@3, oliven@4, bambusskud@2, bønnespirer@3, okra@2, edamame|edamamebønner@2#bælg,
sojabønner@2#bælg, kidneybønner@3#bælg, skalotteløg@4#løg, forårsløg|grønne løg@4#løg, rødløg@5#løg, perleløg@2#løg, karse@4#grøn, brøndkarse@2#grøn,
mangold@2, yams@2#rod, maniok|kassava@2#rod, taro@1#rod, daikon@1#rod, cherrytomat|cherrytomater@3#rød, rødbedeblade@0#decoy, æble@0#decoy, banan@0#decoy
`, 'veg');

export const COLOURS = parse(`
rød@10#grund, blå@10#grund, grøn@10#grund, gul@10#grund, sort@9, hvid@9, orange@8, lilla|violet@8, lyserød|pink@8, brun@8, grå@8, turkis@6#blå,
beige@5, guld|guldfarvet@6#metal, sølv|sølvfarvet@6#metal, mørkeblå@5#blå, lyseblå@5#blå, mørkegrøn@4#grøn, lysegrøn@4#grøn, bordeaux|vinrød@4#rød,
rosa@4, creme|cremefarvet|cremehvid@3, mintgrøn|mint@3#grøn, olivengrøn|oliven@3#grøn, okker|okkergul@2#gul, magenta@3, cyan@3#blå, indigo@3#blå,
koboltblå@2#blå, marineblå|navy@4#blå, himmelblå@3#blå, petrol|petroleumsblå|petroleum@2#blå, laksefarvet|laks|lakserød@2, koralrød|koral@2#rød, ferskenfarvet|fersken@2,
lavendel|lavendelblå@3, syrenlilla|syren@1, fuchsia@2, karminrød|karmin@2#rød, skarlagenrød|skarlagen@2#rød, rubinrød@1#rød, kirsebærrød@1#rød,
teglrød|teglstensrød@1#rød, rustrød|rust@2#rød, kobber|kobberfarvet@3#metal, bronze|bronzefarvet@3#metal, messing@1#metal, champagne@1,
elfenben|elfenbenshvid@2, sandfarvet|sand@2, khaki|kaki@3#grøn, kastanjebrun@2#brun, chokoladebrun@2#brun, mahogni@1#brun, terrakotta@2#rød,
sennepsgul|sennep|sennepsfarvet@2#gul, citrongul@2#gul, smaragdgrøn|smaragd@2#grøn, jadegrøn|jade@1#grøn, flaskegrøn@2#grøn, limegrøn|lime@2#grøn, akvamarin|aquamarin@1#blå,
ultramarin@2#blå, azurblå|azur@1#blå, safirblå@1#blå, perlehvid@1, antracitgrå|antracit|koksgrå@1, skifergrå@1, cerise@2#rød, abrikos|abrikosfarvet@1, offwhite|off-white@2, kongeblå@2#blå, skovgrøn@2#grøn, militærgrøn|armygrøn@2#grøn, purpur|purpurrød@2#rød, blommefarvet|blomme@1, aubergine@1, nøddebrun@1, taupe@1, sølvgrå@1, hvidguld@0#decoy, regnbue@0#decoy
`, 'colour');

export const BODY = parse(`
hoved@10#ydre, arm|arme@10#ydre, ben@10#ydre, hånd|hænder@9#ydre, fod|fødder@9#ydre, øje|øjne@9#ansigt, næse@9#ansigt, mund@9#ansigt, øre|ører@9#ansigt,
hår@8#ydre, finger|fingre@8#ydre, tå|tæer@8#ydre, knæ@8#ydre, albue@7#ydre, skulder|skuldre@7#ydre, mave@8#ydre, ryg@8#ydre, hals@7#ydre, nakke@6#ydre,
bryst@6#ydre, tunge@7#ansigt, tand|tænder@8#ansigt, læbe|læber@6#ansigt, kind|kinder@6#ansigt, pande@6#ansigt, hage@6#ansigt, øjenbryn@5#ansigt,
øjenvipper|øjenvippe@5#ansigt, negl|negle@6#ydre, håndled@5#ydre, ankel|ankler@5#ydre, hæl@5#ydre, lår@6#ydre, læg@4#ydre, balde|baller|numse|bagdel@5#ydre,
navle@6#ydre, hjerte@8#indre, lunge|lunger@7#indre, lever@6#indre, nyre|nyrer@6#indre, mavesæk@4#indre, tarm|tarme@5#indre, hjerne@8#indre,
urinblære|blære@3#indre, milt@3#indre, galdeblære@3#indre, bugspytkirtel@3#indre, skjoldbruskkirtel@2#indre, blindtarm@4#indre, tyktarm@2#indre,
tyndtarm@2#indre, spiserør@3#indre, luftrør@3#indre, strube@2#indre, mandler|mandel@3#indre, drøbel@2#ansigt, gane@2#ansigt, tandkød@3#ansigt,
kæbe|kæben|kæbeben@5#ansigt#knogle, kranie|kranium|hovedskal|cranium|kraniet@6.5#knogle, ribben|costa|ribbenene@6.5#knogle, rygrad|rygsøjle|columna@5#knogle, bækken|bækkenet|bækkenben|pelvis@3#knogle, kraveben|clavicula|nøgleben@5#knogle, skulderblad|scapula@3#knogle,
lårben|femur|lårbensknogle|lårbenet@6#knogle, skinneben|tibia|skinnebenet@5#knogle, brystben|sternum|brystbenet@2#knogle, hud@6#ydre, muskel|muskler@6#indre, sene|sener@3#indre, knogle|knogler@5#indre,
blodåre|blodkar|åre@3#indre, nerve|nerver@3#indre, mellemgulv@2#indre, hofte@5#ydre, talje@4#ydre, lyske@3#ydre, armhule@5#ydre, håndflade@4#ydre,
tommelfinger@6#ydre, pegefinger@4#ydre, langfinger@3#ydre, ringfinger@3#ydre, lillefinger@4#ydre, storetå@4#ydre, fodsål@3#ydre, vrist@2#ydre,
knæskal|patella|knæskallen@4.5#knogle, akillessene@3#indre, biceps@4#indre, triceps@2#indre, øreflip@3#ansigt, trommehinde@3#indre, næsebor@4#ansigt, tinding@3#ansigt,
isse@2#ydre, baghoved@2#ydre, pupil@3#ansigt, iris@2#ansigt, hornhinde@2#ansigt, nethinde@2#indre, livmoder@3#indre, æggestok|æggestokke@2#indre,
prostata@2#indre, underarm@3#ydre, overarm@3#ydre, ansigt@6#ansigt, overlæbe@2#ansigt, underlæbe@2#ansigt, kindben|kindbensben|os zygomaticum@2#knogle, hælben|calcaneus|hælbenet@1#knogle,
pandeben|os frontale@1#knogle, isseben|os parietale@1#knogle, nakkeben|nakkeknogle|os occipitale@1#knogle, tindingeben|os temporale@1#knogle,
kileben|kilebensbenet|os sphenoidale@1#knogle, siben|sibenet|os ethmoidale@1#knogle, næseben|næsebenet@1#knogle, tåreben@1#knogle,
overkæbe|overkæbeben|maxilla@2#knogle#ansigt, underkæbe|underkæbeben|mandibel|mandibula@2#knogle#ansigt, ganeben@1#knogle, plovjern|plovskærben|vomer@1#knogle,
tungeben|os hyoideum@1#knogle, hammer|hammeren|malleus@2#knogle, ambolt|amboltten|ambolten|incus@2#knogle, stigbøjle|stigbøjlen|stapes@2#knogle,
ryghvirvel|hvirvel|hvirvler|ryghvirvler|vertebra@3#knogle, halshvirvel|halshvirvler@1#knogle, brysthvirvel|brysthvirvler@1#knogle, lændehvirvel|lændehvirvler@1#knogle,
atlas@1#knogle, aksis|axis@1#knogle, korsben|korsbenet|sacrum|os sacrum@1#knogle, haleben|halebenet|coccyx|halehvirvel@2#knogle,
overarmsknogle|overarmsben|humerus@2#knogle, albueben|albuebenet|ulna@1#knogle, spoleben|spolebenet|radius@1#knogle,
håndrodsknogle|håndrodsben|håndrodsknogler@1#knogle, mellemhåndsknogle|mellemhåndsben|mellemhåndsknogler@1#knogle,
fingerknogle|fingerknogler|falanks|phalanx|fingerled@1#knogle, hofteben|hofteknogle|os coxae@2#knogle, tarmben|ilium@1#knogle, sædeben|ischium@1#knogle,
skamben|pubis|os pubis@1#knogle, lægben|lægbenet|fibula@1#knogle, fodrodsknogle|fodrodsben|fodrodsknogler@1#knogle, springben|talus@1#knogle,
terningben|os cuboideum@1#knogle, båndben|os naviculare@1#knogle, mellemfodsknogle|mellemfodsben|mellemfodsknogler@1#knogle, tåknogle|tåknogler@1#knogle,
øjenlåg@4#ansigt, øjenæble@2#ansigt, øjenhule@1#ansigt, næseryg@1#ansigt, næsetip@1#ansigt, brystvorte|brystvorter@3#ydre, penis@3#ydre,
testikel|testikler|testikler@2#ydre, pung|pungen@1#ydre, skede|vagina@2#indre, klitoris@1#ydre, endetarm@2#indre, anus|endetarmsåbning@2#ydre,
urinrør@1#indre, urinleder@1#indre, tolvfingertarm@2#indre, binyre|binyrer@2#indre, hypofyse@1#indre, brissel|thymus@1#indre, æggeleder@1#indre,
hjerteklap@1#indre, hovedpulsåre|aorta@2#indre, pulsåre|arterie@2#indre, vene@1#indre, brusk@2#indre, led@2#indre, ledbånd@1#indre, menisk@2#indre,
korsbånd@2#indre, rygmarv@2#indre, lillehjerne@1#indre, storhjerne@1#indre, hjernestamme@1#indre, stemmebånd@2#indre, svælg@1#indre,
lymfeknude|lymfekirtel@1#indre, spytkirtel@1#indre, svedkirtel@1#indre, sneglen|cochlea@1#indre, øregang@1#ansigt, mellemøre@1#indre,
lægmuskel@1#indre, mavemuskel|mavemuskler@2#indre, brystmuskel|brystmuskler@1#indre, baldemuskel@1#indre, fodled@1#ydre,
albueled@1#ydre, hjertekammer@1#indre, blod@0#decoy, sved@0#decoy, tåre@0#decoy
`, 'body');

export const CLOTHES = parse(`
bukser@10#underdel, trøje@9#overdel, t-shirt|tshirt|t-shirts@9#overdel, kjole@9, nederdel@8#underdel, jakke@9#yder, sko@9#fod, sokker|sok|strømper@9#fod,
hue@8#hoved, vanter|vante|luffer@7#hånd, handsker|handske@7#hånd, halstørklæde|tørklæde@8, skjorte@8#overdel, bluse@7#overdel, cardigan@4#overdel,
sweater@6#overdel, hættetrøje|hoodie@6#overdel, jeans|cowboybukser@8#underdel, shorts@7#underdel, leggings@5#underdel, strømpebukser|tights@5#underdel,
undertøj@4#under, underbukser|trusser|underhylere@6#under, boxershorts@4#under, bh|brystholder@5#under, pyjamas|pyjama|nattøj@6, morgenkåbe|badekåbe@4,
badebukser@4#bade, bikini@6#bade, badedragt@5#bade, frakke@6#yder, regnjakke@5#yder, regntøj|regnbukser@4#yder, flyverdragt@4#yder,
kondisko|sneakers|løbesko|gummisko@6#fod, støvler|støvle@7#fod, gummistøvler@6#fod, sandaler@6#fod, klipklapper|klipklappere@5#fod, hjemmesko|tøfler@5#fod,
stiletter|stilethæle|høje hæle|højhælede sko|højhælede@3#fod, træsko@4#fod, slips@6, butterfly|butterflies@4, vest@5#overdel, habit|jakkesæt@5, smoking@4, kappe@3#yder,
poncho@3#yder, overalls|overall@4, kedeldragt@2, forklæde@4, kasket@6#hoved, hat@7#hoved, cowboyhat@3#hoved, baret@3#hoved, elefanthue@3#hoved,
pandebånd@3#hoved, bælte@6, seler@3, tunika@2#overdel, top@4#overdel, tanktop@3#overdel, poloshirt|polo@4#overdel, kimono@3, sari@2, kilt@3#underdel,
toga@2, body@2#under, uniform@3, joggingbukser|sweatpants@5#underdel, træningsdragt@4, chinos@2#underdel, cargobukser@2#underdel, ballerinasko@2#fod,
espadriller@2#fod, loafers@2#fod, bomberjakke@2#yder, parka@3#yder, dunjakke@4#yder, fleece|fleecetrøje@3#overdel, anorak@2#yder, blazer@4#yder,
korset@2#under, buksedragt|jumpsuit|heldragt@2, undertrøje@4#under, natkjole@3, vinterjakke|dynejakke@5#yder, vindjakke@3#yder, sportstop|sports-bh@2#under, rullekravetrøje|rullekrave|turtleneck@3#overdel, skibukser@3#underdel, skijakke@3#yder, skiundertøj@2#under, strømpe@0#decoy, rygsæk@0#decoy, paraply@0#decoy, ur@0#decoy, briller@0#decoy
`, 'clothes');

export const SPORTS = parse(`
fodbold@10#bold, håndbold@9#bold, svømning@8#vand, tennis@8#bold#ketsjer, basketball|basket@7#bold, golf@7#bold, cykling|cykelløb@7, badminton@7#ketsjer,
volleyball|beachvolley@6#bold, ishockey@7#is, atletik@6, ridning|ridesport@6, gymnastik@6, boksning@6#kamp, alpint skiløb|skiløb|alpint@7#sne,
langrend@6#sne, skøjteløb@5#is, kunstskøjteløb@3#is, curling@4#is, bordtennis|ping pong@6#ketsjer#bold, løb@5, maraton|maratonløb@4, roning@4#vand,
kajak@4#vand, kano@3#vand, sejlsport|sejlads@5#vand, surfing@4#vand, windsurfing@3#vand, kitesurfing@2#vand, dykning@3#vand, vandpolo@3#vand#bold,
udspring@3#vand, triatlon@4, karate@5#kamp, judo@5#kamp, taekwondo@4#kamp, brydning@4#kamp, fægtning@4#kamp, bueskydning@4, skydning@3,
vægtløftning@4, styrkeløft@2, crossfit@3, amerikansk fodbold@5#bold, rugby@5#bold, baseball@5#bold, cricket@4#bold, softball@2#bold,
landhockey|hockey@3#bold, floorball@3#bold, squash@4#ketsjer#bold, padel|padeltennis@6#ketsjer#bold, petanque|boccia@4#bold, bowling@5#bold, billard|pool@4#bold, dart@5, snooker@3#bold,
skak@4, e-sport|esport@3, motocross@3#motor, formel 1|f1@5#motor, rally@3#motor, speedway@3#motor, gokart@3#motor, skateboard@4, bmx@3, mountainbike@3,
klatring|bouldering@4, bjergbestigning@3, orienteringsløb@3, minigolf@3#bold, dressur@2, trav|travsport@2, snowboard@6#sne, skihop@5#sne, skiskydning@3#sne,
bobslæde@3#is, skeleton@1#is, kælkning|kælk@2#is#sne, freestyle-ski|freestyle|skicross@2#sne, storslalom@2#sne, styrtløb@2#sne, nordisk kombineret@1#sne, telemark|telemarkskiløb@1#sne, snescooter|snescooterløb@1#sne, short track|kortbaneløb@1#is, hurtigløb på skøjter@2#is, isdans@2#is, slalom@3#sne, hækkeløb@3, længdespring@4, højdespring@4, stangspring@3, trespring@2, kuglestød@3,
diskoskast@3, spydkast@3, hammerkast@2, sprint@3, moderne femkamp|femkamp@2, tikamp@3, syvkamp@2, parkour@2, yoga@3, aerobic@2, dans|dansesport@3,
kickboksning@3#kamp, mma@3#kamp, sumo|sumobrydning@3#kamp, kendo@1#kamp, thaiboksning|muay thai|thaiboxing@3#kamp, aikido@2#kamp, kung fu|wushu@3#kamp, capoeira@2#kamp, krav maga@2#kamp, wrestling|pro wrestling@3#kamp, hapkido@1#kamp, glima@1#kamp, jiu-jitsu|jiujitsu@2#kamp, lacrosse@1#bold, polo@2#bold, pickleball@2#ketsjer#bold,
frisbee|ultimate@2, springridning@2, trampolin|trampolinspring@3, motorsport@3, synkronsvømning|artistisk svømning@2#vand, livredning@2#vand, vinterbadning@3#vand, wakeboard@2#vand, rafting|white water rafting@2#vand, paddleboarding|sup|stand up paddle@3#vand, vandgymnastik@2#vand, undervandsrugby@1#vand#bold, undervandshockey@1#vand, fridykning@2#vand, coastal rowing|kystroning@1#vand, dragebådssejlads|dragebåd@1#vand, pilates@3, spinning@3, bandy@1#bold#is, futsal|indendørs fodbold@3#bold, streetbasket|3x3 basketball@2#bold, rundbold@4#bold, stikbold|dodgeball@3#bold, høvdingebold@3#bold, kroket@3#bold, krolf@2#bold, fodboldgolf@2#bold, fodtennis@1#bold, bordfodbold@2#bold, ishockey på hjul|rullehockey@1#bold, hundeslæde|hundeslædeløb@1#sne, vandski@2#vand, discgolf@2, tovtrækning@2, korfball@1#bold, hurling@1#bold
`, 'sport');

export const INSTRUMENTS = parse(`
klaver|piano@10#tangent, guitar|akustisk guitar@10#strenge, trommer|trommesæt|tromme@9#slag, violin|fiol@9#strenge, fløjte|tværfløjte@8#blæse, trompet@8#blæse,
saxofon|sax|saksofon@7#blæse, harpe@7#strenge, cello@7#strenge, kontrabas@5#strenge, basguitar|bas|elbas@6#strenge, elguitar|el-guitar@5#strenge,
blokfløjte@6#blæse, klarinet@6#blæse, obo@4#blæse, fagot@4#blæse, trombone|basun@6#blæse, tuba@6#blæse, valdhorn|horn@4#blæse, mundharmonika@6#blæse,
harmonika|akkordeon@7#tangent, orgel|kirkeorgel@6#tangent, keyboard|synthesizer|synth@6#tangent, cembalo@3#tangent, xylofon@6#slag, triangel@6#slag,
tamburin@5#slag, bækken@5#slag, pauke|pauker@4#slag, lilletromme@3#slag, stortromme@3#slag, bongotrommer|bongo|bongos@4#slag, conga|congas@3#slag,
kastagnetter@4#slag, marimba@3#slag, vibrafon@2#slag, klokkespil|glockenspiel@4#slag, cajon@2#slag, maracas|rasleæg@4#slag, djembe@3#slag,
banjo@6#strenge, ukulele@6#strenge, mandolin@5#strenge, lut@3#strenge, sitar@3#strenge, balalajka@3#strenge, citar|zither@2#strenge, bratsch|viola@3#strenge,
lyre@2#strenge, panfløjte@4#blæse, sækkepibe@5#blæse, didgeridoo@4#blæse, okarina@2#blæse, piccolofløjte|piccolo@2#blæse, kornet@2#blæse, flygelhorn@1#blæse,
lur@3#blæse, alpehorn@2#blæse, melodika@2#tangent, celeste@1#tangent, flygel@3#tangent, theremin@1, gong@4#slag, steeltrommer|steeldrum@2#slag,
kalimba@2, mundharpe|jødeharpe@1, tabla@1#slag, koto@1#strenge, shamisen@1#strenge, erhu@1#strenge, drejelire@1#strenge, vuvuzela@2#blæse,
kazoo@2#blæse, sousafon|sousaphone@1#blæse, eufonium|euphonium@1#blæse, spinet@1, bouzouki@1#strenge, tenorhorn@1#blæse, klokke@0#decoy, mikrofon@0#decoy, stemme@0#decoy
`, 'instrument');

export const VEHICLES = parse(`
bil@10#land, bus@9#land, cykel@9#land, mountainbike@2#land, racercykel@2#land, elcykel@3#land, trehjulet cykel|trehjulet@2#land, barnevogn@3#land, klapvogn@2#land, kørestol@2#land, kælk@3#land, pickup@2#land, letbane@3#skinner, slagskib@2#vand, yacht@2#vand, pram@1#vand, rumskib@2#luft, drone@3#luft, jagerfly@3#luft, vandflyver|søfly@1#luft, tog@9#skinner, fly|flyvemaskine@9#luft, båd@9#vand, skib@8#vand, motorcykel@8#land, lastbil@8#land, traktor@7#land,
scooter@6#land, knallert@6#land, taxa|taxi@6#land, sporvogn@5#skinner, metro@5#skinner, ubåd@5#vand, helikopter@7#luft, raket@5#luft, ambulance@6#land,
brandbil@7#land, politibil@6#land, varevogn@4#land, campingvogn@4#land, autocamper@3#land, løbehjul@6#land, skateboard@3#land, rulleskøjter@3#land,
kano@4#vand, kajak@4#vand, sejlbåd@5#vand, motorbåd|speedbåd@4#vand, robåd@4#vand, færge@6#vand, krydstogtskib@4#vand, tankskib@2#vand, containerskib@3#vand,
luftballon@5#luft, svævefly@3#luft, zeppeliner|luftskib@3#luft, jetfly@3#luft, rumfærge@4#luft, gravko|gravemaskine@5#land, bulldozer@4#land,
mejetærsker@4#land, gaffeltruck@3#land, ladcykel|christianiacykel@4#land, tandem|tandemcykel@2#land, elløbehjul|el-løbehjul@2#land, hestevogn@4#land,
karet@2#land, kane|slæde@4#land, hundeslæde@3#land, snescooter@3#land, jetski|vandscooter@3#vand, luftpudebåd|hovercraft@2#vand, tuk-tuk@2#land,
rickshaw@2#land, limousine@3#land, cabriolet@2#land, sportsvogn@3#land, minibus@3#land, dobbeltdækker@3#land, s-tog@4#skinner, lyntog@3#skinner,
godstog@3#skinner, lokomotiv|damplokomotiv@4#skinner, kampvogn|tank@4#land, jeep@3#land, segway@2#land, gokart@3#land, jolle@2#vand, katamaran@2#vand,
gondol@3#vand, hangarskib@2#vand, slæbebåd@2#vand, isbryder@2#vand, kutter|fiskekutter@2#vand, flåde@2#vand, svævebane|kabelbane@2#luft,
elevator@0#decoy, rulletrappe@0#decoy
`, 'vehicle');

export const TREES = parse(`
eg|egetræ|stilkeg|vintereg@9#løv, bøg|bøgetræ@9#løv, birk|birketræ@8#løv, gran|grantræ@8#nål, fyr|fyrretræ@7#nål, ahorn|løn@6#løv, kastanje|kastanjetræ|hestekastanje@7#løv,
lind|lindetræ@6#løv, ask|asketræ@6#løv, el|elletræ@4#løv, pil|piletræ@6#løv, poppel@5#løv, asp|bævreasp@2#løv, kristtorn@2#løv, korkeg@1#løv, mahogni@2#løv, teak|teaktræ@2#løv, ibenholt@1#løv, banyan|banyantræ@1#løv, thuja|livstræ@2#nål, pinje|pinjetræ@1#nål, elm|elmetræ@4#løv, avnbøg@3#løv, rødgran@3#nål, ædelgran@3#nål,
nordmannsgran@4#nål, lærk|lærketræ@4#nål, taks@4#nål, ene|enebærbusk@3#nål, hassel@4#løv, røn|rønnetræ@4#løv, tjørn|hvidtjørn@3#løv, hyld|hyldetræ@3#løv,
kirsebærtræ@3#frugt, æbletræ@4#frugt, pæretræ@3#frugt, blommetræ@2#frugt, valnøddetræ|valnød@3#løv, magnolie|magnolia@3#løv, palme@6, kokospalme@3,
oliventræ@3, cypres@3#nål, ceder|cedertræ@3#nål, mammuttræ|sequoia|redwood|rødtræ@3#nål, baobab|abebrødstræ@3, eukalyptus@4, mangrove@2, akacie@2, platan@3#løv,
robinie@1#løv, tulipantræ@1#løv, ginkgo@2, sølvgran@1#nål, douglasgran@1#nål, sitkagran@1#nål, skovfyr@1#nål, bjergfyr@1#nål, bambus@0#decoy, bonsai@0#decoy
`, 'tree');

export const FLOWERS = parse(`
rose|roser@10, tulipan|tulipaner@9#forår, solsikke@8, mælkebøtte@8#vild, påskelilje@8#forår, lilje@6, orkidé|orkide@7, vintergæk@6#forår, krokus@6#forår,
erantis@4#forår, anemone|hvid anemone@5#forår, kornblomst@4#vild, valmue|kornvalmue@6#vild, vibeskæg@2, azalea@2, gardenia@1, astilbe@1, levkøj@1, ærteblomst|ærteblomster@2, viol|violer|marviol@3, blåstjerne@2#forår, kalanchoe@1, mimose@2, gåseurt@1#vild, engelskgræs@1#vild, strandsennep@1#vild, gyldenris@1#vild, røllike@2#vild, cikorie@1#vild, blåhat@1#vild, kællingetand@1#vild, margerit|marguerit@6#vild, tusindfryd|bellis@7, lavendel@6, gerbera@4,
nellike@5, iris@4, hyacint@5#forår, pæon|pæonia|pæonrose@5, hortensia@5, fuchsia@3, pelargonie|pelargonier@4, petunia@3, morgenfrue@4, stedmoderblomst@5,
forglemmigej@5#vild, blåklokke|klokkeblomst@4#vild, liljekonval@6#forår, syren@5, rododendron@5, kamille@4#vild, kløver@4#vild, lupin@4, georgine|dahlia@4,
krysantemum@3, aster@3, fresia|freesia@3, gladiolus@3, julestjerne@5, amaryllis@4, calla|kalla@2, lotus|lotusblomst@3, åkande@4, hibiskus@3, jasmin@3,
kaprifolie@2, klematis|clematis@3, fingerbøl@2#vild, ridderspore@2, stokrose@3, tagetes@2, begonie|begonia@3, primula|kodriver@3#forår, lyng|hedelyng@3#vild,
edelweiss@3, tidsel@3#vild, scilla|skilla@2#forår, zinnia@1, anemone-blå@0#decoy, kaktus@0#decoy, græs@0#decoy, brændenælde@0#decoy
`, 'flower');

export const SPICES = parse(`
persille@8#urt, dild@7#urt, basilikum@7#urt, karse|havekarse@2#urt, purløg@7#urt, timian@6#urt, rosmarin@6#urt, oregano@6#urt, mynte|pebermynte@6#urt, salvie@4#urt, koriander@5#urt,
estragon@3#urt, laurbærblad|laurbær@5#urt, citronmelisse@3#urt, kørvel@2#urt, løvstikke@2#urt, merian@3#urt, ramsløg@3#urt, citrongræs@3#urt,
salt|havsalt|køkkensalt@9#krydderi, peber|sort peber|hvid peber@9#krydderi, kanel@8#krydderi, kardemomme@6#krydderi, nelliker|kryddernelliker@5#krydderi, muskatnød|muskat@5#krydderi,
ingefær@5#krydderi, gurkemeje@4#krydderi, karry|karrypulver@7#krydderi, paprika|røget paprika|paprikapulver@7#krydderi, sesam|sesamfrø@3#krydderi, za'atar|zaatar@1#krydderi, chili|chilipulver|chiliflager@6#krydderi, spidskommen|spisskommen|cumin@4#krydderi,
kommen@3#krydderi, anis@3#krydderi, stjerneanis@3#krydderi, fennikelfrø@2#krydderi, vanilje@6#krydderi, safran@5#krydderi, sennepsfrø@2#krydderi,
allehånde@3#krydderi, enebær@2#krydderi, cayennepeber@3#krydderi, garam masala@2#krydderi, sumak@1#krydderi, bukkehorn|bukkehornsfrø@1#krydderi, kapers@3#krydderi,
lakridsrod|lakrids@2#krydderi, hvidløgspulver@2#krydderi, løgpulver@1#krydderi, citronpeber@2#krydderi, ras el hanout@1#krydderi, kinesisk fem krydderier|five spice@1#krydderi,
sukker@0#decoy, ketchup@0#decoy
`, 'spice');

export const JOBS = parse(`
lærer|skolelærer@10, læge@10, politibetjent|politimand|betjent|politi@10, brandmand@9, sygeplejerske@9, pilot@8, kok@8, frisør@8, tandlæge@8, bager@8,
slagter@7, tømrer@7, murer@7, elektriker@7, vvs-montør|blikkenslager|vvs'er@6, maler@7, mekaniker|automekaniker|bilmekaniker@7, buschauffør@7,
chauffør@5, taxachauffør@4, lastbilchauffør@5, landmand@8, fisker@7, gartner@6, skraldemand|renovationsarbejder@7, postbud@7, pædagog@8, dyrlæge@8,
advokat@7, dommer@6, journalist@6, fotograf@6, skuespiller@7, sanger@7, musiker@6, kunstner@5, forfatter@6, arkitekt@6, ingeniør@6,
programmør|softwareudvikler|udvikler@5, revisor|statsautoriseret revisor@5, bankrådgiver|bankmand@5, ekspedient|butiksassistent@6, kassedame|kasseassistent|kassemedarbejder@5, tjener@7,
bartender@5, receptionist|hotelreceptionist@3, sekretær@5, rengøringsassistent@4, sosu-assistent|social- og sundhedsassistent|sosu-hjælper|sosu@4, jordemoder@5, psykolog@5,
præst|præstinde@6, biskop@2, soldat@7, officer@3, sømand@5, kaptajn@5, styrmand@3, stewardesse|flyvertinde|steward@5, astronaut@6, forsker|videnskabsmand|videnskabskvinde@5, professor@5,
kemiker@3, fysiker@3, biolog@3, geolog@2, arkæolog@4, historiker@3, bibliotekar|bibliotekarer@5, boghandler@3, farmaceut|apoteker@4, optiker@4, fysioterapeut@5,
ergoterapeut@3, kiropraktor@4, massør@3, portør@2, ambulanceredder|redder|paramediciner@4, livredder@4, vagt|sikkerhedsvagt|dørmand@4, fængselsbetjent@3, detektiv@3,
spion@3, tolder|toldbetjent@3, cykelbud|bud@3, lokomotivfører|togfører@5, konduktør@4, flyveleder@3, smed@5, snedker@6, glarmester@4, tagdækker@3,
brolægger@3, anlægsgartner@3, skorstensfejer@5, kranfører@3, fabriksarbejder@3, lagerarbejder|lagermedarbejder@4, havnearbejder@2, minearbejder@3,
skovarbejder|skovhugger@3, jæger@3, dyrepasser|zookeeper@4, mejerist@2, møller@2, brygger@3, konditor@5, opvasker@4, turistguide|guide@3, rejseleder@2,
ejendomsmægler@4, sælger|bilsælger@5, købmand@5, direktør|chef@5, økonom@3, børsmægler|aktiemægler@2, politiker@6, borgmester@5, minister@3,
statsminister@4, diplomat|ambassadør@3, tolk|oversætter@4, redaktør@3, tegner|illustrator@4, designer|grafiker@4, modedesigner@3, model@4,
skrædder@4, syerske@3, guldsmed@4, urmager@3, skomager@4, kosmetolog@3, negletekniker@2, tatovør@3, danser|balletdanser@5, klovn@4, tryllekunstner|magiker@4,
komiker@4, instruktør@4, producer@3, dj@4, youtuber@4, influencer@4, fodboldspiller@7, træner@5, jockey@3, dagplejer|dagplejemor@4, barnepige@4, au pair@2,
pædagogmedhjælper@3, skoleleder|skoleinspektør|rektor@4, pedel|vicevært@5, kirurg@5, tandplejer@3, radiograf@2, laborant@3, bioanalytiker@2,
landinspektør@2, øjenlæge@3, børnelæge@3, psykiater@3, terapeut@3, konsulent@3, kontorassistent@3, bogholder@3, it-supporter@3, webdesigner@2,
spiludvikler@2, telefonsælger@2, pizzabager@3, keramiker@2, billedhugger@3, organist@2, dirigent@3, komponist@3, digter@3, tv-vært|studievært@4,
radiovært@3, meteorolog@3, astronom@3, fyrpasser@2, cykelmekaniker|cykelsmed@3, gadefejer@3, smørrebrødsjomfru@2, hjemmehjælper@3, barista@3, sommelier@2, chokolatier@1, stuepige@2, jurist@3, mægler@2, leder|mellemleder@2, projektleder@3, lærling@2, streamer@2, koreograf@2, kameramand|kameraoperatør@2, lydtekniker@2, matematiker@2, zoolog@2, rideinstruktør@1, landmåler@2, kriminalbetjent@2, nonne@2, munk@2, imam@2, rabbiner@1, frisørlærling@0#decoy, konge@0#decoy, prinsesse@0#decoy, dronning@0#decoy, pensionist@0#decoy, studerende@0#decoy
`, 'job');

export const DOGS = parse(`
labrador|labrador retriever@9, golden retriever@8, schæfer|schæferhund@9, puddel@8, chihuahua@8, gravhund@7, mops@7, beagle@6, engelsk bulldog|bulldog@6,
fransk bulldog@6, rottweiler@7, dobermann@6, husky|siberian husky@7, border collie|collie@6, grand danois@6, sankt bernhardshund|sankt bernhard@6, dalmatiner@7,
boxer|bokser@6, cocker spaniel@5, cavalier king charles spaniel|cavalier@4, shih tzu@4, yorkshire terrier|yorkshireterrier@5, jack russell terrier|jack russell@5,
bichon frisé|bichon frise@3, malteser@3, pomeranian@4, pekingeser@4, west highland white terrier|westie@3, schnauzer@4, dværgschnauzer@3, basset@4,
greyhound@5, whippet@3, afghansk mynde@3, irsk ulvehund@3, newfoundlænder@4, berner sennenhund|berner sennen@4, samojedhund|samojed@3, akita@3, shiba inu|shiba@3,
chow chow@4, shar pei@3, pitbull|pit bull terrier@5, staffordshire bull terrier|staffordshire@3, bullterrier@3, grønlandshund@3, broholmer@3,
dansk-svensk gårdhund|gårdhund@3, leonberger@2, mastiff@3, cane corso@2, weimaraner@2, münsterländer|munsterlænder|münsterlænder@1, vizsla@2, pointer@3, irsk setter|setter@3, ruhåret hønsehund|hønsehund@3,
springer spaniel@3, labradoodle@4, bloodhound|blodhund@3, foxterrier@2, airedale terrier@2, skotsk terrier@2, papillon@2, havaneser@2, lhasa apso@1,
tibetansk terrier@1, australian shepherd@3, shetland sheepdog|sheltie@2, welsh corgi|corgi@4, puli@1, komondor@1, rhodesian ridgeback@2, basenji@1,
saluki@1, borzoi@2, eurasier@1, kooikerhondje@1, kinesisk tøjhund|chinese crested@1, schipperke@1, beauceron@1, malinois|belgisk hyrdehund@2,
dogo argentino@1, dværgpinscher@2, gammeldansk hønsehund@1, ulv@0#decoy, ræv@0#decoy
`, 'dog');

export const CAR_BRANDS = parse(`
Volvo@9#europa, Toyota@9#asien, Ford@9#usa, BMW@9#europa, Mercedes|Mercedes-Benz@9#europa, Audi@8#europa, Volkswagen|VW@9#europa, Tesla@9#usa,
Ferrari@8#europa, Lamborghini@7#europa, Porsche@7#europa, Peugeot@7#europa, Citroën|Citroen@6#europa, Renault@6#europa, Fiat@6#europa, Opel@6#europa,
Skoda|Škoda@6#europa, Seat@5#europa, Kia@6#asien, Hyundai@6#asien, Nissan@6#asien, Honda@6#asien, Mazda@5#asien, Mitsubishi@5#asien, Suzuki@5#asien,
Subaru@4#asien, Lexus@4#asien, Jaguar@5#europa, Land Rover|Range Rover@5#europa, Mini@5#europa, Rolls-Royce@5#europa, Bentley@4#europa,
Aston Martin@4#europa, Maserati@4#europa, Alfa Romeo@4#europa, Lancia@2#europa, Dacia@4#europa, Polestar@3#europa, Chevrolet@4#usa, Cadillac@4#usa,
Jeep@4#usa, Dodge@3#usa, Chrysler@3#usa, Lincoln@2#usa, Buick@2#usa, Tata@2#asien, BYD@3#asien, MG@3#europa, Lada@3#europa, Saab@4#europa,
Smart@3#europa, Bugatti@4#europa, McLaren@3#europa, Lotus@2#europa, Cupra@3#europa, DS@1#europa, Genesis@1#asien, Infiniti@1#asien, Acura@1#asien,
Nio@1#asien, Xpeng@1#asien, Geely@1#asien, Lynk & Co|Lynk og Co@2#asien, Rivian@1#usa, Lucid@1#usa, Koenigsegg@2#europa, Pagani@1#europa,
Trabant@2#europa, Morgan@1#europa, Hummer@2#usa, GMC@1#usa, Pontiac@1#usa, Daihatsu@1#asien, SsangYong|KGM@1#asien, Isuzu@1#asien, Alpine@1#europa,
Abarth@1#europa, Harley-Davidson@0#decoy, Yamaha@0#decoy, Ducati@0#decoy
`, 'car');

export const DINOSAURS = parse(`
Tyrannosaurus|T. rex|T-rex|Tyrannosaurus rex|T rex@10#kød, Triceratops@8#plante, Stegosaurus@7#plante, Velociraptor|raptor@7#kød, Brachiosaurus@6#plante,
Diplodocus@6#plante, Ankylosaurus@5#plante, Spinosaurus@5#kød, Allosaurus@4#kød, Iguanodon@4#plante, Parasaurolophus@4#plante, Brontosaurus@5#plante,
Apatosaurus@3#plante, Pachycephalosaurus@3#plante, Carnotaurus@3#kød, Giganotosaurus@3#kød, Gallimimus@3, Dilophosaurus@3#kød, Compsognathus@2#kød,
Oviraptor@2, Deinonychus@2#kød, Argentinosaurus@2#plante, Archaeopteryx@3, Protoceratops@2#plante, Maiasaura@2#plante, Therizinosaurus@2,
Baryonyx@2#kød, Ceratosaurus@2#kød, Coelophysis@1#kød, Edmontosaurus@1#plante, Microraptor@1#kød, Troodon@2#kød, Utahraptor@2#kød, Styracosaurus@2#plante,
Corythosaurus@1#plante, Megalosaurus@2#kød, Plateosaurus@1#plante, Herrerasaurus@1#kød, Eoraptor@1#kød, Psittacosaurus@1#plante, Kentrosaurus@1#plante,
Amargasaurus@1#plante, Suchomimus@1#kød, Mamenchisaurus@1#plante, Dreadnoughtus@1#plante, Patagotitan@1#plante, Carcharodontosaurus@1#kød,
Albertosaurus@1#kød, Tarbosaurus@1#kød, Lambeosaurus@1#plante, Ouranosaurus@1#plante, Minmi@1#plante, Pteranodon@0#decoy, Mosasaurus@0#decoy,
Plesiosaurus@0#decoy, Dimetrodon@0#decoy, mammut@0#decoy
`, 'dino');

export const LANGUAGES = parse(`
dansk@10#europa, engelsk@10#europa, tysk@9#europa, fransk@9#europa, spansk@9#europa, svensk@8#europa, norsk@8#europa, italiensk@7#europa,
kinesisk|mandarin@7#asien, japansk@6#asien, russisk@6#europa, arabisk@6#asien, portugisisk@5#europa, græsk@5#europa, tyrkisk@5#asien, polsk@5#europa,
hollandsk|nederlandsk@5#europa, finsk@5#europa, islandsk@5#europa, færøsk@4#europa, grønlandsk@4, latin@5#europa, hindi@4#asien, koreansk@4#asien,
thai|thailandsk@3#asien, vietnamesisk@3#asien, persisk|farsi@3#asien, urdu@3#asien, bengali@2#asien, punjabi@1#asien, tamil@1#asien, swahili@3#afrika,
somali|somalisk@3#afrika, hebraisk@3#asien, ungarsk@3#europa, tjekkisk@3#europa, slovakisk@2#europa, rumænsk@3#europa, bulgarsk@2#europa,
serbisk@2#europa, kroatisk@2#europa, bosnisk@1#europa, slovensk@2#europa, ukrainsk@3#europa, hviderussisk@1#europa, litauisk@2#europa, lettisk@2#europa,
estisk@2#europa, albansk@2#europa, makedonsk@1#europa, maltesisk@1#europa, irsk|irsk gælisk@2#europa, walisisk@2#europa, baskisk@2#europa,
katalansk@2#europa, esperanto@3, samisk@2#europa, kurdisk@3#asien, armensk@1#asien, georgisk@1#asien, indonesisk@2#asien, malajisk@1#asien,
tagalog|filippinsk@2#asien, amharisk@1#afrika, yoruba@1#afrika, zulu@2#afrika, afrikaans@2#afrika, hausa@1#afrika, mongolsk@1#asien, tibetansk@1#asien,
nepalesisk@1#asien, pashto@1#asien, kantonesisk@2#asien, jiddisch@1#europa, sanskrit@1#asien, oldnordisk@1#europa, plattysk@1#europa, frisisk@1#europa,
luxembourgsk@1#europa, quechua@1, maori@1, hawaiiansk@1, tegnsprog@2, skotsk gælisk|gælisk@1#europa, amerikansk@0#decoy, belgisk@0#decoy, schweizisk@0#decoy
`, 'lang');

export const SHAPES = parse(`
cirkel@10#flad, trekant@10#flad, firkant@9#flad, kvadrat@8#flad, rektangel@8#flad, oval|ellipse@7#flad, femkant|pentagon@6#flad, sekskant|hexagon@6#flad,
ottekant|oktagon@5#flad, stjerne@7#flad, hjerte@7#flad, rombe|rhombe@5#flad, trapez@5#flad, parallelogram@5#flad, kugle@7#rum, terning|kube|kubus@7#rum,
cylinder@6#rum, kegle@6#rum, pyramide@7#rum, prisme@4#rum, halvcirkel@4#flad, syvkant|heptagon@2#flad, nikant@1#flad, tikant|dekagon@2#flad,
tolvkant|dodekagon@1#flad, halvmåne@4#flad, kors@4#flad, spiral@3#flad, torus|ring@2#rum, tetraeder@2#rum, oktaeder@1#rum, dodekaeder@1#rum,
ikosaeder@1#rum, kvartcirkel@2#flad, kasse|kvader|retvinklet kasse@2#rum, linje@0#decoy, punkt@0#decoy
`, 'shape');

export const DK_ISLANDS = parse(`
Sjælland@10, Fyn@10, Bornholm@9, Lolland@8, Falster@7, Mors@5, Als@6, Langeland@6, Møn@7, Ærø@6, Fanø@6, Rømø@6, Samsø@6, Læsø@5, Anholt@5, Amager@7,
Sejerø@3, Endelave@3, Tunø@3, Thurø@3, Tåsinge@4, Strynø@2, Avernakø@2, Lyø@2, Bjørnø@1, Drejø@2, Skarø@2, Hjarnø@2, Alrø@2, Venø@2, Fur@4, Egholm@2,
Livø@2, Agersø@2, Omø@3, Femø@3, Fejø@3, Askø@2, Orø@2, Mandø@3, Fænø@1, Årø|Aarø@2, Barsø@1, Bågø@1, Nekselø@1, Christiansø@4, Frederiksø@1,
Vendsyssel-Thy|Nørrejyske Ø@3, Bogø@2, Farø@2, Masnedø@2, Enø@1, Jegindø@1, Hjortø@1, Birkholm@1, Siø@1, Hirsholm@1, Sprogø@0#decoy, Saltholm@0#decoy,
Peberholm@0#decoy, Grønland@0#decoy, Færøerne@0#decoy, Gotland@0#decoy
`, 'dkisland');

export const ANDERSEN = parse(`
Den grimme ælling@10, Den lille havfrue@10, Kejserens nye klæder@9, Prinsessen på ærten@9, Fyrtøjet@8, Den lille pige med svovlstikkerne@8, Snedronningen@8,
Tommelise@8, Den standhaftige tinsoldat|Tinsoldaten@7, Nattergalen@6, Lille Claus og store Claus@5, Svinedrengen@5, De vilde svaner@5,
Hyrdinden og skorstensfejeren@4, Den flyvende kuffert@4, Klods-Hans@5, Grantræet@4, Sneglen og rosenhækken@2, Elverhøj@2, Rejsekammeraten@2,
Den uartige dreng@2, Ole Lukøje@4, Skyggen@3, Historien om en moder@2, Hørren@2, Flipperne@1, Lykkens kalosker@2, Sommerfuglen@1, Den gamle gadelygte@1,
Pengegrisen@1, Kærestefolkene@1, Det er ganske vist!|Det er ganske vist@3, Hvad fatter gør det er altid det rigtige|Hvad fatter gjør det er altid det rigtige@3,
Iisjomfruen|Isjomfruen@1, Stoppenålen@2, Den lille Idas blomster|Små Idas blomster@2, Paradisets have@1, Den lykkelige familie@1, Storkene@2,
Engelen@1, Tepotten@1, Pigen som trådte på brødet@2, Holger Danske@3, Klokken@1, Under piletræet@1, Tante Tandpine@1,
Vanddråben@1, Nissen hos spekhøkeren@2, Hyldemor@1, Hans og Grete@0#decoy, Rødhætte@0#decoy, Askepot@0#decoy, Tornerose@0#decoy, Snehvide@0#decoy
`, 'andersen');

export const TOOLS = parse(`
hammer@10#hånd, sav|håndsav@9#hånd, skruetrækker@9#hånd, syl@2#hånd, tang|kombinationstang@7#hånd, boremaskine|bor@8#el, skruenøgle|svensknøgle|gaffelnøgle@7#hånd,
skovl@7#have, spade@7#have, rive@6#have, river|hækkesaks@4#have, trillebør@6#have, økse@7#hånd, kniv|hobbykniv@5#hånd, målebånd|tommestok@7#måle,
vaterpas@6#måle, stige@6, høvl@4#hånd, mejsel|stemmejern@4#hånd, fil@4#hånd, rasp@2#hånd, sandpapir|slibepapir@4, pensel|malerpensel@6#maler, malerrulle|rulle@5#maler,
spartel@4#maler, murske|murerske@3, lim|limpistol@3, loddekolbe@3#el, svejseapparat@2#el, vinkelsliber@3#el, rundsav@3#el, stiksav@3#el, kædesav|motorsav@4#el,
skruemaskine@4#el, slagboremaskine@2#el, plæneklipper|græsslåmaskine|græsslåer@6#have, græstrimmer|kantklipper@3#have, løvblæser@3#have, haveslange@4#have, vandkande@4#have,
grensaks|beskæresaks@3#have, hakke@4#have, greb|gravegreb@2#have, kost@4, fejeblad@3, skraber@3, saks@6#hånd, unbrakonøgle|insexnøgle@4#hånd,
topnøgle|topnøglesæt@3#hånd, momentnøgle@1#hånd, rørtang@2#hånd, bidetang@2#hånd, spidstang@2#hånd, polygriptang@1#hånd, kofod|brækjern|koben@3#hånd,
forhammer|mukkert@3#hånd, gummihammer@2#hånd, sømtrækker@1#hånd, hæftepistol|hæftemaskine@3, skruetvinge|tvinge@3#hånd, skruestik@3, høvlbænk|arbejdsbænk@2,
lommelygte@3, fukssvans@2, kapsav@2, kniptang@2, skævbider@2, kultivator@1, ukrudtsjern@2, hammerbor@2, boltsaks@2, spændingstester@1#måle, kompressor@1, højtryksrenser@3, multimeter@2#måle, skydelære@2#måle, vinkel@2#måle, søm@0#decoy, skrue@0#decoy, møtrik@0#decoy
`, 'tool');

export const FURNITURE = parse(`
stol@10#sidde, bord@10, seng@10#sove, sofa@9#sidde, reol|bogreol@7#opbevaring, skab@8#opbevaring, kommode@7#opbevaring, lænestol@6#sidde, skrivebord@7,
spisebord@6, sofabord@6, natbord@6, garderobeskab|klædeskab@5#opbevaring, hylde@6#opbevaring, skænk@4#opbevaring, vitrineskab@3#opbevaring, taburet@4#sidde,
skammel@5#sidde, bænk@6#sidde, barstol@4#sidde, kontorstol@4#sidde, gyngestol@4#sidde, hængekøje@3#sove, køjeseng@5#sove, vugge@4#sove, barneseng|tremmeseng@4#sove,
sovesofa@4#sove, futon@2#sove, dobbeltseng@4#sove, puf|sækkestol@4#sidde, chaiselong@3#sidde, hjørnesofa@3#sidde, kiste|dragkiste@3#opbevaring,
spejl@4, lampe|gulvlampe|bordlampe@5, tæppe|gulvtæppe@4, gardin|gardiner@3, puder|pude|pyntepude|sofapude@3, sengebord? @0#decoy, toilet@0#decoy, køleskab@0#decoy, tv@0#decoy,
toiletbord|makeupbord@3, konsolbord@2, buffet@2#opbevaring, entrémøbel|bænk med opbevaring? @0#decoy, havestol@4#sidde, liggestol|solseng|liggestole@4#sidde,
hynde? @0#decoy, sengegavl@2, skohylde|skoreol@3#opbevaring, tv-bord|tv-møbel@4, rullebord|serveringsvogn@2, sidebord@3, klapstol@3#sidde, hjørneskab@2#opbevaring,
vægskab@2#opbevaring, chesterfield@2#sidde, ottoman@2#sidde, sekretær@2, loftslampe@3, højstol@3#sidde, rullegardin@3, persienne@2, dyne@4#sove, madras@4#sove, fodskammel@1#sidde, stumtjener@1#opbevaring, knagerække@2#opbevaring, bogkasse? @0#decoy
`, 'furniture').filter(e => !e.text.includes('?'));

export const KITCHEN = parse(`
gaffel@10#bestik, kniv@10#bestik, ske@10#bestik, tallerken@9#service, kop@8#service, glas@8#service, gryde@8#koge, stegepande|pande@8#koge, skål@7#service,
krus@6#service, kande@5#service, dørslag|si@5, piskeris@6, grydeske@5, dejskraber|slikkepind@4, kagerulle@6#bage, rivejern@5, skærebræt@6, osteskærer|osteskære|ostehøvl@5,
kartoffelskræller|skræller@5, oplukker|flaskeåbner@5, dåseåbner@5, proptrækker@5, hvidløgspresser@4, citronpresser@4, suppeøse|øse@4, grilltang|tang@4, wok@5#koge,
kasserolle@4#koge, bradepande@4#bage, kageform|bageform@4#bage, springform@3#bage, muffinform@2#bage, ovn@6#maskine, komfur@5#maskine, køleskab@7#maskine,
fryser@6#maskine, mikroovn|mikrobølgeovn@6#maskine, opvaskemaskine@6#maskine, elkedel|kedel@6#maskine, kaffemaskine@6#maskine, brødrister|toaster@6#maskine,
blender@6#maskine, røremaskine@5#maskine, håndmixer|mixer@4#maskine, foodprocessor@3#maskine, airfryer@4#maskine, vaffeljern@4#maskine, æbleskivepande@3#bage,
toastjern@2#maskine, termokande@3, tekande@4, morter@3, køkkenvægt|vægt@3, målebæger@4, æggeur|køkkenur@4, grydelap|grydelapper@4, viskestykke@4,
karklud@4, opvaskebørste@3, forklæde@3, bageplade@4#bage, bagepensel|pensel@3#bage, sprøjtepose@2#bage, pizzaskærer|pizzahjul@3, brødkniv@3#bestik,
kokkekniv@3#bestik, køkkensaks|saks@3, teske@4#bestik, sigte@3#bage, tragt@3, salatslynge@2, pastamaskine@2#maskine, kødhammer@2, kødhakker@2#maskine,
smørkniv@3#bestik, paletkniv|stegespade|spatel@4, stegetermometer|termometer@2, isske@2, æggebæger@3#service, peberkværn|pebermølle@3, underkop@3#service,
dybe tallerken|dyb tallerken@3#service, fad|serveringsfad@3#service, kagerist@2#bage, spisepinde@3#bestik, kaffekop@3#service, vinglas@3#service,
spiseske@4#bestik, stavblender@3#maskine, æggedeler@2, kaffekande@3#service, grillspyd@2, ovnhandske|grillhandske@3, pandekagepande@3, sauterpande@1, låg|grydelåg@3, pålægsmaskine@2#maskine, kagekniv@2#bestik, kagespade|kageske@2#bestik, saltkar|saltbøsse|saltbøtte@2, sukkerskål@2#service, flødekande@2#service, ildfast fad@3, tærteform@2#bage, madpakke@0#decoy, mad@0#decoy
`, 'kitchen').filter(e => !e.text.includes('?'));