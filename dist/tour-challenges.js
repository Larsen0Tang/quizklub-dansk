import {modeRandom,modeShuffle} from './mode-common.js';
import {TOUR_FLAGS,TOUR_PROVERBS} from './tour-topic-data.js';

export const TOUR_REGIONS=[
 {id:'university',name:'Universitetet',ability:'Viden',icon:'✦',color:'#c4b5ef',tagline:'Professoren har glemt facit. Har du?',detail:'Et quizspørgsmål fra jeres viden- og Disney-pakker.'},
 {id:'lookout',name:'Udkigsposten',ability:'Observation',icon:'◉',color:'#f3bc85',tagline:'Det var da ikke dér før?',detail:'Se torvet, og find den ene plads, hvor motivet ændrer sig.'},
 {id:'memory',name:'Mindernes Allé',ability:'Hukommelse',icon:'▤',color:'#9acde5',tagline:'Hvor lagde vi nu den flamingo?',detail:'Husk rækkefølgen. Bagefter forsvinder bagagen.'},
 {id:'logic',name:'Det Skæve Tårn',ability:'Logik',icon:'◇',color:'#a6d6af',tagline:'Her er det reglerne, der er lige.',detail:'Knæk en regel, en talrække eller en lille logisk gåde.'},
 {id:'estimate',name:'Målemarkerne',ability:'Estimation',icon:'↔',color:'#efd680',tagline:'Sådan cirka er en videnskab.',detail:'Vælg det nærmeste skøn over antal eller andel.'},
 {id:'neighbourhood',name:'Nabolaget',ability:'Vennekendskab',icon:'♡',color:'#eba8bc',tagline:'Kender du naboen bedre end naboen selv?',detail:'En anden låser sit valg. Du og de øvrige gætter bagefter.'},
 {id:'geography',name:'Atlasøerne',ability:'Geografi',icon:'◎',color:'#9bcfcb',tagline:'Hvor i alverden er vi havnet?',detail:'Lande, byer, bjerge og resten af verden.',categories:['Geografi']},
 {id:'flags',name:'Flaghavnen',ability:'Flag',icon:'⚑',color:'#efb29b',tagline:'Et land. Et flag. Ingen GPS.',detail:'Se flaget, og vælg landet med A–D.'},
 {id:'history',name:'Fortidsfortet',ability:'Historie',icon:'⌛',color:'#d9be96',tagline:'Nyheder, der er blevet meget gamle.',detail:'Rejs tilbage til begivenheder, personer og epoker.',categories:['Historie']},
 {id:'proverbs',name:'Ordsprogsstrædet',ability:'Ordsprog',icon:'❞',color:'#c9b2e6',tagline:'En fugl i hånden … og resten på tungen.',detail:'Fuldfør danske ordsprog, eller find ud af, hvad de betyder.'},
 {id:'animals',name:'Dyredalen',ability:'Dyr',icon:'♧',color:'#b8d79c',tagline:'Her er alle gæster lidt vilde.',detail:'Poter, vinger, skæl og dyr fra hele verden.',categories:['Dyr']},
 {id:'science',name:'Opfinderøen',ability:'Naturvidenskab',icon:'⚗',color:'#a0cfe5',tagline:'Det bobler. Det er sikkert meningen.',detail:'Natur, opdagelser, videnskab og teknologi.',categories:['Videnskab og teknologi']},
 {id:'sport',name:'Medaljemarken',ability:'Sport',icon:'★',color:'#ecd280',tagline:'En disciplin, hvor sofaen tæller.',detail:'Sportsgrene, konkurrencer og store præstationer.',categories:['Sport']},
 {id:'music',name:'Melodibugten',ability:'Musik',icon:'♫',color:'#e7adc7',tagline:'I må gerne nynne jer frem.',detail:'Sange, musikere, instrumenter og musikviden.',categories:['Musik']},
 {id:'film',name:'Filmkysten',ability:'Film & tv',icon:'▣',color:'#b7bee9',tagline:'Popcorn er ikke et gyldigt svar.',detail:'Film, tv og Disney fra jeres eksisterende spørgsmålspakker.',categories:['Film','Tv','Disney']}
];
export function tourMatches(q,region){const r=TOUR_REGIONS.find(r=>r.id===region);return q.kind==='trivia'&&Number.isInteger(q.answer)&&(region==='university'||r?.categories?.some(c=>q.category===c||(c==='Disney'&&q.source==='disney')));}
export const TOUR_ITEMS=[
 {id:'umbrella',name:'Paraply',color:'#e9a0b8'},{id:'rocket',name:'Raket',color:'#a7d5e6'},
 {id:'tree',name:'Træ',color:'#a8d8b6'},{id:'star',name:'Stjerne',color:'#f3d27a'},
 {id:'cup',name:'Kop',color:'#c5b4ee'},{id:'fish',name:'Fisk',color:'#f3b584'},
 {id:'key',name:'Nøgle',color:'#e6cd81'},{id:'hat',name:'Hat',color:'#aacadf'},
 {id:'flower',name:'Blomst',color:'#eaaaaf'},{id:'moon',name:'Måne',color:'#d4c4ed'},
 {id:'boat',name:'Båd',color:'#92cab9'},{id:'heart',name:'Hjerte',color:'#edb399'}
];
const roll=(s,n)=>Math.floor(modeRandom(s)*n);
function options(s,correct,wrong){const values=modeShuffle(s,[correct,...wrong]);return {options:values,answer:values.indexOf(correct)};}
export function tourGenerated(s,region){
 const id='tour:'+s.seed+':'+(++s.serial),base={id,region,kind:'tour',category:TOUR_REGIONS.find(r=>r.id===region).ability};
 if(region==='flags'){
  const fresh=TOUR_FLAGS.filter(f=>!s.usedIds.includes('flag:'+f.id)),flag=modeShuffle(s,fresh.length?fresh:TOUR_FLAGS)[0];s.usedIds.push('flag:'+flag.id);
  return {...base,question:'Hvilket land tilhører flaget?',...options(s,flag.label,modeShuffle(s,TOUR_FLAGS.filter(f=>f.id!==flag.id)).slice(0,3).map(f=>f.label)),visual:{type:'flag',id:flag.id},explanation:'Det er '+flag.label+'s flag.'};
 }
 if(region==='proverbs'){
  const fresh=TOUR_PROVERBS.filter(q=>!s.usedIds.includes(q.id)),q=modeShuffle(s,fresh.length?fresh:TOUR_PROVERBS)[0];s.usedIds.push(q.id);
  return {...q,region,explanation:'Det rigtige svar er: '+q.options[q.answer]+'.'};
 }
 if(region==='lookout'){
  const before=modeShuffle(s,TOUR_ITEMS.map(x=>x.id)),changed=roll(s,12),after=[...before];
  after[changed]=modeShuffle(s,TOUR_ITEMS.map(x=>x.id).filter(x=>x!==before[changed]))[0];
  const choices=modeShuffle(s,[changed,...modeShuffle(s,Array.from({length:12},(_,i)=>i).filter(i=>i!==changed)).slice(0,3)]);
  return {...base,question:'På hvilken plads har motivet ændret sig?',options:choices.map(i=>'Plads '+(i+1)),answer:choices.indexOf(changed),visual:{type:'observation',before,after,changed},explanation:'På plads '+(changed+1)+' blev '+TOUR_ITEMS.find(x=>x.id===before[changed]).name.toLowerCase()+' skiftet ud med '+TOUR_ITEMS.find(x=>x.id===after[changed]).name.toLowerCase()+'.'};
 }
 if(region==='memory'){
  const sequence=modeShuffle(s,TOUR_ITEMS).slice(0,5+roll(s,2)),position=roll(s,sequence.length),correct=sequence[position].name;
  return {...base,question:'Hvad lå på plads '+(position+1)+' i bagagen?',...options(s,correct,modeShuffle(s,TOUR_ITEMS.filter(x=>x.name!==correct)).slice(0,3).map(x=>x.name)),visual:{type:'memory',sequence:sequence.map(x=>x.id)},explanation:'Rækkefølgen var: '+sequence.map(x=>x.name.toLowerCase()).join(' → ')+'.'};
 }
 if(region==='estimate'){
  const proportion=roll(s,2)===0;
  const value=proportion?15+roll(s,71):23+roll(s,73),benchmarks=proportion?[10,35,60,85]:[20,45,70,95];
  const closest=benchmarks.reduce((a,b)=>Math.abs(value-a)<=Math.abs(value-b)?a:b);
  const suffix=proportion?' %':' stykker';
  const dots=Array.from({length:value},(_,i)=>({x:23+(i%12)*20+roll(s,7),y:20+Math.floor(i/12)*20+roll(s,7),r:5+roll(s,3),color:roll(s,4)}));
  return {...base,question:proportion?'Hvor stor en del af marken er farvet? Vælg det nærmeste skøn.':'Hvor mange rejsebolsjer er der? Vælg det nærmeste skøn.',...options(s,closest+suffix,benchmarks.filter(n=>n!==closest).map(n=>n+suffix)),visual:{type:proportion?'proportion':'quantity',value,dots},explanation:'Der er præcis '+value+(proportion?' % farvet.':' bolsjer.')+' Det nærmeste af de fire skøn er '+closest+suffix+'.'};
 }
 if(region==='logic'){
  const variant=roll(s,3);
  if(variant===0){
   const age=16+roll(s,10),colour=['blå','rød','grøn','gul'][roll(s,4)],other={blå:'rød',rød:'grøn',grøn:'gul',gul:'blå'}[colour];
   const labels=modeShuffle(s,['Alma','Bo','Clara','Dan']);
   const candidates=modeShuffle(s,[{age:age+2,bag:colour,ticket:true,valid:true},{age:age-1,bag:colour,ticket:true},{age:age+3,bag:other,ticket:true},{age:age+1,bag:colour,ticket:false}]).map((c,i)=>({...c,name:labels[i]}));
   return {...base,question:`Ekspeditionen kræver mindst ${age} år, en ${colour} taske OG en billet. Hvem opfylder alle tre krav?`,options:candidates.map(c=>c.name),answer:candidates.findIndex(c=>c.valid),visual:{type:'applicants',candidates},explanation:'Kun '+candidates.find(c=>c.valid).name+' opfylder både alderskravet, taskefarven og billetkravet.'};
  }
  if(variant===1){
   const start=2+roll(s,12),step=2+roll(s,7),seq=Array.from({length:4},(_,i)=>start+i*step),answer=start+4*step;
   return {...base,question:'Fortsæt talrækken. Hvilket tal kommer nu?',...options(s,String(answer),[answer-step,answer+step,answer+1].map(String)),visual:{type:'numbers',sequence:seq},explanation:'Der lægges '+step+' til hver gang: '+seq.join(', ')+', '+answer+'.'};
  }
  const names=modeShuffle(s,['Alma','Bo','Clara','Dan']),[first,second,third,last]=names;
  return {...base,question:`${first} står foran ${second}. ${third} står lige efter ${second}. ${last} står sidst. De er de eneste fire i køen. Hvem står som nummer to?`,...options(s,second,[first,third,last]),explanation:'Rækkefølgen er '+names.join(' → ')+'.'};
 }
 throw Error('Denne region bruger en spørgsmålspakke.');
}
