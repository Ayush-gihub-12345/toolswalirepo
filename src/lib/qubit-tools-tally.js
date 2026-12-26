import { QUBIT_TOOLS } from "./qubit-tools.js";
import { CALC_COUNTS } from "./qubit-tools-count.js";
import { KIT_COUNTS, KIT_COUNTS2, KIT_COUNTS3, KIT_COUNTS4, KIT_COUNTS5, KIT_COUNTS6 } from "./qubit-tools-kits-count.js";

// How many tools each kind holds, added up from the counts that scripts/build-calculators.mjs and scripts/build-kits.mjs
// write. Nothing is built to answer, so a page that only wants the numbers beside a list of kinds costs nothing.
const KITS = [KIT_COUNTS, KIT_COUNTS2, KIT_COUNTS3, KIT_COUNTS4, KIT_COUNTS5, KIT_COUNTS6];
export const countIn = (id) =>
  QUBIT_TOOLS.filter((t) => t.cat === id).length + (CALC_COUNTS[id] || 0) + KITS.reduce((s, k) => s + (k[id] || 0), 0);

/** The same, less the tools the owner has switched off. `off` is a list of tool ids; `catOf` says where one lives. */
export function tally(cats, off = [], catOf = () => "") {
  const n = {};
  for (const c of cats) n[c.id] = countIn(c.id);
  for (const id of off) { const cat = catOf(id); if (cat in n) n[cat] -= 1; }
  return n;
}
