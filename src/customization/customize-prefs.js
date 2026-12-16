"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_REGION, REGION_OPTIONS } from "./regions";
import { isCountry } from "./regions/countries";
import { detectRegion } from "./regions/detect";
import { DEFAULT_COVER, resolveCover, sanitizeBookCover, sanitizeCover } from "./designs/cover-engine";

// Customization preferences: book badges, widget toggles, region, and book covers.
// Saved in localStorage and mirrored onto <html data-*> attributes so CSS and
// other components can react without prop drilling. Every useCustomize() caller
// stays in sync through the "bq:customize" window event (and "storage" for other tabs).

export const STORAGE_KEY = "bq-customize-v1";
export const CUSTOMIZE_EVENT = "bq:customize";
const MAX_BOOKS = 500;

export { REGION_OPTIONS };

export const BADGE_OPTIONS = [
  { id: "finished", name: "Finished", hint: "Mark books you have finished" },
  { id: "reading", name: "Reading", hint: "Mark books you are reading now" },
];

export const WIDGET_OPTIONS = [
  {
    id: "backToTop",
    name: "Back to top",
    hint: "Floating button that returns to the top of long pages",
  },
  {
    id: "readingProgress",
    name: "Reading progress",
    hint: "Thin bar showing how far you have scrolled",
  },
];

// Whole-site look. "default" is the site as it is (no overrides); the others restyle the shared surfaces, buttons and chips
// (customization/visulals/visual-styles.css). Kid Mode and 3D Mode have their own stylesheets (kidsmode/, three_d_theme/).
export const VISUAL_OPTIONS = [
  { id: "default", name: "Default" },
  { id: "minimal", name: "Minimal" },
  { id: "clay", name: "Claymorphic" },
  { id: "glass", name: "Glassmorphic" },
  { id: "brutal", name: "Neubrutalism" },
  { id: "paper", name: "Paper" },
  { id: "neu", name: "Neumorphic" },
];
export const THEME3D_OPTIONS = [
  { id: "orbit", name: "Studio Orbit", hint: "Soft 360° depth" },
  { id: "shelf", name: "Floating Shelf", hint: "Warm wood tilt" },
  { id: "holo", name: "Holographic", hint: "Prism sheen" },
  { id: "iso", name: "Isometric Stage", hint: "Crisp grid angle" },
];
const VISUAL_IDS = VISUAL_OPTIONS.map((o) => o.id);
const THEME3D_IDS = THEME3D_OPTIONS.map((o) => o.id);

export const DEFAULT_CUSTOMIZE = {
  // Simplified, friendlier reading look (bigger text and touch targets, rounder shapes, a warm accent).
  kidMode: false,
  // Books and cards tilt in 3D; theme3d picks which kind of depth.
  mode3d: false,
  theme3d: "orbit",
  visual: "default",
  badges: { finished: true, reading: true },
  widgets: { backToTop: true, readingProgress: false },
  region: DEFAULT_REGION,
  // true: the region follows what the browser reports (time zone, language) until the reader picks a country.
  regionAuto: true,
  // Site-wide cover look (source original | css, effect, theme, art, season) ...
  cover: DEFAULT_COVER,
  // ... and one book's own choices on top of it, { [book slug]: { source, effect, theme, art, genre, color, salt, badge, lock } }.
  coverBooks: {},
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Before the cover studio there were four fixed designs. Anything saved with them keeps working.
const LEGACY_THEME = { paper: "vintage", midnight: "galaxy", mosaic: "pattern" };
const legacyBook = (id) => (id === "classic" ? { source: "original" } : LEGACY_THEME[id] ? { source: "css", theme: LEGACY_THEME[id] } : null);

function sanitizeBooks(books) {
  const out = {};
  if (!books || typeof books !== "object") return out;
  for (const [slug, o] of Object.entries(books).slice(0, MAX_BOOKS)) {
    if (slug === "__proto__") continue;
    const clean = sanitizeBookCover(o);
    if (Object.keys(clean).length) out[slug] = clean;
  }
  return out;
}

// Saved values can be stale (an option removed later) or hand-edited: fall back to defaults.
export function sanitize(saved) {
  const s = saved && typeof saved === "object" ? saved : {};
  let cover = s.cover, coverBooks = s.coverBooks;
  if (cover === undefined && s.coverDesign) {
    const l = legacyBook(s.coverDesign);
    if (l) cover = { ...DEFAULT_COVER, ...l };
  }
  if (coverBooks === undefined && s.coverOverrides && typeof s.coverOverrides === "object") {
    coverBooks = {};
    for (const [slug, id] of Object.entries(s.coverOverrides)) {
      const l = legacyBook(id);
      if (l) coverBooks[slug] = l;
    }
  }
  return {
    kidMode: s.kidMode === true,
    mode3d: s.mode3d === true,
    theme3d: THEME3D_IDS.includes(s.theme3d) ? s.theme3d : DEFAULT_CUSTOMIZE.theme3d,
    visual: VISUAL_IDS.includes(s.visual) ? s.visual : DEFAULT_CUSTOMIZE.visual,
    badges: { ...DEFAULT_CUSTOMIZE.badges, ...s.badges },
    widgets: { ...DEFAULT_CUSTOMIZE.widgets, ...s.widgets },
    region: isCountry(s.region) ? s.region : DEFAULT_CUSTOMIZE.region,
    // Saved before auto-detect existed: a country other than the default was picked by the reader, so keep it.
    regionAuto: typeof s.regionAuto === "boolean" ? s.regionAuto : !(isCountry(s.region) && s.region !== DEFAULT_REGION),
    cover: sanitizeCover(cover),
    coverBooks: sanitizeBooks(coverBooks),
  };
}

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : DEFAULT_CUSTOMIZE;
  } catch {
    return DEFAULT_CUSTOMIZE;
  }
}

