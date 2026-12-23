// Builds the content of one astrology page from its short entry in astro-index.js and the text in astro-text.js.
// Also holds the Mayan calendar sums. Everything here is pure, so it can be tested and used on the server.
import { ZODIAC, RASHIS, NAKSHATRAS, CHINESE_ANIMALS, compatibility } from "./astro.js";
import { MEANINGS, MULANK_TRAITS, PLANETS, reduceNumber, nameNumbers, letterValues } from "./numerology.js";
import { DECK, SUITS, SPREADS } from "./tarot.js";
import { ASTRO_PAGES, astroPage, SIGNS, GRAHAS, VARAS, ANIMALS, ELEMENTS, DAY_SIGNS, TONES, MONTHS, DIRECTIONS, NUMBERS, ANGELS, KARMIC, RANKS } from "./astro-index.js";
import * as X from "./astro-text.js";

export { ASTRO_PAGES, astroPage };
const list = (a, and = "and") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${and} ${a.at(-1)}`);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ─── Mayan calendar sums (the GMT correlation, 584,283) ───────────────────────
/** Julian day number of a calendar date in the Gregorian calendar (proleptic). */
export function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
const CORRELATION = 584283;
/** The Tzolkin day (number 1 to 13 and sign index 0 to 19) of a day number. 0.0.0.0.0 is 4 Ajaw. */
export function tzolkin(jd) {
  const d = jd - CORRELATION;
  return { number: (((d + 3) % 13) + 13) % 13 + 1, sign: (((d + 19) % 20) + 20) % 20 };
}
/** The Haab' date (month index 0 to 18 and day 0 to 19, or 0 to 4 in Wayeb'). 0.0.0.0.0 is 8 Kumk'u. */
export function haab(jd) {
  const pos = ((jd - CORRELATION + 348) % 365 + 365) % 365;
  return { month: Math.floor(pos / 20), day: pos % 20 };
}
/** The Long Count of a day number as [baktun, katun, tun, winal, kin]. */
export function longCount(jd) {
  let d = jd - CORRELATION;
  const parts = [];
  for (const size of [144000, 7200, 360, 20, 1]) { parts.push(Math.floor(d / size)); d -= Math.floor(d / size) * size; }
  return parts;
}
/** Mayan numerals for a number: rows from the highest place down, each as a count of shells, bars and dots. */
export function mayanNumerals(n) {
  const places = [];
  let v = n;
  do { places.unshift(v % 20); v = Math.floor(v / 20); } while (v > 0);
  return places.map((p) => ({ value: p, bars: Math.floor(p / 5), dots: p % 5, shell: p === 0 }));
}
export const numeralText = (p) => (p.shell ? "shell" : `${"•".repeat(p.dots)}${p.dots && p.bars ? " " : ""}${"▬".repeat(p.bars)}`);
/** The first Gregorian date of a Haab' month in a year, as { month, day }. Wayeb' ends the year, so it can fall late. */
export function monthStarts(index, year) {
  const out = [];
  for (let n = 0; n < 366; n++) {
    const date = new Date(Date.UTC(year, 0, 1 + n));
    if (date.getUTCFullYear() !== year) break;
    const h = haab(jdn(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()));
    if (h.month === index && h.day === 0) out.push(date.toISOString().slice(0, 10));
  }
  return out;
}

// ─── Numerology sums ──────────────────────────────────────────────────────────
const digits = (n) => String(n).split("").reduce((a, b) => a + Number(b), 0);
/** The four pinnacles and four challenges from a birth date. */
export function pinnacles(y, m, d) {
  const rm = reduceNumber(m), rd = reduceNumber(d), ry = reduceNumber(y);
  const lp = reduceNumber(rm + rd + ry, false);
  const p = [reduceNumber(rm + rd), reduceNumber(rd + ry)];
  p.push(reduceNumber(p[0] + p[1]), reduceNumber(rm + ry));
  const r = [reduceNumber(m, false), reduceNumber(d, false), reduceNumber(y, false)];
  const c = [Math.abs(r[0] - r[1]), Math.abs(r[1] - r[2])];
  c.push(Math.abs(c[0] - c[1]), Math.abs(r[0] - r[2]));
  const first = 36 - lp;
  return { lp, pinnacles: p, challenges: c, ages: [[0, first], [first + 1, first + 9], [first + 10, first + 18], [first + 19, null]] };
}
export function maturity(lifePathNumber, expression) { return reduceNumber(lifePathNumber + expression); }
const root = (n) => (n > 9 && ![11, 22, 33].includes(n) ? reduceNumber(n, false) : n);
const base = (n) => ({ 11: 2, 22: 4, 33: 6 }[n] || n);
const pairKey = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
export const lifePathMatches = (n) => {
  const b = base(n);
  const rel = (o) => (o === b ? "same" : X.GOOD_PAIRS.includes(pairKey(b, o)) ? "good" : X.HARD_PAIRS.includes(pairKey(b, o)) ? "hard" : "neutral");
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return { good: all.filter((o) => rel(o) === "good"), hard: all.filter((o) => rel(o) === "hard"), neutral: all.filter((o) => rel(o) === "neutral" || rel(o) === "same") };
};

// ─── Chinese sums ─────────────────────────────────────────────────────────────
const FEEDS = { Wood: "Fire", Fire: "Earth", Earth: "Metal", Metal: "Water", Water: "Wood" };
const CONTROLS = { Wood: "Earth", Earth: "Water", Water: "Fire", Fire: "Metal", Metal: "Wood" };
export const yearsOf = (animal, element = null, from = 1924, to = 2043) => {
  const out = [];
  for (let y = from; y <= to; y++) {
    const b = (((y - 4) % 12) + 12) % 12, e = Math.floor(((((y - 4) % 10) + 10) % 10) / 2);
    if (b === animal && (element === null || e === element)) out.push([y, ELEMENTS[e]]);
  }
  return out;
};
const friends = (i) => ({ trine: [(i + 4) % 12, (i + 8) % 12], secret: (13 - i) % 12, clash: (i + 6) % 12 });
const names = (ix) => ix.map((k) => ANIMALS[k]);

// ─── The pages ────────────────────────────────────────────────────────────────
/** The picker options a kind offers, so a page can show another sign, animal, card or number without leaving. */
export function choices(kind) {
  const map = {
    "w-sign": SIGNS, "w-love": SIGNS, "w-career": SIGNS, "v-rashi": RASHIS.map((r) => `${r[0]} (${r[1]})`), "v-marriage": RASHIS.map((r) => `${r[0]} (${r[1]})`),
    "v-nak": NAKSHATRAS, "v-names": NAKSHATRAS, "v-graha": GRAHAS.map((g) => g[0]), "v-dasha": GRAHAS.map((g) => g[0]), "v-vara": VARAS.map((v) => v[0]),
    "c-animal": ANIMALS, "c-love": ANIMALS, "c-career": ANIMALS, "c-element": ELEMENTS, "m-day": DAY_SIGNS, "m-love": DAY_SIGNS, "m-work": DAY_SIGNS,
    "m-tone": TONES.map((t, i) => `${i + 1}. ${t}`), "m-month": MONTHS, "m-dir": DIRECTIONS,
    "n-life": NUMBERS, "n-expr": NUMBERS, "n-soul": NUMBERS, "n-pers": NUMBERS, "n-year": [1, 2, 3, 4, 5, 6, 7, 8, 9], "n-mulank": [1, 2, 3, 4, 5, 6, 7, 8, 9], "n-bhagya": [1, 2, 3, 4, 5, 6, 7, 8, 9],
    "n-compat": [1, 2, 3, 4, 5, 6, 7, 8, 9], "n-karmic": KARMIC, "n-angel": ANGELS, "t-card": DECK.map((c) => c.name), "t-rank": RANKS, "t-suit": SUITS.map((s) => s.name), "t-spread": SPREADS.map((s) => s.name),
  };
  return map[kind] ? { first: map[kind].map(String), second: null } : kind === "w-pair" ? { first: SIGNS, second: SIGNS } : kind === "c-combo" ? { first: ANIMALS, second: ELEMENTS } : null;
}

const NOTE = {
  western: "Sun-sign astrology is a tradition for reflection and fun, not a science. Use it as a conversation starter, not a guide for big decisions.",
  vedic: "Jyotish is a traditional system for reflection. Readings here are general, and a real chart needs the exact birth time and place. It is not a substitute for professional advice.",
  chinese: "The Chinese zodiac is a cultural tradition for reflection and fun. Years follow the lunar new year, which falls between late January and mid February.",
  mayan: "Readings of the Mayan day signs vary between traditional daykeepers and modern writers. These are simple, modern summaries, not a scholarly source.",
  numerology: "Numerology is a belief system, not a science. Treat it as a prompt for reflection rather than a prediction.",
  tarot: "Tarot is a tool for reflection and storytelling, not a way to predict the future. Use the meanings as prompts for your own thinking.",
};
const out = (lead, facts, sections, note) => ({ lead, facts, sections: sections.filter(Boolean), note });

export function buildPage(spec, i = spec.i, j = spec.j) {
  const k = spec.kind;
  switch (k) {
    case "w-sign": {
      const z = ZODIAC[i], w = X.W[i];
      const scored = ZODIAC.filter((_, n) => n !== i).map((o) => [o.name, compatibility(z, o).score]).sort((a, b) => b[1] - a[1]);
      return out(z.text, [["Symbol", `${z.symbol} ${z.name}`], ["Dates", z.dates], ["Element", z.element], ["Modality", z.modality], ["Ruling planet", z.ruler], ["Strengths", w[0]], ["Weak spots", w[1]], ["Traditional stone", w[5]], ["Colour", w[6]], ["Lucky day", w[7]], ["Body area", w[8]]], [
        { h: "Element and modality", p: `${X.ELEMENT_NOTE[z.element]} ${X.MODALITY[z.modality]}` },
        { h: `Signs that suit ${z.name} best`, p: `${list(scored.slice(0, 3).map(([n, s]) => `${n} (${s})`))}. Scores are out of 100 and come from the elements and the distance between the signs.` },
        { h: "Signs that take more work", p: `${list(scored.slice(-2).map(([n, s]) => `${n} (${s})`))}.` },
      ], NOTE.western);
    }
    case "w-love": {
      const z = ZODIAC[i], w = X.W[i];
      const scored = ZODIAC.filter((_, n) => n !== i).map((o) => [o.name, compatibility(z, o).score]).sort((a, b) => b[1] - a[1]);
      const tip = { Fire: "Give each other room to lead, and keep things playful.", Earth: "Make time for fun and surprises so steady does not turn dull.", Air: "Say how you feel as well as what you think.", Water: "Say what you need out loud rather than hoping it is noticed." }[z.element];
      return out(w[2], [["Element", z.element], ["Ruling planet", z.ruler], ["Best matches", list(scored.slice(0, 3).map(([n]) => n))], ["Harder matches", list(scored.slice(-2).map(([n]) => n))], ["Strengths in love", w[0]], ["To watch", w[1]]], [
        { h: "A tip for love", p: tip },
        { h: "Compare two signs", p: "Use the picker above to see how another sign loves, or open any pair page for a full compatibility score." },
      ], NOTE.western);
    }
    case "w-career": {
      const z = ZODIAC[i], w = X.W[i];
      const style = { Cardinal: "You work best when you can start projects and set direction.", Fixed: "You work best on long projects where steadiness and follow-through count.", Mutable: "You work best where things change and you can adapt and learn." }[z.modality];
      return out(w[3], [["Jobs that often suit", w[4]], ["Element", z.element], ["Modality", z.modality], ["Ruling planet", z.ruler], ["Strengths at work", w[0]], ["To watch", w[1]]], [{ h: "Work style", p: style }], NOTE.western);
    }
    case "w-pair": {
      const a = ZODIAC[i], b = ZODIAC[j], c = compatibility(a, b);
      return out(c.text, [["Score", `${c.score} out of 100`], ["Match", c.label], ["Elements", `${a.element} and ${b.element}`], ["Modalities", `${a.modality} and ${b.modality}`], ["Ruling planets", `${a.ruler} and ${b.ruler}`]], [
        { h: "How the signs relate", p: c.note || "These signs are neither close nor opposite, so the bond depends more on the two people than on the pattern." },
        { h: `How ${a.name} loves`, p: X.W[i][2] },
        { h: `How ${b.name} loves`, p: X.W[j][2] },
      ], NOTE.western);
    }
    case "v-rashi": {
      const [sa, en] = RASHIS[i], r = X.RASHI[i];
      return out(`${sa} is the Vedic name for ${en}. A ${sa} Moon sign means the Moon was in this sidereal sign at birth.`, [["Sanskrit name", sa], ["Western name", en], ["Ruling planet", r[0]], ["Element", r[1]], ["Quality", r[2]], ["Number", `${i + 1} of 12`]], [
        { h: `The Moon in ${sa}`, p: r[3] },
        { h: "Why Vedic and Western signs differ", p: "Vedic astrology uses the sidereal zodiac, which sits about 24 degrees behind the Western one. Many people have a different Vedic Moon sign from their Western sun sign." },
      ], NOTE.vedic);
    }
    case "v-marriage": {
      const [sa] = RASHIS[i], r = X.RASHI[i], g = X.GRAHA[GRAHAS.findIndex((x) => x[0] === r[0])];
      return out(r[4], [["Rashi", `${sa} (${RASHIS[i][1]})`], ["Ruling planet", r[0]], ["Element", r[1]], ["Quality", r[2]], ["Planet's themes", g ? g[8] : r[0]]], [{ h: "Matching in Jyotish", p: "Traditional marriage matching (Kundli milan) compares both Moon signs and nakshatras and scores eight factors out of 36. Use the Moon sign tool to find both." }], NOTE.vedic);
    }
    case "v-nak": {
      const n = X.NAK[i], span = 360 / 27, start = i * span, end = start + span;
      const at = (deg) => { const s = Math.floor(deg / 30) % 12, d = deg - s * 30, m = Math.round((d - Math.floor(d)) * 60); return `${Math.floor(d)}°${String(m === 60 ? 59 : m).padStart(2, "0")}′ ${RASHIS[s][0]}`; };
      const padas = [0, 1, 2, 3].map((p) => RASHIS[Math.floor((start + p * span / 4 + 0.001) / 30) % 12][0]);
      const lord = X.DASHA_ORDER[i % 9];
      return out(n[4], [["Deity", n[0]], ["Ruling planet", lord], ["Symbol", n[1]], ["Animal", n[2]], ["Gana (nature)", n[3]], ["Number", `${i + 1} of 27`], ["Spans", `${at(start)} to ${at(end - 0.001)}`], ["Padas fall in", padas.join(", ")]], [
        { h: "Dasha at birth", p: `Someone born with the Moon in ${NAKSHATRAS[i]} begins life in the ${lord} mahadasha, the first of the 120-year Vimshottari cycle.` },
        { h: "Name sounds", p: `Traditional name sounds for ${NAKSHATRAS[i]}: ${n[5]}.` },
      ], NOTE.vedic);
    }
    case "v-names": {
      const n = X.NAK[i], span = 360 / 27, start = i * span, sounds = n[5].split(" ");
      const rows = sounds.map((s, p) => `Pada ${p + 1}: ${s} (in ${RASHIS[Math.floor((start + p * span / 4 + 0.001) / 30) % 12][0]})`);
      return out(`A baby born with the Moon in ${NAKSHATRAS[i]} is traditionally given a name that starts with the sound of the pada the Moon was in.`, [["Nakshatra", NAKSHATRAS[i]], ["Ruling planet", X.DASHA_ORDER[i % 9]], ...rows.map((r, p) => [`Pada ${p + 1}`, r.replace(/^Pada \d: /, "")])], [
        { h: "How to use this", p: "Find the Moon's nakshatra and pada from the date, time and place of birth with the Moon sign tool, then pick a name that starts with that pada's sound." },
        { h: "Some sounds are spelled differently", p: "A sound like Chu may be written Chu, Choo or Chhu in names, and families often pick the closest spelling." },
      ], NOTE.vedic);
    }
    case "v-graha": {
      const [en, hi] = GRAHAS[i], g = X.GRAHA[i];
      const rules = X.RASHI.map((r, n) => (r[0] === en ? RASHIS[n][0] : null)).filter(Boolean);
      return out(`${en}${hi === en ? "" : ` (${hi})`} is ${g[0]}. It stands for ${g[8]}.`, [["Day", g[1]], ["Gem", g[2]], ["Metal", g[3]], ["Colour", g[4]], ["Direction", g[5]], ["Deity", g[6]], ["Dasha length", `${g[7]} years`], ["Rules", rules.length ? rules.join(" and ") : "no sign of its own in the classical scheme"]], [
        { h: "A note on gems", p: "Gems are traditional associations, not advice. Talk to someone you trust, and a reputable jeweller, before buying or wearing one." },
      ], NOTE.vedic);
    }
    case "v-dasha": {
      const [en] = GRAHAS[i], g = X.GRAHA[i], at = X.DASHA_ORDER.indexOf(en);
      const naks = NAKSHATRAS.filter((_, n) => n % 9 === at);
      return out(X.DASHA_TEXT[en], [["Length", `${g[7]} years`], ["Position in the cycle", `${at + 1} of 9`], ["Comes after", X.DASHA_ORDER[(at + 8) % 9]], ["Comes before", X.DASHA_ORDER[(at + 1) % 9]], ["Nakshatras that start it", naks.join(", ")]], [
        { h: "The Vimshottari cycle", p: `The cycle runs ${X.DASHA_ORDER.map((p) => `${p} ${X.GRAHA[GRAHAS.findIndex((x) => x[0] === p)][7]}`).join(", ")}, 120 years in all. The first period at birth is the one ruled by the Moon's nakshatra, and it is usually only partly used up.` },
      ], NOTE.vedic);
    }
    case "v-vara": {
      const [day, hi] = VARAS[i], v = X.VARA[i];
      return out(`${day} (${hi}) belongs to ${v[1]}. It is traditionally a good day for ${v[3]}.`, [["Hindi name", hi], ["Ruling planet", `${v[1]} (${v[0]})`], ["Colour", v[2]], ["Good for", v[3]]], [{ h: "Traditional practice", p: v[4] }], NOTE.vedic);
    }
    case "c-animal": {
      const a = X.C[i], yrs = yearsOf(i), f = friends(i);
      return out(CHINESE_ANIMALS[i].text, [["Recent years", yearsOf(i, null, 1972, 2031).map(([y, e]) => `${y} (${e})`).join(", ")], ["Yin or yang", i % 2 === 0 ? "Yang" : "Yin"], ["Own element", a[7]], ["Lucky numbers", a[5]], ["Lucky colours", a[6]], ["Strengths", a[0]], ["Weak spots", a[1]], ["Best matches", names(f.trine).concat(ANIMALS[f.secret]).join(", ")], ["Clashes with", ANIMALS[f.clash]]], [
        { h: "Years of the " + ANIMALS[i], p: `${yrs.map(([y, e]) => `${y} ${e}`).join(", ")}. The year changes at the lunar new year, so a January or early February birthday may belong to the year before.` },
      ], NOTE.chinese);
    }
    case "c-love": {
      const a = X.C[i], f = friends(i);
      return out(a[2], [["Best matches", names(f.trine).join(" and ")], ["Secret friend", ANIMALS[f.secret]], ["Clashes with", ANIMALS[f.clash]], ["Strengths in love", a[0]], ["To watch", a[1]]], [
        { h: "The three groups", p: `Animals four years apart share a way of seeing life: ${names(f.trine).join(" and ")} with the ${ANIMALS[i]}. The "secret friend" is a gentler, supportive pairing. Opposite animals six years apart are traditionally the hardest.` },
      ], NOTE.chinese);
    }
    case "c-career": {
      const a = X.C[i];
      return out(a[3], [["Jobs that often suit", a[4]], ["Strengths at work", a[0]], ["To watch", a[1]], ["Own element", a[7]], ["Lucky numbers", a[5]]], [], NOTE.chinese);
    }
    case "c-combo": {
      const animal = i, el = ELEMENTS[j], a = X.C[animal], own = a[7], yrs = yearsOf(animal, j);
      const rel = own === el ? `Both the year and the animal are ${el}, so its traits are doubled.` : FEEDS[el] === own ? `The year's ${el} feeds the animal's own ${own}, which is supportive.` : FEEDS[own] === el ? `The animal's own ${own} feeds the year's ${el}, so it gives energy away.` : CONTROLS[el] === own ? `The year's ${el} controls the animal's own ${own}, which brings some pressure.` : `The animal's own ${own} controls the year's ${el}, which gives it the upper hand.`;
      return out(`${X.EL_MOD[el]} ${CHINESE_ANIMALS[animal].text}`, [["Years", yrs.map(([y]) => y).join(", ")], ["Year's element", el], ["Animal's own element", own], ["Yin or yang", animal % 2 === 0 ? "Yang" : "Yin"], ["Strengths", a[0]], ["Weak spots", a[1]]], [
        { h: `${el} and the ${ANIMALS[animal]}`, p: rel }, { h: "The 60-year cycle", p: "The 12 animals and 5 elements repeat in a cycle of 60 years, so each combination returns every 60 years." },
      ], NOTE.chinese);
    }
    case "c-element": {
      const e = ELEMENTS[i], d = X.EL[e];
      const digit = { Wood: "4 and 5", Fire: "6 and 7", Earth: "8 and 9", Metal: "0 and 1", Water: "2 and 3" }[e];
      return out(d[6], [["Season", d[0]], ["Direction", d[1]], ["Colour", d[2]], ["Body", d[3]], ["Feeds", d[4]], ["Controls", d[5]], ["Years ending in", digit]], [
        { h: "The cycles", p: `${e} feeds ${d[4]} and controls ${d[5]}. In the generating cycle each element supports the next: Wood, Fire, Earth, Metal, Water. In the controlling cycle each one holds another in check.` },
      ], NOTE.chinese);
    }
    case "m-day": {
      const m = X.MDAY[i];
      return out(m[1], [["Meaning", m[0]], ["Position", `${i + 1} of 20 day signs`], ["Gifts", m[3]], ["Days like it", "One day in every 20, in 13 different tones (260 different days)"]], [{ h: "Finding your day sign", p: "Use the Tzolkin calculator to find the day sign and tone of any birth date." }], NOTE.mayan);
    }
    case "m-love": { const m = X.MDAY[i]; return out(m[2], [["Day sign", DAY_SIGNS[i]], ["Meaning", m[0]], ["Nature", m[1]]], [], NOTE.mayan); }
    case "m-work": { const m = X.MDAY[i]; return out(`People born on ${DAY_SIGNS[i]} often do well in ${m[3]}.`, [["Day sign", DAY_SIGNS[i]], ["Meaning", m[0]], ["Nature", m[1]]], [], NOTE.mayan); }
    case "m-tone": {
      const t = X.MTONE[i], n = i + 1, num = mayanNumerals(n)[0];
      return out(`Tone ${n}, ${TONES[i]}, stands for ${t[0].toLowerCase()}. Its action is to ${t[1].toLowerCase()} and its power is ${t[2]}.`, [["Number", String(n)], ["Name", TONES[i]], ["Purpose", t[0]], ["Action", t[1]], ["Power", t[2]], ["Written as", `${numeralText(num)} (${num.bars} bar${num.bars === 1 ? "" : "s"} and ${num.dots} dot${num.dots === 1 ? "" : "s"})`]], [
        { h: "Where the names come from", p: "The numbers 1 to 13 and the dots-and-bars writing are Maya. The names, purposes and actions are from the modern Dreamspell system of 1987, not from ancient sources." },
      ], NOTE.mayan);
    }
    case "m-month": {
      const wayeb = i === 18;
      return out(`${MONTHS[i]} is month ${i + 1} of 19 in the Haab', the Mayan 365-day year. It has ${wayeb ? "just 5 days, an unlucky gap at the end of the year" : "20 days, numbered 0 to 19"}.`, [["Position", `${i + 1} of 19`], ["Days", wayeb ? "5 (numbered 0 to 4)" : "20 (numbered 0 to 19)"], ["First day of the year count", String(i * 20 + 1)], ["Last day of the year count", String(wayeb ? 365 : i * 20 + 20)]], [
        { h: "How the Haab' works", p: "The Haab' has 18 months of 20 days and a short month of 5 days, 365 in all, with no leap year. It drifts against the Gregorian calendar by one day every four years, so the dates below depend on the year." },
      ], NOTE.mayan);
    }
    case "m-dir": { const d = X.MDIR[i]; return out(d[3], [["Name in Yucatec Maya", d[0]], ["Colour", d[1]], ["Linked with", d[2]]], [{ h: "A note", p: "The colours and links vary between Maya regions and periods; this is the common Yucatec scheme." }], NOTE.mayan); }
    case "n-life": {
      const n = NUMBERS[i], m = MEANINGS[n];
      return out(m.text, [["Title", m.title], ["Master number", [11, 22, 33].includes(n) ? "Yes" : "No"], ["Often a good match", list(lifePathMatches(n).good.map(String))]], [
        { h: "How to find your life path number", p: "Reduce your birth month, day and year each to a single digit (keeping 11, 22 and 33), add them, and reduce again. For 14 March 1990: 3 + 5 + 1 = 9." },
      ], NOTE.numerology);
    }
    case "n-expr": { const n = NUMBERS[i]; return out(`With an expression number ${n} your talents are ${X.N_EXPR[i]}.`, [["Title", MEANINGS[n].title], ["Also called", "destiny number"], ["Master number", [11, 22, 33].includes(n) ? "Yes" : "No"]], [{ h: "How to find it", p: "Turn every letter of your full birth name into a number (A=1 to I=9, J=1 to R=9, S=1 to Z=8), add them all and reduce to one digit, keeping 11, 22 and 33." }], NOTE.numerology); }
    case "n-soul": { const n = NUMBERS[i]; return out(`With a soul urge number ${n}, what you want most is ${X.N_SOUL[i]}.`, [["Title", MEANINGS[n].title], ["Also called", "heart's desire number"], ["Master number", [11, 22, 33].includes(n) ? "Yes" : "No"]], [{ h: "How to find it", p: "Add the numbers of the vowels (A, E, I, O, U) in your full birth name, and reduce to one digit, keeping 11, 22 and 33." }], NOTE.numerology); }
    case "n-pers": { const n = NUMBERS[i]; return out(`With a personality number ${n}, you come across as ${X.N_PERS[i]}.`, [["Title", MEANINGS[n].title], ["Master number", [11, 22, 33].includes(n) ? "Yes" : "No"]], [{ h: "How to find it", p: "Add the numbers of the consonants in your full birth name, and reduce to one digit, keeping 11, 22 and 33." }], NOTE.numerology); }
    case "n-year": {
      const n = i + 1;
      return out(X.N_YEAR[i], [["Year number", String(n)], ["Comes after", String(n === 1 ? 9 : n - 1)], ["Comes before", String(n === 9 ? 1 : n + 1)], ["Theme", MEANINGS[n].title]], [{ h: "How to find your personal year", p: "Add your birth month and day to the year you want, reducing each part to a single digit first. For a 14 March birthday in 2026: 3 + 5 + 1 = 9. The cycle runs from 1 to 9 and then repeats." }], NOTE.numerology);
    }
    case "n-mulank": { const n = i + 1, v = X.N_IN[i]; return out(`${MULANK_TRAITS[n]} Mulank ${n} is ruled by ${PLANETS[n].en} (${PLANETS[n].hi}).`, [["Ruling planet", `${PLANETS[n].en} (${PLANETS[n].hi})`], ["Lucky day", v[1]], ["Lucky colour", v[2]], ["Traditional gem", v[3]]], [{ h: "How to find your mulank", p: "Add the digits of your birth day until one digit is left. Born on the 28th: 2 + 8 = 10, 1 + 0 = 1, so mulank 1." }], NOTE.numerology); }
    case "n-bhagya": { const n = i + 1, v = X.N_IN[i]; return out(v[4], [["Ruling planet", `${PLANETS[n].en} (${PLANETS[n].hi})`], ["Lucky day", v[1]], ["Lucky colour", v[2]], ["Traditional gem", v[3]]], [{ h: "How to find your bhagyank", p: "Add every digit of your full date of birth until one digit is left. Born on 28-07-1992: 2+8+0+7+1+9+9+2 = 38, 3 + 8 = 11, 1 + 1 = 2, so bhagyank 2." }], NOTE.numerology); }
    case "n-compat": {
      const n = i + 1, m = lifePathMatches(n);
      return out(`${MEANINGS[n].title}. ${MEANINGS[n].text}`, [["Usually a good match", list(m.good.map(String)) || "none stand out"], ["Takes more work", list(m.hard.map(String)) || "none stand out"], ["In between", list(m.neutral.map(String))]], [{ h: "How to read this", p: "These are traditional, light-hearted pairings. Two people with any numbers can do well, and the number is only a starting point for talking about what each of you needs." }], NOTE.numerology);
    }
    case "n-karmic": {
      const n = KARMIC[i], t = X.KARMIC_TEXT[n];
      return out(t[1], [["Karmic debt", String(n)], ["Reduces to", t[0]]], [{ h: "Where it shows up", p: t[2] }], NOTE.numerology);
    }
    case "n-angel": {
      const s = ANGELS[i], d = Number(s[0]);
      return out(X.ANGEL_TEXT[s], [["Number", s], ["Digit", s === "000" ? "0" : String(d)], ["Repeats", s === "000" ? "zero three times" : `${d} three times`]], [{ h: s === "000" ? "About zero" : `About the digit ${d}`, p: s === "000" ? "Zero stands for potential, wholeness and the start of a cycle. Repeating it three times stresses a fresh start." : `${MEANINGS[d].text} Repeating the digit three times is said to strengthen its message.` }], "Angel numbers are a modern spiritual belief, not science. If a number catches your eye, treat it as a prompt to pause and think.");
    }
    case "t-card": {
      const c = DECK[i], suit = SUITS.find((s) => s.id === c.suit);
      return out(`${c.name}. Upright it points to ${c.upright}. Reversed it points to ${c.reversed}.`, [["Arcana", c.arcana === "major" ? "Major" : "Minor"], ["Suit", suit ? suit.name : "none (major arcana)"], ["Element", suit ? suit.element : "varies"], ["Number", c.arcana === "major" ? `${c.numeral} (${c.number})` : RANKS[ranksIndex(c)]], ["Upright", c.upright], ["Reversed", c.reversed]], [
        c.arcana === "major" ? { h: "Place in the Fool's journey", p: `The major arcana tell a story from the Fool to the World. ${cap(X.MAJOR_STAGE[c.number])} is where ${c.name} sits.` } : { h: `${RANKS[ranksIndex(c)]} of ${suit.name}`, p: `${cap(RANKS[ranksIndex(c)])} points to ${X.RANK_TEXT[ranksIndex(c)]}. ${suit.name} bring ${suit.theme}.` },
      ], NOTE.tarot);
    }
    case "t-rank": {
      const cards = DECK.filter((c) => c.arcana === "minor" && ranksIndex(c) === i);
      return out(`${RANKS[i]}s point to ${X.RANK_TEXT[i]}.`, [["Rank", RANKS[i]], ["The four cards", cards.map((c) => c.name).join(", ")], ["Themes", X.RANK_TEXT[i]]], [{ h: "Reading a rank across suits", p: "The rank gives the pattern and the suit gives the area of life: Wands for action, Cups for feeling, Swords for thought and Pentacles for work and money." }], NOTE.tarot);
    }
    case "t-suit": {
      const s = SUITS[i], cards = DECK.filter((c) => c.suit === s.id);
      return out(`The suit of ${s.name} is about ${s.theme}. Its element is ${s.element}.`, [["Element", s.element], ["Themes", s.theme], ["Zodiac signs", X.SUIT_SIGNS[s.id]], ["The 14 cards", cards.map((c) => c.name.replace(` of ${s.name}`, "")).join(", ")]], [], NOTE.tarot);
    }
    case "t-spread": {
      const s = SPREADS[i];
      return out(`${s.about} It uses ${s.positions.length} card${s.positions.length === 1 ? "" : "s"}.`, [["Cards", String(s.positions.length)], ...s.positions.map((p, n) => [`Position ${n + 1}`, p])], [], NOTE.tarot);
    }
    default:
      return out("", [], [], "");
  }
}
const ranksIndex = (c) => (c.number >= 1 ? c.number - 1 : 0);
void MEANINGS; void digits; void root; void letterValues; void nameNumbers;
export { cap, list };
