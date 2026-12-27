// Two games with two names: a friendship percentage and how two names go together. The order of the names never matters
// and the same names always give the same answer. Only for fun.
import { lettersOf } from "./love.js";
import { CHALDEAN, reduceNumber } from "./numerology.js";

// Which numbers from 1 to 9 are said to go well together, and which take more work.
const GOOD_PAIRS = ["1-3", "1-5", "1-9", "2-4", "2-6", "2-8", "3-5", "3-6", "3-9", "4-6", "4-8", "5-7", "6-9", "7-9"];
const HARD_PAIRS = ["1-4", "1-8", "2-5", "2-9", "3-4", "3-7", "4-5", "4-9", "5-6", "6-7", "7-8", "8-9"];
const base = (n) => ({ 11: 2, 22: 4, 33: 6 }[n] || n), pairKey = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
function lifePathMatches(n) {
  const b = base(n), all = [1, 2, 3, 4, 5, 6, 7, 8, 9], rel = (o) => (o === b ? "same" : GOOD_PAIRS.includes(pairKey(b, o)) ? "good" : HARD_PAIRS.includes(pairKey(b, o)) ? "hard" : "neutral");
  return { good: all.filter((o) => rel(o) === "good"), hard: all.filter((o) => rel(o) === "hard"), neutral: all.filter((o) => ["neutral", "same"].includes(rel(o))) };
}

/** The "LOVES" way of counting, with any word: count its letters in both names, then add the outer pairs until two digits are left. */
export function letterPercent(a, b, word) {
  const all = lettersOf(a) + lettersOf(b); let d = [...word].map((ch) => [...all].filter((c) => c === ch).length); const first = d;
  d = d.flatMap((n) => [...String(n)].map(Number));
  while (d.length > 2) { const n = []; for (let i = 0; i < Math.floor(d.length / 2); i++) n.push(...[...String(d[i] + d[d.length - 1 - i])].map(Number)); if (d.length % 2) n.push(d[Math.floor(d.length / 2)]); if (n.length >= d.length) break; d = n; }
  return { counts: first, value: Math.min(100, Number(d.slice(0, 2).join(""))) };
}
const FR = [[85, "Inseparable", "Plan a trip together this year."], [65, "Close friends", "Start a small ritual, like a call every Sunday."], [45, "Good company", "Try something new together and see where it goes."], [25, "Friends in the making", "Ask one question you have never asked before."], [0, "Very different names", "Different people often make the best stories. Share a meal."]];
export function friendship(a, b) {
  if (!lettersOf(a) || !lettersOf(b)) return null;
  const r = letterPercent(a, b, "friends"), score = Math.round(40 + r.value * 0.6), hit = FR.find(([n]) => (score - 40) / 0.6 >= n - 0.01);
  return { score, counts: [..."FRIENDS"].map((c, i) => [c, r.counts[i]]), title: hit[1], idea: hit[2] };
}
export const nameNumber = (s) => reduceNumber([...lettersOf(s)].reduce((t, c) => t + CHALDEAN[c.toUpperCase()], 0), false);
export function nameMatch(a, b) {
  const x = lettersOf(a), y = lettersOf(b); if (!x || !y) return null;
  const n = nameNumber(a), m = nameNumber(b), [p, q] = [n, m].sort((i, j) => i - j), good = lifePathMatches(p).good.includes(q) || lifePathMatches(q).good.includes(p), hard = lifePathMatches(p).hard.includes(q) || lifePathMatches(q).hard.includes(p), num = p === q ? 88 : good ? 94 : hard ? 48 : 70;
  const sx = new Set(x), sy = new Set(y), shared = [...sx].filter((c) => sy.has(c)).sort(), letters = Math.round(45 + (55 * 2 * shared.length) / (sx.size + sy.size)), v = (s) => [...s].filter((c) => "aeiou".includes(c)).length / s.length, sound = Math.round(100 - Math.min(1, Math.abs(v(x) - v(y)) * 2) * 45 - Math.min(20, Math.abs(x.length - y.length) * 3));
  const score = Math.round(num * 0.5 + letters * 0.25 + sound * 0.25);
  return { score, a: n, b: m, shared, rows: [["Name numbers", num, p === q ? `Both names make ${p}, so they pull the same way.` : good ? `${n} and ${m} are read as friends.` : hard ? `${n} and ${m} pull in different directions.` : `${n} and ${m} are neutral to each other.`], ["Shared letters", letters, shared.length ? `They share ${shared.join(", ").toUpperCase()}.` : "They share no letters."], ["Sound", sound, sound >= 80 ? "Alike in length and in vowels." : "One name is longer or softer than the other."]], title: score >= 80 ? "A lovely pair of names" : score >= 65 ? "They go well together" : "An unusual mix" };
}
