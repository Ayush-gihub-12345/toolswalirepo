import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { ALL_TOOLS } from "@/lib/qubit-tools-all";
import { siteSettings } from "@/lib/admin/site";
import { CONTENT_UPDATED, SAME_PAGE, qtUrl } from "@/lib/qubit-seo";

// Every page search engines should know about, at its main (English) address: the hub, the about page, each kind of
// tool and each tool. One file: the site's routing only lets /sitemap.xml through, and a sitemap can hold 50,000 addresses.
// Made on request, so a tool the owner switches off leaves it.
export const dynamic = "force-dynamic";

export default async function sitemap() {
  const { off } = await siteSettings();
  const lastModified = new Date(`${CONTENT_UPDATED}T00:00:00Z`);
  // Google reads only the address and the date, so the file holds nothing else and is half the size.
  const page = (url) => ({ url, lastModified });
  return [
    page(qtUrl()),
    ...TOOL_CATEGORIES.map((c) => page(qtUrl(`/${c.id}`))),
    ...ALL_TOOLS.filter((t) => !off.includes(t.id) && !SAME_PAGE[t.id]).map((t) => page(qtUrl(`/${t.id}`))),
    page(qtUrl("/about")),
  ];
}
