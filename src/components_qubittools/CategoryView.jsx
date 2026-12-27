import Link from "next/link";
import Icon from "@/components/Icon";
import ToolCard from "@/components_qubittools/ToolCard";
import "@/components_qubittools/shared/signs.css";
import JsonLd from "@/components_qubittools/JsonLd";
import SectionSkin from "@/components_qubittools/SectionSkin";
import { THEMES } from "@/lib/qubit-tools";
import { allToolsIn, anyTool } from "@/lib/qubit-tools-all";
import { siteSettings } from "@/lib/admin/site";
import { PER_PAGE, headingsIn, headingsOnPage, pageAt, pageCount } from "@/lib/qubit-tools-subs";
import { CAT_SEO, categoryJsonLd } from "@/lib/qubit-seo";
import { catsInSection, sectionById, sectionOf } from "@/lib/qubit-tools-groups";

// Every tool shows its icon, and an element's page its symbol.
// A row of signs above the tools of these kinds.
const SIGNS = Object.fromEntries(Object.entries({
  keyboards: "अ অ அ ع א Я Ω あ 한 ñ", vehicles: "P 50 R E D 2 1 0", personality: "E N F P I S T J", automation: "* */5 0 9 1-5 @daily",
  "periodic-table": "H He Li C N O Na Fe Cu Ag Au U", dsa: "1 log n n² 2ⁿ n!", sfx: "♪ ♫ ♬ ♩ ♭ ♯", countries: "+91 +1 +44 +61 +49 +81 +971 +55",
}).map(([k, v]) => [k, v.split(" ")]));
const Cards = ({ tools }) => <ul className="qt-cards">{tools.map((t) => <ToolCard key={t.id} t={t} look={t.id.endsWith("-element") ? t.name.match(/\((\w+)\)$/)?.[1] : "icon"} />)}</ul>;

// One kind of tool (/qubittools/pdf) or one tool set (/qubittools?for=business): a heading with a short intro, links to
// the groups on the page, then every group as a heading with its tools under it.
export default async function CategoryView({ cat = null, theme = null, page = 1 }) {
  const { off } = await siteSettings();
  const tools = (cat ? allToolsIn(cat.id) : theme.tools.map(anyTool).filter(Boolean)).filter((t) => !off.includes(t.id));
  const all = cat ? headingsIn(cat.id, off) : [{ id: "all", label: "", tools }];
  const pages = pageCount(tools.length), at = pageAt(page, pages);
  const from = (at - 1) * PER_PAGE, to = Math.min(from + PER_PAGE, tools.length);
  const groups = pages > 1 ? headingsOnPage(all, from, to) : all;
  const pageHref = (n) => (n === 1 ? `/${cat ? cat.id : ""}` : `/${cat ? cat.id : ""}?page=${n}`);
  const title = cat ? (CAT_SEO[cat.id]?.title || cat.label).split(":")[0] : `Tools for ${theme.label.toLowerCase()}`;
  // Which of the three sections this kind lives in: its colour, where its breadcrumb goes back to, and the other kinds
  // listed at the foot of the page all follow from it.
  const home = sectionById(cat ? sectionOf(cat.id) : "tools");
  const about = cat ? CAT_SEO[cat.id]?.intro || `${cat.about}.` : `${theme.about}.`;

  return (
    <div className="container-bq py-6 sm:py-8">
      {cat && <JsonLd data={categoryJsonLd(cat, tools)} />}
      <SectionSkin id={home.id} />
      <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-sm">
        <Link href={`/${home.slug}`} prefetch={false} className="qt-link">{home.id === "tools" ? "All tools" : home.name}</Link>
        <Icon name="chevronRight" size={14} aria-hidden />
        <span aria-current="page" className="text-[var(--fg)]">{cat ? cat.label : theme.label}</span>
      </nav>
      <header className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
        <p className="text-muted mt-2 max-w-3xl leading-relaxed">{about} <span className="tabular-nums">{tools.length.toLocaleString("en-US")} {tools.length === 1 ? "tool" : "tools"}{pages > 1 ? `, ${(from + 1).toLocaleString("en-US")} to ${to.toLocaleString("en-US")} on this page` : ""}.</span></p>
      </header>
      {SIGNS[cat?.id] && <div className="nm-hero" aria-hidden="true">{SIGNS[cat.id].map((n, i) => <span key={i} style={{ "--i": i, ...(n.length > 2 ? { fontSize: "1rem" } : {}) }}>{n}</span>)}</div>}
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

      {pages > 1 && (
        <nav aria-label="More tools of this kind" className="qt-pager">
          {at > 1 ? <Link href={pageHref(at - 1)} prefetch={false} rel="prev" className="qt-chip">Back</Link> : <span />}
          <span className="text-muted text-sm tabular-nums">Page {at} of {pages}</span>
          {at < pages ? <Link href={pageHref(at + 1)} prefetch={false} rel="next" className="qt-chip">More tools</Link> : <span />}
        </nav>
      )}
      {pages > 1 && (
        <ol className="qt-pages" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <li key={n}>
              {n === at
                ? <span aria-current="page" className="qt-chip" data-here>{n}</span>
                : <Link href={pageHref(n)} prefetch={false} className="qt-chip">{n}</Link>}
            </li>
          ))}
        </ol>
      )}

      {cat && (
        <section className="mt-14 border-t border-[var(--line)] pt-8" aria-labelledby="other-cats">
          <h2 id="other-cats" className="text-lg font-bold">Other categories</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {catsInSection(home.id).filter((c) => c.id !== cat.id).map((c) => (
              <li key={c.id}><Link href={`/${c.id}`} prefetch={false} className="qt-chip">{c.label}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
