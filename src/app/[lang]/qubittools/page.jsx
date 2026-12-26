import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import Icon from "@/components/Icon";
import Workbench from "@/components/qubittools/Workbench";
import CategoryView from "@/components_qubittools/CategoryView";
import SectionHome from "@/components_qubittools/SectionHome";
import JsonLd from "@/components_qubittools/JsonLd";
import { TOOL_CATEGORIES, THEMES, themeById } from "@/lib/qubit-tools";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count";
import { homeJsonLd, qtUrl, shareMeta } from "@/lib/qubit-seo";
import { homeMeta } from "@/lib/qubit-seo/titles.js";

const { title: TITLE, description: DESCRIPTION } = homeMeta(TOOL_TOTAL);

// Every language copy of the hub points to the English home as its main address. A tool set (?for=) is a view of
// the hub, so it points there too.
export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl() }, ...shareMeta(TITLE, DESCRIPTION, qtUrl()) };
}


// The QubitTools hub (qubittools.bookqubit.com): the home of the tools and calculators. It counts its own section, not
// the whole site; the footer is the one place that adds all three up. Canvas and Astro have homes of the same shape at
// /canvas and /astro. ?for=business shows a tool set; each kind has its own page (/pdf).
export default async function QubitToolsPage({ searchParams }) {
  const sp = await searchParams;
  const cat = TOOL_CATEGORIES.find((c) => c.id === sp.cat) || null;
  const theme = themeById(sp.for);

  // Kinds of tools have their own address now (/pdf); old ?cat= links move there for good.
  if (cat) permanentRedirect(`/${cat.id}`);
  if (theme) return <CategoryView theme={theme} />;

  return (
    <SectionHome id="tools" hero={<Workbench />}>
      <JsonLd data={homeJsonLd()} />
      <section aria-labelledby="sets-h" className="mt-14">
        <h2 id="sets-h" className="px-2 text-xl font-bold tracking-tight">Tool sets</h2>
        <ul className="mt-1.5 grid sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((th) => (
            <li key={th.id}>
              <Link href={`/?for=${th.id}`} prefetch={false} className="qt-row">
                <span aria-hidden className="qt-cat-icon" style={{ "--tone": th.tone }}><Icon name={th.icon} size={18} /></span>{th.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </SectionHome>
  );
}
