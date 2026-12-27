import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// QubitTools Files: everything that makes or changes something you keep. PDFs, pictures and video, documents and
// spreadsheets, text and typing, and the media and games.
const S = sectionById("files");
const N = catsInSection("files").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("File tools: PDF, image, video and text");
const DESCRIPTION = `${N} free file tools in your browser: merge, split and compress PDFs, resize and convert pictures, trim video and audio, Word, Excel and PowerPoint, text and typing, and sample files to test with. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function FilesPage() {
  return <SectionHome id="files" />;
}
