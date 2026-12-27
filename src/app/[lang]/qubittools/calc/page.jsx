import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Calc: everything that works out a number. Money and work, health and living, maths and science,
// engineering, and the house and garden.
const S = sectionById("calc");
const N = catsInSection("calc").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Calculators: money, health, science and engineering");
const DESCRIPTION = `${N} free calculators in your browser: loans, tax and payroll, BMI and calories, unit and currency conversion, physics and chemistry, gears and tolerances, and what a job around the house will take. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function CalcPage() {
  return <SectionHome id="calc" />;
}
