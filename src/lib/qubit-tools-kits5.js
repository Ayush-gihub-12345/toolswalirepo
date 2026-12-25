// The fifth set of kit tools: Photoshop files and GIFs, both read and written in the visitor's browser.
// After changing this list run node scripts/build-kits.mjs
import { GIF_TOOLS, PSD_TOOLS } from "./qubit-kits/picture.js";
import { ALIASES } from "./qubit-tools-alias.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { KIT_CATEGORIES5 } from "./qubit-tools-kit-cats5.js";

export { KIT_CATEGORIES5 };

// Nothing is built when this file is imported; see qubit-tools-all.js.
let made = null;
export const skipped5 = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES5.map((c) => [c.id, c]));
  const TAKEN = new Set([...CALC_IDS, ...Object.keys(ALIASES)]);
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = p.tool) {
    if (TAKEN.has(id)) { skipped5.push(id); return; }
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c.icon, tone: c.tone, keywords, kit, p });
  }
  for (const t of PSD_TOOLS) {
    const group = /to-(png|jpg|webp|pdf)/.test(t.id) ? ["convert", "Converting"] : /layers|layer-list|text|colours/.test(t.id) ? ["parts", "Taking it apart"] : ["open", "Opening and checking"];
    add("psd-tools", group[0], group[1], "psd", t.name, `${t.about} Layers, text and the flattened picture are all read from the file itself.`, { tool: t.id }, "psd photoshop open convert layers without photoshop");
  }
  for (const t of GIF_TOOLS) {
    const group = t.reads ? ["change", "Changing a GIF"] : ["make", "Making a GIF"];
    add("gif-tools", group[0], group[1], "gif", t.name, `${t.about} ${t.reads ? "Opened frame by frame, so it can be changed and saved again." : "Built frame by frame from what you give it."}`, { tool: t.id }, "gif animated make split frames speed resize optimise");
  }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools5 = () => once().tools;
export const kitSubs5 = () => once().subs;
