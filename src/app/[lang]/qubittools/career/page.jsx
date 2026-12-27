import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// Pay and leave, running a business, getting the work done, and the grades along the way.
const S = sectionById("career");
const N = catsInSection("career").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Career tools: pay, work and study");
const DESCRIPTION = `${N} free career tools in your browser: salary, overtime, holiday and severance pay, the cost of hiring, equity and runway for a business, rotas, timers and task lists, and grades and GPA. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="career" />;
}
