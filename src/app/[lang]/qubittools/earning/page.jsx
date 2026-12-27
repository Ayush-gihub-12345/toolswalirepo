import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// What a business and the markets pay. Finance next door is what money costs; this is what it brings in.
const S = sectionById("earning");
const N = catsInSection("earning").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Earning tools: a business and the markets");
const DESCRIPTION = `${N} free earning tools in your browser: runway, startup cost and founder equity, pricing a job or a product, position size, risk and reward, leverage, and what mining or staking pays. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="earning" />;
}
