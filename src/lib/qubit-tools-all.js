// Every tool, the calculators and the kit tools included. Nothing is built when this file is imported: a Worker has only
// a few hundred milliseconds to start, and there are tens of thousands of tools.
// A page asks about one tool or one kind of tool, so the sets are built one at a time, cheapest first, and only until
// the answer is found: a page of a plain tool never builds the twenty thousand kit tools behind it. Each set is kept
// once it is built, so later questions are free.
// Pages use these on the server; in the browser only the part that is needed is loaded
// (see components_qubittools/use-all-tools.js). Browser code that needs only the main tools uses qubit-tools.js.
import { QUBIT_TOOLS } from "./qubit-tools.js";
import { CALC_TOOLS } from "./qubit-tools-calc.js";
import { kitTools } from "./qubit-tools-kits.js";
import { kitTools2 } from "./qubit-tools-kits2.js";
import { kitTools3 } from "./qubit-tools-kits3.js";
import { kitTools4 } from "./qubit-tools-kits4.js";
import { kitTools5 } from "./qubit-tools-kits5.js";
import { kitTools6 } from "./qubit-tools-kits6.js";
import { KIT_COUNTS, KIT_COUNTS2, KIT_COUNTS3, KIT_COUNTS4, KIT_COUNTS5, KIT_COUNTS6 } from "./qubit-tools-kits-count.js";
import { ALIASES } from "./qubit-tools-alias.js";

// Cheapest first: the plain tools and the calculators are ready as they are, and the kit sets cost from 16ms to 145ms
// each to build. The counts beside each kit set are written by scripts/build-kits.mjs and say exactly which kinds of
// tool that set holds, so a page of one kind builds only the sets that have any.
const SETS = [
  { tools: () => QUBIT_TOOLS, counts: null },
  { tools: () => CALC_TOOLS, counts: null },
  { tools: kitTools5, counts: KIT_COUNTS5 },
  { tools: kitTools6, counts: KIT_COUNTS6 },
  { tools: kitTools4, counts: KIT_COUNTS4 },
  { tools: kitTools, counts: KIT_COUNTS },
  { tools: kitTools2, counts: KIT_COUNTS2 },
  { tools: kitTools3, counts: KIT_COUNTS3 },
];
const built = SETS.map(() => null);
const setAt = (i) => (built[i] ??= { tools: SETS[i].tools(), byId: null, byCat: null });

let all = null;
/** Every tool there is. Only the few pages that list everything, such as the sitemap and the search, ask for this. */
export function allTools() {
  return (all ??= SETS.flatMap((_, i) => setAt(i).tools));
}

/** One tool by its address, or null. Stops at the first set that holds it. */
export function anyTool(id) {
  for (let i = 0; i < SETS.length; i++) {
    const set = setAt(i);
    set.byId ??= new Map(set.tools.map((t) => [t.id, t]));
    const found = set.byId.get(id);
    if (found) return found;
  }
  return null;
}

/** The tool another address leads to: "sin-1-calculator" is the arcsine calculator. */
export const aliasOf = (id) => (Object.hasOwn(ALIASES, id) ? ALIASES[id] : null);

/** The tools of one kind. Only the set that owns that kind is built. */
export function allToolsIn(cat) {
  // The plain tools and the calculators are ready anyway; a kit set is built only if it says it holds this kind.
  // A kind can span sets: the folder-share tool is a kit tool in the plain "share" kind, so both are looked at.
  const look = SETS.map((_, i) => i).filter((i) => !SETS[i].counts || Object.hasOwn(SETS[i].counts, cat));
  const out = [];
  for (const i of look) {
    const set = setAt(i);
    if (!set.byCat) {
      set.byCat = new Map();
      for (const t of set.tools) { const list = set.byCat.get(t.cat); if (list) list.push(t); else set.byCat.set(t.cat, [t]); }
    }
    out.push(...(set.byCat.get(cat) || []));
  }
  return out;
}
