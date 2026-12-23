// More numerology: the Lo Shu grid and readings for phone, vehicle, house and business numbers, lucky numbers and the
// number of a day. A belief system for reflection and fun, not a science.
import { CHALDEAN, bhagyank, cleanName, digitSum, lifePath, mulank, nameNumbers, personalYear, reduceNumber } from "./numerology.js";
import { lifePathMatches } from "./astro-build.js";

const one = (n) => reduceNumber(n, false);
export const LO_SHU = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
export const GRID_SAYS = {
  1: ["You speak up and express yourself.", "Speaking up takes practice. Say it early and simply."], 2: ["Sensitive and good at reading people.", "Ask people what they feel, as you may miss a hint."], 3: ["A lively mind with plenty of ideas.", "Write ideas down and trust them more."],
  4: ["Practical and good with details.", "Lists and routines help you stay on track."], 5: ["Balanced, with energy to connect with others.", "Set small goals to keep your drive up."], 6: ["Home, beauty and care matter to you.", "Make time for home and for the people in it."],
  7: ["You learn from experience and think deeply.", "Give yourself quiet time to reflect."], 8: ["Careful with money and good at organising.", "A simple budget and a calendar do wonders."], 9: ["Big ideas and a wish to help.", "Look for a cause that is larger than the daily list."],
};
const PLANES = [["Mental plane", [4, 9, 2], "a quick mind, memory and good analysis"], ["Emotional plane", [3, 5, 7], "feeling, intuition and faith"], ["Practical plane", [8, 1, 6], "work with your hands, business and getting things done"], ["Thought plane", [4, 3, 8], "planning and turning ideas into steps"], ["Will plane", [9, 5, 1], "determination: you finish what you start"], ["Action plane", [2, 7, 6], "acting on what you know"], ["Golden diagonal", [4, 5, 6], "success and recognition through effort"], ["Silver diagonal", [2, 5, 8], "property, stability and patience"]];
/** The Lo Shu grid of a birth date: how often each digit appears, with the birth and destiny numbers added. */
export function loShu(y, m, d) {
  const mu = mulank(d), bh = bhagyank(y, m, d), count = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, 0]));
  for (const c of `${d}${m}${y}`) if (c !== "0") count[c]++;
  if (d > 9) count[mu]++; // a one-digit day is its own birth number and is counted once
  count[bh]++;
  const has = (n) => count[n] > 0;
  return { count, mulank: mu, bhagyank: bh, missing: Object.keys(count).filter((n) => !has(n)).map(Number), full: PLANES.filter((p) => p[1].every(has)), empty: PLANES.filter((p) => !p[1].some(has)) };
}
const SAY = {
  phone: ["Leading and being remembered. Good for the self-employed.", "Friendly talks and teamwork.", "Teaching, sales and social life.", "Order and hard work. Calls can feel like duty.", "Fast messages, trade and travel.", "Family, care and beauty work.", "Study and private calls. Less suited to sales.", "Business and long-term deals.", "Energy, help and causes."],
  vehicle: ["You like to be in front. Leave a little more room.", "Smooth, calm trips with others on board.", "Social drives and good company.", "Reliable and practical. Keep up the servicing.", "Quick trips and frequent travel.", "Comfort and family outings.", "Quiet drives on your own.", "Solid, long-lasting and good for work.", "Lively and strong. Take breaks on long drives."],
  house: ["Good for independent people and for working from home.", "A gentle home for couples.", "A bright, sociable home for hosts and artists.", "A stable home for putting down roots.", "A busy home with visitors and change.", "A classic family home, warm and caring.", "A quiet home for study and rest.", "A home that suits business and ambition.", "An open home for people who like to help."],
  business: ["Suits a brand that leads or does something first.", "Suits services, advice and partnerships.", "Suits media, teaching, events and design.", "Suits building, repair, accounts and systems.", "Suits trade, travel, marketing and technology.", "Suits food, beauty, health care and homes.", "Suits research, training and specialist work.", "Suits finance, property and large projects.", "Suits charities, sport and international work."],
};
export const CHECKS = {
  "mobile-number-numerology": { kind: "phone", what: "digits", label: "Mobile number", ex: "98765 43210", hint: "Digits only count. Leave out the country code, or keep it in: both are used by readers." },
  "vehicle-number-numerology": { kind: "vehicle", what: "both", label: "Vehicle number", ex: "MP 20 AB 1234", hint: "Letters use the Chaldean chart, digits count as they are." },
  "house-number-numerology": { kind: "house", what: "both", label: "House or flat number", ex: "B-402", hint: "Use your own door number, not the whole address." },
  "business-name-numerology": { kind: "business", what: "name", label: "Business name", ex: "Asha Foods", hint: "Letters from A to Z count, with the Chaldean chart that is used most for names of firms." },
};
/** The total and single number of a text, by digits, by letters or both. */
export function checkNumber(id, text) {
  const c = CHECKS[id], s = String(text || ""), ds = c.what === "name" ? [] : [...s.replace(/\D/g, "")].map(Number), ls = c.what === "digits" ? [] : [...cleanName(s)].map((x) => CHALDEAN[x]), total = [...ds, ...ls].reduce((a, b) => a + b, 0);
  if (!total) return null;
  const n = one(total); return { total, number: n, text: SAY[c.kind][n - 1], digits: ds };
}
/** How a number gets on with a birth number. */
export function fit(n, me) { const m = lifePathMatches(me); return n === me ? "It is the same as your birth number, so it suits you." : m.good.includes(n) ? "It is a friend of your birth number, a good fit." : m.hard.includes(n) ? "It pulls against your birth number. Many people live with that happily." : "It is neutral to your birth number."; }
export function luckyNumbers(y, m, d, name = "") {
  const mu = mulank(d), bh = bhagyank(y, m, d), nn = nameNumbers(name, "chaldean").expression.number, main = [...new Set([mu, bh, ...(nn ? [one(nn)] : [])])], friends = lifePathMatches(mu).good.filter((x) => !main.includes(x));
  return { mulank: mu, bhagyank: bh, name: nn ? one(nn) : null, main, friends, days: Array.from({ length: 31 }, (_, i) => i + 1).filter((x) => one(x) === mu) };
}
export const personalDay = (m, d, y, mo, da) => { const py = one(personalYear(m, d, y)), pm = one(py + mo); return { year: py, month: pm, day: one(pm + da) }; };
export const DAY_SAYS = ["Begin. Send the message and take the first step.", "Cooperate. Listen, wait and be kind.", "Create. Write, talk and have fun.", "Work. Clear the list and fix what is broken.", "Move. Try something new and expect surprises.", "Care. Time for home, love and beauty.", "Think. Rest, read and stay away from noise.", "Achieve. Money, meetings and decisions.", "Finish. Give, forgive and tidy up."];
export function pairScore(a, b) {
  const la = one(lifePath(a.y, a.m, a.d)), lb = one(lifePath(b.y, b.m, b.d)), ma = mulank(a.d), mb = mulank(b.d), pts = (x, y) => (x === y ? 85 : lifePathMatches(x).good.includes(y) ? 95 : lifePathMatches(x).hard.includes(y) ? 45 : 68);
  return { life: [la, lb, pts(la, lb)], birth: [ma, mb, pts(ma, mb)], score: Math.round(pts(la, lb) * 0.6 + pts(ma, mb) * 0.4) };
}
void digitSum;

