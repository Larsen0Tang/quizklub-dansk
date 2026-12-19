import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {expandPointlessPack} from '../dist/pointless-bank.js';
import {reviewedQuestion,QUESTION_REVIEW} from '../dist/question-review.js';

const read=async file=>JSON.parse(await fs.readFile(new URL('../dist/data/'+file,import.meta.url),'utf8'));
const manifest=await read('manifest.json');
const seen=new Set(),reviewed=new Set(),seenFiles=new Set();
let total=0,playable=0;
for(const pack of manifest.packs){
 const files=pack.files||[pack.file];
 // A combined pack (e.g. pointless-animation) only reuses files of earlier packs: check it, but count its cards once.
 const combined=files.every(file=>seenFiles.has(file));files.forEach(file=>seenFiles.add(file));
 const bank=(await Promise.all(files.map(read))).flatMap(expandPointlessPack);
 let enabled=0;
 for(const raw of bank){
  const q=reviewedQuestion(raw);
  assert(q.id&&(combined||!seen.has(q.id)),pack.id+' duplicate ID: '+q.id);
  seen.add(q.id);
  if(q!==raw)reviewed.add(q.id);
  assert(typeof q.question==='string'&&q.question.trim(),q.id);
  if(Array.isArray(q.options)){
   const alternatives=q.options.map(text=>String(text).trim().normalize('NFC'));
   assert(alternatives.length===4&&alternatives.every(Boolean)&&new Set(alternatives).size===4,q.id+' invalid alternatives');
   if(q.kind==='personal')assert.equal(q.answer,null,q.id);
   else assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id+' invalid answer');
  }else{
   assert(q.answer_set_complete&&q.answers?.length>=5,q.id+' missing answers');
   assert.equal(new Set(q.answers.map(a=>a.id)).size,q.answers.length,q.id+' duplicate answer IDs');
   for(const a of q.answers)assert(typeof a.text==='string'&&a.text.trim()&&Number.isInteger(a.score)&&a.score>=0&&a.score<100,q.id+' invalid score');
  }
  if(!q.needsReview)enabled++;
 }
 assert.equal(bank.length,pack.count,pack.id);
 assert.equal(enabled,pack.defaultCount,pack.id);
 if(pack.reviewCount!=null)assert.equal(pack.reviewCount,bank.length-enabled,pack.id);
 if(!combined){total+=bank.length;playable+=enabled;}
 console.log(`${pack.id}: ${bank.length} checked structurally, ${enabled} playable${combined?" (combined pack, counted once)":""}`);
}
assert.equal(reviewed.size,Object.keys(QUESTION_REVIEW).length,'Some corrections failed to match an original card');
assert.equal(total,manifest.total);
assert.equal(playable,manifest.defaultTotal);
console.log(`${total} distinct cards, ${playable} playable; structure/keys only, not a full factual audit.`);
