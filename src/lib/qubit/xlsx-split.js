// Split an .xlsx or .xlsm into one workbook per sheet without rewriting the sheet. The file is a zip of XML parts:
// the other sheets and whatever only they use are left out, and every remaining part goes along byte for byte, so
// colours, borders, fonts, merged cells, column widths, pictures and formulas stay as they were.
import { crc32, makeZip } from "./zip.js";

const dec = new TextDecoder(), enc = new TextEncoder();
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** Name -> { packed, method, size, crc } of every file in a zip. */
export function entries(zip) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let end = zip.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not an .xlsx file.");
  const out = new Map();
  let at = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0; n--) {
    const nameLen = v.getUint16(at + 28, true), local = v.getUint32(at + 42, true);
    const name = dec.decode(zip.subarray(at + 46, at + 46 + nameLen));
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    out.set(name, { method: v.getUint16(at + 10, true), crc: v.getUint32(at + 16, true), size: v.getUint32(at + 24, true), packed: zip.subarray(start, start + v.getUint32(at + 20, true)) });
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return out;
}
export const readPart = async (e) => dec.decode(e.method === 8 ? await pipe(e.packed, new DecompressionStream("deflate-raw")) : e.packed);
export const writePart = async (text) => {
  const data = enc.encode(text);
  return { method: 8, crc: crc32(data), size: data.length, packed: await pipe(data, new CompressionStream("deflate-raw")) };
};

