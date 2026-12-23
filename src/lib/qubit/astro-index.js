// The names of the astrology pages: four systems with about a hundred pages each, the numbers and the tarot cards. Only short names live here, so the
// tool list stays light; the long text is in astro-text.js and is read only when a page is opened.
import { ZODIAC, RASHIS, NAKSHATRAS, CHINESE_ANIMALS, CHINESE_ELEMENTS } from "./astro.js";
import { DECK, SUITS, SPREADS } from "./tarot.js";

export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const SIGNS = ZODIAC.map((z) => z.name);
export { RASHIS, NAKSHATRAS };
export const GRAHAS = [["Sun", "Surya"], ["Moon", "Chandra"], ["Mars", "Mangal"], ["Mercury", "Budha"], ["Jupiter", "Guru"], ["Venus", "Shukra"], ["Saturn", "Shani"], ["Rahu", "Rahu"], ["Ketu", "Ketu"]];
export const VARAS = [["Sunday", "Ravivar", 0], ["Monday", "Somvar", 1], ["Tuesday", "Mangalvar", 2], ["Wednesday", "Budhvar", 3], ["Thursday", "Guruvar", 4], ["Friday", "Shukravar", 5], ["Saturday", "Shanivar", 6]];
export const ANIMALS = CHINESE_ANIMALS.map((a) => a.name);
export const ELEMENTS = CHINESE_ELEMENTS;
export const DAY_SIGNS = ["Imix", "Ik'", "Ak'bal", "K'an", "Chikchan", "Kimi", "Manik'", "Lamat", "Muluk", "Ok", "Chuwen", "Eb'", "Ben", "Ix", "Men", "Kib'", "Kaban", "Etz'nab'", "Kawak", "Ajaw"];
export const TONES = ["Magnetic", "Lunar", "Electric", "Self-existing", "Overtone", "Rhythmic", "Resonant", "Galactic", "Solar", "Planetary", "Spectral", "Crystal", "Cosmic"];
export const MONTHS = ["Pop", "Wo'", "Sip", "Sotz'", "Sek", "Xul", "Yaxk'in", "Mol", "Ch'en", "Yax", "Sak'", "Keh", "Mak", "K'ank'in", "Muwan", "Pax", "K'ayab", "Kumk'u", "Wayeb'"];
export const DIRECTIONS = ["East", "North", "West", "South", "Centre"];
export const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
export const ANGELS = ["111", "222", "333", "444", "555", "666", "777", "888", "999", "000"];
export const KARMIC = [13, 14, 16, 19];
export const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];

export const SYSTEMS = [
  { id: "astro-western", label: "Western astrology", about: "Sun signs: personality, love, careers and every pair of signs", icon: "star", tone: "#f59e0b" },
  { id: "astro-vedic", label: "Vedic astrology (Jyotish)", about: "Rashis, nakshatras, planets, dashas and the days of the week", icon: "moon", tone: "#ea580c" },
  { id: "astro-chinese", label: "Chinese astrology", about: "The 12 animals, 5 elements and all 60 animal and element years", icon: "flame", tone: "#dc2626" },
  { id: "astro-mayan", label: "Mayan astrology", about: "Day signs, tones, Haab' months and Mayan calendar calculators", icon: "calendar", tone: "#0d9488" },
];
// The card pages belong to the Tarot kind; its groups are in qubit-tools-tarot.js.
const CARD = { major: ["star", "#6d28d9"], wands: ["flame", "#ea580c"], cups: ["heart", "#0284c7"], swords: ["zap", "#6366f1"], pentacles: ["dollar", "#65a30d"], guide: ["bookOpen", "#7c3aed"] };
// The number pages belong to the Numerology kind; its groups are in qubit-tools-horoscope.js.
const NUM = { tools: ["calculator", "#6d28d9"], path: ["compass", "#7c3aed"], name: ["user", "#c026d3"], india: ["calendar", "#ea580c"], year: ["refresh", "#0d9488"], signs: ["sparkles", "#d97706"] };
const SYS = Object.fromEntries([...SYSTEMS.map((s) => [s.id, s]), ...Object.entries(CARD).map(([k, [icon, tone]]) => [`tarot-${k}`, { icon, tone }]), ...Object.entries(NUM).map(([k, [icon, tone]]) => [`num-${k}`, { icon, tone }])]);

