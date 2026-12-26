// Change, join and compare .docx files without rebuilding them, so fonts, styles, tables and pictures stay.
import { makeZip } from "./zip.js";
import { attr, entries, readPart, tags, unXml, writePart } from "./xlsx-split.js";

const xmlText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const zipOf = (files) => makeZip([...files].map(([name, e]) => ({ name, ...e })));
function open(bytes) {
  const files = entries(bytes);
  if (!files.has("word/document.xml")) throw new Error("This is not a .docx file.");
  return files;
}

/** Run `plan(text of one paragraph)` -> new text pieces, over every paragraph of one XML part. */
export function editParagraphs(xml, plan, ns = "w") {
  const token = new RegExp(`<${ns}:p(?=[\\s>/])[^>]*?(\\/?)>|<\\/${ns}:p>|<${ns}:(?:tab|br|cr)\\b[^>]*\\/>|(<${ns}:t(?:\\s[^>]*)?>)([^<]*)<\\/${ns}:t>`, "g");
  const para = new RegExp(`^<${ns}:p[\\s>/]`), keep = ns === "w" ? ' xml:space="preserve"' : "";
  const stack = [], groups = [];
  let m;
  while ((m = token.exec(xml))) {
    if (m[0].startsWith(`</${ns}:p`)) groups.push(stack.pop() || []);
    else if (para.test(m[0])) { if (!m[1]) stack.push([]); }
    else if (m[2]) stack.at(-1)?.push({ at: m.index, length: m[0].length, text: unXml(m[3]) });
    else stack.at(-1)?.push({ fixed: m[0].startsWith(`<${ns}:tab`) ? "\t" : "\n" });
  }
  const edits = [];
  for (const group of groups) {
    // Tabs and line breaks split the paragraph: words are never matched across them.
    let part = [];
    for (const item of [...group, { fixed: "" }]) {
      if (item.fixed === undefined) { part.push(item); continue; }
      if (part.length) plan(part.map((p) => p.text)).forEach((text, i) => { if (text !== part[i].text) edits.push({ ...part[i], text }); });
      part = [];
    }
  }
  for (const e of edits.sort((a, b) => b.at - a.at)) xml = `${xml.slice(0, e.at)}<${ns}:t${keep}>${xmlText(e.text)}</${ns}:t>${xml.slice(e.at + e.length)}`;
  return xml;
}

export async function editText(files, parts, ns, plan) {
  const out = new Map(files);
  for (const name of files.keys()) {
    if (!parts.test(name)) continue;
    const xml = await readPart(files.get(name)), next = editParagraphs(xml, plan, ns);
    if (next !== xml) out.set(name, await writePart(next));
  }
  return zipOf(out);
}

const WORD_PARTS = /^word\/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$/;
const editWord = (bytes, plan) => editText(open(bytes), WORD_PARTS, "w", plan);

/** A find-and-replace plan and a count of the matches it has met. */
export function replacer(find, to, { matchCase = false, wholeWords = false } = {}) {
  if (!find) throw new Error("Type what to find.");
  const source = wholeWords ? `(?<![\\p{L}\\p{N}_])${esc(find)}(?![\\p{L}\\p{N}_])` : esc(find);
  const re = new RegExp(source, matchCase ? "gu" : "giu");
  const state = { count: 0 };
  state.plan = (pieces) => {
    const hits = [...pieces.join("").matchAll(re)].map((m) => [m.index, m.index + m[0].length]);
    state.count += hits.length;
    let start = 0;
    return pieces.map((piece) => {
      const end = start + piece.length;
      let out = "", at = start;
      for (const [a, b] of hits) {
        if (b <= start || a >= end) continue;
        if (a > at) out += piece.slice(at - start, a - start);
        if (a >= start) out += to;
        at = Math.min(b, end);
      }
      out += piece.slice(at - start);
      start = end;
      return out;
    });
  };
  return state;
}

/** Gives { data, count }. A match that runs over two styles takes the style it starts in. */
export async function replaceText(bytes, find, to, options) {
  const r = replacer(find, to, options);
  const data = await editWord(bytes, r.plan);
  return { data, count: r.count };
}

export const casePlan = (convert) => (pieces) => {
  const full = pieces.join(""), next = convert(full);
  if (next.length !== full.length) return pieces.map(convert);
  let at = 0;
  return pieces.map((p) => next.slice(at, (at += p.length)));
};
export const changeCase = (bytes, convert) => editWord(bytes, casePlan(convert));

