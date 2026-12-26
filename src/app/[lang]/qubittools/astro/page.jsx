import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Astro: panchang and nakshatra, horoscopes, birth charts, numerology, tarot and palmistry, and the festival
// calendars of each faith.
const S = sectionById("astro");
const N = catsInSection("astro").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Panchang, horoscopes and numerology");
const DESCRIPTION = `${N} free tools for panchang and nakshatra, daily horoscopes, birth charts, numerology, tarot and palmistry, and festival dates in every faith's calendar. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function AstroPage() {
  return <SectionHome id="astro" />;
}
