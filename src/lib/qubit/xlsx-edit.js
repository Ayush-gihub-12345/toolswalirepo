// Write new values into cells of an .xlsx or .xlsm, leaving everything else (colours, borders, widths, other sheets) alone.
import { makeZip } from "./zip.js";
import { attr, entries, links, readPart, tags, writePart } from "./xlsx-split.js";

const xmlText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const letters = (c) => { let s = ""; for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const column = (ref) => [...ref.replace(/\d+$/, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
const open = (tag) => tag.slice(0, tag.indexOf(">") + 1);

function cellXml(ref, style, v) {
  const s = style === null ? "" : ` s="${style}"`;
  if (v === "" || v === null || v === undefined) return `<c r="${ref}"${s}/>`;
  if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}"${s}><v>${v}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xmlText(v)}</t></is></c>`;
}

/** changes: Map "row:col" (from 0) -> text or number. */
export async function setCells(bytes, sheetName, changes) {
  const files = entries(bytes);
  const book = (await links(files, "")).find((l) => l.type.endsWith("/officeDocument"))?.to;
  if (!book || !files.has(book) || !book.endsWith(".xml")) throw new Error("This is not an .xlsx file.");
  let workbook = await readPart(files.get(book));
  const sheet = (workbook.match(tags("sheet")) || []).find((t) => attr(t, "name") === sheetName);
  if (!sheet) throw new Error(`There is no sheet called "${sheetName}".`);
  const bookLinks = await links(files, book);
  const path = bookLinks.find((l) => l.id === attr(sheet, "r:id")).to;
  let xml = await readPart(files.get(path));
  if (/<\w+:sheetData/.test(xml)) throw new Error("This workbook is written in a way that cannot be edited here. Open it in Excel and save it again.");
  xml = xml.replace(/<sheetData\s*\/>/, "<sheetData></sheetData>");

  const wanted = new Map(); // row number -> Map col -> value
  for (const [key, v] of changes) {
    const [r, c] = key.split(":").map(Number);
    if (!wanted.has(r + 1)) wanted.set(r + 1, new Map());
    wanted.get(r + 1).set(c, v);
  }
  const lostShared = new Set();
  const editRow = (rowXml, n, values) => {
    const cells = new Map((rowXml.match(tags("c")) || []).map((c) => [column(attr(open(c), "r") || ""), c]));
    for (const [c, v] of values) {
      const old = cells.get(c);
      const f = old && (old.match(tags("f")) || [])[0];
      if (f && attr(open(f), "si") !== null && attr(open(f), "ref") !== null) lostShared.add(attr(open(f), "si"));
      cells.set(c, cellXml(`${letters(c)}${n}`, old ? attr(open(old), "s") : null, v));
    }
    const head = open(rowXml).replace(/\sspans="[^"]*"/, "").replace(/\/>$/, ">");
    return `${head}${[...cells].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("")}</row>`;
  };

  const rows = new Map((xml.match(tags("row")) || []).map((row) => [Number(attr(open(row), "r")), row]));
  for (const [n, values] of wanted) rows.set(n, editRow(rows.get(n) || `<row r="${n}"></row>`, n, values));
  const data = [...rows].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("");
  xml = xml.replace(/<sheetData[^>]*>[\s\S]*<\/sheetData>/, () => `<sheetData>${data}</sheetData>`);
  // A shared formula whose first cell was typed over: the cells that borrowed it keep their last value.
  if (lostShared.size) xml = xml.replace(tags("f"), (f) => (lostShared.has(attr(open(f), "si")) ? "" : f));

  const out = new Map(files);
  out.set(path, await writePart(xml));
  // A table's column names must match its heading cells.
  for (const l of (await links(files, path)).filter((x) => x.type.endsWith("/table"))) {
    let table = await readPart(files.get(l.to));
    const ref = attr(open((table.match(tags("table")) || [""])[0]), "ref");
    if (!ref) continue;
    const [from] = ref.split(":"), row = Number(from.replace(/\D/g, "")) - 1, left = column(from);
    let i = 0;
    table = table.replace(/<tableColumn(?=[\s/>])[^>]*>/g, (tag) => {
      const v = changes.get(`${row}:${left + i++}`);
      return v === undefined || v === "" ? tag : tag.replace(/(\sname=")[^"]*"/, (_, a) => `${a}${xmlText(v).replace(/"/g, "&quot;")}"`);
    });
    out.set(l.to, await writePart(table));
  }

  // Excel works the formulas out again when the file is opened, and builds its own list of them.
  workbook = /<calcPr[\s/>]/.test(workbook)
    ? workbook.replace(/<calcPr(?=[\s/>])([^>]*?)(\/?)>/, (_, a, end) => `<calcPr${a.replace(/\sfullCalcOnLoad="[^"]*"/, "")} fullCalcOnLoad="1"${end}>`)
    : workbook.replace(/(<\/definedNames>|<\/sheets>)(?![\s\S]*<\/definedNames>)/, '$1<calcPr fullCalcOnLoad="1"/>');
  out.set(book, await writePart(workbook));
  const chain = bookLinks.find((l) => l.type.endsWith("/calcChain"));
  if (chain) {
    const relsName = book.replace(/([^/]*)$/, "_rels/$1.rels");
    out.set(relsName, await writePart((await readPart(files.get(relsName))).replace(chain.tag, "")));
    out.set("[Content_Types].xml", await writePart((await readPart(files.get("[Content_Types].xml"))).replace(tags("Override"), (t) => (attr(t, "PartName") === `/${chain.to}` ? "" : t))));
    out.delete(chain.to);
  }
  return makeZip([...out].map(([name, e]) => ({ name, ...e })));
}
