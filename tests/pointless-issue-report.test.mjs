import test from 'node:test';
import assert from 'node:assert/strict';
import {makePointless,pointlessStartTurn,pointlessSubmit,pointlessPass,pointlessTick,pointlessAdvance,pointlessVoidRound} from '../dist/pointless.js';
import {pointlessIssueReport} from '../dist/pointless-issue-report.js';
import {pointlessView} from '../dist/pointless-view.js';
const q={id:'known-card',version:8,category:'Disney',scoring_mode:'simulation',scope:'Spillefilm',question:'Nævn en testfilm.',answers:[{id:'one',text:'Frost 2',aliases:['Frost II'],estimated_score:36,zero_reviewed:true}]};
function setup(){return Object.assign(makePointless({players:['First secret name','Second secret name','Third secret name'],questions:[q],pointlessRounds:1}),{pack:'birthday-pointless',dataRevision:'2026.12.19-test'});}
function round(s,idx,answer){assert(pointlessStartTurn(s,idx*10));assert(answer==null?pointlessPass(s,idx*10+1):pointlessSubmit(s,answer,idx*10+1));assert(pointlessTick(s,s.revealDeadline));assert(pointlessAdvance(s));}
test('report is only available after a round, and includes typed answers, outcomes, and no player names',()=>{
 const s=setup();
 assert.equal(pointlessIssueReport(s),'');
 assert(!pointlessView(s).includes('Kopiér fejlrapport'));
 round(s,0,'Frost II');assert.equal(pointlessIssueReport(s),'');round(s,1,'Ikke i facit');round(s,2,null);
 const before=JSON.stringify(s),report=pointlessIssueReport(s);
 assert.match(report,/Spørgsmål: Nævn en testfilm\./);
 assert.match(report,/Spørgsmåls-ID: known-card/);
 assert.match(report,/Pakke: birthday-pointless/);
 assert.match(report,/Datarevision: 2026\.12\.19-test/);
 assert.match(report,/Spørgsmålsversion: 8/);
 assert.match(report,/Facitaftryk: [0-9a-f]{8}/);
 assert.match(report,/Svar 1: "Frost II" → Frost 2 \(Godkendt, 36 point\)/);
 assert.match(report,/Svar 2: "Ikke i facit" \(Ikke godkendt, 100 point\)/);
 assert.match(report,/Svar 3: — \(Pas, 100 point\)/);
 assert(!report.includes('secret name'));
 assert.equal(JSON.stringify(s),before);
 assert.match(pointlessView(s),/Kopiér fejlrapport/);
 assert.match(pointlessView(s),/redaktionelle skøn, ikke målte procenter/);
 assert(pointlessVoidRound(s));assert.match(pointlessIssueReport(s),/Runden er annulleret\./);
 assert(pointlessAdvance(s));assert.equal(pointlessIssueReport(s),'');
});
test('report includes applicable question scope and the net score when an answer earned a bonus',()=>{
 const s=setup();s.questions[0]={...q,answers:[{...q.answers[0],estimated_score:0}]};
 round(s,0,'Frost 2');round(s,1,null);round(s,2,null);
 const report=pointlessIssueReport(s);
 assert.match(report,/Afgrænsning: Spillefilm/);
 assert.match(report,/Godkendt, 0 point − 50 bonus = -50 netto/);
});
