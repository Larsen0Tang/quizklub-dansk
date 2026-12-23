// The sand-pit Pointless pack is stored compactly: every answer universe (all
// countries, all animals …) once, and each question as answer/score pairs.
// This expands it into ordinary question objects. `others` is the rest of the
// universe, so a real-but-wrong answer is recognised as wrong; it is built
// lazily, because hundreds of questions × whole universes would be a lot of memory.
import {normalizePointlessAnswer} from './pointless-match.js';
export const POINTLESS_LEVELS = [
 {id:'let',name:'Let',note:'Brede emner, alle kan være med (også børn fra 7 år)'},
 {id:'normal',name:'Normal',note:'De fleste kan svare, men det kræver lidt viden'},
 {id:'svaer',name:'Svær',note:'Kræver kendskab til et bestemt emne'},
 {id:'ekspert',name:'Ekspert',note:'Meget specifik viden'}
];
const LEVEL_BY_NUMBER = {1:'let',2:'normal',3:'svaer',4:'ekspert'};

function lazyOthers(q, items, ids, extra=[]){
 let cache=null;
 Object.defineProperty(q,'others',{enumerable:true,configurable:true,get(){return cache||=[...items.filter(e=>!ids.has(e.id)),...extra];},set(v){cache=v;}});
 return q;
}

// Country name constraints use the current Danish display name. Legacy and
// translated spellings remain available as identity aliases, not as predicates.
function countryDisplayMeetsClue(id,value){
 const clue=id.replace(/^country_(?:(?:africa|asia|europe|americas)_)?/,'');
 if(clue==='words')return /\s/.test(value);
 const w=value.normalize('NFKC').toLocaleLowerCase('da').replace(/[^\p{L}]/gu,'');
 const [kind,a,op,b]=clue.split('_');
 switch(kind){
  case 'start':
   if(!w.startsWith(a) && op!=='or')return false;
   if(op==='or')return w.startsWith(a)||w.startsWith(b);
   if(op==='end')return w.endsWith(b);
   if(op==='has')return w.slice(1).includes(b);
   if(op==='max')return w.length<=Number(b);
   if(op==='min')return w.length>=Number(b);
   return true;
  case 'pre':return w.startsWith(a)&&w!==a;
  case 'end':return a==='vowel'?/[aeiouyæøå]$/.test(w):w.endsWith(a)&&(op!=='has'||w.slice(0,-1).includes(b));
  case 'suffix':return w.endsWith(a)&&w!==a;
  case 'contains':return w.includes(a);
  case 'lacks':return !w.includes(a);
  case 'both':return w.includes(a)&&w.includes(op);
  case 'len':return w.length===Number(a);
  case 'min':return w.length>=Number(a);
  case 'max':return w.length<=Number(a);
  case 'second':return w[1]===a;
  case 'third':return w[2]===a;
  case 'penult':return w.length>2&&w.at(-2)===a;
  case 'double':return /(.)\1/.test(w);
  case 'samestartend':return w.length>1&&w[0]===w.at(-1);
  default:return true;
 }
}

// Character questions. The same name can belong to people in several films (Anna, Penny, Max …), so
// somebody else with a right answer's name never gets in the way. In a question about one film the
// film's name after the character (»Penny (Bolt)«) is left out.
function characterCard(q,u,pairs,{scope,category}){
 const oneFilm=q.th==='figurer',bare=t=>t.replace(/ \([^)]*\)$/,''),seen=new Map();
 if(oneFilm)for(const [e] of pairs){const k=normalizePointlessAnswer(bare(e.text));seen.set(k,(seen.get(k)||0)+1);}
 const answers=pairs.map(([e,score])=>{
  const text=oneFilm&&seen.get(normalizePointlessAnswer(bare(e.text)))===1?bare(e.text):e.text;
  return {id:e.id,text,aliases:[...new Set([e.text,...e.aliases])].filter(t=>t!==text),score,estimated_score:score,zero_reviewed:true};
 }).sort((a,b)=>a.text.localeCompare(b.text,'da',{numeric:true}));
 // »Bonnie (Lilo & Stitch)« also answers to plain Bonnie, unless another right answer already does.
 const main=new Map(answers.map(a=>[nameKey(a.text),a.id]));
 for(const a of answers)a.aliases=a.aliases.filter(t=>(main.get(nameKey(t))||a.id)===a.id);
 const taken=new Set(answers.flatMap(a=>[a.text,...a.aliases]).map(nameKey));
 for(const a of answers){const t=bare(a.text);if(t!==a.text&&!taken.has(nameKey(t))){a.aliases.push(t);taken.add(nameKey(t));}}
 const card={id:'sand:'+q.i,family:q.f,category,question:q.q,scope,name_based:false,theme:q.th,subjectGroup:q.sg,difficulty:LEVEL_BY_NUMBER[q.d]||'normal',answer_count:answers.length,answer_set_complete:true,party_friendly:true,scoring_mode:'simulation',answers};
 let cache=null;
 Object.defineProperty(card,'others',{enumerable:true,configurable:true,set(v){cache=v;},get(){
  if(cache)return cache;
  const ids=new Set(answers.map(a=>a.id)),names=new Set(answers.flatMap(a=>[a.text,...a.aliases]).map(nameKey));
  return cache=u.items.filter(e=>!ids.has(e.id)).map(e=>[e.text,...e.aliases].some(t=>names.has(nameKey(t)))?
   {...e,aliases:e.aliases.filter(t=>!names.has(nameKey(t))),drop:names.has(nameKey(e.text))}:e).filter(e=>!e.drop);
 }});
 return card;
}
const nameKey=t=>normalizePointlessAnswer(t).replace(/ /g,'');

