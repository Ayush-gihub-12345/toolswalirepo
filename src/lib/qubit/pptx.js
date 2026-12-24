// Read, make and rearrange .pptx files. Editing keeps every slide part as it was, so designs and pictures stay.
import { makeZip } from "./zip.js";
import { attr, entries, links, reach, readPart, relsOf, resolve, tags, unXml, writePart } from "./xlsx-split.js";
import { casePlan, editText, replacer } from "./docx-edit.js";

const MAIN = "ppt/presentation.xml";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const xml = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const zipOf = (files) => makeZip([...files].map(([name, e]) => ({ name, ...e })));
const bytesOf = async (e) => (e.method === 8 ? new Uint8Array(await new Response(new Blob([e.packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : e.packed.slice());

function open(bytes) {
  let files;
  try { files = entries(bytes); } catch { files = null; }
  if (!files?.has(MAIN)) throw new Error("This is not a .pptx file.");
  return files;
}

/** The slides in showing order: [{ tag, rid, part }] */
async function slideList(files) {
  const main = await readPart(files.get(MAIN)), rels = await links(files, MAIN);
  return (main.match(tags("sldId")) || []).map((tag) => {
    const rid = attr(tag, "r:id");
    return { tag, rid, part: rels.find((l) => l.id === rid)?.to };
  }).filter((s) => files.has(s.part));
}

const paragraphs = (source) => (source.match(/<a:p[\s>][\s\S]*?<\/a:p>/g) || [])
  .map((p) => unXml((p.match(/<a:t>[^<]*<\/a:t>|<a:br\b[^>]*\/>/g) || []).map((t) => (t.startsWith("<a:br") ? " " : t.slice(5, -6))).join("")).trim())
  .filter(Boolean);
const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff", svg: "image/svg+xml", emf: "image/x-emf", wmf: "image/x-wmf" };
const mimeOf = (name) => MIME[name.split(".").pop().toLowerCase()] || "";

/** [{ title, lines, images: [{ name, mime, data }], notes }] in showing order. */
export async function readDeck(bytes) {
  const files = open(bytes), out = [];
  for (const { part } of await slideList(files)) {
    const source = await readPart(files.get(part)), rels = await links(files, part);
    const shapes = source.match(/<p:(sp|graphicFrame)>[\s\S]*?<\/p:\1>/g) || [];
    const heading = shapes.find((s) => /<p:ph\b[^>]*type="(title|ctrTitle)"/.test(s));
    const title = heading ? paragraphs(heading).join(" ") : "";
    const lines = shapes.filter((s) => s !== heading && !/<p:ph\b[^>]*type="(sldNum|dt|ftr)"/.test(s)).flatMap(paragraphs);
    const images = [];
    for (const l of rels) if (l.type.endsWith("/image") && files.has(l.to)) images.push({ name: l.to.split("/").pop(), mime: mimeOf(l.to), data: await bytesOf(files.get(l.to)) });
    const note = rels.find((l) => l.type.endsWith("/notesSlide"));
    const notes = note && files.has(note.to)
      ? ((await readPart(files.get(note.to))).match(/<p:sp>[\s\S]*?<\/p:sp>/g) || []).filter((s) => /type="body"/.test(s)).flatMap(paragraphs).join("\n")
      : "";
    out.push({ title, lines, images, notes });
  }
  return out;
}

/** Every picture in the file once: [{ name, mime, data }] */
export async function deckPictures(bytes) {
  const out = [];
  for (const [name, e] of open(bytes)) if (name.startsWith("ppt/media/") && !/\.(mp4|m4a|mp3|wav|wmv|avi|mov)$/i.test(name)) out.push({ name: name.slice(10), mime: mimeOf(name), data: await bytesOf(e) });
  return out;
}

export function deckText(slides, markdown = false) {
  return slides.map((s, i) => {
    const title = s.title || `Slide ${i + 1}`;
    const body = s.lines.map((l) => (markdown ? `- ${l}` : l));
    const notes = s.notes ? ["", markdown ? `> Notes: ${s.notes.replace(/\n/g, " ")}` : `Notes: ${s.notes}`] : [];
    return [markdown ? `## ${title}` : `Slide ${i + 1}: ${s.title}`.replace(/: $/, ""), "", ...body, ...notes].join("\n").trimEnd();
  }).join("\n\n");
}

export function deckStats(slides) {
  const words = (t) => (t.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || []).length;
  const onSlides = slides.reduce((n, s) => n + words([s.title, ...s.lines].join(" ")), 0);
  const inNotes = slides.reduce((n, s) => n + words(s.notes), 0);
  return {
    slides: slides.length,
    words: onSlides,
    notesWords: inNotes,
    pictures: slides.reduce((n, s) => n + s.images.length, 0),
    // About 130 spoken words a minute, and never less than 20 seconds for a slide.
    minutes: Math.max(1, Math.round(slides.reduce((n, s) => n + Math.max(20, ((inNotes ? words(s.notes) : words([s.title, ...s.lines].join(" "))) / 130) * 60), 0) / 60)),
    busiest: slides.reduce((best, s, i) => { const n = words([s.title, ...s.lines].join(" ")); return n > best.words ? { slide: i + 1, words: n } : best; }, { slide: 0, words: 0 }),
  };
}

const EDITABLE = /^ppt\/(slides\/slide\d+|notesSlides\/notesSlide\d+)\.xml$/;
export async function replaceInDeck(bytes, find, to, options) {
  const r = replacer(find, to, options);
  const data = await editText(open(bytes), EDITABLE, "a", r.plan);
  return { data, count: r.count };
}
export const changeDeckCase = (bytes, convert) => editText(open(bytes), EDITABLE, "a", casePlan(convert));

/** "1-3, 5" -> [0, 1, 2, 4] */
export function parseSlides(text, count) {
  const out = [];
  for (const piece of String(text).split(",").map((p) => p.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(piece);
    const a = Number(m?.[1]), b = Number(m?.[2] ?? m?.[1]);
    if (!m || a < 1 || b < 1 || a > count || b > count) throw new Error(`Use slide numbers from 1 to ${count}, for example 1-3, 5.`);
    for (let n = a; ; n += a <= b ? 1 : -1) { if (!out.includes(n - 1)) out.push(n - 1); if (n === b) break; }
  }
  if (!out.length) throw new Error("Type the slide numbers, for example 1-3, 5.");
  return out;
}

/** A deck with the slides at `order` (0-based, any order, each at most once). Parts only other slides used are left out. */
export async function pickSlides(bytes, order) {
  const files = open(bytes), slides = await slideList(files);
  const chosen = [...new Set(order)].map((i) => slides[i]).filter(Boolean);
  if (!chosen.length) throw new Error("Keep at least one slide.");
  const gone = slides.filter((s) => !chosen.includes(s));
  let main = await readPart(files.get(MAIN));
  main = main.replace(/(<p:sldIdLst>)[\s\S]*?(<\/p:sldIdLst>)/, (_, a, b) => a + chosen.map((s) => s.tag).join("") + b)
    // Sections and custom shows name slides that may be gone.
    .replace(/<p:custShowLst>[\s\S]*?<\/p:custShowLst>/, "")
    .replace(/<p:ext\b[^>]*>(?:(?!<\/p:ext>)[\s\S])*?<p14:sectionLst[\s\S]*?<\/p14:sectionLst>\s*<\/p:ext>/, "")
    .replace(/<p:extLst>\s*<\/p:extLst>/, "");
  let rels = await readPart(files.get(relsOf(MAIN)));
  for (const s of gone) rels = rels.replace(tags("Relationship"), (t) => (attr(t, "Id") === s.rid ? "" : t));
  const out = new Map(files);
  out.set(MAIN, await writePart(main));
  out.set(relsOf(MAIN), await writePart(rels));
  // Drop the slides that left, with their notes, and then whatever nothing points at any more.
  const drop = new Set();
  for (const s of gone) {
    drop.add(s.part);
    for (const l of await links(files, s.part)) if (l.type.endsWith("/notesSlide")) drop.add(l.to);
  }
  for (const p of drop) { out.delete(p); out.delete(relsOf(p)); }
  const used = await reach(out, "");
  for (const name of [...out.keys()]) {
    if (/^ppt\/(media|charts|embeddings|diagrams|tags)\/[^_]/.test(name) && !name.includes("/_rels/") && !used.has(name)) { out.delete(name); out.delete(relsOf(name)); }
  }
  let types = await readPart(files.get("[Content_Types].xml"));
  types = types.replace(tags("Override"), (t) => (out.has(attr(t, "PartName").slice(1)) ? t : ""));
  out.set("[Content_Types].xml", await writePart(types));
  return zipOf(out);
}

export const slideCount = async (bytes) => (await slideList(open(bytes))).length;

/** The first deck with the slides of the others added after its own. Added slides take the first deck's layouts. */
export async function mergeDecks(list) {
  if (list.length < 2) throw new Error("Add two or more files.");
  const files = open(list[0]), out = new Map(files);
  let types = await readPart(files.get("[Content_Types].xml")), main = await readPart(files.get(MAIN)), rels = await readPart(files.get(relsOf(MAIN)));
  const nameOf = async (map, part) => /<p:cSld\b[^>]*\sname="([^"]*)"/.exec(await readPart(map.get(part)))?.[1] || "";
  const typeOf = async (map, part) => /<p:sldLayout\b[^>]*\stype="([^"]*)"/.exec(await readPart(map.get(part)))?.[1] || "";
  const layouts = [];
  for (const part of files.keys()) if (/^ppt\/slideLayouts\/[^/]+\.xml$/.test(part)) layouts.push({ part, name: await nameOf(files, part), type: await typeOf(files, part) });
  if (!layouts.length) throw new Error("The first file has no slide layouts.");
  let slideId = Math.max(255, ...(main.match(tags("sldId")) || []).map((t) => Number(attr(t, "id"))));
  for (let n = 1; n < list.length; n++) {
    const other = open(list[n]), theirTypes = await readPart(other.get("[Content_Types].xml"));
    const moved = new Map();
    const newName = (part) => part.replace(/([^/]*)$/, `m${n}_$1`);
    const declare = (from, to) => {
      const override = (theirTypes.match(tags("Override")) || []).find((t) => attr(t, "PartName") === `/${from}`);
      if (override) types = types.replace("</Types>", () => `<Override PartName="/${to}" ContentType="${attr(override, "ContentType")}"/></Types>`);
      else {
        const ext = from.split(".").pop(), d = (theirTypes.match(tags("Default")) || []).find((t) => attr(t, "Extension")?.toLowerCase() === ext.toLowerCase());
        if (d && !new RegExp(`Extension="${ext}"`, "i").test(types)) types = types.replace("</Types>", () => `${d}</Types>`);
      }
    };
    /** Bring one part over, with everything it points at. */
    const carry = async (part) => {
      if (moved.has(part)) return moved.get(part);
      const to = newName(part);
      moved.set(part, to);
      out.set(to, other.get(part));
      declare(part, to);
      const relFile = relsOf(part);
      if (!other.has(relFile)) return to;
      let own = await readPart(other.get(relFile));
      for (const tag of own.match(tags("Relationship")) || []) {
        if (attr(tag, "TargetMode") === "External") continue;
        const target = resolve(part, attr(tag, "Target")), type = attr(tag, "Type") || "";
        let next = null;
        if (type.endsWith("/slideLayout")) {
          const name = await nameOf(other, target), kind = await typeOf(other, target);
          next = (layouts.find((l) => kind && l.type === kind) || layouts.find((l) => l.name === name) || layouts.find((l) => l.type === "obj") || layouts[0]).part;
        } else if (!type.endsWith("/notesSlide") && !type.endsWith("/comments") && !type.endsWith("/slide") && other.has(target)) next = await carry(target);
        own = own.replace(tag, () => (next ? tag.replace(/Target="[^"]*"/, `Target="/${next}"`) : ""));
      }
      out.set(relsOf(to), await writePart(own));
      return to;
    };
    for (const s of await slideList(other)) {
      const to = await carry(s.part), rid = `rIdM${++slideId}`;
      rels = rels.replace("</Relationships>", () => `<Relationship Id="${rid}" Type="${R}/slide" Target="/${to}"/></Relationships>`);
      main = main.replace("</p:sldIdLst>", () => `<p:sldId id="${slideId}" r:id="${rid}"/></p:sldIdLst>`);
    }
  }
  out.set(MAIN, await writePart(main));
  out.set(relsOf(MAIN), await writePart(rels));
  out.set("[Content_Types].xml", await writePart(types));
  return zipOf(out);
}

// ---------- Making a deck ----------
export const DECK_THEMES = [
  { id: "blue", name: "Blue", bg: "FFFFFF", text: "1F2937", accent: "1D4ED8" },
  { id: "dark", name: "Dark", bg: "111827", text: "F9FAFB", accent: "38BDF8" },
  { id: "green", name: "Green", bg: "F7FBF7", text: "1F2937", accent: "15803D" },
  { id: "warm", name: "Warm", bg: "FFFBF2", text: "3F2A14", accent: "C2410C" },
];

/** textToBlocks output -> slides. A heading or a --- starts a slide; long slides carry on to the next. */
export function blocksToSlides(blocks, perSlide = 7) {
  const slides = [];
  let now = null;
  const start = (title) => { now = { title, bullets: [], table: null }; slides.push(now); };
  const plain = (runs) => runs.map((r) => r.text).join("");
  for (const b of blocks) {
    if (b.type === "h" && b.level < 3) { start(plain(b.runs)); continue; }
    if (b.type === "break") { now = null; continue; }
    if (!now) start("");
    if (now.table || (b.type === "table" && now.bullets.length)) start(now.title);
    if (b.type === "table") { now.table = b.rows.slice(0, 14); continue; }
    if (now.bullets.length >= perSlide) start(now.title);
    now.bullets.push(plain(b.runs));
  }
  return slides;
}

const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const W = 12192000, H = 6858000;
const TREE = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
const xfrm = (x, y, cx, cy, ns = "a") => `<${ns}:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></${ns}:xfrm>`;
const holder = (id, name, ph, box, body, anchor = "", style = "") => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr>${box ? xfrm(...box) : ""}</p:spPr><p:txBody><a:bodyPr${anchor ? ` anchor="${anchor}"` : ""}><a:normAutofit/></a:bodyPr><a:lstStyle>${style}</a:lstStyle>${body}</p:txBody></p:sp>`;
const para = (text, props = "") => `<a:p><a:r><a:rPr lang="en-US"${props}/><a:t>${xml(text)}</a:t></a:r></a:p>`;

function tableXml(rows) {
  const cols = Math.max(...rows.map((r) => r.length)), total = W - 1676400, cw = Math.floor(total / cols);
  const line = (n) => `<a:${n} w="9525"><a:solidFill><a:srgbClr val="999999"/></a:solidFill></a:${n}>`;
  const borders = ["lnL", "lnR", "lnT", "lnB"].map(line).join("");
  const body = rows.map((r, i) => `<a:tr h="370840">${Array.from({ length: cols }, (_, c) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1600"${i ? "" : ' b="1"'}>${i ? "" : '<a:solidFill><a:schemeClr val="bg1"/></a:solidFill>'}</a:rPr><a:t>${xml(r[c] || "")}</a:t></a:r></a:p></a:txBody><a:tcPr>${borders}${i ? "<a:noFill/>" : '<a:solidFill><a:schemeClr val="accent1"/></a:solidFill>'}</a:tcPr></a:tc>`).join("")}</a:tr>`).join("");
  return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="Table"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>${xfrm(838200, 1825625, cw * cols, 370840 * rows.length, "p")}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${`<a:gridCol w="${cw}"/>`.repeat(cols)}</a:tblGrid>${body}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}

/** A picture as large as the slide allows without stretching it. */
function pictureXml(image) {
  const scale = Math.min(W / image.width, H / image.height);
  const cx = Math.round(image.width * scale), cy = Math.round(image.height * scale);
  return `<p:pic><p:nvPicPr><p:cNvPr id="5" name="Picture"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(Math.round((W - cx) / 2), Math.round((H - cy) / 2), cx, cy)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
}

function themeXml(t) {
  const c = (name, val) => `<a:${name}><a:srgbClr val="${val}"/></a:${name}>`;
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const line = `<a:ln w="9525">${fill}</a:ln>`;
  const font = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
  return `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${t.name}"><a:themeElements><a:clrScheme name="${t.name}">${c("dk1", t.text)}${c("lt1", t.bg)}${c("dk2", t.text)}${c("lt2", t.bg)}${c("accent1", t.accent)}${c("accent2", "C2410C")}${c("accent3", "15803D")}${c("accent4", "7C3AED")}${c("accent5", "0891B2")}${c("accent6", "DB2777")}${c("hlink", t.accent)}${c("folHlink", t.accent)}</a:clrScheme><a:fontScheme name="Office"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${"<a:effectStyle><a:effectLst/></a:effectStyle>".repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
}

/**
 * Slides -> a 16:9 .pptx. A slide is { title, bullets, table } or { image: { data, ext: "png" | "jpeg", width, height } }.
 * The first slide of words with no list under its title becomes a title slide.
 */
export function buildPptx(slides, { theme = "blue", title = "" } = {}) {
  if (!slides.length) throw new Error("There is nothing to put on a slide.");
  if (slides.length > 300) throw new Error("That is more than 300 slides.");
  const t = DECK_THEMES.find((x) => x.id === theme) || DECK_THEMES[0];
  const enc = new TextEncoder(), parts = [];
  const add = (name, text) => parts.push({ name, data: enc.encode(text) });
  const rel = (list) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${type}" Target="${target}"/>`).join("")}</Relationships>`;
  const type = (part, kind) => `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${kind}+xml"/>`;

  slides.forEach((s, i) => {
    const n = i + 1, links = [["rId1", `${R}/slideLayout`, `../slideLayouts/slideLayout${s.image ? 3 : i === 0 && !s.table && s.bullets.length <= 2 ? 1 : 2}.xml`]];
    let shapes;
    if (s.image) {
      parts.push({ name: `ppt/media/image${n}.${s.image.ext}`, data: s.image.data });
      links.push(["rId2", `${R}/image`, `../media/image${n}.${s.image.ext}`]);
      shapes = pictureXml(s.image);
    } else {
      const cover = links[0][2].endsWith("1.xml");
      shapes = holder(2, "Title", cover ? 'type="ctrTitle"' : 'type="title"', null, para(s.title));
      if (s.table) shapes += tableXml(s.table);
      else if (s.bullets.length) shapes += holder(3, "Content", cover ? 'type="subTitle" idx="1"' : 'idx="1"', null, s.bullets.map((b) => para(b)).join(""));
    }
    add(`ppt/slides/slide${n}.xml`, `${HEAD}<p:sld ${NS}><p:cSld><p:spTree>${TREE}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
    add(`ppt/slides/_rels/slide${n}.xml.rels`, rel(links));
  });

  const layout = (n, kind, name, shapes) => {
    add(`ppt/slideLayouts/slideLayout${n}.xml`, `${HEAD}<p:sldLayout ${NS} type="${kind}" preserve="1"><p:cSld name="${name}"><p:spTree>${TREE}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
    add(`ppt/slideLayouts/_rels/slideLayout${n}.xml.rels`, rel([["rId1", `${R}/slideMaster`, "../slideMasters/slideMaster1.xml"]]));
  };
  const titleBox = [838200, 365125, 10515600, 1325563], bodyBox = [838200, 1825625, 10515600, 4351338];
  const coverTitle = [1524000, 1122363, 9144000, 2387600], coverText = [1524000, 3602038, 9144000, 1655762];
  layout(1, "title", "Title Slide", holder(2, "Title", 'type="ctrTitle"', coverTitle, para("Title"), "b", '<a:lvl1pPr algn="ctr"><a:defRPr sz="5400"/></a:lvl1pPr>') + holder(3, "Subtitle", 'type="subTitle" idx="1"', coverText, para("Subtitle"), "t", '<a:lvl1pPr marL="0" indent="0" algn="ctr"><a:buNone/></a:lvl1pPr>'));
  layout(2, "obj", "Title and Content", holder(2, "Title", 'type="title"', titleBox, para("Title")) + holder(3, "Content", 'idx="1"', bodyBox, para("Text")));
  layout(3, "blank", "Blank", "");

  const level = (size, color, extra = "", inner = "") => `<a:lvl1pPr ${extra}>${inner}<a:defRPr sz="${size}"><a:solidFill><a:schemeClr val="${color}"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl1pPr>`;
  add("ppt/slideMasters/slideMaster1.xml", `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}${holder(2, "Title", 'type="title"', titleBox, para("Title"))}${holder(3, "Text", 'type="body" idx="1"', bodyBox, para("Text"))}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/><p:sldLayoutId id="2147483650" r:id="rId2"/><p:sldLayoutId id="2147483651" r:id="rId3"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle>${level(3600, "accent1", 'algn="l"')}</p:titleStyle><p:bodyStyle>${level(2400, "tx1", 'marL="342900" indent="-342900"', '<a:spcBef><a:spcPts val="1000"/></a:spcBef><a:buFont typeface="Arial"/><a:buChar char="•"/>')}</p:bodyStyle><p:otherStyle>${level(1800, "tx1")}</p:otherStyle></p:txStyles></p:sldMaster>`);
  add("ppt/slideMasters/_rels/slideMaster1.xml.rels", rel([["rId1", `${R}/slideLayout`, "../slideLayouts/slideLayout1.xml"], ["rId2", `${R}/slideLayout`, "../slideLayouts/slideLayout2.xml"], ["rId3", `${R}/slideLayout`, "../slideLayouts/slideLayout3.xml"], ["rId4", `${R}/theme`, "../theme/theme1.xml"]]));
  add("ppt/theme/theme1.xml", themeXml(t));
  add(MAIN, `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join("")}</p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  add(relsOf(MAIN), rel([["rId1", `${R}/slideMaster`, "slideMasters/slideMaster1.xml"], ["rId2", `${R}/theme`, "theme/theme1.xml"], ...slides.map((_, i) => [`rId${i + 3}`, `${R}/slide`, `slides/slide${i + 1}.xml`])]));
  add("docProps/core.xml", `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title><dc:creator>QubitTools</dc:creator></cp:coreProperties>`);
  add("_rels/.rels", rel([["rId1", `${R}/officeDocument`, "ppt/presentation.xml"], ["rId2", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"]]));
  add("[Content_Types].xml", `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>${type(MAIN, "presentationml.presentation.main")}${type("ppt/slideMasters/slideMaster1.xml", "presentationml.slideMaster")}${[1, 2, 3].map((n) => type(`ppt/slideLayouts/slideLayout${n}.xml`, "presentationml.slideLayout")).join("")}${slides.map((_, i) => type(`ppt/slides/slide${i + 1}.xml`, "presentationml.slide")).join("")}${type("ppt/theme/theme1.xml", "theme")}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`);
  return makeZip(parts);
}
