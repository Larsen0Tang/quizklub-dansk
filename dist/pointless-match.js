import {birthdayFilms} from './birthday-film-index.js';
// Answer recognition for Pointless. Every question carries its full answer list
// plus the rest of its universe (`others`), so a real-but-wrong answer such as
// a whale for "Nævn en fisk" is recognised as wrong instead of being bent into
// the nearest valid spelling.
export function normalizePointlessAnswer(value){return String(value??'').normalize('NFKC').toLocaleLowerCase('da').replace(/♀/g,' hun ').replace(/♂/g,' han ').replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^(en|et|the|an|a)\s+(?=\S)/,'').replace(/\s+/g,' ');}
function keys(value){const text=String(value??'').toLocaleLowerCase('da');return [...new Set(['oe','o'].flatMap(o=>['aa','a'].flatMap(a=>{const key=normalizePointlessAnswer(text.replace(/ø/g,o).replace(/å/g,a));return [key,key.replace(/ /g,'')];})).filter(Boolean))];}
const terms=a=>[a.text,...(a.aliases||[]),...(a.aliases_en||[]),...(a.aliases_da||[])].filter(Boolean);
function indexOf(entries){const index=new Map();for(const a of entries)for(const t of terms(a))for(const k of keys(t)){if(!index.has(k))index.set(k,new Map());index.get(k).set(a.id,a);}return index;}
const cache=new WeakMap();
function resolver(q){if(cache.has(q))return cache.get(q);const valid=new Set(q.answers.map(a=>a.text));const external=q.catalogUniverse==='film'?birthdayFilms.filter(a=>!valid.has(a.text)).map((a,i)=>({...a,id:'birthday-other:'+i})):[];const result={all:indexOf([...q.answers,...(q.others||[]),...external]),byId:new Map(q.answers.map(a=>[a.id,a]))};cache.set(q,result);return result;}
function lookup(index,variants){const found=new Map();for(const k of variants)for(const [id,a] of index.get(k)||[])found.set(id,a);return found;}
function distance(a,b,limit){if(Math.abs(a.length-b.length)>limit)return limit+1;let prev=Array.from({length:b.length+1},(_,i)=>i),older=null;for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++){row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0));if(older&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);}older=prev;prev=row;}return prev[b.length];}
/** How many typing mistakes we forgive for an answer of this length. */
export function spellingAllowance(length){return length<4?0:length<6?1:length<10?2:3;}
const candidate=a=>({id:a.id,text:a.text});
// One identity → valid or wrong. Several → only ask when at least one is valid.
function decide(r,found,matchMethod){
 const list=[...found.values()],valid=list.filter(a=>r.byId.has(a.id));
 if(list.length===1)return valid.length?{status:'matched',answer:r.byId.get(list[0].id),matchMethod}:{status:'incorrect',entityId:list[0].id,canonical:list[0].text,matchMethod};
 if(!valid.length)return {status:'incorrect',entityId:list[0].id,canonical:list[0].text,matchMethod};
 if(valid.length===1&&matchMethod==='spelling'){const other=list.find(a=>!r.byId.has(a.id));if(!other)return {status:'matched',answer:r.byId.get(valid[0].id),matchMethod};}
 return {status:'ambiguous',candidates:list.slice(0,8).map(candidate)};
}
export function resolvePointlessAnswer(q,text){
 const raw=String(text??'').normalize('NFKC').trim();
 const numericCard = typeof q.id==='string' && /^(?:sand:)?number_/.test(q.id);
 let answerText=text;
 if(numericCard && /[0-9]/.test(raw)){
  // Do not turn a decimal, fraction, negative number or list of digits into a
  // different positive integer by deleting punctuation. Permit Danish grouping.
  if(!/^\+?(?:[0-9]+|[1-9][0-9]{0,2}(?:\.[0-9]{3})+|[1-9][0-9]{0,2}(?: [0-9]{3})+)$/.test(raw))return {status:'unknown',candidates:[]};
  const clean=raw.replace(/[+. ]/g,'').replace(/^0+(?=[0-9])/,'');
  answerText=clean;
 }
 const variants=keys(answerText),r=resolver(q);if(!variants.length)return {status:'unknown',candidates:[]};
 const exact=lookup(r.all,variants);if(exact.size)return decide(r,exact,'alias');
 if(/\b(ikke|eller|not|or)\b/i.test(normalizePointlessAnswer(text)))return {status:'unknown',candidates:[]};
 let best=Infinity;const close=new Map();
 for(const key of variants){const shortFilm=q.catalogUniverse==='film'&&key.length===4;const limit=(q.catalogUniverse==='film'||q.factKey)?Number(shortFilm||key.length>=5):spellingAllowance(key.length);if(!limit)continue;
  for(const [term,entries] of r.all){if(Math.abs(term.length-key.length)>limit||term.length<3||(shortFilm&&term.length!==4))continue;
   // Numbers must agree: Toy Story 2 is not Toy Story 3.
   if((term.match(/\d+/g)||[]).join()!==(key.match(/\d+/g)||[]).join())continue;
   const d=distance(key,term,limit);if(d>limit||d>best)continue;if(d<best){best=d;close.clear();}for(const [id,a] of entries)close.set(id,a);
  }
 }
 if(!close.size)return {status:'unknown',candidates:[]};
 return decide(r,close,'spelling');
}
export function pointlessReviewCandidates(q,text){const search=normalizePointlessAnswer(text);if(search.length<3)return [];return q.answers.filter(a=>terms(a).some(t=>normalizePointlessAnswer(t).includes(search))).slice(0,12).map(candidate);}