export const unXml = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
export const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag); return m ? unXml(m[1] ?? m[2]) : null; };
/** Every <name ...>...</name> or <name .../>, with or without a namespace prefix. */
export const tags = (name) => new RegExp(`<(?:\\w+:)?${name}(?=[\\s/>])[^>]*?(?:/>|>[\\s\\S]*?</(?:\\w+:)?${name}>)`, "g");
export const relsOf = (part) => part.replace(/([^/]*)$/, "_rels/$1.rels");
export const resolve = (from, target) => {
  const path = target.startsWith("/") ? target.slice(1) : from.replace(/[^/]*$/, "") + target;
  const out = [];
  for (const p of path.split("/")) { if (p === "..") out.pop(); else if (p && p !== ".") out.push(p); }
  return out.join("/");
};
export async function links(files, part) {
  const e = files.get(relsOf(part));
  if (!e) return [];
  return ((await readPart(e)).match(tags("Relationship")) || []).filter((t) => attr(t, "TargetMode") !== "External")
    .map((tag) => ({ tag, id: attr(tag, "Id"), type: attr(tag, "Type") || "", to: resolve(part, attr(tag, "Target")) }));
}
export async function reach(files, from, out = new Set()) {
  for (const l of await links(files, from)) if (files.has(l.to) && !out.has(l.to)) { out.add(l.to); await reach(files, l.to, out); }
  return out;
}
/** Does a formula or a named range point at one of these sheets? */
const pointsAt = (text, names) => names.some((n) => {
  const q = n.replace(/'/g, "''").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}_.'\\]])(${q}|'${q}')!|'${q}:|:${q}'!`, "iu").test(text);
});

/** A workbook holding only `sheetName`. Gives { data: Uint8Array, frozen: number of formulas turned into their values }. */
export async function splitSheet(bytes, sheetName) {
  const files = entries(bytes);
  const book = (await links(files, "")).find((l) => l.type.endsWith("/officeDocument"))?.to;
  if (!book || !files.has(book) || !book.endsWith(".xml")) throw new Error("This is not an .xlsx file.");
  let xml = await readPart(files.get(book));
  const sheets = (xml.match(tags("sheet")) || []).map((tag) => ({ tag, name: attr(tag, "name"), rid: attr(tag, "r:id") }));
  const at = sheets.findIndex((s) => s.name === sheetName);
  if (at < 0) throw new Error(`There is no sheet called "${sheetName}".`);
  const bookLinks = await links(files, book);
  const mine = bookLinks.find((l) => l.id === sheets[at].rid).to;
  const gone = sheets.filter((_, i) => i !== at), goneNames = gone.map((s) => s.name), goneIds = new Set(gone.map((s) => s.rid));
  const used = await reach(files, mine);
  const dropped = bookLinks.filter((l) => goneIds.has(l.id) || l.type.endsWith("/calcChain") || (l.type.endsWith("/pivotCacheDefinition") && !used.has(l.to)));
  const droppedIds = new Set(dropped.map((l) => l.id));

  for (const s of gone) xml = xml.replace(s.tag, "");
  xml = xml.replace(sheets[at].tag, sheets[at].tag.replace(/\sstate\s*=\s*"[^"]*"/, ""))
    .replace(tags("definedName"), (tag) => {
      const local = attr(tag, "localSheetId");
      if ((local !== null && Number(local) !== at) || pointsAt(unXml(tag.replace(/<[^>]*>/g, "")), goneNames)) return "";
      return tag.replace(/(\slocalSheetId\s*=\s*")\d+"/, '$10"');
    })
    .replace(/<(\w+:)?definedNames>\s*<\/(\w+:)?definedNames>/, "")
    .replace(tags("pivotCache"), (tag) => (droppedIds.has(attr(tag, "r:id")) ? "" : tag))
    .replace(/<(\w+:)?pivotCaches>\s*<\/(\w+:)?pivotCaches>/, "")
    .replace(/\s(activeTab|firstSheet)\s*=\s*"\d+"/g, "");

  const out = new Map(files);
  out.set(book, await writePart(xml));
  let rels = await readPart(files.get(relsOf(book)));
  for (const l of dropped) rels = rels.replace(l.tag, "");
  out.set(relsOf(book), await writePart(rels));

  // A formula that reads a sheet which is leaving keeps the value it last showed.
  let sheet = await readPart(files.get(mine)), frozen = 0;
  const shared = new Set();
  sheet = sheet.replace(tags("f"), (tag) => {
    const si = attr(tag, "si"), body = unXml(tag.endsWith("/>") ? "" : tag.replace(/^<[^>]*>|<[^>]*>$/g, ""));
    if (!(pointsAt(body, goneNames) || (si !== null && shared.has(si)))) return tag;
    if (si !== null) shared.add(si);
    frozen++;
    return "";
  });
  if (frozen) out.set(mine, await writePart(sheet));

  // The shared list of words would still carry the other sheets' text, so the words this sheet does not use are blanked.
  const words = bookLinks.find((l) => l.type.endsWith("/sharedStrings"))?.to;
  if (words && files.has(words)) {
    const keep = new Set();
    for (const c of sheet.match(tags("c")) || []) if (attr(c.slice(0, c.indexOf(">") + 1), "t") === "s") keep.add(Number(/<(?:\w+:)?v>(\d+)</.exec(c)?.[1]));
    let i = 0;
    out.set(words, await writePart((await readPart(files.get(words))).replace(tags("si"), (si) => (keep.has(i++) ? si : "<si><t/></si>"))));
  }
  // The list of sheet titles in the file's properties.
  if (out.has("docProps/app.xml")) out.set("docProps/app.xml", await writePart((await readPart(files.get("docProps/app.xml"))).replace(tags("HeadingPairs"), "").replace(tags("TitlesOfParts"), "")));

  // Only what can still be reached from the top of the file is kept.
  const live = await reach(out, "");
  const keep = new Set(["[Content_Types].xml", relsOf(""), ...live, ...[...live].map(relsOf)]);
  let types = await readPart(files.get("[Content_Types].xml"));
  types = types.replace(tags("Override"), (tag) => (keep.has(resolve("", attr(tag, "PartName"))) ? tag : ""));
  out.set("[Content_Types].xml", await writePart(types));

  return { data: makeZip([...out].filter(([name]) => keep.has(name)).map(([name, e]) => ({ name, ...e }))), frozen };
}
