// Tarot for QubitTools: the 78-card deck (the traditional Rider-Waite-Smith meanings), spreads, a date-seeded card of the
// day and random draws. Tarot is for reflection and fun, not a prediction. Everything runs in the browser.
import { toRoman } from "./convert.js";

const MAJOR = [
  ["The Fool", "new beginnings, innocence, a leap of faith", "recklessness, hesitation, poor judgement"],
  ["The Magician", "skill, willpower, turning ideas into action", "manipulation, untapped talent, scattered focus"],
  ["The High Priestess", "intuition, inner knowing, mystery", "secrets, ignoring your gut, hidden agendas"],
  ["The Empress", "nurturing, abundance, creativity", "smothering, a creative block, neglecting yourself"],
  ["The Emperor", "structure, authority, stability", "rigidity, control issues, domination"],
  ["The Hierophant", "tradition, guidance, shared values", "rebellion, an unconventional path, blind dogma"],
  ["The Lovers", "love, harmony, an important choice", "disharmony, imbalance, a choice avoided"],
  ["The Chariot", "determination, victory through discipline", "lack of direction, aggression, losing control"],
  ["Strength", "courage, patience, quiet confidence", "self-doubt, raw emotion, low energy"],
  ["The Hermit", "solitude, soul-searching, inner guidance", "isolation, loneliness, withdrawing too far"],
  ["Wheel of Fortune", "cycles, luck, a turning point", "bad luck, resisting change, setbacks"],
  ["Justice", "fairness, truth, cause and effect", "unfairness, dishonesty, avoiding accountability"],
  ["The Hanged Man", "pause, surrender, a new point of view", "stalling, needless sacrifice, resistance"],
  ["Death", "endings, transformation, letting go", "resisting change, clinging on, stagnation"],
  ["Temperance", "balance, moderation, patience", "excess, imbalance, impatience"],
  ["The Devil", "attachment, temptation, feeling trapped", "breaking free, reclaiming your power, release"],
  ["The Tower", "sudden change, upheaval, revelation", "fear of change, a delayed collapse, avoiding the inevitable"],
  ["The Star", "hope, healing, renewal", "despair, discouragement, lost faith"],
  ["The Moon", "illusion, intuition, uncertainty", "confusion lifting, fear released, the truth emerging"],
  ["The Sun", "joy, success, vitality", "temporary gloom, dampened optimism, delayed happiness"],
  ["Judgement", "reflection, reckoning, a calling", "self-doubt, ignoring the call, harsh self-judgement"],
  ["The World", "completion, fulfilment, wholeness", "unfinished business, delays, a loose end"],
];

export const SUITS = [
  { id: "wands", name: "Wands", element: "Fire", theme: "passion, drive and action" },
  { id: "cups", name: "Cups", element: "Water", theme: "emotions, love and relationships" },
  { id: "swords", name: "Swords", element: "Air", theme: "thoughts, truth and conflict" },
  { id: "pentacles", name: "Pentacles", element: "Earth", theme: "work, money and the material world" },
];
const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];

