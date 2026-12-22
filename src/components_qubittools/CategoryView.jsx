import Link from "next/link";
import Icon from "@/components/Icon";
import ToolCard from "@/components_qubittools/ToolCard";
import JsonLd from "@/components_qubittools/JsonLd";
import { TOOL_CATEGORIES, THEMES } from "@/lib/qubit-tools";
import { allToolsIn, anyTool } from "@/lib/qubit-tools-all";
import { siteSettings } from "@/lib/admin/site";
import { headingsIn } from "@/lib/qubit-tools-subs";
import { CAT_SEO, categoryJsonLd } from "@/lib/qubit-seo";

const Cards = ({ tools }) => <ul className="qt-cards">{tools.map((t) => <ToolCard key={t.id} t={t} />)}</ul>;

// One kind of tool (/qubittools/pdf) or one tool set (/qubittools?for=business): a heading with a short intro, links to
// the groups on the page, then every group as a heading with its tools under it.
export default async function CategoryView({ cat = null, theme = null }) {
  const { off } = await siteSettings();
  const tools = (cat ? allToolsIn(cat.id) : theme.tools.map(anyTool).filter(Boolean)).filter((t) => !off.includes(t.id));
  const groups = cat ? headingsIn(cat.id, off) : [{ id: "all", label: "", tools }];
  const title = cat ? (CAT_SEO[cat.id]?.title || cat.label).split(":")[0] : `Tools for ${theme.label.toLowerCase()}`;
  const about = cat ? CAT_SEO[cat.id]?.intro || `${cat.about}.` : `${theme.about}.`;

  return (
    <div className="container-bq py-6 sm:py-8">
      {cat && <JsonLd data={categoryJsonLd(cat, tools)} />}
      <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-sm">
        <Link href="/" prefetch={false} className="qt-link">All tools</Link>
        <Icon name="chevronRight" size={14} aria-hidden />
        <span aria-current="page" className="text-[var(--fg)]">{cat ? cat.label : theme.label}</span>
      </nav>
      <header className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
        <p className="text-muted mt-2 max-w-3xl leading-relaxed">{about} <span className="tabular-nums">{tools.length} {tools.length === 1 ? "tool" : "tools"}.</span></p>
      </header>
      {theme && (
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Tool sets">
          {THEMES.map((th) => <Link key={th.id} href={`/?for=${th.id}`} prefetch={false} className="pill" data-active={th.id === theme.id} aria-current={th.id === theme.id ? "page" : undefined}>{th.label}</Link>)}
        </nav>
      )}
      {groups.length > 2 && (
        <nav className="qt-jump" aria-label="On this page">
          {groups.map((g) => <a key={g.id} href={`#${g.id}`} className="qt-chip">{g.label}</a>)}
        </nav>
      )}
      {groups.map((g) => g.label ? (
        <section key={g.id} aria-labelledby={g.id} className="mt-10">
          <h2 id={g.id} className="qt-group-title">{g.label}</h2>
          <Cards tools={g.tools} />
        </section>
      ) : <div key={g.id} className="mt-8"><Cards tools={g.tools} /></div>)}

      {cat && (
        <section className="mt-14 border-t border-[var(--line)] pt-8" aria-labelledby="other-cats">
          <h2 id="other-cats" className="text-lg font-bold">Other categories</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {TOOL_CATEGORIES.filter((c) => c.id !== cat.id).map((c) => (
              <li key={c.id}><Link href={`/${c.id}`} prefetch={false} className="qt-chip">{c.label}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
