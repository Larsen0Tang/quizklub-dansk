// Editorial familiarity tiers (1–10) for the harvested universes, judged from a
// Danish quiz-night perspective. Unlisted entries fall back to the default tier.
const tiers = spec => Object.fromEntries(Object.entries(spec).flatMap(([tier, list]) => list.trim().split(/\s*,\s*/).filter(Boolean).map(k => [k, Number(tier)])));

// Tier = share of Danish players who would write it down when asked for the
// whole category: 10 ≈ 80 %, 9 ≈ 60 %, 8 ≈ 42 %, 7 ≈ 28 %, 6 ≈ 17 %, 5 ≈ 10 %,
// 4 ≈ 5 %, 3 ≈ 3 %, 2 ≈ 1 %, 1 ≈ almost nobody (the true pointless answers).
export const COUNTRY_FAME = tiers({
  10: 'DEU,FRA,ESP,ITA,SWE,NOR,USA,DNK',
  9: 'GBR,CHN,RUS,FIN,JPN,POL',
  8: 'ISL,NLD,GRC,BRA,CAN,AUS,PRT,CHE,AUT,BEL,UKR,IND,MEX,TUR,EGY',
  7: 'ARG,IRL,THA,ZAF,ISR,IRN,IRQ,AFG,PRK,KOR,HUN,CZE,HRV,NZL,CUB,VNM,EST,MAR',
  6: 'CHL,PER,COL,LVA,LTU,ROU,BGR,SRB,SYR,KEN,NGA,IDN,PAK,SAU,PHL,JAM,TUN,LUX,MCO,VAT,VEN,ETH,SOM,ARE,CYP,MLT,SVK,SVN,BIH,ALB,BLR,GEO,LBN,PSE,QAT,SGP,NPL',
  5: 'BOL,ECU,URY,PRY,LBY,DZA,GHA,UGA,TZA,SDN,MYS,BGD,LKA,MMR,KHM,MNG,JOR,KWT,MDG,ZWE,HTI,CRI,PAN,LAO,COD,CMR,SEN,NAM,BWA,MOZ,AGO,RWA,DOM,GTM,BHS,MDV,AND,SMR,LIE,YEM,OMN,MKD,MNE,MDA,ARM,AZE,KAZ,UZB',
  4: 'HND,SLV,NIC,BRB,SYC,MUS,FJI,PNG,BTN,MLI,NER,TCD,CIV,TKM,BHR,TTO,SSD,ERI,ZMB,MWI,LBR,SLE,GIN,BLZ,COG,KGZ,TJK,GMB,GAB,TGO,BEN,BFA,SUR,GUY,TLS,BRN,MRT,LSO,SWZ,BDI,DJI,CAF,WSM,TON',
  3: 'GNQ,GNB,CPV,COM,STP,DMA,GRD,LCA,TUV,NRU',
  2: 'KNA,VCT,ATG,KIR,MHL,SLB,VUT,FSM',
  1: 'PLW'
});

// Capitals keyed by any of their names; others inherit country fame minus 3.
export const CAPITAL_FAME = tiers({
  10: 'København,Oslo,Stockholm,London,Paris,Berlin,Madrid,Rom',
  9: 'Helsingfors,Helsinki,Reykjavík,Reykjavik,Washington D.C.,Moskva,Tokyo,Beijing,Athen,Wien,Amsterdam,Bruxelles,Lissabon,Prag,Warszawa,Budapest,Dublin,Kiev',
  8: 'Bern,Ottawa,Canberra,Kairo,New Delhi,Ankara,Bangkok,Mexico City,Buenos Aires,Seoul,Pyongyang,Tallinn,Riga,Vilnius,Bukarest,Sofia,Beograd,Zagreb,Jerusalem,Teheran,Bagdad,Kabul,Havana,Wellington,Monaco,Vatikanstaten,Luxembourg,Singapore,Damaskus',
  7: 'Lima,Santiago,Bogotá,Caracas,Brasília,Nairobi,Hanoi,Manila,Jakarta,Islamabad,Riyadh,Kingston,Tunis,Rabat,Doha,Abu Dhabi,Beirut,Amman,Nicosia,Valletta,Bratislava,Ljubljana,Sarajevo,Tirana,Minsk,Kuala Lumpur,Kathmandu,Montevideo,Quito,La Paz,Pretoria,Kapstaden,Tripoli,Algier,Mogadishu,Khartoum,Addis Ababa',
  6: 'Dakar,Accra,Kampala,Abuja,Harare,Phnom Penh,Ulan Bator,Tbilisi,Jerevan,Baku,Colombo,San Marino,Vaduz,Andorra la Vella,Den Haag,Panama By,San José,Kuwait By,Asunción,Skopje,Podgorica,Chișinău,Astana,Tasjkent,Sana,Kinshasa,Windhoek,Kigali,Malé,Dhaka,Muscat,Manama,Ramallah,Østjerusalem',
  5: 'Santo Domingo,Guatemala By,Port-au-Prince,Antananarivo,Lusaka,Luanda,Maputo,Gaborone,Yaoundé,Nassau,Bridgetown,Suva,Sucre,Mbabane,Juba,Dodoma,Bamako,Bloemfontein,Victoria,Port Louis,Vientiane,Hongkong'
});
export const ELEMENT_FAME = tiers({
  10: 'ilt,brint,guld,sølv,jern,kulstof',
  9: 'kobber,helium,kviksølv,uran,bly,kvælstof,aluminium,zink,neon',
  8: 'calcium,natrium,kalium,magnesium,chlor,fosfor,svovl,plutonium,tin,platin,nikkel,lithium,silicium,titan',
  7: 'fluor,jod,radium,argon,krom,chrom,mangan,wolfram,radon,arsen,kobolt',
  6: 'krypton,xenon,brom,cæsium,bor,beryllium,barium,strontium,polonium,cadmium,palladium,thorium',
  5: 'germanium,gallium,selen,vanadium,iridium,osmium,antimon,bismuth,einsteinium,nobelium,neptunium',
  4: 'americium,curium,californium,francium,astat,molybdæn,zirconium,niobium,tantal,rhodium,ruthenium,indium,thallium,tellur,scandium,yttrium,lanthan,cerium,neodym,europium,mendelevium,fermium',
  2: 'rubidium,hafnium,rhenium,technetium,promethium,samarium,gadolinium,terbium,dysprosium,holmium,erbium,thulium,ytterbium,lutetium,praseodym,protactinium,berkelium,lawrencium,actinium,rutherfordium,dubnium,seaborgium,bohrium,hassium,meitnerium,darmstadtium,roentgenium,copernicium,nihonium,flerovium,moscovium,livermorium,tennessin,oganesson'
});

