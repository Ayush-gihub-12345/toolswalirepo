// The "Load example" workbook for splitting: two sheets with coloured headings, borders, column widths and a total.
import { makeZip } from "./zip.js";

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PKG = "http://schemas.openxmlformats.org/package/2006/relationships", TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml";
const SHEETS = [
  ["Sales", [["Item", "City", "Amount"], ["Steel bottle", "Pune", 450], ["Cotton bag", "Bhopal", 120], ["Desk lamp", "Jaipur", 899]]],
  ["Staff", [["Name", "Role", "Salary"], ["Asha Verma", "Manager", 52000], ["Ravi Kumar", "Sales", 31000]]],
];
const cell = (v, ref, style) => (typeof v === "number" ? `<c r="${ref}" s="${style}"><v>${v}</v></c>` : `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${v}</t></is></c>`);
function sheetXml(rows) {
  const body = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, `${"ABC"[c]}${i + 1}`, i ? 2 : 1)).join("")}</row>`).join("");
  const n = rows.length, total = rows.slice(1).reduce((t, r) => t + r[2], 0);
  const sum = `<row r="${n + 1}">${cell("Total", `A${n + 1}`, 1)}${cell("", `B${n + 1}`, 1)}<c r="C${n + 1}" s="1"><f>SUM(C2:C${n})</f><v>${total}</v></c></row>`;
  return `${XML}<worksheet ${NS}><cols><col min="1" max="3" width="18" customWidth="1"/></cols><sheetData>${body}${sum}</sheetData></worksheet>`;
}
const STYLES = `${XML}<styleSheet ${NS}>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF107C41"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

export function exampleWorkbook() {
  const rel = (id, type, target) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`;
  const override = (part, type) => `<Override PartName="/${part}" ContentType="${TYPE}.${type}+xml"/>`;
  const parts = [
    ["[Content_Types].xml", `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${override("xl/workbook.xml", "sheet.main")}${override("xl/styles.xml", "styles")}${SHEETS.map((_, i) => override(`xl/worksheets/sheet${i + 1}.xml`, "worksheet")).join("")}</Types>`],
    ["_rels/.rels", `${XML}<Relationships xmlns="${PKG}">${rel("rId1", "officeDocument", "xl/workbook.xml")}</Relationships>`],
    ["xl/workbook.xml", `${XML}<workbook ${NS} xmlns:r="${REL}"><sheets>${SHEETS.map(([name], i) => `<sheet name="${name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${XML}<Relationships xmlns="${PKG}">${SHEETS.map((_, i) => rel(`rId${i + 1}`, "worksheet", `worksheets/sheet${i + 1}.xml`)).join("")}${rel("rId9", "styles", "styles.xml")}</Relationships>`],
    ["xl/styles.xml", STYLES],
    ...SHEETS.map(([, rows], i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(rows)]),
  ];
  const enc = new TextEncoder();
  return makeZip(parts.map(([name, text]) => ({ name, data: enc.encode(text) })));
}
