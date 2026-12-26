// Writes docs/TOOLS.md: the name of every tool, by category. It reads the same lists the site does, so run it again
// after adding tools:  node scripts/build-tool-docs.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { CAT_GROUPS, TOOL_SECTIONS, groupsInSection } from "../src/lib/qubit-tools-groups.js";
import { headingsIn } from "../src/lib/qubit-tools-subs.js";
import { allTools } from "../src/lib/qubit-tools-all.js";

const EMOJI = { files: "📁", money: "💰", health: "🩺", science: "🔬", engineering: "🔧", home: "🏡", text: "📝", code: "💻", web: "🌐", media: "🎬", more: "🧰",
  "canvas-colour": "🎨", "canvas-symbols": "✦", "astro-today": "☸", "astro-birth": "✶", "astro-readings": "🔮", faith: "🪔" };
const SECTION_EMOJI = { tools: "🧰", canvas: "🎨", astro: "✨" };
const n = (x) => x.toLocaleString("en-US");
const safe = (s) => s.replace(/\s+/g, " ").replace(/([\\*_`<[\]])/g, "\\$1").trim();
const cats = CAT_GROUPS.flatMap((g) => g.cats.map((c) => ({ ...c, group: g, heads: headingsIn(c.id) }))).map((c) => ({ ...c, total: c.heads.reduce((s, h) => s + h.tools.length, 0) }));
const listed = cats.reduce((s, c) => s + c.total, 0);
if (listed !== allTools().length) throw new Error(`Listed ${listed} tools, but the site has ${allTools().length}.`);

const md = ["<!-- Made by scripts/build-tool-docs.mjs. Do not edit by hand. -->", "", "# 🧰 QubitTools: all tools", "", `**${n(listed)} tools** in **${cats.length} categories**`, "", "## Contents", ""];
for (const s of TOOL_SECTIONS) {
  md.push(`### ${SECTION_EMOJI[s.id]} ${s.name} — ${s.about}`, "");
  for (const g of groupsInSection(s.id)) md.push(`**${EMOJI[g.id] || "🧰"} ${g.label}**`, "", cats.filter((c) => c.group === g).map((c) => `[${c.label}](#${c.id}) (${n(c.total)})`).join(" · "), "");
}
for (const g of CAT_GROUPS) {
  md.push("---", "", `# ${EMOJI[g.id] || "🧰"} ${g.label}`, "");
  for (const c of cats.filter((x) => x.group === g)) {
    md.push(`<a id="${c.id}"></a>`, "", `## ${c.label} (${n(c.total)})`, "");
    for (const h of c.heads) { if (c.heads.length > 1) md.push(`### ${h.label}`, ""); md.push(...h.tools.map((t) => `- ${safe(t.name)}`), ""); }
    md.push("[↑ Contents](#contents)", "");
  }
}
mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
writeFileSync(new URL("../docs/TOOLS.md", import.meta.url), md.join("\n"));
console.log(`${n(listed)} tools in ${cats.length} categories written to docs/TOOLS.md`);
