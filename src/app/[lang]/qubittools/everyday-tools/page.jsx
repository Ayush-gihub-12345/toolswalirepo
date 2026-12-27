import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// The time, the place and the people in it: clocks and countdowns, countries and cities, and the odds and ends of a day.
const S = sectionById("everyday");
const N = catsInSection("everyday").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Everyday tools: time, places and people");
const DESCRIPTION = `${N} free everyday tools in your browser: time zones and the clock in any city, countdowns and age, countries and their facts, timers and lists, and the small sums a day needs. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="everyday" />;
}