function applyToDocument(prefs) {
  const root = document.documentElement;
  // "original" for real cover images, otherwise the chosen theme of the generated covers.
  root.dataset.coverDesign = prefs.cover.source === "css" ? prefs.cover.theme : "original";
  root.dataset.region = prefs.region;
  // 3D Mode brings its own colors and look (three-d.css), so the chosen visual style is paused while it is on (the choice is kept).
  root.dataset.visual = prefs.mode3d ? "default" : prefs.visual;
  root.dataset.kidMode = String(prefs.kidMode);
  root.dataset.mode3d = String(prefs.mode3d);
  root.dataset.theme3d = prefs.theme3d;
  // The server reads this to pick the home page's books for the reader's country (lib/home-country.js).
  try {
    if (!document.cookie.split("; ").includes(`bq-region=${prefs.region}`)) {
      const domain = /(^|\.)bookqubit\.com$/.test(location.hostname) ? ";domain=.bookqubit.com" : "";
      document.cookie = `bq-region=${prefs.region};path=/;max-age=31536000;samesite=lax${domain}`;
    }
  } catch { /* cookies blocked */ }
  // The server reads this to show only children's books while Kid Mode is on (lib/kid-mode.js). The page reloads when it flips.
  try {
    const want = prefs.kidMode ? "1" : "";
    const has = document.cookie.split("; ").includes("bq-kid=1");
    if (prefs.kidMode !== has) {
      const domain = /(^|\.)bookqubit\.com$/.test(location.hostname) ? ";domain=.bookqubit.com" : "";
      document.cookie = want ? `bq-kid=1;path=/;max-age=31536000;samesite=lax${domain}` : `bq-kid=;path=/;max-age=0;samesite=lax${domain}`;
      // Reload only when the cookie really changed (with cookies blocked it would reload forever).
      if (document.cookie.split("; ").includes("bq-kid=1") === prefs.kidMode) location.reload();
    }
  } catch { /* cookies blocked */ }
  for (const [id, on] of Object.entries(prefs.badges)) {
    root.dataset[`badge${cap(id)}`] = String(on);
  }
  for (const [id, on] of Object.entries(prefs.widgets)) {
    root.dataset[`widget${cap(id)}`] = String(on);
  }
}