// upright | reversed, per rank, per suit
const MINOR = {
  wands: [
    ["a spark, a new venture, inspiration", "delays, lack of drive, a false start"],
    ["planning, choices, looking ahead", "fear of the unknown, poor planning, staying put"],
    ["expansion, progress, foresight", "obstacles, delays, frustrated plans"],
    ["celebration, home, stability", "instability, lack of support, cancelled plans"],
    ["competition, conflict, rivalry", "avoiding conflict, tension easing, inner conflict"],
    ["victory, recognition, pride", "ego, a fall from favour, delayed success"],
    ["defending your position, perseverance", "feeling overwhelmed, giving up, being worn down"],
    ["speed, movement, quick news", "delays, slowing down, scattered energy"],
    ["resilience, persistence, a last stand", "exhaustion, defensiveness, giving up too soon"],
    ["burden, hard work, overcommitment", "letting go of burdens, delegating, burnout"],
    ["enthusiasm, curiosity, a message", "impatience, lack of direction, scattered ideas"],
    ["energy, adventure, passion", "recklessness, impulsiveness, burnout"],
    ["confidence, warmth, determination", "jealousy, insecurity, being overbearing"],
    ["leadership, vision, bold action", "being domineering, impulsive, expecting too much"],
  ],
  cups: [
    ["new love, an emotional beginning, intuition", "an emotional block, repressed feelings, emptiness"],
    ["partnership, mutual attraction, connection", "disharmony, a broken bond, imbalance"],
    ["friendship, celebration, community", "overindulgence, gossip, isolation"],
    ["apathy, contemplation, missed offers", "motivation returning, new awareness, acceptance"],
    ["loss, grief, regret, with some hope left", "recovery, acceptance, moving on"],
    ["nostalgia, childhood, kindness", "being stuck in the past, unrealistic memories, moving forward"],
    ["choices, fantasy, daydreams", "clarity, a decision made, a reality check"],
    ["walking away, seeking more, moving on", "fear of change, staying in a bad situation, drifting"],
    ["wishes granted, contentment, satisfaction", "dissatisfaction, smugness, greed"],
    ["lasting happiness, family harmony, fulfilment", "family strain, a broken home, mismatched values"],
    ["a gentle message, a creative spark, sensitivity", "emotional immaturity, moodiness, a creative block"],
    ["romance, charm, following the heart", "moodiness, unrealistic hopes, disappointment"],
    ["compassion, calm, emotional security", "emotional insecurity, martyrdom, over-sensitivity"],
    ["emotional balance, wisdom, diplomacy", "emotional manipulation, moodiness, repressed feelings"],
  ],
  swords: [
    ["clarity, truth, a breakthrough", "confusion, harsh words, clouded judgement"],
    ["a hard choice, stalemate, avoidance", "indecision, information overload, no good option"],
    ["heartbreak, sorrow, a painful truth", "recovery, forgiveness, releasing pain"],
    ["rest, recovery, retreat", "restlessness, burnout, returning to action"],
    ["conflict, winning at any cost, defeat", "reconciliation, walking away, regret"],
    ["transition, moving on, calmer waters", "being stuck, unfinished baggage, resisting change"],
    ["strategy, secrecy, sneaking around", "confession, getting caught, a guilty conscience"],
    ["feeling trapped, self-imposed limits", "freedom, a new perspective, releasing limits"],
    ["anxiety, worry, sleepless nights", "hope returning, reaching out, worry easing"],
    ["a painful ending, rock bottom, the worst is over", "recovery, resisting an ending, slow healing"],
    ["curiosity, new ideas, vigilance", "haste, gossip, all talk and no action"],
    ["ambition, quick thinking, direct action", "impulsiveness, aggression, burnout"],
    ["clear thinking, honesty, independence", "coldness, bitterness, harsh words"],
    ["authority, truth, intellectual power", "misuse of power, manipulation, cruelty"],
  ],
  pentacles: [
    ["a new opportunity, prosperity, a seed of wealth", "a missed chance, a scarcity mindset, poor planning"],
    ["balancing priorities, adaptability", "being overwhelmed, disorganisation, dropping the ball"],
    ["teamwork, skilled work, collaboration", "lack of teamwork, poor quality, no vision"],
    ["security, saving, holding on tight", "generosity, spending, loosening your grip"],
    ["hardship, money worries, feeling left out", "recovery, support arriving, the end of hard times"],
    ["generosity, sharing, a fair exchange", "strings attached, debt, one-sided giving"],
    ["patience, long-term effort, assessing progress", "impatience, poor returns, wasted effort"],
    ["craft, diligence, mastery", "perfectionism, repetitive work, lack of passion"],
    ["independence, luxury, self-sufficiency", "financial dependence, overspending, insecurity"],
    ["legacy, family wealth, long-term success", "financial failure, family disputes, loss"],
    ["study, a new goal, a practical start", "procrastination, lack of progress, laziness"],
    ["hard work, routine, reliability", "boredom, being stuck in a rut, perfectionism"],
    ["practical care, abundance, comfort", "neglecting self-care, jealousy, smothering"],
    ["wealth, discipline, security", "greed, stubbornness, poor management"],
  ],
};

