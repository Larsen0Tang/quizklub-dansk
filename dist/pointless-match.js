import {birthdayFilms} from './birthday-film-index.js';
// Answer recognition for Pointless. Every question carries its full answer list
// plus the rest of its universe (`others`), so a real-but-wrong answer such as
// a whale for "Nævn en fisk" is recognised as wrong instead of being bent into
// the nearest valid spelling.
function literalKey(value){return String(value??'').normalize('NFKC').toLocaleLowerCase('da').replace(/♀/g,' hun ').replace(/♂/g,' han ').replace(/[’'`]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');}
const article=/^(en|et|the|an|a)\s+(?=\S)/;
function folded(key){return key.replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFKD').replace(/\p{M}/gu,'').replace(article,'');}
export function normalizePointlessAnswer(value){return folded(literalKey(value));}
function keys(value){
 const text=literalKey(value);
 return [...new Set([text, text.replace(/ø/g,'o').replace(/å/g,'a'), text.replace(/ø/g,'o'), text.replace(/å/g,'a')].flatMap(t=>{const key=folded(t);return [key,key.replace(/ /g,'')];}).filter(Boolean))];
}
const terms=a=>[a.text,...(a.aliases||[]),...(a.aliases_en||[]),...(a.aliases_da||[])].filter(Boolean);
function indexOf(entries,keyFor=keys){
 const index=new Map();
 for(const a of entries)for(const t of terms(a))for(const k of keyFor(t)){if(!index.has(k))index.set(k,new Map());index.get(k).set(a.id,a);}
 return index;
}
const literalKeys=t=>[literalKey(t)].filter(Boolean);
const cache=new WeakMap();
const filmQuestion=q=>q.catalogUniverse==='film'||(/^sand:(?:pixar|disney)_/.test(q.id||'')&&q.answers.every(a=>/^(?:pixar|disney):/.test(a.id||'')));
function resolver(q){
 if(cache.has(q))return cache.get(q);
 const base=[...q.answers,...(q.others||[])];
 const listed=indexOf(base,literalKeys);
 // Reuse reviewed bilingual catalog aliases in both entertainment banks. Match
 // only an exact, unique identity; an out-of-scope catalog film remains wrong.
 const external=filmQuestion(q)?birthdayFilms.flatMap((film,i)=>{
  const title=lookup(listed,literalKeys(film.text));
  // An exact canonical title dominates a less specific catalog alias.
  const canonical=[...title.values()].filter(a=>literalKey(a.text)===literalKey(film.text));
  const links=canonical.length===1?new Map([[canonical[0].id,canonical[0]]]):lookup(listed,terms(film).flatMap(literalKeys));
  if(links.size>1)return [];
  const linked=[...links.values()][0];
  return [{...film,id:linked?.id||'birthday-other:'+i,text:linked?.text||film.text,aliases:terms(film)}];
 }):[];
 const entries=[...base,...external];
 const result={literal:indexOf(entries,literalKeys),all:indexOf(entries),byId:new Map(q.answers.map(a=>[a.id,a]))};
 cache.set(q,result);return result;
}
function lookup(index,variants){const found=new Map();for(const k of variants)for(const [id,a] of index.get(k)||[])found.set(id,a);return found;}
function distance(a,b,limit){if(Math.abs(a.length-b.length)>limit)return limit+1;let prev=Array.from({length:b.length+1},(_,i)=>i),older=null;for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++){row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0));if(older&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);}older=prev;prev=row;}return prev[b.length];}
/** How many typing mistakes we forgive for an answer of this length. */
export function spellingAllowance(length){return Number(length>=5);}
const numericTokens=t=>[...(t.match(/\d+/g)||[]), t.match(/ (i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/)?.[1]||''].join(',');
const hasNumericTokens=t=>numericTokens(t)!=='';
const units='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function under100(n){return n<20?units[n]:tens[Math.floor(n/10)]+(n%10?' '+units[n%10]:'');}
function numberWords(n,withAnd){
 if(n<100)return under100(n);
 if(n<1000)return units[Math.floor(n/100)]+' hundred'+(n%100?(withAnd?' and ':' ')+under100(n%100):'');
 return units[Math.floor(n/1000)]+' thousand'+(n%1000?(withAnd&&n%1000<100?' and ':' ')+numberWords(n%1000,withAnd):'');
}
let englishIntegers;
function englishInteger(raw){
 // Exact English integer wording only; never strip signs or punctuation
 // from an expression or fuzzy-match one number's name to another.
 if(!/^[a-z]+(?:[ -][a-z]+)*$/i.test(raw))return;
 if(!englishIntegers){
  englishIntegers=new Map();
  for(let n=0;n<=5000;n++)for(const words of [numberWords(n,true),numberWords(n,false)])englishIntegers.set(words,n);
 }
 return englishIntegers.get(raw.toLowerCase().replace(/-/g,' '));
}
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
 const numberWordsCard=/^(?:sand:)?numword_/.test(q.id||'');
 const numberIdentity=numericCard||numberWordsCard;
 const exactOnly = numberIdentity || (q.answers.length>0&&q.answers.every(a=>a.id?.startsWith('letter:')));
 let answerText=text;
 if(numberIdentity && /[0-9]/.test(raw)){
  // Do not turn a decimal, fraction, negative number or list of digits into a
  // different positive integer by deleting punctuation. Permit Danish grouping.
  if(!/^\+?(?:[0-9]+|[1-9][0-9]{0,2}(?:\.[0-9]{3})+|[1-9][0-9]{0,2}(?: [0-9]{3})+)$/.test(raw))return {status:'unknown',candidates:[]};
  answerText=raw.replace(/[+. ]/g,'').replace(/^0+(?=[0-9])/,'');
 }
 else if(numberIdentity){
  if(!/^\p{L}+(?:[ -]\p{L}+)*$/u.test(raw))return {status:'unknown',candidates:[]};
  const n=numericCard?englishInteger(raw):undefined;
  if(n!==undefined)answerText=String(n);
 }
 const variants=keys(answerText),r=resolver(q);if(!variants.length)return {status:'unknown',candidates:[]};
 // Preserve Danish letters and word boundaries whenever the user typed a
 // known spelling. Only fall back to ASCII/transliterated forms afterwards.
 const literal=lookup(r.literal,literalKeys(answerText));if(literal.size)return decide(r,literal,'alias');
 if(exactOnly){
  // Danish æ/ø/å are individual letters, not aliases for a/e/o, and tokens
  // like "the a" or "æe" must not act as the typed letter.
  if(q.answers[0]?.id?.startsWith('letter:')){
   // Explicit ASCII keyboard equivalents, not arbitrary article dropping.
   const alternate=new Map([['ae','æ'],['oe','ø'],['aa','å']]).get(raw.toLocaleLowerCase('da'));
   const letters=alternate?lookup(r.literal,[alternate]):new Map();
   return letters.size?decide(r,letters,'alias'):{status:'unknown',candidates:[]};
  }
  const exact=lookup(r.all,variants);return exact.size?decide(r,exact,'alias'):{status:'unknown',candidates:[]};
 }
 const exact=lookup(r.all,variants);if(exact.size)return decide(r,exact,'alias');
 if(/\b(ikke|eller|not|or)\b/i.test(normalizePointlessAnswer(text)))return {status:'unknown',candidates:[]};
 let best=Infinity;const close=new Map(),isFilm=filmQuestion(q);
 for(const key of hasNumericTokens(literalKey(answerText))?[normalizePointlessAnswer(answerText)]:variants){
  const shortFilm=isFilm&&key.length===4;
  const limit=shortFilm?1:spellingAllowance(key.length);if(!limit)continue;
  for(const [term,entries] of r.all){if(Math.abs(term.length-key.length)>limit||term.length<4||(shortFilm&&term.length!==4))continue;
   // Arabic digits and standalone Roman sequel markers are identifiers, not
   // spelling mistakes. An explicit catalogue alias can still equate II/2.
   if(numericTokens(term)!==numericTokens(key))continue;
   const d=distance(key,term,limit);if(d>limit||d>best)continue;if(d<best){best=d;close.clear();}for(const [id,a] of entries)close.set(id,a);
  }
 }
 if(!close.size)return {status:'unknown',candidates:[]};
 return decide(r,close,'spelling');
}
export function pointlessReviewCandidates(q,text){const search=normalizePointlessAnswer(text);if(search.length<3)return [];return q.answers.filter(a=>terms(a).some(t=>normalizePointlessAnswer(t).includes(search))).slice(0,12).map(candidate);}
