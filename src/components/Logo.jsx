// The marks of BookQubit and its apps: one family of rounded tiles, each with a bold white shape, drawn as SVG so they stay
// crisp at every size (the favicons and app icons are made from the same drawings, scripts/generate-icons.mjs).
//   books    violet, the "bq" monogram whose q-tail is a speech bubble
//   chapters a picture, not a drawing (Picture below)
//   prasang  a picture, not a drawing (Picture below)
//   comics   a picture, not a drawing      play     green, a play button      qubittools  violet, a Q with a T for its tail
//   academy  amber, a cap over a book      think    violet, a thought cloud   anime       a picture, not a drawing (Picture below)
//   apexcomic  pink to blue, a speech bubble with an A
// The colours are fixed: a logo does not change with the theme. On the dev deployment every tile is red with yellow
// shapes, so it is never mistaken for the live site.
import { isDevEnv } from "@/lib/env";

export const MARKS = {
  books: { name: "BookQubit", from: "#7a1fff", to: "#4a00ff" },
  chapters: { name: "Chapters", from: "#ff9a3d", to: "#f0471b" },
  prasang: { name: "Prasang", from: "#5c9e14", to: "#0b5a2a" },
  comics: { name: "ComicQubit", from: "#ff5a5f", to: "#b4232a" },
  play: { name: "Apex Play", from: "#16c98d", to: "#047857" },
  qubittools: { name: "QubitTools", from: "#4f1dff", to: "#4f1dff" },
  academy: { name: "BookQubit Academy", from: "#fbbf24", to: "#b45309" },
  think: { name: "Kan't Think", from: "#a78bfa", to: "#6d28d9" },
  anime: { name: "AnimeQubit", from: "#ff5fa2", to: "#7c3aed" },
  apexcomic: { name: "Apex Comic", from: "#ff4fa3", to: "#5b8cff" },
};

/** The white shapes of each mark on a 100 x 100 tile. `ink` is the glyph colour, `cut` the colour of cut-outs. */
const QT_TILE = "#4f1dff";

export function markShapes(app, ink = "#fff", cut = null) {
  if (app === "play") return <path fill={ink} stroke={ink} strokeWidth="10" strokeLinejoin="round" d="M38 27 74 50 38 73Z" />;
  if (app === "apexcomic") return (
    <>
      {/* a comic speech bubble with an A punched out of it */}
      <path fill={ink} d="M18 20h64a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H54L33 92V74H18a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8Z" />
      <path fill={cut || "#9b5de5"} fillRule="evenodd" d="M50 30 67 67h-9l-3-8H45l-3 8h-9ZM47.4 52h5.2L50 44.5Z" />
    </>
  );
  if (app === "qubittools") return (
    // A Q whose tail is the stem of a T, with a cyan dot: drawn on a 1024 grid, cropped tight to the mark.
    <g transform="scale(0.172414) translate(-227 -220)">
      <path fill={ink} fillRule="evenodd" d="M297 510a212 212 0 1 0 424 0a212 212 0 1 0-424 0ZM347 510a162 162 0 1 0 324 0a162 162 0 1 0-324 0Z" />
      {/* the gap in the ring where the tail leaves it, in the tile's colour */}
      <path fill={cut || QT_TILE} d="M534 608 606 536 776 706 704 778Z" />
      <path fill={ink} d="M494 534 532 496 739 703H663Z" />
      <path fill={ink} d="M424 573 570 426 602 458 456 605Z" />
      <circle cx="450" cy="452" r="32" fill={cut ? ink : "#00d8ff"} />
    </g>
  );
  if (app === "academy") return (
    <>
      {/* a graduation cap over an open book */}
      <path fill={ink} d="M50 12 88 28 50 44 12 28Z" />
      <path fill={ink} d="M29 39v10c0 5 9 9 21 9s21-4 21-9V39L50 48Z" />
      <path fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" d="M82 31v17" />
      <circle cx="82" cy="51" r="4" fill={ink} />
      <path fill={ink} d="M14 61c13-4 26-2 34 4v24c-8-5-21-7-34-3ZM86 61c-13-4-26-2-34 4v24c8-5 21-7 34-3Z" />
    </>
  );
  if (app === "think") return (
    <g fill={ink}>
      <circle cx="40" cy="44" r="17" /><circle cx="60" cy="39" r="19" /><circle cx="68" cy="57" r="15" /><circle cx="46" cy="60" r="15" />
      <circle cx="28" cy="77" r="6" /><circle cx="19" cy="87" r="3.6" />
    </g>
  );
  // bq: the letters are white shapes with their counters punched out, so the tile shows through.
  return (
    <>
      <path fill={ink} fillRule="evenodd" d="M22.1 25.6H30.9V39.77A14.8 14.8 0 0 1 50.75 48.08A14.8 14.8 0 0 1 79.4 53.3V75.8L69.5 67.27A14.8 14.8 0 0 1 50.75 58.52A14.8 14.8 0 0 1 22.1 53.3Z M30.3 53.3a8.3 8.3 0 1 0 16.6 0a8.3 8.3 0 1 0-16.6 0Z M55.3 53.3a8.3 8.3 0 1 0 16.6 0a8.3 8.3 0 1 0-16.6 0Z" />
      <path fill={ink} d="M62.2 58.4 65.6 55 72 60.6V64.6L68.2 61.4 64.4 61.1Z" />
    </>
  );
}