/** Small spelling changes of a name and the Chaldean number each one gives: letters doubled, or an A, E, I or H added. */
export function nameVariants(name, wanted) {
  const words = String(name || "").trim().split(/\s+/), first = words[0], rest = words.slice(1), out = new Map(), num = (w) => { const t = [...cleanName([w, ...rest].join(" "))].reduce((a, c) => a + CHALDEAN[c], 0); return t ? { total: t, number: one(t) } : null; };
  if (!cleanName(first)) return { now: null, list: [] };
  const add = (w) => { const v = w[0].toUpperCase() + w.slice(1).toLowerCase(), r = num(v); if (r && v.toLowerCase() !== first.toLowerCase()) out.set([v, ...rest].join(" "), r); };
  for (let i = 0; i < first.length; i++) if (/[a-z]/i.test(first[i])) add(first.slice(0, i + 1) + first[i] + first.slice(i + 1));
  for (const c of ["a", "e", "i", "h"]) add(first + c);
  for (const [a, b] of [["i", "ee"], ["u", "oo"], ["k", "c"], ["v", "w"], ["s", "sh"], ["y", "i"]]) if (first.toLowerCase().includes(a)) add(first.toLowerCase().replace(a, b));
  return { now: num(first), list: [...out].map(([n, r]) => ({ name: n, ...r, good: wanted.includes(r.number) })).sort((x, y) => y.good - x.good || x.name.length - y.name.length) };
}
