// The astrology pages as tools: Western, Vedic, Chinese and Mayan guides, each with a category or headings of its own, the
// number pages under Numerology and the card pages under Tarot. Only short entries live here (names come from
// lib/qubit/astro-index.js); the long text is read when a page is opened.
import { ASTRO_PAGES } from "./qubit/astro-index.js";

// category | heading | label | about | icon | kinds of page under it (the rest are tools placed there by id)
const PLACES = `
astrology | astro-western | Sun signs | Every sign: personality, love, work, and which sign you are | star | w-sign w-love w-career
astrology | astro-pairs | Pairs of signs | How any two signs get on in love, friendship and work | heart | w-pair
vedic-astrology | astro-vedic | Kundli, dasha and dosha calculators | From your birth details, or only a name or a star | grid |
vedic-astrology | vedic-rashi | Rashis | The twelve Moon signs, and marriage for each | moon | v-rashi v-marriage
vedic-astrology | vedic-nakshatra | Nakshatras | The 27 birth stars and their baby names | star | v-nak v-names
vedic-astrology | vedic-graha | Planets, mahadashas and weekdays | What each graha, its period and its day stand for | sparkles | v-graha v-dasha v-vara
chinese-astrology | astro-chinese | Calculators and calendars | Four Pillars, five elements, lucky days and solar terms | grid |
chinese-astrology | chinese-animals | The 12 animals | Each animal in life, love and work | flame | c-animal c-love c-career
chinese-astrology | chinese-elements | Elements and the 60 years | The five elements and every animal and element year | layers | c-element c-combo
mayan-astrology | astro-mayan | Calculators | Tzolkin, Haab', Long Count and Mayan numerals | calculator | m-tzolkin m-haab m-long m-num
mayan-astrology | mayan-days | Day signs | The 20 day signs, in love and at work | star | m-day m-love m-work
mayan-astrology | mayan-count | Tones, months and directions | The 13 tones, the Haab' months and the four directions | calendar | m-tone m-month m-dir
`.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
export const ASTRO_SUBS = PLACES.map(([cat, id, label, about, icon]) => ({ id, cat, label, about, icon }));
const AT = Object.fromEntries(PLACES.flatMap(([cat, id, , , , kinds]) => kinds.split(" ").filter(Boolean).map((k) => [k, { cat, sub: id }])));
export const ASTRO_TOOLS = ASTRO_PAGES.map((p) => ({ id: p.id, ...(AT[p.kind] || { cat: p.sub.startsWith("tarot-") ? "tarot" : "numerology", sub: p.sub }), name: p.name, about: p.about, icon: p.icon, tone: p.tone, keywords: p.keywords }));
export const ASTRO_KIND = Object.fromEntries(ASTRO_PAGES.map((p) => [p.id, p.kind]));
