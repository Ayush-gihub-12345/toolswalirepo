// Taste profile and "play next" scoring for the Game Recommender. Pure functions: the network fetching
// lives in functions/api/games-recommend.js so this can be tested with plain objects.

// Tags that describe how a game is played or presented rather than what kind of game it is.
const GENERIC_TAGS = new Set([
  'Singleplayer', 'Multiplayer', 'Co-op', 'Online Co-Op', 'Local Co-Op', 'Local Multiplayer', 'Great Soundtrack', 'Atmospheric',
  'Controller', 'Steam Achievements', 'Early Access', 'Free to Play', 'Casual', '2D', '3D', 'Colorful', 'Cute', 'Funny',
]);

// Broad tags say little about taste (half of the store is "Indie"), so they count for less than specific ones
// such as "Rogue-lite" or "Metroidvania".
const BROAD_TAGS = { Indie: 0.2, Difficult: 0.35, 'Story Rich': 0.35, Action: 0.35, Adventure: 0.35, RPG: 0.5, Strategy: 0.5, Simulation: 0.5, 'Open World': 0.5, Exploration: 0.6, 'Female Protagonist': 0.5, 'Pixel Graphics': 0.7 };

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** "5,000,000 .. 10,000,000" -> 7500000 (middle of the range); anything unreadable -> 0. */
export function parseOwners(text) {
  if (typeof text !== 'string') return 0;
  const parts = text.split('..').map((p) => Number(p.replace(/[^0-9]/g, '')));
  if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) return 0;
  return (parts[0] + parts[1]) / 2;
}

/**
 * Builds weighted tag interest from the games a person has played.
 * @param {{appid:number|string, hours?:number}[]} inputs
 * @param {Record<string, {tags?: Record<string, number>}>} detailsByApp  SteamSpy-style details keyed by app id
 * @returns {{tag:string, weight:number}[]} strongest first
 */
export function buildTasteProfile(inputs, detailsByApp) {
  const weights = new Map();
  for (const input of Array.isArray(inputs) ? inputs : []) {
    const tags = detailsByApp?.[String(input.appid)]?.tags;
    if (!tags || typeof tags !== 'object') continue;
    const entries = Object.entries(tags).filter(([t, v]) => !GENERIC_TAGS.has(t) && num(v) > 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const total = entries.reduce((t, [, v]) => t + num(v), 0);
    if (total <= 0) continue;
    const hours = Math.max(0, num(input.hours) || 5); // unknown hours count as a light play
    const gameWeight = 1 + Math.log10(1 + hours);
    for (const [tag, votes] of entries) {
      const specificity = BROAD_TAGS[tag] ?? 1;
      weights.set(tag, (weights.get(tag) || 0) + (gameWeight * num(votes) * specificity) / total);
    }
  }
  return [...weights.entries()].map(([tag, weight]) => ({ tag, weight })).sort((a, b) => b.weight - a.weight);
}

/**
 * Ranks candidate games from several tag lists.
 * @param {{lists: Record<string, Record<string, object>>, weights: Record<string, number>, owned?: (number|string)[], limit?: number}} args
 *   lists: tag -> { appid -> { name, positive, negative, owners, price, median_forever } }
 */
export function scoreCandidates({ lists, weights, owned = [], limit = 8 }) {
  const skip = new Set(owned.map(String));
  const byApp = new Map();
  for (const [tag, list] of Object.entries(lists || {})) {
    for (const [appid, g] of Object.entries(list || {})) {
      if (skip.has(String(appid)) || !g || typeof g.name !== 'string') continue;
      const entry = byApp.get(String(appid)) || { appid: Number(appid), g, matched: [] };
      entry.matched.push(tag);
      byApp.set(String(appid), entry);
    }
  }
  const out = [];
  for (const { appid, g, matched } of byApp.values()) {
    const pos = num(g.positive);
    const neg = num(g.negative);
    const total = pos + neg;
    if (total < 200) continue; // too few reviews to trust
    const ratio = pos / total;
    if (ratio < 0.7) continue;
    const tagScore = matched.reduce((t, tag) => t + num(weights?.[tag]), 0);
    const score = tagScore * (0.5 + ratio) + Math.log10(total + 1) * 0.02;
    const price = num(g.price);
    out.push({
      appid,
      name: g.name,
      matched,
      score: Math.round(score * 1000) / 1000,
      ratingPct: Math.round(ratio * 100),
      reviews: total,
      priceUsd: price > 0 ? Math.round(price) / 100 : 0,
      medianHours: num(g.median_forever) > 0 ? Math.round(num(g.median_forever) / 60) : null,
      owners: parseOwners(g.owners),
    });
  }
  return out.sort((a, b) => b.score - a.score || b.reviews - a.reviews).slice(0, Math.max(1, limit));
}

/** Short plain-language reason for a pick. */
export function explainPick(pick) {
  const tags = pick.matched.slice(0, 3).join(', ');
  return `Shares ${tags} with games you play. ${pick.ratingPct}% of players rate it positively.`;
}
