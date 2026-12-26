import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Canvas: the design half of the site. Colours, gradients and CSS, drawing boards, emojis and symbols, and
// the sizes screens come in.
const S = sectionById("canvas");
const N = catsInSection("canvas").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Design tools: colours, gradients and CSS");
const DESCRIPTION = `${N} free design tools in your browser: CSS gradients, shadows and palettes, drawing boards and pixel art, emojis and symbols to copy, and screen sizes. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function CanvasPage() {
  return <SectionHome id="canvas" />;
}
