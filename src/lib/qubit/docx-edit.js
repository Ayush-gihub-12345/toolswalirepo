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
