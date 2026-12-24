// Where everything sits on each slide, so it can be drawn: text, pictures, tables, shapes and backgrounds,
// with what a slide leaves unsaid taken from its layout, its master and the theme. Charts and SmartArt are not drawn.
import { attr, entries, links, readPart, unXml } from "./xlsx-split.js";

/** Just enough XML: { tag, attrs, kids, text }. */
export function parseXml(source) {
  const root = { tag: "", attrs: "", kids: [], text: "" }, stack = [root];
  for (const m of source.matchAll(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/[^>]*>|<([^\s/>!?]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g)) {
    const top = stack[stack.length - 1];
    if (m[1]) {
      const node = { tag: m[1], attrs: m[2], kids: [], text: "" };
      top.kids.push(node);
      if (!m[3]) stack.push(node);
    } else if (m[4]) top.text += unXml(m[4]);
    else if (m[0].startsWith("</") && stack.length > 1) stack.pop();
  }
  return root;
}
const kid = (n, tag) => n?.kids.find((k) => k.tag === tag);
const path = (n, ...tags) => tags.reduce(kid, n);
const all = (n, tag) => n?.kids.filter((k) => k.tag === tag) || [];
const get = (n, name) => (n ? attr(n.attrs, name) : null);
const num = (n, name) => { const v = get(n, name); return v === null ? null : Number(v); };

const PRESET = { black: "000000", white: "ffffff", red: "ff0000", green: "008000", blue: "0000ff", yellow: "ffff00", gray: "808080" };
/** A colour element's parent (solidFill, buClr ...) -> "#rrggbb" or "rgba()". */
function colorOf(holder, ctx) {
  const c = holder?.kids.find((k) => /^a:(srgbClr|schemeClr|sysClr|prstClr)$/.test(k.tag));
  if (!c) return null;
  let hex = get(c, "val");
  if (c.tag === "a:sysClr") hex = get(c, "lastClr");
  else if (c.tag === "a:prstClr") hex = PRESET[hex];
  else if (c.tag === "a:schemeClr") hex = ctx.theme[ctx.map[hex] || hex];
  if (!/^[0-9a-f]{6}$/i.test(hex || "")) return null;
  let rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const pct = (tag) => { const v = num(kid(c, tag), "val"); return v === null ? null : v / 100000; };
  const mod = pct("a:lumMod"), off = pct("a:lumOff"), tint = pct("a:tint"), shade = pct("a:shade"), alpha = pct("a:alpha");
  if (mod !== null || off !== null) rgb = rgb.map((v) => v * (mod ?? 1) + 255 * (off ?? 0));
  if (tint !== null) rgb = rgb.map((v) => 255 - (255 - v) * tint);
  if (shade !== null) rgb = rgb.map((v) => v * shade);
  rgb = rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))));
  return alpha !== null && alpha < 1 ? `rgba(${rgb},${alpha})` : `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
const fillOf = (props, ctx) => {
  if (!props || kid(props, "a:noFill")) return null;
  const solid = kid(props, "a:solidFill");
  if (solid) return colorOf(solid, ctx);
  const stops = all(path(props, "a:gradFill", "a:gsLst"), "a:gs").map((g) => colorOf(g, ctx)).filter(Boolean);
  return stops.length > 1 ? `linear-gradient(${stops.join(",")})` : stops[0] || null;
};

function boxOf(xfrm) {
  const off = kid(xfrm, "a:off"), ext = kid(xfrm, "a:ext");
  if (!off || !ext) return null;
  return { x: num(off, "x"), y: num(off, "y"), w: num(ext, "cx"), h: num(ext, "cy"), rot: (num(xfrm, "rot") || 0) / 60000 };
}

const phOf = (shape) => path(shape, "p:nvSpPr", "p:nvPr", "p:ph") || path(shape, "p:nvPicPr", "p:nvPr", "p:ph") || path(shape, "p:nvGraphicFramePr", "p:nvPr", "p:ph");
const kindOf = (ph) => { const t = get(ph, "type") || "obj"; return /title/i.test(t) && t !== "subTitle" ? "title" : /^(dt|ftr|sldNum)$/.test(t) ? t : "body"; };
/** The same placeholder on a layout or master. */
function match(tree, ph) {
  const shapes = tree ? tree.kids.filter((s) => phOf(s)) : [];
  const idx = get(ph, "idx");
  return (idx !== null && shapes.find((s) => get(phOf(s), "idx") === idx && kindOf(phOf(s)) === kindOf(ph)))
    || shapes.find((s) => kindOf(phOf(s)) === kindOf(ph));
}

const ALIGN = { l: "left", ctr: "center", r: "right", just: "justify" };
/** `styles` are lstStyle-like nodes, nearest first. */
function textOf(body, styles, ctx, { scheme = "tx1", size = 18, anchor = "t" } = {}, bodies = []) {
  const bodyAttr = (name) => { for (const b of [body, ...bodies]) { const v = get(kid(b, "a:bodyPr"), name); if (v !== null) return v; } return null; };
  const fit = path(body, "a:bodyPr", "a:normAutofit");
  const scale = (num(fit, "fontScale") || 100000) / 100000;
  const auto = {};
  const paragraphs = all(body, "a:p").map((p) => {
    const pPr = kid(p, "a:pPr"), level = num(pPr, "lvl") || 0;
    const chain = [pPr, ...styles.map((s) => kid(s, `a:lvl${level + 1}pPr`))].filter(Boolean);
    const from = (read) => { for (const n of chain) { const v = read(n); if (v !== null && v !== undefined) return v; } return null; };
    const runFrom = (rPr, read) => { for (const n of [rPr, ...chain.map((c) => kid(c, "a:defRPr"))]) { const v = n && read(n); if (v !== null && v !== undefined) return v; } return null; };
    const fallback = colorOf({ kids: [{ tag: "a:schemeClr", attrs: ` val="${scheme}"`, kids: [] }] }, ctx) || "#000000";
    const run = (rPr, text) => ({
      text,
      size: ((runFrom(rPr, (n) => num(n, "sz")) || size * 100) / 100) * scale,
      bold: /^(1|true)$/.test(runFrom(rPr, (n) => get(n, "b")) || ""),
      italic: /^(1|true)$/.test(runFrom(rPr, (n) => get(n, "i")) || ""),
      underline: !["none", null].includes(runFrom(rPr, (n) => get(n, "u"))),
      color: runFrom(rPr, (n) => colorOf(kid(n, "a:solidFill"), ctx)) || fallback,
    });
    const runs = p.kids.flatMap((k) => {
      if (k.tag === "a:br") return [run(kid(k, "a:rPr"), "\n")];
      if (k.tag !== "a:r" && k.tag !== "a:fld") return [];
      const text = k.tag === "a:fld" && get(k, "type") === "slidenum" ? String(ctx.number) : kid(k, "a:t")?.text || "";
      return text ? [run(kid(k, "a:rPr"), text)] : [];
    });
    const bullet = from((n) => (kid(n, "a:buNone") ? "" : kid(n, "a:buChar") ? get(kid(n, "a:buChar"), "char") : kid(n, "a:buAutoNum") ? "#" : null));
    let mark = runs.length ? bullet || "" : "";
    if (mark === "#") mark = `${(auto[level] = (auto[level] || 0) + 1)}.`;
    else if (runs.length) auto[level] = 0;
    return {
      runs: runs.length ? runs : [run(kid(p, "a:endParaRPr"), " ")],
      align: ALIGN[from((n) => get(n, "algn"))] || "left",
      bullet: mark,
      indent: from((n) => num(n, "marL")) || 0,
      hang: from((n) => num(n, "indent")) || 0,
      before: (from((n) => num(path(n, "a:spcBef", "a:spcPts"), "val")) || 0) / 100,
    };
  });
  const inset = (name, d) => { const v = bodyAttr(name); return v === null ? d : Number(v); };
  return {
    paragraphs,
    anchor: bodyAttr("anchor") || anchor,
    inset: [inset("tIns", 45720), inset("rIns", 91440), inset("bIns", 45720), inset("lIns", 91440)],
  };
}

const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", svg: "image/svg+xml" };

/**
 * { width, height, slides: [{ background: { fill, image }, shapes, notes }] } in EMU. A shape is
 * { x, y, w, h, rot, fill, line, round, image?, text?, table? }.
 */
export async function renderDeck(bytes) {
  let files;
  try { files = entries(bytes); } catch { files = null; }
  if (!files?.has("ppt/presentation.xml")) throw new Error("This is not a .pptx file.");
  const cache = new Map(), pictures = new Map();
  const part = async (name) => {
    if (!cache.has(name)) cache.set(name, files.has(name) ? parseXml(await readPart(files.get(name))).kids[0] : null);
    return cache.get(name);
  };
  const picture = async (name) => {
    const mime = MIME[name?.split(".").pop().toLowerCase()];
    if (!mime || !files.has(name)) return null;
    if (!pictures.has(name)) {
      const e = files.get(name);
      const data = e.method === 8 ? new Uint8Array(await new Response(new Blob([e.packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : e.packed.slice();
      pictures.set(name, { mime, data });
    }
    return pictures.get(name);
  };
  const main = await part("ppt/presentation.xml");
  const size = kid(main, "p:sldSz"), width = num(size, "cx") || 12192000, height = num(size, "cy") || 6858000;
  const mainLinks = await links(files, "ppt/presentation.xml");
  const order = all(kid(main, "p:sldIdLst"), "p:sldId").map((s) => mainLinks.find((l) => l.id === get(s, "r:id"))?.to).filter((p) => files.has(p));

  const slides = [];
  for (const [index, slidePart] of order.entries()) {
    const slideLinks = await links(files, slidePart);
    const layoutPart = slideLinks.find((l) => l.type.endsWith("/slideLayout"))?.to;
    const layoutLinks = layoutPart ? await links(files, layoutPart) : [];
    const masterPart = layoutLinks.find((l) => l.type.endsWith("/slideMaster"))?.to;
    const masterLinks = masterPart ? await links(files, masterPart) : [];
    const [slide, layout, master, theme] = await Promise.all([part(slidePart), part(layoutPart), part(masterPart), part(masterLinks.find((l) => l.type.endsWith("/theme"))?.to)]);
    const scheme = {};
    for (const c of path(theme, "a:themeElements", "a:clrScheme")?.kids || []) scheme[c.tag.slice(2)] = get(c.kids[0], "lastClr") || get(c.kids[0], "val");
    const map = { bg1: "lt1", tx1: "dk1", bg2: "lt2", tx2: "dk2" };
    for (const name of Object.keys(map).concat("accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink")) {
      const v = get(kid(master, "p:clrMap"), name);
      if (v) map[name] = v;
    }
    const ctx = { theme: scheme, map, number: index + 1 };
    const trees = [master, layout, slide].map((n) => path(n, "p:cSld", "p:spTree"));
    const styles = kid(master, "p:txStyles");

    const background = { fill: scheme[map.bg1] ? `#${scheme[map.bg1]}` : "#ffffff", image: null };
    for (const [doc, rels] of [[slide, slideLinks], [layout, layoutLinks], [master, masterLinks]]) {
      const bg = path(doc, "p:cSld", "p:bg");
      if (!bg) continue;
      const props = kid(bg, "p:bgPr"), blip = path(props, "a:blipFill", "a:blip");
      if (blip) background.image = await picture(rels.find((l) => l.id === get(blip, "r:embed"))?.to);
      background.fill = fillOf(props, ctx) || colorOf(kid(bg, "p:bgRef"), ctx) || background.fill;
      break;
    }

    const shapes = [];
    /** `level` 0 master, 1 layout, 2 the slide itself. */
    const walk = async (tree, level, rels, place) => {
      for (const node of tree?.kids || []) {
        if (node.tag === "mc:AlternateContent") { await walk(kid(node, "mc:Fallback"), level, rels, place); continue; }
        if (node.tag === "p:grpSp") {
          const x = path(node, "p:grpSpPr", "a:xfrm"), b = boxOf(x), off = kid(x, "a:chOff"), ext = kid(x, "a:chExt");
          if (!b || !off || !ext) { await walk(node, level, rels, place); continue; }
          const sx = b.w / (num(ext, "cx") || 1), sy = b.h / (num(ext, "cy") || 1);
          await walk(node, level, rels, (c) => place({ ...c, x: b.x + (c.x - num(off, "x")) * sx, y: b.y + (c.y - num(off, "y")) * sy, w: c.w * sx, h: c.h * sy }));
          continue;
        }
        if (!/^p:(sp|pic|graphicFrame|cxnSp)$/.test(node.tag)) continue;
        const ph = phOf(node);
        // Placeholders on the master and layout only say where things go; they are not drawn themselves.
        if (ph && level < 2) continue;
        const inLayout = ph && match(trees[1], ph), inMaster = ph && match(trees[0], inLayout ? phOf(inLayout) : ph);
        const spPr = kid(node, "p:spPr");
        const own = boxOf(kid(spPr, "a:xfrm")) || boxOf(kid(node, "p:xfrm"));
        const found = own || boxOf(path(inLayout, "p:spPr", "a:xfrm")) || boxOf(path(inMaster, "p:spPr", "a:xfrm"));
        if (!found) continue;
        const shape = { ...place(found) };
        if (node.tag === "p:pic") {
          shape.image = await picture(rels.find((l) => l.id === get(path(node, "p:blipFill", "a:blip"), "r:embed"))?.to);
        } else if (node.tag === "p:graphicFrame") {
          const table = path(node, "a:graphic", "a:graphicData", "a:tbl");
          if (!table) { shape.text = textOf({ kids: [{ tag: "a:p", attrs: "", kids: [{ tag: "a:r", attrs: "", kids: [{ tag: "a:t", text: "[Chart or diagram]", kids: [], attrs: "" }] }] }] }, [], ctx, { anchor: "ctr" }); shape.line = "#999999"; }
          else {
            const header = get(kid(table, "a:tblPr"), "firstRow") === "1";
            shape.table = {
              cols: all(kid(table, "a:tblGrid"), "a:gridCol").map((c) => num(c, "w")),
              rows: all(table, "a:tr").map((tr, r) => ({
                h: num(tr, "h"),
                cells: all(tr, "a:tc").filter((tc) => !get(tc, "hMerge") && !get(tc, "vMerge")).map((tc) => ({
                  span: num(tc, "gridSpan") || 1,
                  rows: num(tc, "rowSpan") || 1,
                  fill: fillOf(kid(tc, "a:tcPr"), ctx) || (header && !r && scheme.accent1 ? `#${scheme.accent1}` : null),
                  text: textOf(kid(tc, "a:txBody"), [], ctx, { size: 18, scheme: header && !r ? "bg1" : "tx1" }),
                })),
              })),
            };
          }
        } else {
          const style = kid(node, "p:style");
          shape.fill = fillOf(spPr, ctx) || (!kid(spPr, "a:noFill") && !ph ? colorOf(kid(style, "a:fillRef"), ctx) : null) || (ph ? fillOf(kid(inLayout, "p:spPr"), ctx) : null);
          const ln = kid(spPr, "a:ln");
          shape.line = kid(ln, "a:noFill") ? null : fillOf(ln, ctx) || (ph ? null : colorOf(kid(style, "a:lnRef"), ctx));
          if (node.tag === "p:cxnSp") { shape.connector = true; shape.line ||= "#666666"; }
          shape.round = { ellipse: "50%", roundRect: "8%" }[get(kid(spPr, "a:prstGeom"), "prst")] || null;
          const body = kid(node, "p:txBody");
          if (body && all(body, "a:p").some((p) => p.kids.some((k) => k.tag === "a:r" || k.tag === "a:fld"))) {
            const kind = ph ? kindOf(ph) : "other";
            const bodies = [kid(inLayout, "p:txBody"), kid(inMaster, "p:txBody")].filter(Boolean);
            const inherited = [kid(body, "a:lstStyle"), ...bodies.map((b) => kid(b, "a:lstStyle")), kid(styles, kind === "title" ? "p:titleStyle" : kind === "body" ? "p:bodyStyle" : "p:otherStyle")].filter(Boolean);
            const fontRef = colorOf(kid(style, "a:fontRef"), ctx);
            shape.text = textOf(body, inherited, ctx, { size: kind === "title" ? 44 : kind === "body" ? 28 : 18, anchor: style ? "ctr" : "t" }, bodies);
            if (fontRef && shape.fill) for (const p of shape.text.paragraphs) for (const r of p.runs) r.color = fontRef;
          }
        }
        if (shape.image || shape.text || shape.table || shape.fill || shape.line) shapes.push(shape);
      }
    };
    const same = (s) => s;
    if (get(slide, "showMasterSp") !== "0") {
      if (get(layout, "showMasterSp") !== "0") await walk(trees[0], 0, masterLinks, same);
      await walk(trees[1], 1, layoutLinks, same);
    }
    await walk(trees[2], 2, slideLinks, same);

    const notesPart = slideLinks.find((l) => l.type.endsWith("/notesSlide"))?.to;
    const notes = all(path(await part(notesPart), "p:cSld", "p:spTree"), "p:sp").filter((s) => get(phOf(s), "type") === "body")
      .flatMap((s) => all(kid(s, "p:txBody"), "a:p").map((p) => p.kids.map((k) => kid(k, "a:t")?.text || "").join(""))).join("\n").trim();
    slides.push({ background, shapes, notes });
  }
  if (!slides.length) throw new Error("This presentation has no slides.");
  return { width, height, slides };
}
