// Targeted, source-backed corrections applied without rewriting the imported question bank.
export const QUESTION_REVIEW = {
  "GENERAL-1":{"needsReview":true,"reason":"Mus er ikke en entydig dvalegruppe: husmus og andre almindelige musearter er aktive året rundt, så mindst to af svarene kan passe. Frø og slanger er også brede grupper.","sourceUrl":"https://www.alberta.ca/mouse-control"},
  "GENERAL-676":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-989":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-12919":{"needsReview":true,"reason":"Spørgsmålet mangler det ord eller udtryk, det spørger om."},
  "GENERAL-12942":{"needsReview":true,"reason":"Spørgsmålet mangler det ord eller udtryk, det spørger om."},
  "GENERAL-34834":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-43048":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-47775":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-49379":{"needsReview":true,"reason":"Spørgsmålet mangler dyrets navn, beskrivelse eller billede."},
  "GENERAL-27709":{"needsReview":true,"reason":"Den markerede mulighed er sammenkædet med urelateret tekst; svarene medtager desuden to navne på samme bjerg (McKinley og Denali)."},
  "GENERAL-33997":{"question":"Hvilken planet er nummer seks, regnet fra Solen?","options":["Mars","Jupiter","Saturn","Uranus"],"answer":2,"reason":"Oprindelige svarmuligheder var planetegenskaber, ikke planetnavne.","sourceUrl":"https://science.nasa.gov/saturn/facts/"},
  "GENERAL-33998":{"question":"Hvilken af disse planeter klassificerer NASA som en gasgigant?","options":["Saturn","Venus","Neptun","Uranus"],"answer":0,"reason":"Oprindelige alternativer overlappede, og NASA skelner imellem gasgiganter og isgiganter.","sourceUrl":"https://science.nasa.gov/solar-system/planets/"},
  "GENERAL-34605":{"question":"Hvilken planets måner omfatter Titan, Enceladus og Mimas?","options":["Uranus","Neptun","Jupiter","Saturn"],"answer":3,"reason":"Erstatter et forældet rekordspørgsmål, hvis svar kan ændre sig ved nye opdagelser.","sourceUrl":"https://science.nasa.gov/saturn/moons/"},
  "GENERAL-35175":{"question":"Hvilken af Plutos fem kendte måner er størst?","options":["Charon","Nix","Hydra","Styx"],"answer":0,"reason":"Oprindeligt spørgsmål lagde til grund, at Pluto kun havde tre kendte måner.","sourceUrl":"https://science.nasa.gov/dwarf-planets/pluto/moons/"},
  "GENERAL-35880":{"question":"Hvilken planets måner omfatter Io, Europa, Ganymedes og Callisto?","options":["Mars","Saturn","Jupiter","Uranus"],"answer":2,"reason":"Erstatter et forældet spørgsmål om flest måner med et entydigt, stabilt spørgsmål.","sourceUrl":"https://science.nasa.gov/jupiter/moons/"},
  "GENERAL-44863":{"question":"Hvilket af disse lande havde ifølge FN verdens største befolkning i 2024?","options":["Japan","Indien","Kina","Sydkorea"],"answer":1,"reason":"Tidligere facit var Kina og byggede på ældre befolkningstal. Nyt spørgsmål fastlåser årstal.","sourceUrl":"https://www.un.org/development/desa/pd/content/india-overtakes-china-world%E2%80%99s-most-populous-country"},
  "GENERAL-47105":{"question":"Hvilket land er verdens største land uden adgang til verdenshavene, målt efter areal?","options":["Kasakhstan","Tyskland","Vietnam","Tchad"],"answer":0,"reason":"Oprindeligt spørgsmål sagde største land i verden; Rusland var ikke blandt mulighederne. Præcis afgrænsning gør Kasakhstan til korrekt svar.","sourceUrl":"https://kazakhstan.un.org/sites/default/files/2025-02/CCA%20Kazakhstan%202024%20EN.pdf#page=8"},
  "GENERAL-47107":{"question":"Hvilke to sprog anvendes ifølge Indiens sprogregler til centraladministrationens officielle arbejde?","options":["Urdu og hindi","Hindi og engelsk","Kun hindi","Nepali, hindi og dansk"],"answer":1,"reason":"Skelner mellem det forfatningsmæssige officielle sprog og brug af engelsk til officielle formål.","sourceUrl":"https://rajbhasha.gov.in/en/web/rajbhasha/bharat-samhita-code-of-india-"},
  "GENERAL-47595":{"question":"Hvilket sprog fastslår artikel 343 i den indiske forfatning som Unionens officielle sprog?","options":["Urdu","Engelsk","Hindi","Sanskrit"],"answer":2,"reason":"Samme tidligere ordlyd havde andet facit i GENERAL-47107. Spørger nu specifikt til forfatningsteksten.","sourceUrl":"https://www.legislative.gov.in/static/uploads/2025/07/359f70a69695affb9d72f8393102bd2e.pdf#page=461"},
  "GENERAL-47597":{"question":"Hvilket af disse lande overhalede Kina som verdens mest folkerige land ifølge FN's estimater for 2023?","options":["Indien","Indonesien","Brasilien","Pakistan"],"answer":0,"reason":"Oprindeligt spørgsmål forudsatte, at Indien stadig var nummer to, og kombinerede det med et uvedkommende spørgsmål.","sourceUrl":"https://www.un.org/development/desa/pd/content/india-overtakes-china-world%E2%80%99s-most-populous-country"}
};

export function reviewedQuestion(question){
 const patch=QUESTION_REVIEW[question.id];
 if(!patch)return question;
 const {reason,...correction}=patch;
 return {...question,...correction,reviewNotes:[...(question.reviewNotes||[]),'QA: '+reason]};
}
