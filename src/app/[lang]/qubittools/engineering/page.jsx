import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Engineering: drawings and fits, the trades, and the systems a building or a vehicle runs on.
const S = sectionById("eng");
const N = catsInSection("eng").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Engineering tools: drawings, fits and trades");
const DESCRIPTION = `${N} free engineering tools in your browser: gear, sprocket and fastener drawings to DXF, ISO hole and shaft tolerances, civil, electrical and mechanical sums, heating, plumbing and telecom, and surveying. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function EngineeringPage() {
  return <SectionHome id="eng" />;
}