const pages = [];
const add = (sub, id, kind, i, j, name, about, keywords) => pages.push({ id, sub, kind, i, j, name, about, icon: SYS[sub].icon, tone: SYS[sub].tone, keywords });

// ─── Western ──────────────────────────────────────────────────────────────────
SIGNS.forEach((s, i) => {
  add("astro-western", `${slug(s)}-personality`, "w-sign", i, null, `${s} personality traits`, `What ${s} is like: strengths, weak spots, element, ruler and dates.`, `${s} zodiac sun sign horoscope`);
  add("astro-western", `${slug(s)}-in-love`, "w-love", i, null, `${s} in love and relationships`, `How ${s} loves, what ${s} needs and which signs suit ${s}.`, `${s} love dating partner compatibility`);
  add("astro-western", `${slug(s)}-careers`, "w-career", i, null, `Best careers for ${s}`, `Jobs and work styles that suit ${s}, and what to avoid.`, `${s} job work career`);
});
SIGNS.forEach((a, i) => SIGNS.forEach((b, j) => {
  if (j > i) add("astro-western", `${slug(a)}-and-${slug(b)}-compatibility`, "w-pair", i, j, `${a} and ${b} compatibility`, `Love, friendship and work match for ${a} and ${b}, with a score.`, `${a} ${b} love match zodiac`);
}));

// ─── Vedic ────────────────────────────────────────────────────────────────────
RASHIS.forEach(([sa, en], i) => {
  add("astro-vedic", `${slug(sa)}-rashi`, "v-rashi", i, null, `${sa} rashi (${en} moon sign)`, `${sa} rashi: ruling planet, element, nature and what a ${en} Moon means.`, `${sa} ${en} moon sign rashi`);
  add("astro-vedic", `${slug(sa)}-rashi-marriage`, "v-marriage", i, null, `${sa} rashi marriage and love`, `What a ${sa} Moon looks for in a partner, and how marriage goes.`, `${sa} rashi marriage love partner`);
});
NAKSHATRAS.forEach((n, i) => {
  add("astro-vedic", `${slug(n)}-nakshatra`, "v-nak", i, null, `${n} nakshatra`, `${n}: deity, ruling planet, symbol, animal, gana and what it means.`, `${n} nakshatra star`);
  add("astro-vedic", `${slug(n)}-nakshatra-baby-names`, "v-names", i, null, `${n} nakshatra baby names`, `The first sounds for a baby born under ${n}, pada by pada.`, `${n} nakshatra baby name letters`);
});
GRAHAS.forEach(([en, hi], i) => {
  add("astro-vedic", `${slug(en)}-in-vedic-astrology`, "v-graha", i, null, hi === en ? `${en} in Vedic astrology` : `${en} (${hi}) in Vedic astrology`, `What ${en} stands for: day, gem, colour, direction and its themes.`, `${en} ${hi} graha planet jyotish`);
  add("astro-vedic", `${slug(en)}-mahadasha`, "v-dasha", i, null, `${en} mahadasha`, `The ${en} period in the Vimshottari dasha system: length, order and what it brings.`, `${en} dasha vimshottari mahadasha`);
});
VARAS.forEach(([d, hi], i) => add("astro-vedic", `${slug(d)}-in-vedic-astrology`, "v-vara", i, null, `${d} (${hi}) in Vedic astrology`, `The planet, colour and best use of ${d} in Jyotish.`, `${d} ${hi} weekday planet`));

