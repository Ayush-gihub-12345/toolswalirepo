// The Tarot kind: its groups and the newer tools. The hundred card, suit, rank and spread pages are named in
// lib/qubit/astro-index.js; the tools' screens are in components_qubittools/astro/tarot_tools.
export const TAROT_SUBS = [
  ["tarot-read", "Readings", "Shuffle, draw and turn over cards for your question", "sparkles"],
  ["tarot-learn", "Learn and play", "Your own cards, pairs of cards, a quiz and a memory game", "graduation"],
  ["tarot-major", "Major arcana", "The 22 big cards, from the Fool to the World", "star"],
  ["tarot-wands", "Suit of Wands", "Fire: energy, passion and action", "flame"],
  ["tarot-cups", "Suit of Cups", "Water: feelings and relationships", "heart"],
  ["tarot-swords", "Suit of Swords", "Air: thought, truth and conflict", "zap"],
  ["tarot-pentacles", "Suit of Pentacles", "Earth: work, money and the body", "dollar"],
  ["tarot-guide", "Suits, ranks and spreads", "What each suit, number and court card means, and the main layouts", "bookOpen"],
].map(([id, label, about, icon]) => ({ id, cat: "tarot", label, about, icon }));
const T = [
  ["yes-or-no-tarot", "read", "Yes or no tarot", "Ask a question and turn one card for a yes, a no or a maybe.", "check", "#16a34a", "yes no tarot oracle one card answer"],
  ["pick-a-card-tarot", "read", "Pick a card tarot", "Choose your own cards from a spread-out, face-down deck.", "layers", "#7c3aed", "pick a card choose tarot face down"],
  ["love-tarot-reading", "read", "Love tarot reading", "Cards for being single, for a couple or for after a break-up.", "heart", "#e11d48", "love relationship tarot single couple ex"],
  ["career-tarot-reading", "read", "Career tarot reading", "Five cards on your work: where you stand, what blocks you and what is next.", "briefcase", "#0369a1", "job work career tarot"],
  ["money-tarot-reading", "read", "Money tarot reading", "Four cards on your money habits, chances and what to watch.", "dollar", "#15803d", "finance money wealth tarot"],
  ["weekly-tarot-reading", "read", "Weekly tarot reading", "A card for each of the next seven days.", "calendar", "#0891b2", "week seven days tarot forecast"],
  ["year-ahead-tarot-reading", "read", "Year ahead tarot reading", "Twelve cards, one for every month from now.", "calendar", "#b45309", "yearly twelve months new year tarot"],
  ["decision-tarot-spread", "read", "Decision tarot spread", "Compare two choices side by side with six cards.", "gitCompare", "#4338ca", "two choices decision crossroads tarot"],
  ["horseshoe-tarot-spread", "read", "Horseshoe tarot spread", "The classic seven-card spread for how a situation will develop.", "trophy", "#9a3412", "horseshoe seven card spread"],
  ["mind-body-spirit-tarot", "read", "Mind, body, spirit tarot", "Three cards for a quick check on how you are doing.", "user", "#0d9488", "mind body spirit three card check in"],
  ["moon-phase-tarot-spread", "read", "New and full Moon tarot", "Five cards for setting an intention or letting something go.", "moon", "#6366f1", "new moon full moon ritual tarot spread"],
  ["shadow-work-tarot-spread", "read", "Shadow work tarot spread", "Five gentle cards for the sides of yourself you tend to hide.", "eyeOff", "#475569", "shadow work self reflection tarot"],
  ["custom-tarot-spread", "read", "Custom tarot spread maker", "Write your own positions and draw a card for each.", "feather", "#be185d", "make your own spread custom layout"],
  ["tarot-card-combinations", "learn", "Tarot card combinations", "What any two cards say together, upright or reversed.", "gitCompare", "#7c3aed", "card pairs combination meaning"],
  ["zodiac-tarot-cards", "learn", "Tarot cards for your zodiac sign", "The three cards that belong to your birthday: sign, decan and planet.", "star", "#d97706", "zodiac birthday decan tarot card"],
  ["tarot-quiz", "learn", "Tarot quiz", "Learn the card meanings with quick questions and a score.", "graduation", "#2563eb", "learn tarot flashcards practice test"],
  ["tarot-memory-game", "learn", "Tarot memory game", "Turn cards over two at a time and find the pairs.", "gamepad", "#16a34a", "matching pairs concentration card game"],
];
export const TAROT_TOOLS = T.map(([id, sub, name, about, icon, tone, keywords]) => ({ id, cat: "tarot", sub: `tarot-${sub}`, name, about, icon, tone, keywords }));
export const TAROT_READINGS = T.filter((t) => t[1] === "read" && t[0] !== "pick-a-card-tarot").map((t) => t[0]);