/** The full deck: 22 major arcana then 56 minor arcana. */
export const DECK = [
  ...MAJOR.map(([name, up, rev], i) => ({ id: `major-${i}`, arcana: "major", suit: null, number: i, numeral: i === 0 ? "0" : toRoman(i), name, upright: up, reversed: rev })),
  ...SUITS.flatMap((s) => RANKS.map((r, i) => {
    const [up, rev] = MINOR[s.id][i];
    return { id: `${s.id}-${i + 1}`, arcana: "minor", suit: s.id, number: i + 1, numeral: i < 10 ? String(i + 1) : { Page: "Pg", Knight: "Kn", Queen: "Q", King: "K" }[r], name: `${r} of ${s.name}`, upright: up, reversed: rev };
  })),
];
export const cardById = (id) => DECK.find((c) => c.id === id) || null;

export const SPREADS = [
  { id: "one", name: "One card", about: "A quick answer or a thought for now.", positions: ["Your card"] },
  { id: "three", name: "Past, present, future", about: "Where you have been, where you are, where things are heading.", positions: ["Past", "Present", "Future"] },
  { id: "love", name: "Relationship", about: "Five cards on you, the other person and what is between you.", positions: ["You", "The other person", "The bond between you", "A challenge", "Where it may go"] },
  { id: "celtic", name: "Celtic Cross", about: "The classic ten-card spread for a bigger question.", positions: ["The present", "The challenge", "The foundation", "The recent past", "The best outcome", "The near future", "Your attitude", "Outside influences", "Hopes and fears", "The likely outcome"] },
];

// ---------------------------------------------------------------------------------------------------------------
// Randomness
// ---------------------------------------------------------------------------------------------------------------
/** A fair random number in [0, 1) from the browser's secure generator (falls back to Math.random). */
export function secureRandom() {
  try {
    const c = globalThis.crypto;
    if (c?.getRandomValues) { const a = new Uint32Array(1); c.getRandomValues(a); return a[0] / 4294967296; }
  } catch { /* use the fallback */ }
  return Math.random();
}
/** A repeatable random generator from any text (the same text always gives the same sequence). */
export function seededRng(text) {
  let h = 1779033703 ^ String(text).length;
  for (let i = 0; i < String(text).length; i++) { h = Math.imul(h ^ String(text).charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = (Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** The deck in a fresh random order (Fisher-Yates). */
export function shuffled(rng = secureRandom) {
  const a = [...DECK];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Draw the cards for a spread, no card twice. `reversals` lets cards come up upside down (about one in three). */
export function drawSpread(spreadId, { reversals = true, rng = secureRandom } = {}) {
  const spread = SPREADS.find((s) => s.id === spreadId) || SPREADS[0];
  const deck = shuffled(rng);
  return spread.positions.map((position, i) => ({ position, card: deck[i], reversed: reversals && rng() < 1 / 3 }));
}
/** The card of the day. The same date (and name) always gives the same card. */
export function cardOfTheDay(dateKey, name = "") {
  const rng = seededRng(`${dateKey}|${String(name).trim().toLowerCase()}`);
  const card = DECK[Math.floor(rng() * DECK.length)];
  return { card, reversed: rng() < 1 / 3 };
}

/** The meaning words for a drawn card. */
export const meaningOf = (d) => (d.reversed ? d.card.reversed : d.card.upright);
/** A short written reading for a drawn spread. */
export function readSpread(drawn) {
  const lines = drawn.map((d) => `${d.position}: ${d.card.name}${d.reversed ? " (reversed)" : ""} points to ${meaningOf(d)}.`);
  const majors = drawn.filter((d) => d.card.arcana === "major").length;
  const rev = drawn.filter((d) => d.reversed).length;
  const tone = [];
  if (drawn.length > 1) {
    tone.push(majors >= Math.ceil(drawn.length / 2) ? "Many major arcana cards suggest this is a significant moment, where bigger themes are at work." : majors === 0 ? "With no major arcana cards, this looks like an everyday matter that you can shape yourself." : "A mix of major and minor cards points to both larger themes and everyday choices.");
    if (rev) tone.push(`${rev} reversed card${rev === 1 ? "" : "s"} can mean energy that is blocked, turned inward or still developing.`);
  }
  return { lines, summary: tone.join(" ") };
}
