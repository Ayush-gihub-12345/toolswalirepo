import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Science: the sums behind the subjects. Maths and units, physics and chemistry, the earth and the sky, the lab, and electronics.
const S = sectionById("science");
const N = catsInSection("science").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Science tools: maths, physics and the sky");
const DESCRIPTION = `${N} free science tools in your browser: algebra, statistics and unit conversion, physics and chemistry, molar masses and the periodic table, the weather, the sky and the moon, biology, and electronics. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="science" />;
}
