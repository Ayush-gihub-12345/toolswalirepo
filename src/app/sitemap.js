import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";
import { allTools } from "@/lib/qubit-tools-all";
import { siteSettings } from "@/lib/admin/site";
import { CONTENT_UPDATED, qtUrl } from "@/lib/qubit-seo";

// Every page search engines should know about, at its main (English) address: the hub, the about page, each kind of
// tool and each tool. One file: the site's routing only lets /sitemap.xml through, and a sitemap can hold 50,000 addresses.
// Made on request, so a tool the owner switches off leaves it.
export const dynamic = "force-dynamic";

export default async function sitemap() {
  const { off } = await siteSettings();
  const lastModified = new Date(`${CONTENT_UPDATED}T00:00:00Z`);
  const page = (url, priority) => ({ url, lastModified, changeFrequency: "monthly", priority });
  return [
    page(qtUrl(), 1),
    ...TOOL_SECTIONS.filter((s) => s.slug).map((s) => page(qtUrl(`/${s.slug}`), 0.9)),
    ...TOOL_CATEGORIES.map((c) => page(qtUrl(`/${c.id}`), 0.8)),
    ...allTools().filter((t) => !off.includes(t.id)).map((t) => page(qtUrl(`/${t.id}`), 0.7)),
    page(qtUrl("/about"), 0.3),
  ];
}