// ─── Chinese ──────────────────────────────────────────────────────────────────
ANIMALS.forEach((a, i) => {
  add("astro-chinese", `${slug(a)}-chinese-zodiac`, "c-animal", i, null, `Chinese zodiac: ${a}`, `The ${a}: years, traits, lucky numbers and colours, and best matches.`, `${a} chinese zodiac year`);
  add("astro-chinese", `${slug(a)}-love-compatibility`, "c-love", i, null, `${a} love and compatibility (Chinese zodiac)`, `Who the ${a} gets on with, who to avoid and how the ${a} loves.`, `${a} chinese zodiac love match`);
  add("astro-chinese", `${slug(a)}-chinese-zodiac-careers`, "c-career", i, null, `Best careers for the ${a} (Chinese zodiac)`, `Work styles and jobs that suit the ${a}.`, `${a} chinese zodiac job career`);
});
// The 60 animal and element years of one full cycle (1924 to 1983). Each element goes with six animals.
for (let year = 1924; year < 1984; year++) {
  const b = (((year - 4) % 12) + 12) % 12, e = Math.floor((((year - 4) % 10) + 10) % 10 / 2);
  add("astro-chinese", `${slug(ELEMENTS[e])}-${slug(ANIMALS[b])}`, "c-combo", b, e, `${ELEMENTS[e]} ${ANIMALS[b]} (Chinese zodiac)`, `${ELEMENTS[e]} ${ANIMALS[b]}: the years, the traits and how the element shapes the ${ANIMALS[b]}.`, `${ELEMENTS[e]} ${ANIMALS[b]} year of the`);
}
ELEMENTS.forEach((e, i) => add("astro-chinese", `${slug(e)}-element-chinese-zodiac`, "c-element", i, null, `${e} element in Chinese astrology`, `${e}: season, direction, colour, the cycles it feeds and weakens, and its people.`, `${e} element wu xing five elements`));

// ─── Mayan ────────────────────────────────────────────────────────────────────
DAY_SIGNS.forEach((d, i) => {
  add("astro-mayan", `${slug(d)}-mayan-day-sign`, "m-day", i, null, `${d} Mayan day sign`, `${d}: its meaning, nature and gifts in the 260-day Tzolkin count.`, `${d} mayan tzolkin day sign nahual`);
  add("astro-mayan", `${slug(d)}-mayan-day-sign-love`, "m-love", i, null, `${d} Mayan day sign in love`, `How people born on ${d} love and what they need in a bond.`, `${d} mayan love`);
  add("astro-mayan", `${slug(d)}-mayan-day-sign-career`, "m-work", i, null, `${d} Mayan day sign careers`, `Work that suits people born on ${d}.`, `${d} mayan career work`);
});
TONES.forEach((t, i) => add("astro-mayan", `mayan-tone-${i + 1}-${slug(t)}`, "m-tone", i, null, `Mayan tone ${i + 1}: ${t}`, `Tone ${i + 1}, ${t}: its action, power and how the number is written in Mayan dots and bars.`, `mayan tone ${t} number ${i + 1}`));
MONTHS.forEach((m, i) => add("astro-mayan", `${slug(m)}-haab-month`, "m-month", i, null, `${m} (Haab' month ${i + 1})`, `${m}: month ${i + 1} of the Mayan 365-day Haab' year, with its dates for any year.`, `${m} haab mayan month`));
DIRECTIONS.forEach((d, i) => add("astro-mayan", `${slug(d)}-mayan-direction`, "m-dir", i, null, `${d} in Mayan tradition`, `${d}: its colour, name and meaning among the Maya.`, `${d} mayan direction colour`));
add("astro-mayan", "mayan-tzolkin-calculator", "m-tzolkin", null, null, "Mayan Tzolkin day calculator", "Find the Tzolkin day sign and number for any date.", "mayan day sign calculator birthday");
add("astro-mayan", "mayan-haab-date-calculator", "m-haab", null, null, "Mayan Haab' date calculator", "Find the Haab' month and day for any date.", "haab calendar date converter");
add("astro-mayan", "mayan-long-count-calculator", "m-long", null, null, "Mayan Long Count calculator", "Turn any date into a Mayan Long Count, such as 13.0.0.0.0.", "long count baktun date converter");
add("astro-mayan", "mayan-numerals-converter", "m-num", null, null, "Mayan numerals converter", "Write any number from 0 to 999,999 in Mayan dots, bars and shells.", "mayan numbers base 20 numerals");

