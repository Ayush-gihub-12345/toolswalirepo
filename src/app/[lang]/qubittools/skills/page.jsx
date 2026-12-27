import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// Study and grades, typing speed, and the tests that tell you something about yourself.
const S = sectionById("skills");
const N = catsInSection("skills").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Skills: grades, typing and tests");
const DESCRIPTION = `${N} free tools to get better: GPA and grade calculators, worksheets and flashcards, typing tests and lessons in many languages, keyboard and mouse testers, and personality tests. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function Page() {
  return <SectionHome id="skills" />;
}
