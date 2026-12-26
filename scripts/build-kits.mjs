// Writes src/lib/qubit-tools-kits-count.js, so the menus can say how many kit tools there are without loading them all,
// and checks that no kit tool takes an address or a name that is in use. Run after changing lib/qubit-tools-kits.js:
//   node scripts/build-kits.mjs
import { writeFileSync } from "node:fs";
import { kitTools } from "../src/lib/qubit-tools-kits.js";
import { kitTools2, skipped } from "../src/lib/qubit-tools-kits2.js";
import { kitTools3, skipped3 } from "../src/lib/qubit-tools-kits3.js";
import { kitTools4, skipped4 } from "../src/lib/qubit-tools-kits4.js";
import { kitTools5, skipped5 } from "../src/lib/qubit-tools-kits5.js";
import { kitTools6, skipped6 } from "../src/lib/qubit-tools-kits6.js";

const KIT_TOOLS = kitTools(), KIT_TOOLS2 = kitTools2(), KIT_TOOLS3 = kitTools3(), KIT_TOOLS4 = kitTools4(), KIT_TOOLS5 = kitTools5(), KIT_TOOLS6 = kitTools6();
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "../src/lib/qubit-tools.js";
import { CALC_TOOLS } from "../src/lib/qubit-tools-calc.js";
import { ALIASES } from "../src/lib/qubit-tools-alias.js";

const kits = new Set([...KIT_TOOLS, ...KIT_TOOLS2, ...KIT_TOOLS3, ...KIT_TOOLS4, ...KIT_TOOLS5, ...KIT_TOOLS6]), others = [...QUBIT_TOOLS.filter((t) => !t.kit), ...CALC_TOOLS];
const ids = new Set([...others.map((t) => t.id), ...TOOL_CATEGORIES.map((c) => c.id), ...Object.keys(ALIASES)]), names = new Set(others.map((t) => t.name.toLowerCase())), bad = [];
for (const t of kits) {
  if (ids.has(t.id)) bad.push(`address in use: ${t.id}`);
  if (names.has(t.name.toLowerCase())) bad.push(`name in use: ${t.name}`);
  ids.add(t.id); names.add(t.name.toLowerCase());
}
if (bad.length) { console.error(bad.slice(0, 40).join("\n")); process.exit(1); }
const count = (list) => list.reduce((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + 1 }), {});
const counts = count(KIT_TOOLS), counts2 = count(KIT_TOOLS2), counts3 = count(KIT_TOOLS3), counts4 = count(KIT_TOOLS4), counts5 = count(KIT_TOOLS5), counts6 = count(KIT_TOOLS6);
const kinds2 = [...new Set(KIT_TOOLS2.map((t) => t.kit))].sort();
const kinds3 = [...new Set(KIT_TOOLS3.map((t) => t.kit))].sort();
const kinds4 = [...new Set(KIT_TOOLS4.map((t) => t.kit))].sort();
const kinds5 = [...new Set(KIT_TOOLS5.map((t) => t.kit))].sort();
const kinds6 = [...new Set(KIT_TOOLS6.map((t) => t.kit))].sort();
writeFileSync(new URL("../src/lib/qubit-tools-kits-count.js", import.meta.url), [
  "// Made by scripts/build-kits.mjs. Do not edit by hand.",
  `export const KIT_TOTAL = ${KIT_TOOLS.length};`,
  `export const KIT_COUNTS = ${JSON.stringify(counts)};`,
  `export const KIT_TOTAL2 = ${KIT_TOOLS2.length};`,
  `export const KIT_COUNTS2 = ${JSON.stringify(counts2)};`,
  `export const KIT_TOTAL3 = ${KIT_TOOLS3.length};`,
  `export const KIT_COUNTS3 = ${JSON.stringify(counts3)};`,
  `export const KIT_TOTAL4 = ${KIT_TOOLS4.length};`,
  `export const KIT_COUNTS4 = ${JSON.stringify(counts4)};`,
  `export const KIT_TOTAL5 = ${KIT_TOOLS5.length};`,
  `export const KIT_COUNTS5 = ${JSON.stringify(counts5)};`,
  `export const KIT_TOTAL6 = ${KIT_TOOLS6.length};`,
  `export const KIT_COUNTS6 = ${JSON.stringify(counts6)};`,
  "// Which screen set a kind of tool belongs to, so a page loads only the code it needs.",
  `export const KIT2_KINDS = ${JSON.stringify(kinds2)};`,
  `export const KIT3_KINDS = ${JSON.stringify(kinds3)};`,
  `export const KIT4_KINDS = ${JSON.stringify(kinds4)};`,
  `export const KIT5_KINDS = ${JSON.stringify(kinds5)};`,
  `export const KIT6_KINDS = ${JSON.stringify(kinds6)};`,
  "// Every tool there is, counted here so a page header need not build the whole list.",
  `export const TOOL_TOTAL = ${others.length + KIT_TOOLS.length + KIT_TOOLS2.length + KIT_TOOLS3.length + KIT_TOOLS4.length + KIT_TOOLS5.length + KIT_TOOLS6.length};`,
  "",
].join("\n"));
console.log(`${KIT_TOOLS.length} + ${KIT_TOOLS2.length} + ${KIT_TOOLS3.length} + ${KIT_TOOLS4.length} + ${KIT_TOOLS5.length} + ${KIT_TOOLS6.length} = ${KIT_TOOLS.length + KIT_TOOLS2.length + KIT_TOOLS3.length + KIT_TOOLS4.length + KIT_TOOLS5.length + KIT_TOOLS6.length} kit tools`);
console.log("first set:", counts);
console.log("second set:", counts2);
console.log("third set:", counts3);
console.log("fourth set:", counts4);
console.log("fifth set:", counts5);
console.log("sixth set:", counts6);
const left = [...skipped, ...skipped3, ...skipped4, ...skipped5, ...skipped6];
if (left.length) console.log(`${left.length} addresses left to the calculators that already answer them: ${left.join(", ")}`);
