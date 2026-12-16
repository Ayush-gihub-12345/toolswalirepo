// Cover engine: turns a book + the reader's cover settings into a deterministic CSS-art design.
// Pure (no DOM, no React) so it is unit-tested; components/CoverArt.jsx draws what it returns.
// Ported from the "Cover Studio" prototype and adapted to the site. The same book always gets the same
// cover (everything is seeded from the book's id), and "New design" just bumps a per-book salt.

// name: [label, hue, hue spread, saturation, lightness, keywords, shapes]
export const GENRES = {
  love: ["Love", 335, 14, 75, 48, /\b(love|romance|romantic|pride)\b|प्रेम|प्यार|عشق/i, ["heart", "ring", "flower"]],
  horror: ["Horror", 355, 10, 65, 17, /\b(horror|dracula|ghost|vampire|frankenstein)\b|भूत/i, ["moon", "triangle", "drop"]],
  science: ["Science", 215, 22, 70, 32, /\b(science|physics|species|space|time machine|robot)\b|विज्ञान/i, ["atom", "hexagon", "ring"]],
  nature: ["Nature", 130, 30, 50, 30, /\b(nature|garden|forest|animal)\b|بوستان/i, ["flower", "mountain", "drop"]],
  poetry: ["Poetry", 272, 22, 48, 38, /\b(poetry|poems?|gitanjali|sonnets?)\b|कविता/i, ["moon", "flower", "waves"]],
  philosophy: ["Philosophy", 38, 10, 38, 33, /\b(philosophy|meditations|republic)\b|दर्शन/i, ["ring", "arch", "triangle"]],
  adventure: ["Adventure", 22, 16, 80, 45, /\b(adventure|journey|island|treasure)\b/i, ["mountain", "star", "waves"]],
  mystery: ["Mystery", 240, 18, 40, 20, /\b(mystery|detective|crime|murder|sherlock)\b/i, ["diamond", "moon", "ring"]],
  children: ["Children", 48, 40, 90, 55, /\b(children|juvenile|fairy|alice)\b|बाल/i, ["star", "flower", "heart"]],
  spiritual: ["Spiritual", 30, 10, 85, 48, /\b(spiritual|religion|yoga|gita|meditation)\b|धर्म|योग/i, ["star", "flower", "arch"]],
  history: ["History", 18, 10, 45, 27, /\b(history|empire|war|ancient)\b|इतिहास/i, ["arch", "triangle", "diamond"]],
  selfhelp: ["Self-help", 178, 14, 65, 36, /\b(habits?|success|self-help|motivation)\b/i, ["triangle", "waves", "star"]],
  business: ["Business", 222, 8, 60, 21, /\b(business|money|finance|economics|startup)\b/i, ["diamond", "mountain", "hexagon"]],
  biography: ["Biography", 40, 10, 12, 26, /\b(biography|autobiography|memoir)\b|जीवनी/i, ["ring", "arch", "diamond"]],
  coding: ["Coding", 145, 10, 55, 14, /\b(programming|coding|python|javascript|algorithms?)\b/i, ["hexagon", "diamond", "atom"]],
  general: ["General", 0, 180, 52, 36, /(?!)/, ["arch", "diamond", "hexagon", "waves", "star", "atom"]],
};

const poly = (p) => `polygon(${p})`;
export const SHAPES = {
  heart: { clip: poly("50% 100%,8% 58%,0 36%,5% 16%,22% 5%,38% 9%,50% 24%,62% 9%,78% 5%,95% 16%,100% 36%,92% 58%") },
  star: { clip: poly("50% 0,62% 35%,98% 35%,69% 57%,80% 94%,50% 72%,20% 94%,31% 57%,2% 35%,38% 35%") },
  hexagon: { clip: poly("25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%") },
  diamond: { clip: poly("50% 0,90% 50%,50% 100%,10% 50%") },
  triangle: { clip: poly("50% 4%,100% 94%,0 94%") },
  mountain: { clip: poly("0 90%,30% 28%,47% 60%,67% 10%,100% 90%") },
  drop: { rad: "0 50% 50% 50%" },
  arch: { rad: "50% 50% 4% 4%" },
  flower: { mask: "radial-gradient(circle at 50% 22%,#000 22%,#0000 23%),radial-gradient(circle at 22% 50%,#000 22%,#0000 23%),radial-gradient(circle at 78% 50%,#000 22%,#0000 23%),radial-gradient(circle at 50% 78%,#000 22%,#0000 23%),radial-gradient(circle,#000 20%,#0000 21%)" },
  ring: { mask: "repeating-radial-gradient(circle,#000 0 5%,#0000 5% 11%)", rad: "50%" },
  moon: { mask: "radial-gradient(circle at 70% 32%,#0000 37%,#000 38%)", rad: "50%" },
  waves: { mask: "repeating-radial-gradient(circle at 50% 100%,#000 0 7%,#0000 7% 13%)", rad: "50% 50% 0 0" },
  atom: { mask: "radial-gradient(circle,#000 12%,#0000 13%),radial-gradient(ellipse 50% 18%,#0000 82%,#000 85% 99%,#0000),conic-gradient(#0000 0 0)", rad: "50%" },
};

