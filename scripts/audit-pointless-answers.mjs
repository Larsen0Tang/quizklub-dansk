// Answer audit for the Pointless sand bank: every name of every thing is typed into the
// real answer checker, on every playable card.
//  - right rejected: a listed answer's own name is not accepted as that answer
//  - wrong accepted: a name of something NOT on the list is accepted as a right answer
//  - typo accepted wrongly: a one-letter slip of a wrong thing is accepted as a right answer
// Exit code 1 when any of these happen. `--show` prints examples.
import fs from 'node:fs';
import {expandPointlessPack} from '../dist/pointless-bank.js';
import {reviewedQuestion} from '../dist/question-review.js';
import {resolvePointlessAnswer} from '../dist/pointless-match.js';

const FILES = process.argv.find(a => a.startsWith('--files='))?.slice(8).split(',') || ['pointless-sand', 'story-characters', 'dreamworks-characters', 'disney-characters'];
const cards = FILES.flatMap(f => expandPointlessPack(JSON.parse(fs.readFileSync(new URL(`../dist/data/${f}.json`, import.meta.url), 'utf8')))).map(reviewedQuestion).filter(q => !q.needsReview);
const show = process.argv.includes('--show'), fast = process.argv.includes('--fast');
const terms = a => [a.text, ...(a.aliases || [])].filter(Boolean);
const slip = t => t.length >= 6 ? t.slice(0, 3) + t.slice(4) : null; // drop the 4th letter
const problems = { rightRejected: [], wrongAccepted: [], typoWrong: [], ambiguousRight: [] };
let checks = 0;
for (const q of cards) {
  const valid = new Set(q.answers.map(a => a.id));
  for (const a of q.answers) for (const t of terms(a)) {
    checks++;
    const r = resolvePointlessAnswer(q, t);
    if (r.status === 'ambiguous') { if (!r.candidates.some(c => c.id === a.id)) problems.rightRejected.push([q.id, t, a.text, 'ambiguous without it']); else problems.ambiguousRight.push([q.id, t, r.candidates.map(c => c.text).join(' / ')]); }
    else if (r.status !== 'matched' || r.answer.id !== a.id) problems.rightRejected.push([q.id, t, a.text, r.status + ' ' + (r.answer?.text || r.canonical || '')]);
  }
  for (const o of q.others || []) for (const t of terms(o)) {
    checks++;
    const r = resolvePointlessAnswer(q, t);
    if (r.status === 'matched') problems.wrongAccepted.push([q.id, t, o.text, '→ ' + r.answer.text]);
    const s = fast ? null : slip(t); if (!s) continue;
    const rs = resolvePointlessAnswer(q, s);
    if (rs.status === 'matched' && valid.has(rs.answer.id)) problems.typoWrong.push([q.id, s + ' (slip of ' + t + ')', o.text, '→ ' + rs.answer.text]);
  }
}
console.log(`${cards.length} cards, ${checks} names typed.`);
for (const [k, list] of Object.entries(problems)) {
  console.log(`${k}: ${list.length}`);
  if (show) for (const p of list.slice(0, Number(process.env.SHOW || 40))) console.log('   ', p.join(' | '));
}
if (problems.rightRejected.length || problems.wrongAccepted.length || problems.typoWrong.length) process.exitCode = 1;
if (process.argv.includes('--ambiguous')) {
  const by = new Map();
  for (const [, t, c] of problems.ambiguousRight) { const k = t.toLowerCase() + ' → ' + c; by.set(k, (by.get(k) || 0) + 1); }
  for (const [k, n] of [...by].sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(4), k);
}
