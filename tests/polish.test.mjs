import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,submit,advance,tick,pause,resume} from '../dist/engine.js';
import {avatarMood} from '../dist/highlights.js';
import {nightHighlights} from '../dist/celebration.js';
import {classicGameView,momentView} from '../dist/classic-view.js';
const questions=Array.from({length:20},(_,i)=>({id:'q'+i,question:'Hvilket svar?',options:['Et','To','Tre','Fire'],answer:0,percent:90,difficulty:i+1}));
const make=(game='logic',extra={})=>makeGame({game,players:['Anna','Bo'],questions,clock:0,...extra});
test('Streaks appear only after a complete reveal, count once and survive a saved game',()=>{
 let s=make();submit(s,0,0,1);assert.equal(s.highlights,undefined);assert.equal(avatarMood(s,0),'ready');assert.equal(momentView(s),'');submit(s,1,0,2);assert.equal(s.highlights.players[0].streak,1);tick(s,10);assert.equal(s.highlights.rounds,1);
 advance(s,10);submit(s,0,0,11);submit(s,1,1,12);assert.equal(s.highlights.players[0].best,2);assert.equal(s.highlights.players[1].streak,0);
 pause(s,15);s=JSON.parse(JSON.stringify(s));resume(s,100);advance(s,100);submit(s,0,0,101);submit(s,1,0,102);assert.equal(s.highlights.players[0].best,3);assert.equal(s.highlights.players[1].best,1);assert.match(momentView(s),/3 rigtige i træk/);assert.equal(s.players[0].score,600);
});
test('A tied team vote gives no highlight or streak until the revote resolves',()=>{
 const s=make('million',{mode:'collaborative'});submit(s,0,0,1);submit(s,1,1,2);assert.equal(s.phase,'tie');assert.equal(s.highlights,undefined);advance(s,3);submit(s,0,0,4);submit(s,1,0,5);assert.equal(s.highlights.rounds,1);assert.equal(s.highlights.clean,1);assert.equal(s.teamScore,500);
});
test('Timeouts break streaks, and eliminated players do not acquire phantom attempts',()=>{
 const s=make('million',{questionSeconds:10});submit(s,0,0,1);tick(s,10000);assert.equal(s.highlights.players[1].attempts,1);assert.equal(s.highlights.players[1].correct,0);advance(s,11000);submit(s,0,0,11001);assert.equal(s.highlights.players[1].attempts,1);assert.equal(s.highlights.players[0].best,2);
});
test('Friendship highlights count guesses, never the subject’s secret choice',()=>{
 const s=make('guru',{questionSeconds:10});submit(s,0,3,1);assert.equal(s.highlights,undefined);assert.equal(avatarMood(s,0),'ready');assert.equal(avatarMood({...s,secret:1},0),'ready');submit(s,1,3,2);assert.equal(s.highlights.players[0].attempts,0);assert.equal(s.highlights.players[1].correct,1);advance(s,3);tick(s,10003);assert.equal(s.highlights.rounds,1);
});
test('Potato pass, wrong answer, and timeout each record the actual holder once',()=>{
 const s=make('potato',{questionSeconds:10,fuse:60});advance(s,0);submit(s,0,0,1);assert.equal(s.holder,1);assert.equal(s.highlights.players[0].correct,1);submit(s,1,1,2);tick(s,10002);assert.equal(s.highlights.players[1].attempts,2);assert.equal(s.highlights.rounds,3);assert.equal(s.passes,1);
});
test('Player emotions do not reveal answer correctness or an active cheating event',()=>{
 const s=make();submit(s,0,0,1);assert.equal(avatarMood(s,0),avatarMood({...s,answers:{0:3}},0));
 const host={...s,game:'quizmaster',objections:[],phase:'answer'};assert.equal(avatarMood(host,0),avatarMood({...host,event:{kind:'swap',startedAt:1},objectionValid:true},0));
 assert.equal(avatarMood({...s,game:'heroes',phase:'combat-result',result:{correctPlayers:[0],taken:4}},0),'win');
 assert.equal(avatarMood({...s,game:'heroes',phase:'combat-result',result:{correctPlayers:[0],taken:4}},1),'oops');
});
test('Highlights escape player names and report real cooperative contributions',()=>{
 const s=make('logic',{players:['<script>x</script>','Bo'],mode:'collaborative'});submit(s,0,0,1);submit(s,1,0,2);const html=nightHighlights(s);assert.match(html,/2 rigtige/);assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.equal(s.teamScore,100);
});
test('All four classic presentations render their real progress, including paused and reveal states',()=>{
 for(const id of ['million','logic','potato','guru']){const s=make(id);s.inputMode='hardware';s.bindings=['buzz:0','buzz:1'];const view=()=>classicGameView(s,{name:id,q:questions[0],questionTimer:'',result:'',players:'',answers:()=>'',aside:'',keys:[],clickPlayer:0,finish:false,connected:true});assert.ok(!view().includes('undefined'));assert.match(view(),/round-rail/);if(id==='potato')advance(s,0);submit(s,0,0,1);submit(s,1,0,2);assert.ok(!view().includes('undefined'));pause(s,3);assert.match(view(),/En velfortjent pause/);}
});
