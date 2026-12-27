// The site described in plain Markdown for AI assistants (llmstxt.org): /llms.txt is the short map with every kind of
// tool, /llms-full.txt also lists every tool with its address and what it does.
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { CAT_GROUPS, TOOL_SECTIONS, groupsInSection } from "@/lib/qubit-tools-groups";
import { allTools } from "@/lib/qubit-tools-all";
import { CAT_SEO, CONTENT_UPDATED, qtUrl } from "@/lib/qubit-seo";

const line = (s) => String(s).replace(/\s+/g, " ").trim();
const n = (x) => x.toLocaleString("en-US");

function head(tools) {
  return [
    "# QubitTools", "",
    `> QubitTools is a free website with ${n(tools.length)} online tools, calculators and converters in ${TOOL_CATEGORIES.length} categories. It works in any current web browser, with no account and nothing to install.`, "",
    "- Each tool has its own page with the tool, how to use it, and common questions. Calculators also show their formula and a worked example.",
    `- Every page has a short address, such as ${qtUrl("/merge-pdf")}. All pages are in English.`,
    "- Health, medical, money and legal calculators give information, not professional advice.",
    `- Last updated: ${CONTENT_UPDATED}`, "",
  ];
}

export function llmsText(off = []) {
  const tools = allTools().filter((t) => !off.includes(t.id)), by = group(tools);
  const out = head(tools);
  // The hub repeats every group, so listing it as well would print the whole site twice.
  for (const s of TOOL_SECTIONS.filter((x) => !x.all)) {
    out.push(`## ${s.name}: ${s.about}`, "", `Its home page: ${qtUrl(`/${s.slug}`)}`, "");
    for (const g of groupsInSection(s.id)) {
      out.push(`### ${g.label}`, "");
      for (const c of g.cats) out.push(`- [${c.label}](${qtUrl(`/${c.id}`)}): ${line(CAT_SEO[c.id]?.intro || c.about)} ${n(by.get(c.id)?.length || 0)} tools.`);
      out.push("");
    }
  }
  out.push("## Optional", "", `- [Every tool, one a line](${qtUrl("/llms-full.txt")}): the name, address and purpose of all ${n(tools.length)} tools`, `- [About QubitTools](${qtUrl("/about")}): what the site is`, `- [Sitemap](${qtUrl("/sitemap.xml")}): every page address`, "");
  return out.join("\n");
}

export function llmsFullText(off = []) {
  const tools = allTools().filter((t) => !off.includes(t.id)), by = group(tools);
  const out = head(tools);
  for (const c of CAT_GROUPS.flatMap((g) => g.cats)) {
    out.push(`## ${c.label}`, "", ...(by.get(c.id) || []).map((t) => `- [${line(t.name)}](${qtUrl(`/${t.id}`)}): ${line(t.about)}`), "");
  }
  return out.join("\n");
}

function group(tools) {
  const m = new Map();
  for (const t of tools) m.has(t.cat) ? m.get(t.cat).push(t) : m.set(t.cat, [t]);
  return m;
}
