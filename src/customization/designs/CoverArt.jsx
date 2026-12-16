"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { designFor } from "./cover-engine";
import { iconNames, iconParts, sceneParts } from "./cover-scenes";

// Draws a generated ("CSS design") cover. The look comes from cover-engine.js and the art parts from
// cover-scenes.js; styles are in cover-designs.css. BookCover chooses between this and the real cover image.

// The bundled symbols (about 110 KB) are only fetched when a cover actually uses icon art.
let iconData = null;
let iconLoad = null;
export function useCoverIcons(enabled) {
  const [data, setData] = useState(iconData);
  useEffect(() => {
    if (!enabled) return;
    if (iconData) { setData(iconData); return; }
    let live = true;
    (iconLoad ??= import("./icons-data").then((m) => (iconData = m.default))).then((d) => live && setData(d)).catch(() => {});
    return () => { live = false; };
  }, [enabled]);
  return enabled ? data : null;
}

const urls = new Map();
function iconUrl(name, bodies) {
  if (!urls.has(name)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bodies[name]}</svg>`;
    urls.set(name, `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  return urls.get(name);
}

// One scene part: [left, top, width, height, extra css, text?]. The css strings are static data from cover-scenes.js.
const place = ([l, t, w, h, x], extra) => (el) => {
  if (!el) return;
  el.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%;${x}`;
  extra?.(el);
};

function Scene({ book, design, bodies }) {
  const items = design.art === "icons" ? iconParts(book, design, bodies ? iconNames(design.genre) : []) : null;
  if (items) {
    return (
      <div className="cv-scene">
        {items.map((it, i) => (
          <i key={i} className={it.icon ? "cv-sym" : undefined}
            ref={place(it.rect, it.icon ? (el) => { el.style.setProperty("--icon", iconUrl(it.icon, bodies)); el.style.setProperty("--fill", it.fill); } : null)} />
        ))}
      </div>
    );
  }
  return (
    <div className="cv-scene">
      {sceneParts(book, design).map(([l, t, w, h, x, text], i) => (
        <i key={i} ref={place([l, t, w, h, x])}>{text}</i>
      ))}
    </div>
  );
}

// Shrinks a long title until it fits, then stores the size in cqw so it keeps its proportion when the cover is resized.
function fitTitle(root) {
  const t = root?.querySelector(".cv-t");
  const width = root?.clientWidth;
  if (!t || !width) return;
  t.style.fontSize = "";
  const start = parseFloat(getComputedStyle(t).fontSize);
  let size = start;
  while (size > 8 && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 2)) t.style.fontSize = (size -= 0.5) + "px";
  if (size !== start) t.style.fontSize = ((size / width) * 100).toFixed(2) + "cqw";
}

export default function CoverArt({ book, resolved, badge = null }) {
  const root = useRef(null);
  const bodies = useCoverIcons(resolved.art === "icons");
  const design = useMemo(() => designFor(book, resolved), [book.slug, book.id, book.title, book.subjects, resolved]); // eslint-disable-line react-hooks/exhaustive-deps
  const scened = design.art !== "shapes";
  const style = useMemo(() => Object.fromEntries(Object.entries(design.vars).map(([k, v]) => ["--" + k, v])), [design]);
  useLayoutEffect(() => fitTitle(root.current), [design, book.title, book.author, bodies]);

  return (
    <div ref={root} className={`cv-root cv-fx-${design.effect}`} role="img" aria-label={`Cover of ${book.title}${book.author ? ` by ${book.author}` : ""}`}>
      <div className={`cv-face cv-l${design.layout} cv-th-${design.theme}${scened ? " cv-scened" : ""}${scened && design.low ? " cv-low" : ""}`} style={style}>
        <div className="cv-deco" />
        {scened ? <Scene book={book} design={design} bodies={bodies} /> : <div className="cv-art"><div className="cv-shape" /><div className="cv-shape2" /></div>}
        <div className="cv-label">
          <div className="cv-t" dir="auto">{book.title}</div>
          {book.author ? <div className="cv-a" dir="auto">{book.author}</div> : null}
        </div>
      </div>
      {badge && <div className={`cv-ribbon${badge.kind === "reading" ? " cv-reading" : ""}`}>{badge.text}</div>}
    </div>
  );
}
