// Every tool, the calculators included. It is long, so pages use it on the server; in the browser it is loaded only when
// it is needed (see components_qubittools/use-all-tools.js). Browser code that needs only the main tools uses qubit-tools.js.
import { QUBIT_TOOLS } from "./qubit-tools.js";
import { CALC_TOOLS } from "./qubit-tools-calc.js";
import { KIT_TOOLS } from "./qubit-tools-kits.js";
import { KIT_TOOLS2 } from "./qubit-tools-kits2.js";
import { KIT_TOOLS3 } from "./qubit-tools-kits3.js";
import { ALIASES } from "./qubit-tools-alias.js";

export const ALL_TOOLS = [...QUBIT_TOOLS, ...CALC_TOOLS, ...KIT_TOOLS, ...KIT_TOOLS2, ...KIT_TOOLS3];
const BY_ID = new Map(ALL_TOOLS.map((t) => [t.id, t]));
export const anyTool = (id) => BY_ID.get(id) || null;
/** The tool another address leads to: "sin-1-calculator" is the arcsine calculator. */
export const aliasOf = (id) => (Object.hasOwn(ALIASES, id) ? ALIASES[id] : null);
export const allToolsIn = (cat) => ALL_TOOLS.filter((t) => t.cat === cat);
