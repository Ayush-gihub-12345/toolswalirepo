import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools SEO: search and marketing. What a page says to a search engine, how a site is doing, and the words that
// go out in ads, posts and email.
const S = sectionById("seo");
const N = catsInSection("seo").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("SEO tools: meta tags, schema and rankings");
const DESCRIPTION = `${N} free SEO and marketing tools in your browser: meta tags and schema, robots and sitemaps, keyword and backlink checks, readability, ad and social previews, and copy that fits the box. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function SeoPage() {
  return <SectionHome id="seo" />;
}
