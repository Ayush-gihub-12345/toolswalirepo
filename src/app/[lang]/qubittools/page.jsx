import Link from "@/components/Link";
import Icon from "@/components/Icon";
import ToolSearch from "@/components_qubittools/ToolSearch";
import { catLook as look } from "@/components_qubittools/look";
import Workbench from "@/components/qubittools/Workbench";
import JsonLd from "@/components_qubittools/JsonLd";
import { TOOL_CATEGORIES, THEMES } from "@/lib/qubit-tools";
import { CAT_GROUPS } from "@/lib/qubit-tools-groups";
import { ALL_TOOLS } from "@/lib/qubit-tools-all";
import { homeJsonLd, qtUrl, shareMeta } from "@/lib/qubit-seo";
import { homeMeta } from "@/lib/qubit-seo/titles.js";

// Older links to a kind (?cat=pdf) or a tool set (?for=business) go on to its own page. The page is a ready-made file, so
// this happens in the browser, before anything shows.
const OLD_LINKS = `(function(){var m=/[?&](cat|for)=([a-z-]+)(?:&|$)/.exec(location.search);if(m)location.replace((m[1]==="cat"?"/":"/tools-for-")+m[2])})()`;

const { title: TITLE, description: DESCRIPTION } = homeMeta(ALL_TOOLS.length);

// Every language copy of the hub points to the English home as its main address.
export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl() }, ...shareMeta(TITLE, DESCRIPTION, qtUrl()) };
}


// The QubitTools hub (qubittools.bookqubit.com). Home: the search, then every category in its group, then the
// tool sets. Each kind has its own page (/pdf), and so has each tool set (/tools-for-business).
export default async function QubitToolsPage() {
  const count = {};
  for (const t of ALL_TOOLS) count[t.cat] = (count[t.cat] || 0) + 1;
  const all = ALL_TOOLS.length.toLocaleString("en-US");
  return (
    <div className="container-bq pb-20">
      <script dangerouslySetInnerHTML={{ __html: OLD_LINKS }} />
      <JsonLd data={homeJsonLd()} />
      <section className="mx-auto max-w-2xl pb-12 pt-12 text-center sm:pb-16 sm:pt-20">
        <h1 className="qt-hero-title">QubitTools: online tools and calculators</h1>
        <p className="mb-7 mt-3 text-lg text-[var(--muted)]">{all} of them, in {TOOL_CATEGORIES.length} categories.</p>
        <ToolSearch size="hero" />
        <Workbench />
      </section>

      <div className="qt-index">
        {CAT_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={`g-${g.id}`} className="qt-index-group">
            <h2 id={`g-${g.id}`} className="px-2 text-xl font-bold tracking-tight">{g.label}</h2>
            <ul className="mt-1.5">
              {g.cats.map((c) => {
                const l = look(c.id), n = count[c.id] || 0;
                return (
                  <li key={c.id}>
                    <Link href={`/${c.id}`} prefetch={false} className="qt-row">
                      <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={18} /></span>
                      <span className="min-w-0 flex-1">{c.label}</span>
                      <span className="text-sm tabular-nums text-[var(--muted)]">{n}<span className="sr-only"> {n === 1 ? "tool" : "tools"}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <section aria-labelledby="sets-h" className="mt-14">
        <h2 id="sets-h" className="px-2 text-xl font-bold tracking-tight">Tool sets</h2>
        <ul className="mt-1.5 grid sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((th) => (
            <li key={th.id}>
              <Link href={`/tools-for-${th.id}`} prefetch={false} className="qt-row">
                <span aria-hidden className="qt-cat-icon" style={{ "--tone": th.tone }}><Icon name={th.icon} size={18} /></span>{th.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