export const POKEMON_FAME = tiers({
  10: 'Pikachu',
  9: 'Charizard,Charmander,Squirtle,Bulbasaur,Mewtwo,Eevee,Jigglypuff,Snorlax,Meowth,Psyduck',
  8: 'Mew,Gengar,Blastoise,Venusaur,Magikarp,Gyarados,Ditto,Onix,Lapras,Dragonite,Vulpix,Raichu,Togepi',
  7: 'Ivysaur,Charmeleon,Wartortle,Pidgey,Rattata,Caterpie,Butterfree,Geodude,Machamp,Vaporeon,Jolteon,Flareon,Abra,Alakazam,Articuno,Zapdos,Moltres,Clefairy,Diglett,Slowpoke,Ninetales,Arcanine,Growlithe,Cubone,Koffing,Ekans,Arbok,Zubat,Golbat,Staryu,Starmie,Horsea,Seel,Poliwag',
  6: 'Pidgeot,Pidgeotto,Weedle,Kakuna,Beedrill,Spearow,Fearow,Sandshrew,Nidoran♀,Nidoran♂,Oddish,Bellsprout,Tentacool,Tentacruel,Ponyta,Rapidash,Magnemite,Voltorb,Electrode,Gastly,Haunter,Hypno,Drowzee,Krabby,Kingler,Exeggutor,Lickitung,Chansey,Tangela,Kangaskhan,Goldeen,Seaking,Scyther,Jynx,Electabuzz,Magmar,Pinsir,Tauros,Aerodactyl,Omanyte,Kabuto,Dratini,Dragonair,Machop,Mankey,Primeape,Poliwhirl,Poliwrath,Golem,Graveler,Psyduck,Golduck,Dewgong,Shellder,Cloyster,Grimer,Muk,Hitmonlee,Hitmonchan,Rhyhorn,Rhydon,Marowak,Persian,Raticate,Paras,Venonat,Doduo,Dodrio,Farfetch’d,Kadabra,Machoke,Wigglytuff,Clefable,Nidoking,Nidoqueen,Porygon,Gloom,Vileplume,Weepinbell,Victreebel,Slowbro,Mr. Mime,Seadra,Exeggcute,Magneton,Sandslash,Dugtrio,Weezing,Metapod,Parasect,Venomoth,Mankey'
}); // others default 4

export const MUNICIPALITY_FAME = tiers({
  10: 'Københavns,Aarhus,Odense,Aalborg',
  9: 'Esbjerg,Randers,Kolding,Vejle,Horsens,Roskilde,Herning,Silkeborg,Frederiksberg,Helsingør,Næstved,Viborg,Bornholm',
  8: 'Fredericia,Køge,Holstebro,Slagelse,Svendborg,Sønderborg,Hillerød,Gentofte,Holbæk,Hjørring,Frederikshavn,Skive,Haderslev,Aabenraa,Billund,Skanderborg,Thisted,Nyborg,Middelfart,Kalundborg,Samsø,Ærø,Tønder',
  7: 'Lyngby-Taarbæk,Varde,Vordingborg,Lolland,Langeland,Fanø,Læsø',
  6: 'Ballerup,Hvidovre,Rødovre,Glostrup,Brøndby,Tårnby,Dragør,Gladsaxe,Herlev,Ringsted,Sorø,Odder',
  5: 'Ringkøbing-Skjern,Albertslund,Ishøj,Greve,Hørsholm,Allerød,Fredensborg,Frederikssund,Struer,Lemvig,Faxe,Kerteminde,Assens,Vejen,Guldborgsund,Morsø',
  3: 'Høje-Taastrup,Gribskov,Brønderslev,Ikast-Brande,Hedensted,Favrskov,Syddjurs,Norddjurs,Mariagerfjord,Solrød,Vallensbæk',
  2: 'Vesthimmerlands,Rebild,Jammerbugt,Faaborg-Midtfyn,Nordfyns,Egedal,Furesø,Rudersdal,Halsnæs,Odsherred,Stevns,Lejre'
});

