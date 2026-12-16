import Link from "next/link";
import Icon from "@/components/Icon";
import ToolGrid from "@/components_qubittools/ToolGrid";
import JsonLd from "@/components_qubittools/JsonLd";
import { catLook as look } from "@/components_qubittools/look";
import { QUBIT_TOOLS, TOOL_CATEGORIES, THEMES, toolsIn } from "@/lib/qubit-tools";
import { CAT_SEO, categoryJsonLd } from "@/lib/qubit-seo";

// One kind of tool (/qubittools/pdf) or one tool set (/qubittools?for=business): where it sits, a heading with a
// short intro, every tool in it, and links to the other kinds so search engines and readers can move on.
export default function CategoryView({ lang, cat = null, theme = null }) {
  const base = `/${lang}/qubittools`;
  const ids = theme ? theme.tools.filter((id) => QUBIT_TOOLS.some((t) => t.id === id)) : null;
  const tools = cat ? toolsIn(cat.id) : null;
  const head = cat
    ? { icon: look(cat.id).icon, tone: look(cat.id).tone, title: (CAT_SEO[cat.id]?.title || cat.label).split(":")[0], about: CAT_SEO[cat.id]?.intro || `${cat.about}.`, n: tools.length }
    : { icon: theme.icon, tone: theme.tone, title: `Tools for ${theme.label.toLowerCase()}`, about: `${theme.about}.`, n: ids.length };

  return (
    <div className="container-bq py-6 sm:py-8">
      {cat && <JsonLd data={categoryJsonLd(cat, tools)} />}
      <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-sm">
        <Link href={base} prefetch={false} className="qt-link">All tools</Link>
        <Icon name="chevronRight" size={14} aria-hidden />
        <span aria-current="page" className="text-[var(--fg)]">{cat ? cat.label : theme.label}</span>
      </nav>
      <header className="mt-4 flex items-start gap-4">
        <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: head.tone }}><Icon name={head.icon} size={28} /></span>
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{head.title}</h1>
          <p className="text-muted mt-2 max-w-3xl leading-relaxed">{head.about}</p>
          <p className="text-muted mt-1 text-sm tabular-nums">{head.n} {head.n === 1 ? "tool" : "tools"}, all in your browser.</p>
        </div>
      </header>
      {theme && (
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Tool sets">
          {THEMES.map((th) => <Link key={th.id} href={`${base}?for=${th.id}`} prefetch={false} className="pill" data-active={th.id === theme.id} aria-current={th.id === theme.id ? "page" : undefined}>{th.label}</Link>)}
        </nav>
      )}
      <div className="mt-6"><ToolGrid lang={lang} cat={cat?.id} ids={ids} /></div>

      {cat && (
        <section className="mt-12 border-t border-[var(--line)] pt-8" aria-labelledby="other-cats">
          <h2 id="other-cats" className="text-lg font-bold">More kinds of tools</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {TOOL_CATEGORIES.filter((c) => c.id !== cat.id).map((c) => (
              <li key={c.id}><Link href={`${base}/${c.id}`} prefetch={false} className="qt-chip">{c.label}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
