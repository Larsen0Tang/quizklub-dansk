// Player-supplied report, never sent or persisted by the game.
export function pointlessIssueReport(s){
 if(s?.game!=='pointless'||s.phase!=='pointless-results'||!s.result)return '';
 const q=s.questions?.[s.qIndex],result=s.result;
 if(!q||result.questionId&&result.questionId!==q.id)return '';
 const flat=value=>String(value??'').replace(/\s+/gu,' ').trim();
 const lines=['Fejlrapport · Pointless',`Spørgsmål: ${flat(q.question)}`,`Spørgsmåls-ID: ${flat(q.id)||'ukendt'}`];
 if(s.pack)lines.push(`Pakke: ${flat(s.pack)}`);
 if(flat(q.scope))lines.push(`Afgrænsning: ${flat(q.scope)}`);
 const revision=q.dataRevision??q.data_revision??s.dataRevision??s.settings?.dataRevision;
 if(revision!=null&&flat(revision))lines.push(`Datarevision: ${flat(revision)}`);
 if(q.version!=null&&flat(q.version))lines.push(`Spørgsmålsversion: ${flat(q.version)}`);
 // Low-cost content reference (not a security check): changes when the facit changes.
 const basis=JSON.stringify([q.question,q.scope,q.answers.map(a=>[a.text,a.aliases,a.aliases_da,a.aliases_en,a.estimated_score??a.score])]);
 let fingerprint=2166136261;
 for(let i=0;i<basis.length;i++)fingerprint=Math.imul(fingerprint^basis.charCodeAt(i),16777619);
 lines.push(`Facitaftryk: ${(fingerprint>>>0).toString(16).padStart(8,'0')}`);
 if(result.voided)lines.push('Runden er annulleret.');
 const order=result.order||Object.keys(result.answers||{});
 for(const [i,slot] of order.entries()){
  const a=result.answers?.[slot];if(!a)continue;
  const verdict=a.status==='pass'?'Pas':a.status==='timeout'?'Tiden løb ud':a.matchedId?'Godkendt':'Ikke godkendt';
  const typed=flat(a.text);
  const mapped=a.matchedId&&flat(a.canonical)&&flat(a.canonical)!==typed?` → ${flat(a.canonical)}`:'';
  const bonus=Number.isFinite(a.bonus)&&a.bonus>0?a.bonus:0;
  const points=Number.isFinite(a.score)?(bonus?`, ${a.score} point − ${bonus} bonus = ${a.score-bonus} netto`:`, ${a.score} point`):'';
  lines.push(`Svar ${i+1}: ${typed?JSON.stringify(typed):'—'}${mapped} (${verdict}${points})`);
 }
 return lines.join('\n');
}
