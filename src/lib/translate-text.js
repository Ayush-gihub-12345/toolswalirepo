// The pure half of translating the site: what on a page needs it, how a long text is cut, and how listening asks for
// the translated words. Used by the browser and the Worker, which must cut a text the same way.
import { scriptHash, NARRATED_LANGS } from "./narration";

export const MAX_PIECE = 600;

/** Latin letters and no other script: still to be translated. */
export const isEnglish = (s) => /[A-Za-z]{2}/.test(s) && !/(?!\p{Script=Latin})\p{L}/u.test(s) && !/\S@\S+\.\w|:\/\/|^www\./.test(s); // an address is never sent

/** A running text in English, not in another Latin-script language. */
export const looksEnglish = (s) => isEnglish(s) && /(^|\s)(the|and|of|is|are|with|you|your|for|this|that|from)(?=[\s,.!?]|$)/i.test(s);

/** The sentences of a text, none longer than the model takes. */
export function sentences(text) {
  const out = [];
  for (const s of String(text || "").split(/(?<=[.!?।])\s+/)) {
    let rest = s.trim();
    while (rest.length > MAX_PIECE) {
      const at = rest.lastIndexOf(" ", MAX_PIECE);
      const cut = at > 0 ? at : MAX_PIECE;
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA"]);
const BRANDS = /^(BookQubit|Prasang|ComicQubit|AnimeQubit|Apex Play|QubitTools)$/; // our own, left as they are
// Shops, libraries and services: names, so they are spelled by sound ("Amazon" is not a warrior woman).
const PROPER = /^(Amazon|Audible|Kindle|Kobo|AbeBooks|Bookshop(\.org)?|Flipkart|Goodreads|Google( Books)?|Apple Books|Libby|LibriVox|Project Gutenberg|Internet Archive|Open Library|WorldCat|Wikipedia|AniList|MangaDex|Crunchyroll|Netflix|Hulu|Disney\+|Prime Video|Webtoon|Manga Plus|WhatsApp|Telegram|Facebook|Instagram|Pinterest|Reddit|LinkedIn|YouTube)$/;
/** Spellings the sound engine gets wrong. */
export const SPELLED = { hi: { Audible: "ऑडिबल", AbeBooks: "एबीबुक्स", Goodreads: "गुडरीड्स" }, mr: { Audible: "ऑडिबल", AbeBooks: "एबीबुक्स", Goodreads: "गुडरीड्स" } };
// React holds "Finished 3 of 12" as several text nodes. The first takes the whole translation and the rest are emptied;
// this remembers each one's English, so a piece the page changes later is read together with the others again.
const wrote = new WeakMap(); // text node -> { en, out }
const english = (n) => (wrote.get(n)?.out === n.nodeValue ? wrote.get(n).en : n.nodeValue);
const ATTRS = ["aria-label", "placeholder", "title", "alt"];

// A sentence already in another script may still carry English names ("क्या Dune पढ़ने लायक है?"): runs of Latin words
// with at least one ordinary word among them, so ISBN, PDF and "A–Z" are left.
const OTHER_SCRIPT = /(?!\p{Script=Latin})\p{L}/u;
const RUN = /[A-Za-z][A-Za-z0-9'’&.]*(?:(?:\s*[,:&-]\s*|\s+)[A-Za-z0-9][A-Za-z0-9'’&.]*)*/g;
const names = (text) => (/\S@\S|:\/\//.test(text) || !OTHER_SCRIPT.test(text) ? [] : (text.match(RUN) || []).map((r) => r.replace(/[.,:&-]+$/, "")).filter((r) => /[a-z]{2}|[A-Z][a-z]/.test(r) && !BRANDS.test(r)));

// React marks an element once it has taken it over; words changed before that make it redraw the page. Ready-made
// HTML (an article's body) is never marked, so what sits under its holder is read at once.
const key = (el, start) => Object.keys(el).find((k) => k.startsWith(start));
export const GIVE_UP = 30000; // after this long, whatever is still unmarked is not React's
export function attached(el, now) {
  if (now > GIVE_UP || key(el, "__react")) return true;
  for (let up = el.parentElement; up; up = up.parentElement) {
    const props = key(up, "__reactProps");
    if (props || key(up, "__react")) return !!up[props]?.dangerouslySetInnerHTML;
  }
  return false;
}

/** The sound engine leaves an ALL-CAPS word as written; a long one is a shouted word, not an acronym. */
export const sayable = (text) => text.replace(/\b[A-Z]{4,}\b/g, (w) => w[0] + w.slice(1).toLowerCase());

/** Every piece of English under `root`: { node, text, translit, attr? }. `lang` is the language of the page; an element
 * `ready` says no to is left for a later look. */
export function collect(root, lang, ready = () => true, out = [], translit = false, tagged = null) {
  if (root.nodeType === 3) {
    const text = root.nodeValue.trim();
    if (isEnglish(text) && !BRANDS.test(text)) out.push({ node: root, text, translit: translit || PROPER.test(text), ...tagged });
    else for (const name of names(text)) out.push({ node: root, text: name, translit: true, within: true });
    return out;
  }
  if (root.nodeType !== 1 || !ready(root)) return out;
  const tag = root.tagName.toUpperCase();
  if (SKIP.has(tag) && tag !== "TEXTAREA") return out;
  if (root.getAttribute("translate") === "no" && root.tagName !== "HTML") return out;
  if (root.hasAttribute("data-no-translate") || (root.getAttribute("contenteditable") ?? "false") !== "false") return out;
  // An option without a value is submitted as its own words.
  if (root.tagName.toUpperCase() === "OPTION" && !root.hasAttribute("value")) return out;
  // Text tagged as some other language stays as written. English is translated like the rest, verses too, and its
  // element takes the new language so it is read aloud correctly.
  const own = root.getAttribute("lang");
  if (own && own !== lang && own !== "en") return out;
  if (own === "en" && lang !== "en") tagged = { retag: root, as: lang };
  let spelled = translit || root.hasAttribute("data-translit");
  for (const attr of ATTRS) {
    const text = root.getAttribute(attr)?.trim();
    if (text && isEnglish(text) && !BRANDS.test(text)) out.push({ node: root, attr, text, translit: spelled || PROPER.test(text) });
    else if (text) for (const name of names(text)) out.push({ node: root, attr, text: name, translit: true, within: true });
  }
  if (tag === "TEXTAREA") return out; // what the reader typed is never read
  const kids = [...root.childNodes];
  const pieces = kids.filter((n) => n.nodeType === 3);
  if (pieces.length > 1 && kids.every((n) => n.nodeType === 3 || n.nodeType === 8)) {
    if (pieces.every((n) => wrote.get(n)?.out === n.nodeValue)) return out;
    const text = pieces.map(english).join("").trim();
    if (!OTHER_SCRIPT.test(text)) {
      if (isEnglish(text) && !BRANDS.test(text)) out.push({ nodes: pieces, was: pieces.map((n) => n.nodeValue).join(""), text, translit: spelled || PROPER.test(text), ...tagged });
      return out;
    }
    spelled = true; // a sentence in the reader's script with an English piece: that piece is a name
  }
  for (const child of kids) collect(child, lang, ready, out, spelled, tagged);
  return out;
}

const RIGHT_TO_LEFT = new Set(["ur", "ar", "fa"]);
function retag({ retag: el, as }) {
  if (!el) return;
  el.setAttribute("lang", as);
  if (el.getAttribute("dir") === "ltr" && RIGHT_TO_LEFT.has(as)) el.setAttribute("dir", "rtl");
}

/** Writes a translation where the English was, unless the page has changed it meanwhile. True when written. */
export function apply(item, out) {
  if (!out || out === item.text) return false;
  const { node, nodes, attr, text } = item;
  if (nodes) {
    if (nodes.map((n) => n.nodeValue).join("") !== item.was) return false;
    const source = nodes.map(english);
    const whole = source.join("").replace(text, () => out);
    nodes.forEach((n, i) => { n.nodeValue = i ? "" : whole; wrote.set(n, { en: source[i], out: n.nodeValue }); });
    retag(item);
    return true;
  }
  const current = attr ? node.getAttribute(attr) : node.nodeValue;
  if (item.within ? !current?.includes(text) : current?.trim() !== text) return false;
  const next = current.replace(text, () => out);
  if (attr) node.setAttribute(attr, next);
  else node.nodeValue = next;
  retag(item);
  return true;
}

const POEM = /^\/[a-z]{2}\/prasang\/(poem|voices|persian)\/([^?#]+)/;

/** How the poetry translator is asked for the poem on this page address. */
export function poemQuery(href) {
  const m = POEM.exec(href || "");
  if (!m) return null;
  const [, kind, rest] = m;
  if (kind === "voices") return new URLSearchParams({ kind: "voice", id: rest }).toString();
  if (kind === "persian") return new URLSearchParams({ kind: "persian", path: `/${rest}` }).toString();
  const [poet, title] = rest.split("/");
  return new URLSearchParams({ kind: "poem", poet, title }).toString();
}

/** The same narration address for the translated words; null when the narrator cannot make it. */
export function translatedAudioUrl(src, text, lang) {
  if (!src?.startsWith("/api/narrate?") || !NARRATED_LANGS.has(lang)) return null;
  const q = new URLSearchParams(src.split("?")[1]);
  q.set("tl", lang);
  q.set("h", scriptHash(text));
  return `/api/narrate?${q}`;
}
