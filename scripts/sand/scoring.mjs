// Point model shared by every Pointless pack.
//   points = our estimate of how many of 100 Danish players would give the answer.
// Two sources are combined: an editorial familiarity level (1–10) and, where it says something,
// how often the word is used in Danish (popularity.json, from a word-frequency list).
// Statistics order the answers inside and between levels.
import fs from 'node:fs';
const file = new URL('./popularity.json', import.meta.url);
export const POPULARITY = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};

export const hashUnit = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return ((h >>> 0) % 10007) / 10006; };

// How far statistics may move an answer from its editorial level.
const PULL = 1.35;
/** Continuous familiarity per answer for one universe: Map id → tier (0.5–11). */
export function familiarity(items, stats = {}, pull = PULL) {
  const live = items.filter(e => !e.decoy), known = live.filter(e => stats[e.id] > 0);
  const out = new Map(live.map(e => [e.id, e.tier ?? 3]));
  if (known.length >= 5) {
    // Same shape as the editorial levels, but ordered by statistics: the n-th most
    // read answer is compared with the n-th highest level.
    const levels = known.map(e => e.tier ?? 3).sort((a, b) => b - a);
    const order = [...known].sort((a, b) => stats[b.id] - stats[a.id]);
    // Average the levels around each rank so neighbours do not share one value.
    const w = Math.max(1, Math.round(known.length / 14));
    order.forEach((e, i) => {
      let sum = 0, n = 0;
      for (let j = Math.max(0, i - w); j <= Math.min(levels.length - 1, i + w); j++) { sum += levels[j]; n++; }
      const target = sum / n, tier = e.tier ?? 3;
      out.set(e.id, tier + Math.max(-pull, Math.min(pull, (target - tier) * 0.6)));
    });
  }
  // The hand lists are written most-known first; a light nudge for what statistics cannot separate.
  for (const e of live) out.set(e.id, out.get(e.id) + (hashUnit(String(e.id)) - 0.5) * 0.12);
  return out;
}

/** Turn raw estimates into whole points where answers rarely share a number.
 *  Finds the closest strictly falling line; only the deep tail of long lists may tie. */
export function spreadPoints(raw, { floor = 0, top = 97 } = {}) {
  const n = raw.length, order = raw.map((_, i) => i).sort((a, b) => raw[b] - raw[a]);
  if (!n) return [];
  // Every answer above 12 points gets a number of its own; further down a long list may share.
  const FULL = Math.max(12, Math.min(34, raw.filter(v => v >= 12).length));
  const tailGap = n - FULL <= 11 ? 1 : 0;
  const gap = i => i < FULL ? 1 : tailGap;          // distance from answer i-1 to answer i
  const offset = [0]; for (let i = 1; i < n; i++) offset[i] = offset[i - 1] + gap(i);
  // Pool adjacent violators on raw + offset = least-squares fit with those minimum distances.
  const blocks = [];
  order.forEach((k, i) => { blocks.push([raw[k] + offset[i], 1]); while (blocks.length > 1 && blocks.at(-2)[0] < blocks.at(-1)[0]) { const [b, m] = blocks.pop(), [a, l] = blocks.pop(); blocks.push([(a * l + b * m) / (l + m), l + m]); } });
  const fit = blocks.flatMap(([v, m]) => Array(m).fill(v)).map((v, i) => v - offset[i]);
  // Respect the floor (and the ceiling) without creating ties.
  for (let i = n - 1, low = floor; i >= 0; i--) { fit[i] = Math.max(fit[i], low); low = fit[i] + gap(i); }
  for (let i = 0, high = top; i < n; i++) { fit[i] = Math.min(fit[i], high); high = fit[i] - gap(i + 1); }
  const out = [];
  order.forEach((k, i) => { out[k] = Math.max(0, Math.min(100, Math.round(fit[i]))); });
  return out;
}

const TIER_P = [0, .003, .012, .028, .055, .10, .17, .28, .42, .60, .80, .90];
export function tierP(t) { t = Math.max(0.3, Math.min(11, t)); const lo = Math.floor(t), hi = Math.ceil(t); return TIER_P[lo] + (TIER_P[hi] - TIER_P[lo]) * (t - lo); }

/** Points for one question. `levels` = familiarity per answer.
 *  A person has 100 seconds, so the expected number of answers per person is capped (reach). */
export function questionPoints(levels, { cap = 14, focus = 1.6 } = {}) {
  const p = levels.map(tierP), n = p.length;
  const sum = k => p.reduce((s, x) => s + 1 - Math.pow(1 - x, k), 0);
  const known = sum(focus), reach = cap * (1 - Math.exp(-known / cap));
  let lo = 0.02, hi = 6;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (sum(mid) < reach) lo = mid; else hi = mid; }
  let raw = p.map(x => { let v = 100 * (1 - Math.pow(1 - x, lo)); if (v < 9) v = v * v / 9; return v <= 80 ? v : 80 + 17 * (1 - Math.exp(-(v - 80) / 17)); });
  // On a long list the first answers run away from the rest: everybody says »æble«, and the
  // share falls steeply from there (a rank–frequency curve with the same total as the model).
  const blend = Math.max(0, Math.min(0.8, (n - 7) / 20));
  if (blend) {
    const order = raw.map((_, i) => i).sort((a, b) => levels[b] - levels[a]), total = raw.reduce((a, b) => a + b, 0), top = Math.min(91, raw[order[0]] * 1.22 + 4);
    let a = 0.3, b = 400;
    for (let i = 0; i < 50; i++) { const d = (a + b) / 2, t = order.reduce((s, _, k) => s + top * Math.exp(-k / d), 0); if (t < total) a = d; else b = d; }
    const next = [...raw];
    order.forEach((k, i) => { next[k] = raw[k] * (1 - blend) + blend * top * Math.exp(-i / a); });
    raw = next;
  }
  // The rarest few per cent really are nobody's answer. A 0 still needs a list of some length:
  // on short ones somebody always thinks of the last answer.
  const points = spreadPoints(raw, { floor: n <= 7 ? 4 : n <= 9 ? 2 : n <= 11 ? 1 : 0 });
  // The jackpot belongs to the most obscure answers only (the last 7 % of a list); the rest of the tail gets at least 1.
  const last = new Set(raw.map((_, i) => i).sort((a, b) => raw[a] - raw[b]).slice(0, Math.max(1, Math.round(n * 0.07))));
  return points.map((v, i) => v === 0 && !last.has(i) ? 1 : v);
}