export const PATTERNS = [
  "radial-gradient(var(--c2) 15%,#0000 16%)",
  "repeating-linear-gradient(45deg,var(--c2) 0 8%,#0000 8% 25%)",
  "linear-gradient(var(--c2) 6%,#0000 7%),linear-gradient(90deg,var(--c2) 6%,#0000 7%)",
  "repeating-radial-gradient(circle,#0000 0 18%,var(--c2) 19% 23%)",
  "conic-gradient(var(--c2) 25%,#0000 0 50%,var(--c2) 0 75%,#0000 0)",
  "linear-gradient(135deg,var(--c2) 25%,#0000 25%)",
  "radial-gradient(circle at 100% 100%,#0000 60%,var(--c2) 62% 70%,#0000 72%)",
  "none",
];

export const THEMES = { auto: "Auto design", aurora: "Aurora", classic: "Classic gold", geo: "Geometric", vintage: "Vintage", neon: "Neon", leather: "Leather", cloth: "Cloth and ribbon", watercolor: "Watercolor", retro: "Retro paperback", minimal: "Minimal Swiss", blueprint: "Blueprint", galaxy: "Galaxy", pattern: "Geometric tiles" };
// theme: [saturation, lightness, hue (optional), font (optional)]
const LOOK = { aurora: [72, 25], classic: [45, 24, null, "Georgia,serif"], geo: [75, 36], vintage: [45, 81, 38, "Georgia,serif"], neon: [60, 9, null, "ui-monospace,monospace"], leather: [48, 23, null, "Georgia,serif"], cloth: [35, 32, null, "Georgia,serif"], watercolor: [55, 92], retro: [42, 86, 42], minimal: [25, 95, null, "Helvetica,Arial,sans-serif"], blueprint: [72, 28, 215, "ui-monospace,monospace"], galaxy: [60, 11, 255], pattern: [55, 28] };
export const SEASONS = { "": "None", diwali: "Diwali", nowruz: "Nowruz", eid: "Eid", valentine: "Valentine's Day" };
const SEASON = { diwali: [28, "flower"], nowruz: [135, "flower"], eid: [165, "moon"], valentine: [338, "heart"] };
export const EFFECTS = { auto: "Auto mix", flat: "Flat", "3d": "3D book", clay: "Claymorphic", glass: "Glass", foil: "Gold foil" };
export const ART_MODES = { icons: "Icon art", scene: "Category art", shapes: "Simple shapes" };
export const SOURCES = { original: "Original cover", css: "CSS design" };
export const BADGE_CHOICES = { none: "None", reading: "Reading", finished: "Finished" };

const SCRIPTS = [
  [/[؀-ۿ]/, "'Noto Naskh Arabic',Tahoma,serif"],
  [/[ऀ-ॿ]/, "'Noto Serif Devanagari','Nirmala UI',serif"],
  [/[ঀ-৿]/, "'Noto Serif Bengali','Nirmala UI',serif"],
  [/[぀-鿿]/, "'Noto Serif CJK SC',serif"],
];
const FONTS = ["Georgia,serif", "system-ui,sans-serif", "'Trebuchet MS',sans-serif", "ui-monospace,monospace", "'Palatino Linotype',Palatino,serif"];

export const GENRE_OPTIONS = Object.fromEntries(Object.entries(GENRES).map(([k, v]) => [k, v[0]]));

// ---- settings --------------------------------------------------------------------------------------------------
export const DEFAULT_COVER = { source: "original", effect: "auto", theme: "auto", art: "icons", season: "" };

const pick = (value, allowed, fallback) => (Object.hasOwn(allowed, value) ? value : fallback);

/** The site-wide cover settings, with anything unknown replaced by the default. */
export function sanitizeCover(s) {
  const o = s && typeof s === "object" ? s : {};
  return {
    source: pick(o.source, SOURCES, DEFAULT_COVER.source),
    effect: pick(o.effect, EFFECTS, DEFAULT_COVER.effect),
    theme: pick(o.theme, THEMES, DEFAULT_COVER.theme),
    art: pick(o.art, ART_MODES, DEFAULT_COVER.art),
    season: pick(o.season, SEASONS, DEFAULT_COVER.season),
  };
}