// The cover settings for one book, for components that only need that (BookCover renders on every card, so this is
// one cached read plus two listeners, not a full useCustomize()). It reads storage itself rather than
// <html data-cover-design>, which is only set once PrefsMenu has mounted. Returns resolveCover()'s result, the same
// object until something changes. Server and first client render say "original", then it settles on the saved value.
let coverCache = null;
const resolved = new Map();
const coverState = () => (coverCache ??= (({ cover, coverBooks }) => ({ cover, books: coverBooks }))(readStored()));
const SERVER_COVER = resolveCover(DEFAULT_COVER);
function subscribeCover(notify) {
  const reset = (next) => { coverCache = next; resolved.clear(); notify(); };
  const onChange = (e) => reset(e.detail ? { cover: e.detail.cover, books: e.detail.coverBooks || {} } : null);
  const onStorage = (e) => { if (e.key === STORAGE_KEY) reset(null); };
  window.addEventListener(CUSTOMIZE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CUSTOMIZE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
export function useCoverSettings(slug) {
  return useSyncExternalStore(
    subscribeCover,
    () => {
      const key = slug || "";
      if (!resolved.has(key)) {
        const c = coverState();
        resolved.set(key, resolveCover(c.cover, key && Object.hasOwn(c.books, key) ? c.books[key] : {}));
      }
      return resolved.get(key);
    },
    () => SERVER_COVER
  );
}

export function useCustomize() {
  const [prefs, setPrefs] = useState(DEFAULT_CUSTOMIZE);
  const latest = useRef(DEFAULT_CUSTOMIZE);

  // Read saved prefs after mount (localStorage is not available during SSR), then follow
  // changes made by other components on this page or by other tabs.
  useEffect(() => {
    const adopt = (next) => {
      latest.current = next;
      setPrefs(next);
    };
    let saved = readStored();
    // Follow the browser's country until the reader picks one.
    const found = saved.regionAuto ? detectRegion() : null;
    if (found && found !== saved.region) {
      saved = { ...saved, region: found };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage blocked */ }
    }
    adopt(saved);
    applyToDocument(saved);

    const onChange = (e) => {
      if (e.detail && e.detail !== latest.current) adopt(e.detail);
    };
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      const next = readStored();
      adopt(next);
      applyToDocument(next);
    };
    window.addEventListener(CUSTOMIZE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CUSTOMIZE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = useCallback((mutate) => {
    const next = mutate(latest.current);
    latest.current = next;
    setPrefs(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked (private mode); the change still applies for this page.
    }
    applyToDocument(next);
    window.dispatchEvent(new CustomEvent(CUSTOMIZE_EVENT, { detail: next }));
  }, []);

  // Changes one book's own cover settings. A value of "" or null removes that setting; patch === null clears the book.
  const editBook = (slug, edit) =>
    update((p) => {
      const coverBooks = { ...p.coverBooks };
      const next = edit(coverBooks[slug] || {});
      if (!next || !Object.keys(sanitizeBookCover(next)).length) delete coverBooks[slug];
      else {
        if (!(slug in coverBooks) && Object.keys(coverBooks).length >= MAX_BOOKS) delete coverBooks[Object.keys(coverBooks)[0]];
        coverBooks[slug] = sanitizeBookCover(next);
      }
      return { ...p, coverBooks };
    });

  return {
    prefs,
    setBadge: (id, on) => update((p) => ({ ...p, badges: { ...p.badges, [id]: on } })),
    setKidMode: (on) => update((p) => ({ ...p, kidMode: !!on })),
    setMode3d: (on) => update((p) => ({ ...p, mode3d: !!on })),
    // Picking a 3D theme also turns 3D Mode on, so the choice shows at once.
    setTheme3d: (id) => update((p) => ({ ...p, theme3d: THEME3D_IDS.includes(id) ? id : p.theme3d, mode3d: true })),
    setVisual: (id) => update((p) => ({ ...p, visual: VISUAL_IDS.includes(id) ? id : p.visual })),
    setWidget: (id, on) => update((p) => ({ ...p, widgets: { ...p.widgets, [id]: on } })),
    // A country code turns auto-detect off; "auto" turns it back on and uses what the browser reports.
    setRegion: (code) =>
      update((p) =>
        code === "auto" ? { ...p, regionAuto: true, region: detectRegion() || p.region } : { ...p, regionAuto: false, region: code }
      ),
    setCover: (patch) => update((p) => ({ ...p, cover: sanitizeCover({ ...p.cover, ...patch }) })),
    setBookCover: (slug, patch) =>
      editBook(slug, (cur) => {
        if (patch === null) return null;
        const merged = { ...cur };
        for (const [k, v] of Object.entries(patch)) {
          if (v === "" || v == null) delete merged[k];
          else merged[k] = v;
        }
        return merged;
      }),
    // A new random design for this book (the same book always starts from the same one).
    shuffleBookCover: (slug) => editBook(slug, (cur) => ({ ...cur, salt: ((cur.salt || 0) % 9999) + 1 })),
    // Freezes the look the book has now, so later site-wide changes leave it alone; calling again unfreezes it.
    toggleBookLock: (slug, look) =>
      editBook(slug, (cur) => {
        const next = { ...cur };
        if (next.lock) delete next.lock;
        else next.lock = look;
        return next;
      }),
    // Back to the defaults. The country goes back to auto-detect, so it is detected again now.
    resetCustomize: () => update(() => ({ ...DEFAULT_CUSTOMIZE, region: detectRegion() || DEFAULT_CUSTOMIZE.region })),
  };
}
