import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import ToolRunner from "@/components_qubittools/ToolRunner";
import CopyLink from "@/components_qubittools/CopyLink";
import FavButtons from "@/components/fav/FavButtons";
import { RecordRecent } from "@/components/qubittools/Workbench";
import { QUBIT_TOOLS, THEMES, TOOL_CATEGORIES, toolById } from "@/lib/qubit-tools";
import { ToolCard } from "@/components_qubittools/ToolGrid";
import CategoryView from "@/components_qubittools/CategoryView";
import JsonLd from "@/components_qubittools/JsonLd";
import { getLang } from "@/lib/lang";
import { CAT_SEO, categoryById, pageTitle, qtUrl, shareMeta, toolJsonLd, toolSeo } from "@/lib/qubit-seo";

// /qubittools/<tool> is one tool; /qubittools/<kind>, such as /qubittools/pdf, is every tool of that kind.
// Every language copy points to the English page as its main address: they show the same English text.
export async function generateMetadata({ params }) {
  const { tool } = await params;
  const cat = categoryById(tool);
  if (cat) {
    const seo = CAT_SEO[cat.id];
    const title = pageTitle(seo?.title || `${cat.label} tools`);
    const description = seo?.intro || `${cat.about}.`;
    return { title: { absolute: title }, description, alternates: { canonical: qtUrl(`/${cat.id}`) }, ...shareMeta(title, description, qtUrl(`/${cat.id}`)) };
  }
  const t = toolById(tool);
  if (!t) return {};
  const title = pageTitle(toolSeo(t).title);
  const description = `${t.about} ${toolSeo(t).steps.join(" ")} Works in your browser, with no sign-up.`;
  return { title: { absolute: title }, description, alternates: { canonical: qtUrl(`/${t.id}`) }, ...shareMeta(title, description, qtUrl(`/${t.id}`)) };
}

const DEFAULT_PRIVACY = "Private: this tool runs in your browser. Your files and text are not uploaded.";
// "Private: x" reads as a label on the page; as an answer it is just "x".
const answer = (privacy) => { const s = privacy.replace(/^Private:\s*/, ""); return s.charAt(0).toUpperCase() + s.slice(1); };

// One tool: where it sits, its name and what it does, the tool itself in a panel, then common questions and the other
// tools of the same kind.
export default async function ToolPage({ params }) {
  const { tool, lang } = await params;
  const kind = categoryById(tool);
  if (kind) return <CategoryView lang={lang || (await getLang())} cat={kind} />;
  const t = toolById(tool);
  if (!t) notFound();
  const seo = toolSeo(t);
  const base = `/${lang}/qubittools`;
  const cat = TOOL_CATEGORIES.find((c) => c.id === t.cat);
  const sameKind = QUBIT_TOOLS.filter((x) => x.cat === t.cat && x.id !== t.id);
  const privacy = t.privacy || DEFAULT_PRIVACY;
  // Tools of other kinds that share a tool set with this one: the next thing someone doing this job often needs.
  const pairedIds = [...new Set(THEMES.filter((th) => th.tools.includes(t.id)).flatMap((th) => th.tools))];
  const paired = pairedIds.map(toolById).filter((x) => x && x.cat !== t.cat).slice(0, 6);
  const faq = [
    ...seo.faq,
    ["Do I need an account?", "No. Open the page and start. There's nothing to install, and you can use it as often as you like."],
    ["Where do my files and text go?", answer(privacy)],
    ["Does it work on my phone?", "Yes. It runs in any up-to-date browser on a phone, tablet or computer."],
  ];
  return (
    <div className="container-bq max-w-6xl py-6 sm:py-8">
      <RecordRecent id={t.id} />
      <JsonLd data={toolJsonLd(t, faq)} />
      <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-sm">
        <Link href={base} prefetch={false} className="qt-link">All tools</Link>
        {cat && <><Icon name="chevronRight" size={14} /><Link href={`${base}/${cat.id}`} prefetch={false} className="qt-link">{cat.label}</Link></>}
      </nav>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-md" style={{ background: t.tone }}><Icon name={t.icon} size={28} /></span>
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.name}</h1>
            <p className="text-muted mt-1">{t.about}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <FavButtons item={{ kind: "tool", href: `/qubittools/${t.id}`, title: t.name }} only="save" labels={{ on: "Pinned", off: "Pin" }} />
          <CopyLink />
        </div>
      </header>

      <div className="qt-panel mt-6 sm:p-6"><ToolRunner id={t.id} tone={t.tone} /></div>
      <p className="text-muted mt-3 flex items-start gap-2 text-sm">
        <Icon name="shieldCheck" size={16} className="mt-0.5 text-[var(--qt-accent)]" /> {privacy}
      </p>

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="faq-h" className="max-w-2xl">
          <section aria-labelledby="how-h" className="mb-12">
            <h2 id="how-h" className="text-xl font-extrabold tracking-tight">How to use {t.name}</h2>
            <ol className="mt-4 grid gap-3">
              {seo.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ background: t.tone }}>{i + 1}</span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <h2 id="faq-h" className="text-xl font-extrabold tracking-tight">Common questions</h2>
          <div className="mt-2">
            {faq.map(([q, a]) => (
              <details key={q} className="qt-faq">
                <summary>{q}<Icon name="plus" size={18} className="qt-faq-mark" /></summary>
                <p className="text-muted pb-4 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
          {paired.length > 0 && (
            <section aria-labelledby="paired-h" className="mt-12">
              <h2 id="paired-h" className="text-xl font-extrabold tracking-tight">Often used with</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">{paired.map((p) => <ToolCard key={p.id} t={p} lang={lang} />)}</ul>
            </section>
          )}
        </section>
        {sameKind.length > 0 && (
          <aside aria-labelledby="more-h" className="qt-under-nav lg:sticky lg:top-[calc(var(--qt-nav-h)+1rem)] lg:self-start">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="more-h" className="text-xl font-extrabold tracking-tight">{cat ? `More in ${cat.label}` : "More tools"}</h2>
              {sameKind.length > 6 && cat && <Link href={`${base}/${cat.id}`} prefetch={false} className="qt-link shrink-0 text-sm">All {sameKind.length + 1}</Link>}
            </div>
            <ul className="mt-3 grid gap-1.5">
              {sameKind.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <Link href={`${base}/${r.id}`} prefetch={false} className="qt-cat !p-2.5">
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: r.tone }}><Icon name={r.icon} size={17} /></span>
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.name}</span><span className="text-muted block truncate text-xs">{r.about}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
