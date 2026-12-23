// More tarot: ready-made spreads by subject, yes or no answers, zodiac cards and how two cards mix. The deck and the
// meanings are in tarot.js. For reflection and fun, not predictions.
import { DECK, SUITS, cardById, secureRandom, shuffled } from "./tarot.js";

export const READINGS = {
  "yes-or-no-tarot": { positions: ["Your answer"], ask: "Will this plan work out?" },
  "love-tarot-reading": { lens: "love", ask: "What does my love life need now?", kinds: [["single", "I am single", ["Where your heart is now", "What holds you back", "What to look for", "What helps love in"]], ["couple", "I am in a relationship", ["How you feel", "How they may feel", "What joins you", "What to work on", "Where it is heading"]], ["ex", "After a break-up", ["What it taught you", "What to let go", "What still matters", "Your next step"]]] },
  "career-tarot-reading": { lens: "work", ask: "What should I focus on at work?", positions: ["Where you stand", "Your strength", "What blocks you", "What to do next", "Where it can lead"] },
  "money-tarot-reading": { lens: "money", ask: "What do I need to see about money?", positions: ["Money now", "A habit to notice", "A chance to use", "What to be careful with"] },
  "weekly-tarot-reading": { days: 7 },
  "year-ahead-tarot-reading": { days: 12 },
  "decision-tarot-spread": { choices: true, ask: "Should I take the new job or stay?", positions: ["What this is really about", "Choice A: what it brings", "Choice A: what it costs", "Choice B: what it brings", "Choice B: what it costs", "What to keep in mind"] },
  "horseshoe-tarot-spread": { ask: "How will this situation develop?", positions: ["The past", "The present", "Hidden influences", "The obstacle", "People around you", "Advice", "The likely outcome"] },
  "mind-body-spirit-tarot": { positions: ["Mind", "Body", "Spirit"], ask: "How am I really doing?" },
  "moon-phase-tarot-spread": { kinds: [["new", "New Moon", ["What is ending", "What to plant", "What will feed it", "What may get in the way", "Your intention"]], ["full", "Full Moon", ["What has come to light", "What to celebrate", "What to release", "What to forgive", "How to rest"]]] },
  "shadow-work-tarot-spread": { positions: ["A side you hide", "Where it comes from", "How it shows up", "What it protects", "How to be kind to it"], gentle: true },
  "custom-tarot-spread": { custom: true, positions: ["What I know", "What I do not see", "What to do"] },
};
/** Draw one card for each named position. */
export function drawFor(positions, { reversals = true, rng = secureRandom, deck = null } = {}) {
  const d = deck || shuffled(rng);
  return positions.map((position, i) => ({ position, card: d[i], reversed: reversals && rng() < 1 / 3 }));
}
const LENS = {
  love: { major: "a big chapter in your heart", wands: "passion and attraction", cups: "feelings and closeness", swords: "honest words and clear thinking", pentacles: "trust, time and commitment" },
  work: { major: "a turning point in your working life", wands: "drive and new projects", cups: "the people you work with", swords: "plans, decisions and hard talks", pentacles: "skills, pay and steady effort" },
  money: { major: "a lesson bigger than money", wands: "earning through energy and ideas", cups: "how feelings steer spending", swords: "facts, figures and choices", pentacles: "saving, value and patience" },
};
export const lensOf = (lens, card) => (LENS[lens] ? `Here it points to ${LENS[lens][card.suit || "major"]}.` : "");

const NO = new Set(["major-13", "major-15", "major-16", "major-18", "wands-10", "cups-4", "cups-5", "cups-8", "swords-3", "swords-5", "swords-7", "swords-8", "swords-9", "swords-10", "pentacles-5"]);
const MAYBE = new Set(["major-2", "major-9", "major-10", "major-11", "major-12", "major-14", "wands-7", "wands-9", "cups-7", "swords-2", "swords-4", "pentacles-2", "pentacles-4", "pentacles-7"]);
/** What a card says to a yes or no question: "Yes", "No" or "Maybe". */
export const yesNo = (card, reversed) => { const a = NO.has(card.id) ? "No" : MAYBE.has(card.id) ? "Maybe" : "Yes"; return !reversed ? a : a === "Yes" ? "No" : "Maybe"; };