/** The pictures inside: [{ name, data }] */
export async function pictures(bytes) {
  const out = [];
  for (const [name, e] of open(bytes)) {
    if (!name.startsWith("word/media/")) continue;
    const data = e.method === 8 ? new Uint8Array(await new Response(new Blob([e.packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : e.packed.slice();
    out.push({ name: name.slice("word/media/".length), data });
  }
  return out;
}

const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff", svg: "image/svg+xml", emf: "image/x-emf", wmf: "image/x-wmf" };

/** One document after another, each on a new page. The first file's page setup, headers and styles lead. */
export async function mergeDocx(list) {
  if (list.length < 2) throw new Error("Add two or more files.");
  const files = open(list[0]), out = new Map(files);
  const text = async (map, name) => (map.has(name) ? readPart(map.get(name)) : "");
  let doc = await text(files, "word/document.xml"), rels = await text(files, "word/_rels/document.xml.rels"), styles = await text(files, "word/styles.xml"), types = await text(files, "[Content_Types].xml");
  const added = [];
  for (let n = 1; n < list.length; n++) {
    const other = open(list[n]);
    const theirs = await text(other, "word/document.xml");
    let body = theirs.slice(theirs.indexOf(">", theirs.indexOf("<w:body")) + 1, theirs.lastIndexOf("</w:body>"));
    body = body.replace(tags("sectPr"), "").replace(/<w:(footnoteReference|endnoteReference|commentReference|commentRangeStart|commentRangeEnd)\b[^>]*\/>/g, "");
    const links = new Map(((await text(other, "word/_rels/document.xml.rels")).match(tags("Relationship")) || []).map((t) => [attr(t, "Id"), t]));
    const renamed = new Map(), lost = new Set();
    for (const [, id] of body.matchAll(/\br:(?:embed|id|link)="([^"]+)"/g)) {
      if (renamed.has(id) || lost.has(id)) continue;
      const link = links.get(id), outside = link && attr(link, "TargetMode") === "External", type = link && attr(link, "Type");
      const source = link && !outside ? `word/${attr(link, "Target").replace(/^\/word\//, "")}` : "";
      const next = `rIdM${n}_${renamed.size + 1}`;
      if (outside) rels = rels.replace("</Relationships>", () => `${link.replace(/\sId="[^"]*"/, ` Id="${next}"`)}</Relationships>`);
      else if (type?.endsWith("/image") && other.has(source)) {
        const name = `m${n}_${source.split("/").pop()}`, ext = name.split(".").pop().toLowerCase();
        out.set(`word/media/${name}`, other.get(source));
        rels = rels.replace("</Relationships>", () => `<Relationship Id="${next}" Type="${type}" Target="media/${name}"/></Relationships>`);
        if (!new RegExp(`Extension="${ext}"`, "i").test(types)) types = types.replace("</Types>", `<Default Extension="${ext}" ContentType="${MIME[ext] || "application/octet-stream"}"/></Types>`);
      } else { lost.add(id); continue; }
      renamed.set(id, next);
    }
    // A chart or embedded object from a later file cannot be carried over.
    if (lost.size) body = body.replace(/<w:(drawing|object)>[\s\S]*?<\/w:\1>/g, (block) => ([...lost].some((id) => block.includes(`"${id}"`)) ? "" : block));
    body = body.replace(/\b(r:(?:embed|id|link))="([^"]+)"/g, (all, a, id) => (renamed.has(id) ? `${a}="${renamed.get(id)}"` : all));
    added.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>${body}`);
    // Names used by the later file's XML must be declared at the top of the first one.
    for (const [decl, prefix] of (theirs.match(/<w:document\b[^>]*>/)?.[0] || "").matchAll(/xmlns:(\w+)="[^"]*"/g)) {
      if (!new RegExp(`<w:document\\b[^>]*\\sxmlns:${prefix}=`).test(doc)) doc = doc.replace("<w:document", () => `<w:document ${decl}`);
    }
    for (const style of (await text(other, "word/styles.xml")).match(tags("style")) || []) {
      const id = attr(style, "w:styleId");
      if (id && styles && !styles.includes(`w:styleId="${id}"`)) styles = styles.replace("</w:styles>", () => `${style}</w:styles>`);
    }
  }
  // Everything goes before the first file's last page setup.
  const end = doc.lastIndexOf("</w:body>"), section = doc.lastIndexOf("<w:sectPr", end);
  const at = section > doc.lastIndexOf("</w:p>", end) ? section : end;
  doc = doc.slice(0, at) + added.join("") + doc.slice(at);
  let drawing = 0;
  doc = doc.replace(/(<wp:docPr\b[^>]*?\sid=")\d+"/g, (_, a) => `${a}${++drawing}"`);
  out.set("word/document.xml", await writePart(doc));
  out.set("word/_rels/document.xml.rels", await writePart(rels));
  out.set("[Content_Types].xml", await writePart(types));
  if (styles) out.set("word/styles.xml", await writePart(styles));
  return zipOf(out);
}

/** Paragraph by paragraph: [{ type: "same" | "added" | "removed", text }] */
// ─── Pages ───────────────────────────────────────────────────────────────────
// A .docx carries no pages. Word lays them out as it draws, from the page size, the margins and how much fits, and
// nothing in the file records where a page ended. What a file does carry is the breaks it was told about: a page break
// inside a run, a paragraph set to start on a new page, and a section break. Those are the edges used here, so a
// "page" means one stretch between two breaks the document itself holds.

/** Every top-level child of <w:body>, as a start and end in the XML. Paragraphs inside a table are not counted. */
export function bodyBlocks(body) {
  const re = /<(\/?)(?:w:)?([A-Za-z][\w.-]*)(?:\s[^>]*?)?(\/?)>/g;
  const out = [];
  let depth = 0, start = -1, m;
  while ((m = re.exec(body))) {
    if (m[1]) { depth -= 1; if (depth === 0 && start >= 0) { out.push({ start, end: re.lastIndex }); start = -1; } }
    else if (m[3]) { if (depth === 0) out.push({ start: m.index, end: re.lastIndex }); }
    else { if (depth === 0) start = m.index; depth += 1; }
  }
  return out;
}

const BODY = /<(?:w:)?body(?:\s[^>]*)?>([\s\S]*)<\/(?:w:)?body>/;
const BREAK = /<(?:w:)?br\b[^>]*\btype\s*=\s*["']page["'][^>]*\/?>/;
const BEFORE = /<(?:w:)?pageBreakBefore\b[^>]*(?:\/>|>[\s\S]*?<\/(?:w:)?pageBreakBefore>)/;
const SECT = /<(?:w:)?sectPr\b/;
const TEXT = /<(?:w:)?t(?:\s[^>]*)?>([^<]*)<\/(?:w:)?t>/g;

/**
 * The pages of word/document.xml: for each, the blocks it holds, the words in it and a line to show. The last block of
 * the body is usually the document's own <w:sectPr>, which carries the page size; it is marked `tail` and always kept.
 */
export function docxPages(xml) {
  const m = BODY.exec(xml);
  if (!m) throw new Error("This .docx has no document body.");
  const body = m[1], at = m.index + m[0].indexOf(body);
  const all = bodyBlocks(body).map((b) => ({ ...b, xml: body.slice(b.start, b.end) }));
  // A <w:sectPr> sitting on its own at the end belongs to the document, not to a page.
  const tail = all.length && SECT.test(all.at(-1).xml) && !/^<(?:w:)?p[\s>]/.test(all.at(-1).xml) ? all.pop() : null;
  const pages = [];
  let page = null;
  for (const b of all) {
    if (!page || BEFORE.test(b.xml)) { page = { blocks: [], }; pages.push(page); }
    page.blocks.push(b);
    // A page break or a section break inside this block closes the page after it.
    if (BREAK.test(b.xml) || SECT.test(b.xml)) page = null;
  }
  return {
    at,
    body,
    tail,
    pages: pages.map((x, i) => {
      const text = x.blocks.map((b) => [...b.xml.matchAll(TEXT)].map((t) => unXml(t[1])).join("")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
      return { n: i + 1, blocks: x.blocks, text, words: text ? text.split(/\s+/).length : 0 };
    }),
  };
}

/** The same, read straight from a .docx file. */
export async function pagesIn(bytes) {
  return docxPages(await readPart(open(bytes).get("word/document.xml")));
}

/**
 * A .docx with the pages in `drop` (1-based) taken out. Everything else in the file is left byte for byte, so styles,
 * fonts, headers, footers, tables and pictures stay as they were.
 */
export async function removePages(bytes, drop) {
  const files = open(bytes), xml = await readPart(files.get("word/document.xml"));
  const doc = docxPages(xml);
  const out = new Set(drop);
  const keep = doc.pages.filter((p) => !out.has(p.n));
  if (!keep.length) throw new Error("That would remove every page. Keep at least one.");
  if (keep.length === doc.pages.length) throw new Error("Choose at least one page to remove.");
  // The kept blocks in their own order, then the document's section properties.
  const body = keep.flatMap((p) => p.blocks).map((b) => b.xml).join("") + (doc.tail ? doc.tail.xml : "");
  const next = xml.slice(0, doc.at) + body + xml.slice(doc.at + doc.body.length);
  const files2 = new Map(files);
  files2.set("word/document.xml", await writePart(next));
  return { bytes: zipOf(files2), kept: keep.length, removed: doc.pages.length - keep.length };
}

export function diffLines(before, after) {
  const a = before.split("\n").map((s) => s.trim()).filter(Boolean), b = after.split("\n").map((s) => s.trim()).filter(Boolean);
  if (a.length * b.length > 9e6) throw new Error("These documents are too long to compare here.");
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ type: "same", text: a[i] }); i++; j++; }
    else if (i < a.length && (j >= b.length || best[i + 1][j] >= best[i][j + 1])) out.push({ type: "removed", text: a[i++] });
    else out.push({ type: "added", text: b[j++] });
  }
  return out;
}
