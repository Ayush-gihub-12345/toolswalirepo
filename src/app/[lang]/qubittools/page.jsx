import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import Icon from "@/components/Icon";
import ToolSearch from "@/components_qubittools/ToolSearch";
import { catLook as look } from "@/components_qubittools/look";
import Workbench from "@/components/qubittools/Workbench";
import CategoryView from "@/components_qubittools/CategoryView";
import JsonLd from "@/components_qubittools/JsonLd";
import { TOOL_CATEGORIES, THEMES, themeById, toolById } from "@/lib/qubit-tools";
import { CAT_GROUPS } from "@/lib/qubit-tools-groups";
import { allTools } from "@/lib/qubit-tools-all";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count";
import { siteSettings } from "@/lib/admin/site";
import { homeJsonLd, qtUrl, shareMeta } from "@/lib/qubit-seo";
import { homeMeta } from "@/lib/qubit-seo/titles.js";

const { title: TITLE, description: DESCRIPTION } = homeMeta(TOOL_TOTAL);

// Every language copy of the hub points to the English home as its main address. A tool set (?for=) is a view of
// the hub, so it points there too.
export async function generateMetadata() {
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: qtUrl() }, ...shareMeta(TITLE, DESCRIPTION, qtUrl()) };
}


// The QubitTools hub (qubittools.bookqubit.com). Home: the search, then every category in its group, then the
// tool sets. ?for=business shows a tool set; each kind has its own page (/qubittools/pdf).
export default async function QubitToolsPage({ searchParams }) {
  const sp = await searchParams;
  const cat = TOOL_CATEGORIES.find((c) => c.id === sp.cat) || null;
  const theme = themeById(sp.for);
  const themeIds = theme ? theme.tools.filter((id) => toolById(id)) : null;
  const { off } = await siteSettings(), shown = allTools().filter((t) => !off.includes(t.id)), count = {};
  for (const t of shown) count[t.cat] = (count[t.cat] || 0) + 1;

  // Kinds of tools have their own address now (/qubittools/pdf); old ?cat= links move there for good.
  if (cat) permanentRedirect(`/${cat.id}`);
  if (theme) return <CategoryView theme={theme} />;

  const all = shown.length.toLocaleString("en-US");
  return (
    <div className="container-bq pb-20">
      <JsonLd data={homeJsonLd()} />
      <section className="mx-auto max-w-2xl pb-12 pt-12 text-center sm:pb-16 sm:pt-20">
        <h1 className="qt-hero-title">Find a tool or calculator</h1>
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
              <Link href={`/?for=${th.id}`} prefetch={false} className="qt-row">
                <span aria-hidden className="qt-cat-icon" style={{ "--tone": th.tone }}><Icon name={th.icon} size={18} /></span>{th.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
