// Every tool, the calculators and the kit tools included. Nothing is built when this file is imported: a Worker has only
// a few hundred milliseconds to start, and there are tens of thousands of tools. The list is made the first time
// something asks for it and then kept, so one request pays for it and the rest are free.
// Pages use allTools() on the server; in the browser only the part that is needed is loaded
// (see components_qubittools/use-all-tools.js). Browser code that needs only the main tools uses qubit-tools.js.
import { QUBIT_TOOLS } from "./qubit-tools.js";
import { CALC_TOOLS } from "./qubit-tools-calc.js";
import { kitTools } from "./qubit-tools-kits.js";
import { kitTools2 } from "./qubit-tools-kits2.js";
import { kitTools3 } from "./qubit-tools-kits3.js";
import { kitTools4 } from "./qubit-tools-kits4.js";
import { kitTools5 } from "./qubit-tools-kits5.js";
import { kitTools6 } from "./qubit-tools-kits6.js";
import { ALIASES } from "./qubit-tools-alias.js";

let all = null, byId = null, byCat = null;
/** Every tool there is. */
export function allTools() {
  return (all ??= [...QUBIT_TOOLS, ...CALC_TOOLS, ...kitTools(), ...kitTools2(), ...kitTools3(), ...kitTools4(), ...kitTools5(), ...kitTools6()]);
}
const index = () => (byId ??= new Map(allTools().map((t) => [t.id, t])));
export const anyTool = (id) => index().get(id) || null;
/** The tool another address leads to: "sin-1-calculator" is the arcsine calculator. */
export const aliasOf = (id) => (Object.hasOwn(ALIASES, id) ? ALIASES[id] : null);
/** The tools of one kind. Gathered once, because a page of 12,000 tools would otherwise filter the whole list again. */
export function allToolsIn(cat) {
  if (!byCat) {
    byCat = new Map();
    for (const t of allTools()) { const list = byCat.get(t.cat); if (list) list.push(t); else byCat.set(t.cat, [t]); }
  }
  return byCat.get(cat) || [];
}
