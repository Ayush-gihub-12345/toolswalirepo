import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// The trackers and timers, and the sounds to rest to. A small section: this is what the site has of them today.
const S = sectionById("habits");
const N = catsInSection("habits").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Habit trackers, timers and sleep sounds");
const DESCRIPTION = `${N} free tools for keeping at it: a habit tracker and streaks, a pomodoro and other timers, to-do and kanban boards, and sounds to sleep or work to. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="habits" />;
}
