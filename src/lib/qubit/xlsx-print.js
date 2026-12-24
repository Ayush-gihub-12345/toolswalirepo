// Set sheets of an .xlsx to print one A4 page wide (as many pages long as needed). Only the print settings change.
import { makeZip } from "./zip.js";
import { attr, entries, links, readPart, tags, unXml, writePart } from "./xlsx-split.js";

export const MARGINS = { narrow: { side: 0.25, ends: 0.75 }, normal: { side: 0.7, ends: 0.75 }, none: { side: 0.1, ends: 0.1 } };
const A4 = { portrait: 595, landscape: 842 };
const open = (tag) => tag.slice(0, tag.indexOf(">") + 1);

async function parts(bytes) {
  const files = entries(bytes);
  const book = (await links(files, "")).find((l) => l.type.endsWith("/officeDocument"))?.to;
  if (!book || !files.has(book) || !book.endsWith(".xml")) throw new Error("This is not an .xlsx file.");
  const workbook = await readPart(files.get(book)), rels = await links(files, book);
  const sheets = (workbook.match(tags("sheet")) || []).map((t) => ({ name: attr(t, "name"), path: rels.find((l) => l.id === attr(t, "r:id"))?.to }));
  const find = (name) => { const i = sheets.findIndex((s) => s.name === name); if (i < 0) throw new Error(`There is no sheet called "${name}".`); return { ...sheets[i], at: i }; };
  return { files, book, workbook, find };
}

/** How wide the used columns of a sheet are, in points (1/72 inch). */
export async function sheetWidth(bytes, sheetName) {
  const { files, find } = await parts(bytes);
  const xml = await readPart(files.get(find(sheetName).path));
  const column = (ref) => [...ref.replace(/\d+$/, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  let last = 0;
  for (const m of xml.matchAll(/<c\s[^>]*?r="([A-Z]+)\d+"/g)) last = Math.max(last, column(m[1]));
  const usual = Number(/<sheetFormatPr[^>]*\sdefaultColWidth="([\d.]+)"/.exec(xml)?.[1]) || 8.43;
  const widths = Array(last).fill(usual);
  for (const c of xml.match(/<col\s[^>]*>/g) || []) {
    for (let i = Number(attr(c, "min")); i <= Math.min(last, Number(attr(c, "max"))); i++) widths[i - 1] = attr(c, "hidden") === "1" ? 0 : Number(attr(c, "width")) || usual;
  }
  return widths.reduce((sum, w) => sum + (w ? (w * 7 + 5) * 0.75 : 0), 0);
}

/** The size, in percent, at which that width fits the page. */
export function fitScale(width, { orientation, margins }) {
  const room = A4[orientation] - MARGINS[margins].side * 2 * 72;
  return width > room ? Math.floor((room / width) * 100) : 100;
}

function pageXml(xml, { orientation, margins }) {
  const m = MARGINS[margins];
  xml = xml.replace(tags("customSheetViews"), "").replace(tags("colBreaks"), "").replace(tags("pageMargins"), "").replace(tags("pageSetup"), "");
  const flag = '<pageSetUpPr fitToPage="1"/>';
  const props = (xml.match(tags("sheetPr")) || [])[0];
  if (props) {
    const head = open(props).replace(/\/>$/, ">"), inside = props.endsWith("/>") && open(props) === props ? "" : props.slice(open(props).length, props.lastIndexOf("</"));
    xml = xml.replace(props, () => `${head}${inside.replace(tags("pageSetUpPr"), "")}${flag}</sheetPr>`);
  } else xml = xml.replace(/<worksheet(?=[\s>])[^>]*>/, (tag) => `${tag}<sheetPr>${flag}</sheetPr>`);
  const setup = `<pageMargins left="${m.side}" right="${m.side}" top="${m.ends}" bottom="${m.ends}" header="0.1" footer="0.1"/><pageSetup paperSize="9" orientation="${orientation}" fitToWidth="1" fitToHeight="0"/>`;
  // Excel insists on the order of the parts of a sheet; these are the ones that come after the page setup.
  const next = /<(headerFooter|rowBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)(?=[\s/>])|<\/worksheet>/.exec(xml);
  return `${xml.slice(0, next.index)}${setup}${xml.slice(next.index)}`;
}

/** options: { orientation: "portrait" | "landscape", margins: "narrow" | "normal" | "none", repeat: row 1 on every page } */
export async function fitToPage(bytes, sheetNames, options) {
  const { files, book, workbook, find } = await parts(bytes);
  const out = new Map(files), chosen = sheetNames.map(find);
  for (const s of chosen) {
    const xml = await readPart(files.get(s.path));
    if (!/<worksheet[\s>]/.test(xml)) throw new Error("This workbook is written in a way that cannot be changed here. Open it in Excel and save it again.");
    out.set(s.path, await writePart(pageXml(xml, options)));
  }
  if (options.repeat) {
    const ids = new Set(chosen.map((s) => String(s.at)));
    let names = ((workbook.match(tags("definedNames")) || [""])[0].match(tags("definedName")) || [])
      .filter((n) => !(attr(open(n), "name") === "_xlnm.Print_Titles" && ids.has(attr(open(n), "localSheetId"))));
    names = [...names, ...chosen.map((s) => `<definedName name="_xlnm.Print_Titles" localSheetId="${s.at}">'${unXml(s.name).replace(/'/g, "''").replace(/&/g, "&amp;").replace(/</g, "&lt;")}'!$1:$1</definedName>`)];
    const block = `<definedNames>${names.join("")}</definedNames>`;
    const next = /<definedNames[\s/>]/.test(workbook) ? workbook.replace(tags("definedNames"), () => block) : workbook.replace(/(<\/externalReferences>|<\/sheets>)(?![\s\S]*<\/externalReferences>)/, (end) => `${end}${block}`);
    out.set(book, await writePart(next));
  }
  return makeZip([...out].map(([name, e]) => ({ name, ...e })));
}
