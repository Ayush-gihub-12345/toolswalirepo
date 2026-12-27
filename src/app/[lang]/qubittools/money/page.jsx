import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// Money: what it earns, what it costs and what the tax comes to.
const S = sectionById("finance");
const N = catsInSection("finance").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Finance tools: loans, tax and investing");
const DESCRIPTION = `${N} free finance tools in your browser: loan and EMI schedules, savings and compound interest, GST, VAT and sales tax, rent and property yield, shares and options, and what cover costs. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="finance" />;
}