/** One book's own settings. Only known keys with valid values survive; empty means "same as all books". */
export function sanitizeBookCover(o) {
  const out = {};
  if (!o || typeof o !== "object") return out;
  if (Object.hasOwn(SOURCES, o.source)) out.source = o.source;
  if (Object.hasOwn(EFFECTS, o.effect)) out.effect = o.effect;
  if (Object.hasOwn(THEMES, o.theme)) out.theme = o.theme;
  if (Object.hasOwn(ART_MODES, o.art)) out.art = o.art;
  if (Object.hasOwn(GENRES, o.genre)) out.genre = o.genre;
  if (typeof o.color === "string" && /^#[0-9a-f]{6}$/i.test(o.color)) out.color = o.color.toLowerCase();
  if (Number.isInteger(o.salt) && o.salt > 0 && o.salt <= 9999) out.salt = o.salt;
  if (Object.hasOwn(BADGE_CHOICES, o.badge)) out.badge = o.badge;
  if (o.lock && typeof o.lock === "object") out.lock = sanitizeCover(o.lock);
  return out;
}

/** The look a book actually gets: its own choices, then its locked look, then the site-wide settings. */
export function resolveCover(main, own = {}) {
  const base = { ...sanitizeCover(main), ...(own.lock || {}) };
  return {
    source: own.source || base.source,
    effect: own.effect || base.effect,
    theme: own.theme || base.theme,
    art: own.art || base.art,
    season: base.season,
    own,
  };
}

// ---- design ----------------------------------------------------------------------------------------------------
/** Deterministic random numbers from text: random("x")(n) is an int in [0, n). */
export function random(text) {
  let s = 2166136261;
  for (const c of text) s = Math.imul(s ^ c.codePointAt(0), 16777619);
  return (n) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

export const bookId = (book) => String(book.slug || book.id || book.title || "");
export const genreOf = (book) =>
  Object.keys(GENRES).find((k) => GENRES[k][5].test(book.title || "")) ||
  Object.keys(GENRES).find((k) => GENRES[k][5].test(book.subjects || "")) ||
  "general";

export function hexHSL(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0), Math.round(l * 100)];
}

/**
 * @param book     { slug|id, title, author, subjects? }
 * @param resolved result of resolveCover()
 * @returns { genre, effect, theme, layout, art, salt, low, vars } where vars are CSS custom properties (no "--")
 */
export function designFor(book, resolved) {
  const o = resolved.own || {};
  const id = bookId(book), title = book.title || "";
  const theme = resolved.theme, look = LOOK[theme], season = resolved.season;
  const salt = o.salt || 0;
  const r = random(id + "|" + salt);
  const genre = o.genre || genreOf(book), g = GENRES[genre];
  const keys = Object.keys(EFFECTS).slice(1), auto = keys[r(keys.length)];
  let effect = resolved.effect;
  if (effect === "auto") effect = look ? "3d" : auto;
  let h = (g[1] + r(g[2] * 2 + 1) - g[2] + 360) % 360, s = g[3] + r(15) - 7, l = g[4] + r(15) - 7;
  if (look) {
    s = look[0] + r(11) - 5;
    l = look[1] + r(7) - 3;
    if (look[2] != null) h = look[2] + r(25) - 12;
  }
  if (SEASON[season]) h = SEASON[season][0] + r(21) - 10;
  if (o.color) [h, s, l] = hexHSL(o.color);
  const clay = effect === "clay" && !look;
  if (clay) l = 76 + r(9); // clay uses soft light colours
  const light = clay || l > 44; // light text on dark, dark text on light
  if (light && !clay) l = Math.max(l, 62);
  if (!light) l = Math.min(l, 40);
  const h2 = (h + [25, 40, 150, 180, 320, 335][r(6)]) % 360;
  const c = (hh, ss, ll, a = 1) => `hsl(${hh} ${ss}% ${ll}% / ${a})`;
  const picked = g[6][r(g[6].length)];
  const shape = SHAPES[SEASON[season] ? SEASON[season][1] : picked];
  const bg = [
    `linear-gradient(${r(360)}deg,${c(h, s, l)},${c(h2, s, light ? l - 6 : l - 8)})`,
    `radial-gradient(circle at ${r(101)}% ${r(101)}%,${c(h2, s, light ? l + 8 : l + 12)},${c(h, s, l)} ${55 + r(35)}%)`,
    `linear-gradient(${r(360)}deg,${c(h, s, l)} ${35 + r(30)}%,${c(h2, s, light ? l - 4 : l - 9)} 0)`,
    c(h, s, l),
  ][r(4)];
  const layout = r(8);
  const words = Math.max(1, ...title.split(/\s+/).map((w) => w.length));
  const script = SCRIPTS.find((x) => x[0].test(title));
  const low = r(2) === 1;
  const c1 = c(h2, Math.min(s + 15, 95), light ? 42 : 68);
  const c2 = c((h2 + 30 + r(90)) % 360, Math.min(s + 10, 90), light ? 58 : 80);
  const pickedFont = FONTS[r(FONTS.length)];
  return {
    genre, effect, theme, layout, art: resolved.art, salt, low,
    vars: {
      bg, ink: light ? c(h, 45, 13) : "#fff", panel: light ? c(h, 60, 92, 0.9) : c(h, 50, 10, 0.78),
      c1, c2,
      font: script ? script[1] : look?.[3] || pickedFont,
      pat: PATTERNS[r(PATTERNS.length)], ps: 9 + r(22) + "cqw",
      as: 34 + r(19) + "cqw", rot: r(31) - 15 + "deg", dx: r(31) - 15 + "%", dy: r(31) - 15 + "%", sc: (35 + r(35)) / 100,
      fs: (words > 8 || title.length > 30 ? 8.5 : 10.5 + r(3)) + "cqw",
      clip: shape.clip || "none", rad: shape.rad || "0", mask: shape.mask || "none",
    },
  };
}
