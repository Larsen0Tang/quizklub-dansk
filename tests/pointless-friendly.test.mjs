import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pointlessDeck,pointlessScore,matchPointlessAnswer,makePointless,pointlessStartTurn,pointlessSubmit,pointlessTick,pointlessAdvance} from '../dist/pointless.js';
import {POINTLESS_ENTITIES} from '../dist/pointless-entities.js';
import {newSession,sessionSetup} from '../dist/celebration.js';
import {filterQuestions,questionAllowed} from '../dist/categories.js';
import {pointlessSetup,pointlessView} from '../dist/pointless-view.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'));
const manifest=read('dist/data/manifest.json'),bank=manifest.packs.find(p=>p.id==='pointless').files.flatMap(file=>read('dist/data/'+file)),report=read('scripts/pointless-friendly-import-report.json');
const added=bank.filter(q=>q.id.startsWith('pointless4:')),byId=id=>bank.find(q=>q.sourceId===id);
const rng=seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};

test('The new pack adds only distinct broad answer sets and keeps complete scoring provenance',()=>{
 assert.equal(report.source_questions,1000);assert.equal(added.length,555);assert.equal(bank.length,1058);
 assert.equal(report.below_12_source_answers+report.below_12_distinct_meanings+report.duplicate_answer_sets_or_source_ids+added.length,1000);
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);assert.equal(new Set(bank.map(q=>q.family)).size,bank.length);
 const ids=new Set(POINTLESS_ENTITIES.map(a=>a.id));assert.equal(ids.size,POINTLESS_ENTITIES.length);
 for(const q of added){assert(q.answer_set_complete&&q.scope&&q.source_ids.length&&q.source_version);assert(q.answers.length>=12);assert.equal(new Set(q.answers.map(a=>a.id)).size,q.answer_count);assert(q.answers.filter(a=>a.score===0).length<=Math.floor(q.answers.length/50));for(const a of q.answers){assert(ids.has(a.id));assert(a.source_entity_id&&a.popularity);assert.equal(pointlessScore(q,a).score,a.score);}}
 const pack=manifest.packs.find(p=>p.id==='pointless');assert.equal(pack.count,bank.length);assert.equal(pack.friendlyCount,bank.filter(q=>q.party_friendly).length);
});
test('Default games consistently use approachable questions and spread topics across the evening',()=>{
 for(let seed=0;seed<60;seed++){const deck=pointlessDeck(bank,{pointlessRounds:8},rng(seed));assert(deck.every(q=>q.party_friendly));assert.equal(new Set(deck.map(q=>q.category)).size,8);assert(!deck.some(q=>q.scoped_aliases||/nobel|stjerner|formel|verdensarv/i.test(q.category)));}
 for(const id of ['animal_group_birds','everyday_furniture_all','everyday_dessert_all','geo_flag_color_green'])assert(byId(id).party_friendly,id);
 assert(!byId('nobel_physics').party_friendly);assert(!byId('science_elements_max_5').party_friendly);
});
test('Global exclusions and exhausted friendly pools never silently add specialist questions',()=>{
 const off=['geography','music','disney','science'];const deck=pointlessDeck(filterQuestions(bank,off),{pointlessRounds:12},rng(8));assert(deck.every(q=>q.party_friendly&&questionAllowed(q,off)));
 const specialist=bank.filter(q=>q.category==='Nobelpriser');assert.throws(()=>pointlessDeck(specialist,{pointlessRounds:4}),/For alle/);assert.equal(pointlessDeck(specialist,{pointlessRounds:4,pointlessPool:'all'}).length,4);
 assert(questionAllowed(byId('everyday_boats_all'),['sport']));
});
test('Known synonyms are one meaning with one score, and another team cannot reuse them',()=>{
 for(const [qid,a,b,score] of [['everyday_chairs_all','barnestol','høj stol',80],['animal_group_fish','havørred','laksørred',56]]){const q=byId(qid),one=matchPointlessAnswer(q,a),two=matchPointlessAnswer(q,b);assert(one.matchedId);assert.equal(one.matchedId,two.matchedId);assert.equal(one.score,score);assert.equal(two.score,score);
 const s=makePointless({players:['A','B'],questions:[q],pointlessRounds:1});pointlessStartTurn(s,0);pointlessSubmit(s,a,1);pointlessTick(s,s.revealDeadline);pointlessAdvance(s);pointlessStartTurn(s,10000);assert(!pointlessSubmit(s,b,10001));assert.match(s.error,/allerede brugt/);}
});
test('Question-local Danish spelling rules cannot be bypassed by global aliases',()=>{
 const q=byId('science_elements_max_5');assert(q.scoped_aliases);assert(matchPointlessAnswer(q,'brint').matchedId);assert.equal(matchPointlessAnswer(q,'Hydrogen').matchedId,null);assert.equal(matchPointlessAnswer(q,'H').matchedId,null);
 const birds=byId('animal_group_birds');assert.equal(matchPointlessAnswer(birds,'solsotr').matchedId,matchPointlessAnswer(birds,'solsort').matchedId);
});
test('Ambiguous titles still require clarification, including candidates outside the chosen answer set',()=>{
 const q=added.find(q=>q.answers.filter(a=>[a.text,...a.aliases].some(t=>t.toLowerCase()==='rockstar')).length>1);assert(q);const a=matchPointlessAnswer(q,'Rockstar');assert.equal(a.status,'ambiguous');assert(a.candidates.length>=2);assert.equal(a.matchedId,null);
});
test('Replay and restore retain the selected question collection, players and timers',()=>{
 for(const pointlessPool of ['friendly','all']){const setup={game:'pointless',players:['A','B'],bindings:[],pack:'pointless',pointlessRounds:4,questionSeconds:30,pointlessPool};const deck=pointlessDeck(bank,setup,rng(42));let s=newSession(setup,deck,0);s=JSON.parse(JSON.stringify(s));const again=sessionSetup(s);assert.equal(again.pointlessPool,pointlessPool);assert.equal(again.questionSeconds,30);assert.deepEqual(again.players,['A','B']);const next=pointlessDeck(bank,again,rng(4));assert.equal(next.length,4);if(pointlessPool==='friendly')assert(next.every(q=>q.party_friendly));}
});
test('Setup makes the friendly default explicit without exposing answers, and shows source scope during play',()=>{
 const html=pointlessSetup({count:2,names:['A','B'],form:{pointlessRounds:6,pointlessPool:'friendly'}});assert.match(html,/value="friendly" selected/);assert.match(html,/Hele banken/);assert.match(html,/Alle kan byde ind/);
 const q=byId('everyday_chairs_all'),s=makePointless({players:['A','B'],questions:[q]});assert.match(pointlessView(s),/DanNet/);assert.match(pointlessView(s),/synonymer tæller som ét svar/);assert(!pointlessView(s).includes('barnestol'));
});
