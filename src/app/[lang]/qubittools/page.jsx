import { appHref } from "@/lib/app-address";
import Link from "next/link";
import Icon from "@/components/Icon";
import ToolGrid from "@/components_qubittools/ToolGrid";
import ToolSearch from "@/components_qubittools/ToolSearch";
import { POPULAR } from "@/components_qubittools/popular";
import { catLook as look } from "@/components_qubittools/look";
import Workbench from "@/components/qubittools/Workbench";
import { QUBIT_TOOLS, TOOL_CATEGORIES, THEMES, themeById, toolById } from "@/lib/qubit-tools";
import { getLang } from "@/lib/lang";

const META = {
  title: "QubitTools: PDF, image and text tools online",
  description: "Online tools: merge, split and compress PDFs, resize images, count words, make QR codes and more. They run in your browser, so your files never leave your device.",
};

export async function generateMetadata({ params }) {
  return { ...META, alternates: { canonical: appHref((await params).lang, "/qubittools") } };
}


// The QubitTools hub (qubittools.bookqubit.com). Home: a search-first hero, the categories, your workbench, tool sets
// and every tool grouped by kind. ?cat=pdf shows one kind; ?for=business shows a tool set.
export default async function QubitToolsPage({ searchParams }) {
  const [sp, lang] = await Promise.all([searchParams, getLang()]);
  const cat = TOOL_CATEGORIES.find((c) => c.id === sp.cat) || null;
  const theme = themeById(sp.for);
  const themeIds = theme ? theme.tools.filter((id) => QUBIT_TOOLS.some((t) => t.id === id)) : null;
  const count = QUBIT_TOOLS.reduce((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + 1 }), {});
  const base = `/${lang}/qubittools`;
  const workbench = <Workbench lang={lang} tools={QUBIT_TOOLS.map((t) => ({ id: t.id, name: t.name, icon: t.icon, tone: t.tone }))} />;

  if (cat || theme) {
    const head = cat ? { icon: look(cat.id).icon, tone: look(cat.id).tone, title: cat.label, about: `${cat.about}.`, n: count[cat.id] || 0 }
      : { icon: theme.icon, tone: theme.tone, title: `Tools for ${theme.label.toLowerCase()}`, about: `${theme.about}.`, n: themeIds.length };
    return (
      <div className="container-bq py-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1 text-sm">
          <Link href={base} prefetch={false} className="qt-link">All tools</Link>
          <Icon name="chevronRight" size={14} aria-hidden />
          <span aria-current="page" className="text-[var(--fg)]">{cat ? cat.label : theme.label}</span>
        </nav>
        <header className="mt-4 flex items-start gap-4">
          <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: head.tone }}><Icon name={head.icon} size={28} /></span>
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{head.title}</h1>
            <p className="text-muted mt-1 max-w-2xl">{head.about} {head.n} tools, all in your browser.</p>
          </div>
        </header>
        {theme && (
          <nav className="mt-5 flex flex-wrap gap-2" aria-label="Tool sets">
            {THEMES.map((th) => <Link key={th.id} href={`${base}?for=${th.id}`} prefetch={false} className="pill" data-active={th.id === theme.id} aria-current={th.id === theme.id ? "page" : undefined}>{th.label}</Link>)}
          </nav>
        )}
        <div className="mt-6"><ToolGrid lang={lang} cat={cat?.id} ids={themeIds} /></div>
      </div>
    );
  }

  const popular = POPULAR.map(toolById).filter(Boolean);
  return (
    <div>
      <section className="qt-hero">
        <div className="container-bq grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12">
          <div>
            <h1 className="qt-hero-title">Every tool you need, right on your device</h1>
            <p className="text-muted mt-4 max-w-md text-lg">{QUBIT_TOOLS.length} tools for PDFs, pictures, text, maths and more. Nothing is uploaded, and there&rsquo;s nothing to sign up for.</p>
          </div>
          <div>
            <ToolSearch base={base} size="hero" />
            <div className="qt-popular mt-4">
              <span className="text-muted shrink-0 text-sm">Popular:</span>
              {popular.map((t) => (
                <Link key={t.id} href={`${base}/${t.id}`} prefetch={false} className="qt-chip">
                  <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: t.tone }} />{t.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {workbench}

      <section className="container-bq pt-10" aria-labelledby="cats-h">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cats-h" className="text-2xl font-extrabold tracking-tight">Browse by category</h2>
          <p className="text-muted text-sm">{TOOL_CATEGORIES.length} categories</p>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {TOOL_CATEGORIES.map((c) => {
            const l = look(c.id);
            return (
              <li key={c.id}>
                <Link href={`${base}?cat=${c.id}`} prefetch={false} className="qt-cat">
                  <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={18} /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{c.label}</span>
                    <span className="text-muted block text-xs tabular-nums">{count[c.id] || 0} {count[c.id] === 1 ? "tool" : "tools"}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-bq pt-10" aria-labelledby="sets-h">
        <h2 id="sets-h" className="text-2xl font-extrabold tracking-tight">Tool sets</h2>
        <p className="text-muted mt-1 text-sm">The tools people like you reach for most, gathered in one place.</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((th) => (
            <li key={th.id}>
              <Link href={`${base}?for=${th.id}`} prefetch={false} className="qt-set">
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: th.tone }}><Icon name={th.icon} size={20} /></span>
                <span className="min-w-0"><span className="block truncate font-semibold">{th.label}</span><span className="text-muted block text-xs tabular-nums">{th.tools.length} tools</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-bq pt-12" aria-labelledby="all-h">
        <h2 id="all-h" className="mb-5 text-2xl font-extrabold tracking-tight">All {QUBIT_TOOLS.length} tools</h2>
        <ToolGrid lang={lang} />
      </section>

      <section className="container-bq py-14" aria-label="Why QubitTools">
        <ul className="grid gap-6 border-t border-[var(--line)] pt-10 sm:grid-cols-3">
          {[
            ["shieldCheck", "Your files stay with you", "Most tools work inside your browser, so your files and text are never uploaded. Each tool says so on its page."],
            ["zap", "No sign-up, no waiting", "No account, no queue, no watermark on what you make."],
            ["globe", "On any screen", "Phone, tablet or computer: open the page and start."],
          ].map(([icon, title, text]) => (
            <li key={title} className="flex gap-3">
              <Icon name={icon} size={22} className="mt-0.5 shrink-0 text-[var(--qt-accent)]" />
              <div><h3 className="font-bold">{title}</h3><p className="text-muted mt-1 text-sm">{text}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
