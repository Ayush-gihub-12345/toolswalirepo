export function textStats(text) {
  const s = String(text || "");
  const words = s.trim() ? s.trim().split(/\s+/).length : 0;
  const sentences = (s.match(/[^.!?\n]+[.!?]+(\s|$)|[^.!?\n]+$/g) || []).filter((x) => x.trim()).length;
  const paragraphs = s.split(/\n\s*\n/).filter((x) => x.trim()).length;
  return {
    characters: s.length,
    charactersNoSpaces: s.replace(/\s/g, "").length,
    words,
    sentences,
    paragraphs,
    lines: s ? s.split("\n").length : 0,
    readingMinutes: words / 220,
    speakingMinutes: words / 130,
  };
}

export const formatMinutes = (m) => {
  if (m <= 0) return "0 sec";
  if (m < 1) return `${Math.max(1, Math.round(m * 60))} sec`;
  const mins = Math.floor(m);
  const sec = Math.round((m - mins) * 60);
  return sec ? `${mins} min ${sec} sec` : `${mins} min`;
};

const words = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export const CASE_MODES = [
  { id: "upper", label: "UPPER CASE" },
  { id: "lower", label: "lower case" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
  { id: "alternate", label: "aLtErNaTe" },
];

export function convertCase(text, mode) {
  const s = String(text || "");
  switch (mode) {
    case "upper": return s.toUpperCase();
    case "lower": return s.toLowerCase();
    case "title": return s.toLowerCase().replace(/(^|[\s\-_(\["'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
    case "sentence": return s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
    case "camel": { const w = words(s); return w.map((x, i) => (i ? cap(x) : x.toLowerCase())).join(""); }
    case "pascal": return words(s).map(cap).join("");
    case "snake": return words(s).map((x) => x.toLowerCase()).join("_");
    case "kebab": return words(s).map((x) => x.toLowerCase()).join("-");
    case "constant": return words(s).map((x) => x.toUpperCase()).join("_");
    case "alternate": { let i = 0; return [...s].map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(""); }
    default: return s;
  }
}

// opts: { sort: "none"|"az"|"za"|"short"|"long", dedupe, trim, removeEmpty, reverse, ignoreCase }
export function lineOps(text, opts = {}) {
  let lines = String(text || "").split(/\r?\n/);
  const before = lines.length;
  if (opts.trim) lines = lines.map((l) => l.trim());
  if (opts.removeEmpty) lines = lines.filter((l) => l.trim() !== "");
  if (opts.dedupe) {
    const seen = new Set();
    lines = lines.filter((l) => {
      const k = opts.ignoreCase ? l.toLowerCase() : l;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  const cmp = (a, b) => a.localeCompare(b, undefined, { sensitivity: opts.ignoreCase ? "accent" : "variant", numeric: true });
  if (opts.sort === "az") lines.sort(cmp);
  else if (opts.sort === "za") lines.sort((a, b) => cmp(b, a));
  else if (opts.sort === "short") lines.sort((a, b) => a.length - b.length || cmp(a, b));
  else if (opts.sort === "long") lines.sort((a, b) => b.length - a.length || cmp(a, b));
  if (opts.reverse) lines.reverse();
  return { text: lines.join("\n"), before, after: lines.length };
}