// ─── Numerology ───────────────────────────────────────────────────────────────
NUMBERS.forEach((n, i) => {
  add("num-path", `life-path-number-${n}`, "n-life", i, null, `Life path number ${n} meaning`, `What life path ${n} says about your nature, talents and lessons.`, `life path ${n} numerology`);
  add("num-name", `expression-number-${n}`, "n-expr", i, null, `Expression number ${n} meaning`, `What expression (destiny) number ${n} says about your talents.`, `expression destiny ${n} numerology name`);
  add("num-name", `soul-urge-number-${n}`, "n-soul", i, null, `Soul urge number ${n} meaning`, `What soul urge (heart's desire) number ${n} says you want most.`, `soul urge heart desire ${n} numerology`);
  add("num-name", `personality-number-${n}`, "n-pers", i, null, `Personality number ${n} meaning`, `How personality number ${n} comes across to other people.`, `personality number ${n} numerology`);
});
for (let n = 1; n <= 9; n++) {
  add("num-year", `personal-year-${n}`, "n-year", n - 1, null, `Personal year ${n} meaning`, `What a personal year ${n} brings, and how to use it.`, `personal year ${n} numerology forecast`);
  add("num-india", `mulank-${n}`, "n-mulank", n - 1, null, `Mulank ${n}: birth number ${n}`, `Indian numerology: what a birth number ${n} (mulank) says, with planet, day and colour.`, `mulank ${n} moolank birth number`);
  add("num-india", `bhagyank-${n}`, "n-bhagya", n - 1, null, `Bhagyank ${n}: destiny number ${n}`, `Indian numerology: what a destiny number ${n} (bhagyank) says about your path.`, `bhagyank ${n} destiny number`);
  add("num-path", `life-path-${n}-compatibility`, "n-compat", n - 1, null, `Life path ${n} compatibility`, `Which life path numbers suit life path ${n} in love, and which take work.`, `life path ${n} love compatibility numerology`);
}
KARMIC.forEach((n, i) => add("num-signs", `karmic-debt-number-${n}`, "n-karmic", i, null, `Karmic debt number ${n}`, `What karmic debt ${n} means, how to find it and the lesson it points to.`, `karmic debt ${n} numerology`));
ANGELS.forEach((n, i) => add("num-signs", `angel-number-${n}`, "n-angel", i, null, `Angel number ${n} meaning`, `What seeing ${n} is said to mean, from the number ${n === "000" ? "zero" : n[0]}.`, `angel number ${n} repeating numbers`));
add("num-tools", "pinnacle-challenge-numbers", "n-pinnacle", null, null, "Pinnacle and challenge numbers calculator", "Find the four pinnacles and challenges of your life and the ages they change.", "pinnacle challenge numerology cycles");
add("num-tools", "maturity-number-calculator", "n-maturity", null, null, "Maturity number calculator", "Add your life path and expression numbers to find the number of your later years.", "maturity number numerology");

// ─── Tarot ────────────────────────────────────────────────────────────────────
DECK.forEach((c, i) => add(`tarot-${c.suit || "major"}`, `${slug(c.name)}-tarot-card-meaning`, "t-card", i, null, `${c.name} tarot card meaning`, `${c.name}: upright and reversed meaning, suit and number.`, `${c.name} tarot card meaning reversed`));
RANKS.forEach((r, i) => add("tarot-guide", `tarot-${slug(r)}s-meaning`, "t-rank", i, null, `Tarot ${r}s meaning`, `What every ${r} in the tarot means, suit by suit.`, `tarot ${r}s number meaning`));
SUITS.forEach((s, i) => add("tarot-guide", `tarot-suit-of-${s.id}`, "t-suit", i, null, `Suit of ${s.name} in tarot`, `The ${s.name}: element, themes, zodiac signs and the 14 cards.`, `tarot ${s.name} suit minor arcana`));
SPREADS.forEach((s, i) => add("tarot-guide", `${slug(s.name)}-tarot-spread`, "t-spread", i, null, `${s.name} tarot spread`, `${s.about} The positions, and a button to draw it.`, `tarot spread ${s.name} layout`));

export const ASTRO_PAGES = pages;
export const astroPage = (id) => pages.find((p) => p.id === id) || null;
