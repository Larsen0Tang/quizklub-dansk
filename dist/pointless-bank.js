// The sand-pit Pointless pack is stored compactly: every answer universe (all
// countries, all animals …) once, and each question as answer/score pairs.
// This expands it into ordinary question objects. `others` is the rest of the
// universe, so a real-but-wrong answer is recognised as wrong; it is built
// lazily, because 9500 questions × whole universes would be a lot of memory.
export const POINTLESS_LEVELS = [
 {id:'let',name:'Let',note:'Brede emner, alle kan være med (også børn fra 7 år)'},
 {id:'normal',name:'Normal',note:'De fleste kan svare, men det kræver lidt viden'},
 {id:'svaer',name:'Svær',note:'Kræver kendskab til et bestemt emne'},
 {id:'ekspert',name:'Ekspert',note:'Meget specifik viden'}
];
const LEVEL_BY_NUMBER = {1:'let',2:'normal',3:'svaer',4:'ekspert'};

function lazyOthers(q, items, ids){
 let cache=null;
 Object.defineProperty(q,'others',{enumerable:true,configurable:true,get(){return cache||=items.filter(e=>!ids.has(e.id));},set(v){cache=v;}});
 return q;
}

export function expandPointlessPack(pack){
 if(Array.isArray(pack))return pack;
 const universes={};
 for(const [key,items] of Object.entries(pack?.universes||{})){const list=items.map(e=>({id:e.id,text:e.text,aliases:e.aliases||[]}));universes[key]={items:list,byId:new Map(list.map(e=>[e.id,e]))};}
 const finish=(base,u,pairs)=>{
  const answers=pairs.map(([e,score])=>({id:e.id,text:e.text,aliases:e.aliases,score,estimated_score:score,zero_reviewed:true})).sort((a,b)=>a.text.localeCompare(b.text,'da',{numeric:true}));
  return lazyOthers({...base,answer_count:answers.length,answer_set_complete:true,party_friendly:true,scoring_mode:'simulation',answers},u.items,new Set(answers.map(a=>a.id)));
 };
 if(pack?.format==='pointless-sand-2')return pack.questions.map(q=>{const u=universes[q.universe];return finish({id:q.id,family:q.family,category:q.category,question:q.question,scope:q.scope,name_based:q.name_based},u,q.answers.map(([id,s])=>[u.byId.get(id),s]));});
 if(pack?.format!=='pointless-sand-3')throw new Error('Ukendt Pointless-format.');
 return pack.questions.map(q=>{
  const u=universes[q.u],pairs=[];
  for(let i=0;i<q.a.length;i+=2)pairs.push([u.items[q.a[i]],q.a[i+1]]);
  return finish({id:'sand:'+q.i,family:q.f,category:pack.categories[q.c],question:q.q,scope:pack.scopes[q.s],name_based:!!q.n,difficulty:LEVEL_BY_NUMBER[q.d]||'normal'},u,pairs);
 });
}
