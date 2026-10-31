import {POINTLESS_ENTITIES} from './pointless-entities.js';
export function normalizePointlessAnswer(value){return String(value??'').normalize('NFKC').toLocaleLowerCase('da').replace(/♀/g,' hun ').replace(/♂/g,' han ').replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^(en|et|the|an|a)\s+(?=\S)/,'').replace(/\s+/g,' ');}
function keys(value){const text=String(value??'').toLocaleLowerCase('da');return [...new Set(['oe','o'].flatMap(o=>['aa','a'].flatMap(a=>{const key=normalizePointlessAnswer(text.replace(/ø/g,o).replace(/å/g,a));return [key,key.replace(/ /g,'')];})).filter(Boolean))];}
const terms=a=>[a.text,...(a.aliases||[]),...(a.aliases_en||[]),...(a.aliases_da||[])].filter(Boolean);
function indexOf(answers){const index=new Map();for(const a of answers)for(const t of terms(a))for(const k of keys(t)){if(!index.has(k))index.set(k,new Map());index.get(k).set(a.id,a);}return index;}
const cache=new WeakMap(),universeCache=new Map();
function resolver(q){if(cache.has(q))return cache.get(q);const prefixes=[...new Set(q.answers.map(a=>a.id.split(':')[0]))].sort(),group=prefixes.join('|');if(!universeCache.has(group))universeCache.set(group,indexOf(POINTLESS_ENTITIES.filter(a=>prefixes.includes(a.id.split(':')[0]))));const result={local:indexOf(q.answers),global:universeCache.get(group),byId:new Map(q.answers.map(a=>[a.id,a]))};cache.set(q,result);return result;}
function lookup(index,variants){const found=new Map();for(const k of variants)for(const [id,a] of index.get(k)||[])found.set(id,a);return found;}
function distance(a,b,limit){if(Math.abs(a.length-b.length)>limit)return limit+1;let prev=Array.from({length:b.length+1},(_,i)=>i),older=null;for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++){row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0));if(older&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);}older=prev;prev=row;}return prev[b.length];}
const candidate=a=>({id:a.id,text:a.text});
export function resolvePointlessAnswer(q,text){
 const variants=keys(text),r=resolver(q);if(!variants.length)return {status:'unknown',candidates:[]};
 // Resolve identity across the full source universe before checking membership.
 // Gambia must not be silently changed to Zambia to fit a forest question.
 const global=lookup(r.global,variants),local=lookup(r.local,variants);for(const [id,a] of local)global.set(id,a);
 for(const key of variants)for(const id of q.global_ambiguities?.[key]||[])if(!global.has(id))global.set(id,{id,text:POINTLESS_ENTITIES.find(a=>a.id===id)?.text||id});
 if(global.size===1){const [id,a]=[...global][0];return r.byId.has(id)&&(!q.scoped_aliases||local.has(id))?{status:'matched',answer:r.byId.get(id),matchMethod:'alias'}:{status:'incorrect',entityId:id,canonical:a.text};}
 if(global.size>1)return {status:'ambiguous',candidates:[...global.values()].map(candidate)};
 if(/\b(ikke|eller|not|or)\b/i.test(normalizePointlessAnswer(text)))return {status:'unknown',candidates:[]};
 const close=new Map();
 for(const key of variants){if(key.length<5)continue;const limit=key.length>=9?2:1;
  for(const index of [r.global,r.local])for(const [term,answers] of index){if(Math.abs(term.length-key.length)>limit)continue;
   if((term.match(/\d+/g)||[]).join()!==(key.match(/\d+/g)||[]).join())continue;
   const d=distance(key,term,limit);if(d>limit)continue;for(const [id,a] of answers){const prior=close.get(id);if(!prior||d<prior.distance)close.set(id,{...candidate(a),distance:d});}
  }
 }
 const sorted=[...close.values()].sort((a,b)=>a.distance-b.distance||a.text.localeCompare(b.text,'da'));if(!sorted.length)return {status:'unknown',candidates:[]};
 const best=sorted[0],unique=sorted.filter(a=>a.distance===best.distance).length===1;
 const localClose=!q.scoped_aliases||[...r.local].some(([term,answers])=>answers.has(best.id)&&variants.some(key=>key.length>=5&&distance(key,term,key.length>=9?2:1)===best.distance));
 if(unique&&r.byId.has(best.id)&&localClose)return {status:'matched',answer:r.byId.get(best.id),matchMethod:'spelling'};
 return {status:'ambiguous',candidates:sorted.filter(a=>a.distance===best.distance).slice(0,8).map(candidate)};
}
export function pointlessReviewCandidates(q,text){const search=normalizePointlessAnswer(text);if(search.length<3)return [];return q.answers.filter(a=>terms(a).some(t=>normalizePointlessAnswer(t).includes(search))).slice(0,12).map(candidate);}