// AnimeQubit's, ComicQubit's, Chapters' and Prasang's logos are pictures (made by scripts/picture-icons.mjs from scripts/assets/).
const PICTURES = { anime: "rounded-full", comics: "", chapters: "", prasang: "" };

function Picture({ app, size, className = "", title, grey = false }) {
  const src = `/icons/${app}/logo-${size > 48 ? 256 : size > 24 ? 128 : 64}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={size} height={size} alt={title || ""} aria-hidden={title ? undefined : true} decoding="async"
      className={`shrink-0 ${PICTURES[app]} ${grey ? "grayscale opacity-70" : ""} ${className}`} style={{ width: size, height: size }} />
  );
}

/** BookQubit's earlier tile, the name in two lines: the Chapters home wears it with an orange "Chapters" tag across it. */
export function ClassicTile({ size = 42 }) {
  const dev = isDevEnv();
  return (
    <span aria-hidden className="inline-grid shrink-0 place-items-center text-center"
      style={{ fontFamily: "var(--font-fraunces), Georgia, 'Times New Roman', serif", fontWeight: 600, width: size, height: size, borderRadius: "22%", color: dev ? "#ffdd00" : "#fff", background: dev ? "#b91c1c" : "#5B4BDB", fontSize: Math.max(8, Math.round(size * 0.3)), lineHeight: 0.9, letterSpacing: "-0.01em" }}>
      <span>book<br />Qubit</span>
    </span>
  );
}

/** One app's mark. `size` is the tile's width and height in px. */
export function BrandMark({ app = "books", size = 40, className = "", title }) {
  if (app in PICTURES) return <Picture app={app} size={size} className={className} title={title} />;
  const m = MARKS[app] || MARKS.books;
  const dev = isDevEnv();
  // The tile is the svg's own CSS background, not an SVG gradient: a gradient needs an id, and useId() came out
  // different on the server and in the browser, which broke hydration on every page.
  const tile = { background: dev ? "#b91c1c" : `linear-gradient(to bottom left, ${m.from}, ${m.to})`, borderRadius: "22%" };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 ${className}`} style={tile}
      role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {markShapes(app, dev ? "#ffdd00" : "#fff", dev ? "#b91c1c" : null)}
    </svg>
  );
}

/** One app's shape without its tile, in the text colour around it. `cut` is the colour behind it. */
export function MonoMark({ app, size = 22, cut = "var(--surface)", className = "" }) {
  if (app in PICTURES) return <Picture app={app} size={size} className={className} grey />;
  return (
    <svg viewBox="8 8 84 84" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden>
      {markShapes(app, "currentColor", cut)}
    </svg>
  );
}

/** BookQubit's mark, for headers. Kept under its old name for existing imports. */
export function LogoLockup({ size = 44, className = "", title }) {
  return <BrandMark app="books" size={size} className={className} title={title} />;
}

/** Compact BookQubit mark for small spots. */
export function LogoMark({ size = 34, className = "", title }) {
  return <BrandMark app="books" size={size} className={className} title={title} />;
}

/** Kept for existing imports: the mark carries the brand, so there is no separate wordmark. */
export function Wordmark() { return null; }

export default function Logo({ size = 44, className = "" }) {
  return <BrandMark app="books" size={size} className={className} />;
}