// The Golden Dawn pairs of signs, planets and cards, used by most modern readers.
export const ZODIAC_CARD = [["Aries", 4, "Mars", 16], ["Taurus", 5, "Venus", 3], ["Gemini", 6, "Mercury", 1], ["Cancer", 7, "Moon", 2], ["Leo", 8, "Sun", 19], ["Virgo", 9, "Mercury", 1], ["Libra", 11, "Venus", 3], ["Scorpio", 13, "Mars", 16], ["Sagittarius", 14, "Jupiter", 10], ["Capricorn", 15, "Saturn", 21], ["Aquarius", 17, "Saturn", 21], ["Pisces", 18, "Jupiter", 10]];
/** The three cards of a sign and ten-degree part (0 to 2). */
export function zodiacCards(sign, part) {
  const [name, a, planet, b] = ZODIAC_CARD[sign], suit = ["wands", "pentacles", "swords", "cups"][sign % 4], rank = [2, 5, 8][sign % 3] + part;
  return { name, planet, sign: DECK[a], ruler: DECK[b], part: cardById(`${suit}-${rank}`) };
}
const ELEMENT = { wands: "Fire", cups: "Water", swords: "Air", pentacles: "Earth" }, FOE = { Fire: "Water", Water: "Fire", Air: "Earth", Earth: "Air" }, PAL = { Fire: "Air", Air: "Fire", Water: "Earth", Earth: "Water" };
/** How two cards read side by side. */
export function combine(a, b, ra = false, rb = false) {
  const m = (c, r) => (r ? c.reversed : c.upright), out = [], ea = ELEMENT[a.suit], eb = ELEMENT[b.suit], majors = [a, b].filter((c) => c.arcana === "major").length;
  if (majors === 2) out.push("Two major arcana together: this is a big theme and not a passing mood.");
  else if (majors === 1) out.push(`${(a.arcana === "major" ? a : b).name} sets the theme, and ${(a.arcana === "major" ? b : a).name} shows how it plays out day to day.`);
  else {
    if (a.suit === b.suit) out.push(`Both are ${SUITS.find((s) => s.id === a.suit).name}, so ${SUITS.find((s) => s.id === a.suit).theme} takes centre stage.`);
    if (a.number === b.number) out.push("Both have the same rank, which underlines the same stage in two parts of life.");
    if (ea !== eb) out.push(PAL[ea] === eb ? `${ea} and ${eb} are friendly, so the cards strengthen each other.` : FOE[ea] === eb ? `${ea} and ${eb} pull against each other, so expect some tension between the two.` : `${ea} and ${eb} are neutral: each card keeps its own voice.`);
  }
  if (ra && rb) out.push("Both are reversed, so look for something held back or turned inward.");
  else if (ra || rb) out.push(`${ra ? a.name : b.name} is reversed, so that side may be slower or harder to see.`);
  return { first: m(a, ra), second: m(b, rb), notes: out };
}
/** A quiz question: a card and four meanings, one of them right. */
export function quizQuestion(rng = secureRandom, pool = DECK) {
  const card = pool[Math.floor(rng() * pool.length)], others = shuffled(rng).filter((c) => c.id !== card.id).slice(0, 3), options = [...others];
  options.splice(Math.floor(rng() * 4), 0, card);
  return { card, options };
}
/** Pairs for the memory game, shuffled. */
export function memoryDeck(pairs, rng = secureRandom) {
  const l = shuffled(rng).slice(0, pairs).flatMap((c) => [{ key: `${c.id}-a`, card: c }, { key: `${c.id}-b`, card: c }]);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
