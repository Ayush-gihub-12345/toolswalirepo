import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Creator: what goes into a video, a track or a post. Thumbnails and channel art, audio to convert and
// trim, pictures to prepare, and the words that go out with them.
const S = sectionById("creator");
const N = catsInSection("creator").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Creator tools: video, sound and posts");
const DESCRIPTION = `${N} free tools for creators in your browser: YouTube thumbnails, titles and tags, audio to convert and trim, GIFs and photo data, post lengths and hashtags, and copy that fits the box. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function CreatorPage() {
  return <SectionHome id="creator" />;
}