export function expandPointlessPack(pack){
 if(Array.isArray(pack))return pack;
 const universes={};
 for(const [key,items] of Object.entries(pack?.universes||{})){const list=items.map(e=>key==='pixar'&&e.text==='Rødglødende'
   ?{id:e.id,text:'Rød',aliases:[e.text,...(e.aliases||[])]}
   :{id:e.id,text:e.text,aliases:e.aliases||[]});universes[key]={items:list,byId:new Map(list.map(e=>[e.id,e]))};}
 const finish=(base,u,pairs)=>{
  // Name questions: only the names that fit the clue count. The other names of the same
  // thing are kept as a wrong entry, so »Nederlandene« is wrong for »starter med H« while »Holland« is right.
  const extra=[];
  const answers=pairs.map(([e,score,ok])=>{
   let text=e.text,aliases=e.aliases;
   if(ok){
    const terms=[e.text,...e.aliases],fit=ok,keys=new Set(fit.map(normalizePointlessAnswer));
    const miss=terms.filter(t=>!keys.has(normalizePointlessAnswer(t)));
    // Show the standard name when it fits, else the most complete fitting name (Congo-Kinshasa, not just Congo).
    text=fit.includes(e.text)?e.text:[...fit].sort((a,b)=>Number(/[()]/.test(a))-Number(/[()]/.test(b))||b.length-a.length)[0];
    aliases=fit.filter(t=>t!==text);
    if(miss.length)extra.push({id:e.id+'#navn',text:miss[0],aliases:miss.slice(1)});
   }
   return {id:e.id,text,aliases,score,estimated_score:score,zero_reviewed:true,standard:e.text};
  }).map((a,_,all)=>{
   // Two things shown with the same name (Congo / Congo) get their standard name added.
   const {standard,...rest}=a;
   return standard!==a.text&&all.filter(b=>b.text===a.text).length>1?{...rest,text:a.text+' ('+standard+')',aliases:[a.text,...a.aliases]}:rest;
  }).sort((a,b)=>a.text.localeCompare(b.text,'da',{numeric:true}));
  return lazyOthers({...base,answer_count:answers.length,answer_set_complete:true,party_friendly:true,scoring_mode:'simulation',answers},u.items,new Set(answers.map(a=>a.id)),extra);
 };
 if(pack?.format==='pointless-sand-2')return pack.questions.map(q=>{const u=universes[q.universe];return finish({id:q.id,family:q.family,category:q.category,question:q.question,scope:q.scope,name_based:q.name_based},u,q.answers.map(([id,s])=>[u.byId.get(id),s]));});
 if(pack?.format!=='pointless-sand-3')throw new Error('Ukendt Pointless-format.');
 const strictCountryUniverses={};
 return pack.questions.map(q=>{
  let u=universes[q.u],scope=pack.scopes[q.s];
  const pairs=[];
  if((q.u==='country'||q.u==='countryplus') && !scope.includes('England som Storbritannien')){
   if(!strictCountryUniverses[q.u]){
    const items=u.items.map(e=>{
     if(e.id==='country:GBR')return {...e,aliases:e.aliases.filter(a=>a.toLowerCase()!=='england')};
     if(e.id==='country:MMR'&&e.text==='Myanmar (Burma)')return {...e,text:'Myanmar',aliases:[...new Set([e.text,'Burma',...e.aliases])]};
     return e;
    });
    items.push({id:'country:constituent:england',text:'England',aliases:[]});
    strictCountryUniverses[q.u]={items};
   }
   u=strictCountryUniverses[q.u];
  }
  for(let i=0;i<q.a.length;i+=2){
   const e=u.items[q.a[i]];
   if(q.u==='country'&&q.n&&!q.t&&!countryDisplayMeetsClue(q.i,e.text))continue;
   // Preserve a recognisable answer after removing alias-only matches on this card.
   const score=q.i==='country_end_e_has_m'&&e.id==='country:MOZ'?Math.max(15,q.a[i+1]):
    q.i==='disney_films'&&['disney:vaiana','disney:encanto'].includes(e.id)?60:q.a[i+1];
   // Fitting names are stored as positions in the original universe entry.
   const original=universes[q.u].items[q.a[i]],names=[original.text,...original.aliases];
   pairs.push([e,score,q.t?.[i/2]?.map(k=>names[k])]);
  }
  if(q.i==='country_border_fra'&&!pairs.some(([e])=>e.id==='country:NLD')){
   // France and the Kingdom of the Netherlands also share a land border
   // on Saint-Martin/Sint Maarten. The question counts overseas territories.
   const netherlands=u.items.find(e=>e.id==='country:NLD');
   if(netherlands)pairs.push([netherlands,3]);
  }
  if(q.u==='country'&&q.n&&q.t){
   scope=scope.replace('Det er stavningen af det danske navn, der tæller.','').trim()+' Bogstavkravet gælder det navn, I skriver: danske navne tæller (fx Holland), engelske stavemåder gør ikke.';
  }else if(q.u==='country'&&q.n){
   scope=scope.replace('Det er stavningen af det danske navn, der tæller.','')
    .trim()+' Bogstavkravet gælder landets danske navn i facit; almindelige aliaser identificerer landet, men ændrer ikke dets bogstaver.';
  }
  if(q.th==='figurer'||q.th==='figurtræk')return characterCard(q,u,pairs,{scope,category:pack.categories[q.c]});
  const question=q.u==='country'&&q.n&&!q.t?q.q+' Brug landets danske standardnavn.':q.q;
  return finish({id:'sand:'+q.i,family:q.f,category:pack.categories[q.c],question,scope,name_based:!!q.n,needsReview:q.u==='disney'&&!!q.n,difficulty:LEVEL_BY_NUMBER[q.d]||'normal'},u,pairs);
 });
}