export const TOWN_FAME = tiers({
  10: 'Aarhus,Odense,Aalborg,Esbjerg,Hovedstadsområdet',
  9: 'Randers,Kolding,Horsens,Vejle,Roskilde,Herning,Silkeborg,Næstved,Fredericia,Viborg,Køge,Holstebro,Helsingør,Slagelse,Hillerød,Sønderborg,Svendborg',
  8: 'Hjørring,Holbæk,Frederikshavn,Haderslev,Skive,Ringsted,Aabenraa,Kalundborg,Nyborg,Thisted,Middelfart,Skanderborg,Rønne',
  6: 'Nykøbing F,Grenaa,Varde,Korsør,Nakskov,Vordingborg,Hobro,Odder,Frederikssund',
  4: 'Taastrup,Birkerød,Farum,Nørresundby,Ikast,Haslev,Hørsholm,Dragør,Brønderslev,Vejen,Frederiksværk,Hedensted',
  2: 'Lillerød,Værløse,Solrød Strand,Jyllinge,Hedehusene,Lystrup,Smørumnedre,Ølstykke-Stenløse'
});
export const MONARCH_FAME = tiers({
  10: 'Margrethe 2.,Frederik 10.,Christian 4.',
  9: 'Harald 1. Blåtand,Gorm den Gamle',
  8: 'Christian 10.,Frederik 9.,Valdemar 4. Atterdag,Margrete 1.,Valdemar 1. den Store,Svend 1. Tveskæg,Knud 1. den Store',
  7: 'Christian 9.,Christian 7.,Frederik 7.,Valdemar 2. Sejr,Christian 2.,Frederik 8.,Christian 3.',
  6: 'Frederik 6.,Frederik 3.,Frederik 2.,Christian 5.,Frederik 5.,Christian 8.,Frederik 4.,Christian 6.,Christian 1.,Frederik 1.,Erik 7. af Pommern,Hans',
  5: 'Knud 2. den Hellige,Svend 2. Estridsen,Erik 5. Klipping,Erik 4. Plovpenning,Abel,Erik 6. Menved,Christoffer 2.,Hardeknud',
  4: 'Christoffer 1.,Christoffer 3. af Bayern,Erik 1. Ejegod,Oluf 1. Hunger,Oluf 2.,Niels,Magnus den Gode,Erik 2. Emune,Erik 3. Lam,Valdemar 3.,Harald 3. Hen'
}); // others 3

export const PM_FAME = tiers({
  10: 'Mette Frederiksen,Anders Fogh Rasmussen,Lars Løkke Rasmussen',
  9: 'Helle Thorning-Schmidt,Poul Nyrup Rasmussen,Poul Schlüter,Anker Jørgensen,Thorvald Stauning',
  7: 'Jens Otto Krag,Poul Hartling,Hilmar Baunsgaard,Hans Hedtoft,Viggo Kampmann',
  6: 'Hans Christian Svane Hansen,Erik Scavenius,Vilhelm Buhl,Erik Eriksen,Jacob Brønnum Scavenius Estrup,Knud Kristensen,Carl Theodor Zahle',
  4: 'Thomas Madsen-Mygdal,Jens Christian Christensen,Klaus Berntsen,Niels Neergaard,Ditlev Gothardt Monrad,Otto Liebe,Adam Wilhelm Moltke'
}); // others 2

export const US_PRESIDENT_FAME = tiers({
  10: 'Donald Trump,Barack Obama,Joe Biden,George W. Bush,Bill Clinton,John F. Kennedy,Abraham Lincoln,George Washington',
  8: 'Ronald Reagan,Richard Nixon,Jimmy Carter,George H. W. Bush,Franklin D. Roosevelt,Theodore Roosevelt,Thomas Jefferson',
  6: 'Lyndon B. Johnson,Gerald R. Ford,Dwight D. Eisenhower,Harry S. Truman,Woodrow Wilson',
  4: 'John Adams,James Madison,James Monroe,Andrew Jackson,Ulysses S. Grant,Herbert Hoover,John Quincy Adams,William McKinley',
  2: 'Calvin Coolidge,Warren G. Harding,William H. Taft,Grover Cleveland,Martin Van Buren,James K. Polk,Andrew Johnson'
}); // others 1

export const NOBEL_DK_FAME = tiers({ 9: 'Niels Bohr', 6: 'Aage N. Bohr', 5: 'Henrik Pontoppidan,Johannes V. Jensen,Niels Ryberg Finsen', 4: 'August Krogh,Jens C. Skou,Morten Meldal', 3: 'Henrik Dam,Karl Gjellerup,Sigrid Undset' }); // others 2
