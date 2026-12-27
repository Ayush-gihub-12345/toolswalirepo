import SectionHome from "@/components_qubittools/SectionHome";
import { catsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import { pageTitle, qtUrl, shareMeta } from "@/lib/qubit-seo";

// The developer half of the site. Code and data, the network and security, automation, and the commands and
// algorithms worth looking up. /developer is a kind of tool with a page of its own, so this sits beside it.
const S = sectionById("dev");
const N = catsInSection("dev").reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US");
const TITLE = pageTitle("Developer tools: JSON, regex, hashes and more");
const DESCRIPTION = `${N} free developer tools in your browser: format and check JSON, YAML and SQL, encode and decode, hashes and UUIDs, regex and cron, subnets and DNS, and the commands worth looking up. No sign-up.`;

export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl(`/${S.slug}`) }, ...shareMeta(TITLE, DESCRIPTION, qtUrl(`/${S.slug}`)) };
}

export default function DeveloperToolsPage() {
  return <SectionHome id="dev" />;
}
