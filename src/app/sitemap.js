import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { CONTENT_UPDATED, qtUrl } from "@/lib/qubit-seo";

// Every page search engines should know about, at its main (English) address: the hub, the about page, each kind of
// tool and each tool. One file: the site's routing only lets /sitemap.xml through, and ~170 addresses fit easily.
export default function sitemap() {
  const lastModified = new Date(`${CONTENT_UPDATED}T00:00:00Z`);
  const page = (url, priority) => ({ url, lastModified, changeFrequency: "monthly", priority });
  return [
    page(qtUrl(), 1),
    ...TOOL_CATEGORIES.map((c) => page(qtUrl(`/${c.id}`), 0.8)),
    ...QUBIT_TOOLS.map((t) => page(qtUrl(`/${t.id}`), 0.7)),
    page(qtUrl("/about"), 0.3),
  ];
}
