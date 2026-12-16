import { appHref } from "@/lib/app-address";
import Link from "next/link";
import Icon from "@/components/Icon";
import ToolGrid from "@/components_qubittools/ToolGrid";
import Workbench from "@/components/qubittools/Workbench";
import { QUBIT_TOOLS, TOOL_CATEGORIES, THEMES, themeById } from "@/lib/qubit-tools";
import { getLang } from "@/lib/lang";

const META = {
  title: "QubitTools: free PDF, image and text tools",
  description: "Free online tools: merge, split and compress PDFs, resize images, count words, make QR codes and more. They run in your browser, so your files never leave your device.",
};

export async function generateMetadata({ params }) {
  return { ...META, alternates: { canonical: appHref((await params).lang, "/qubittools") } };
}

// The QubitTools hub (qubittools.bookqubit.com), laid out like iLovePDF: a headline, category tabs, search and a grid of tool cards.
export default async function QubitToolsPage({ searchParams }) {
  const [sp, lang] = await Promise.all([searchParams, getLang()]);
  const cat = TOOL_CATEGORIES.some((c) => c.id === sp.cat) ? sp.cat : "";
  const count = QUBIT_TOOLS.reduce((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + 1 }), {});
  const theme = themeById(sp.for);
  const themeIds = theme ? theme.tools.filter((id) => QUBIT_TOOLS.some((t) => t.id === id)) : null;
  const href = (id) => `/${lang}/qubittools${id ? `?cat=${id}` : ""}`;
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--line)]" style={{ background: "radial-gradient(900px 340px at 50% -10%, color-mix(in srgb, #0ea5e9 22%, transparent), transparent)" }}>
        <div className={`container-bq text-center ${cat || theme ? "py-8 sm:py-10" : "py-12 sm:py-16"}`}>
          {theme ? (
            // A theme (?for=business): who the tools are for, then the tools we suggest, in order.
            <>
              <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-2xl text-white shadow-md" style={{ background: theme.tone }}><Icon name={theme.icon} size={28} /></span>
              <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Tools for {theme.label.toLowerCase()}</h1>
              <p className="text-muted mx-auto mt-3 max-w-2xl text-lg">{theme.about}. Our picks, {themeIds.length} tools, all free and all on your device.</p>
              <nav className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Themes">
                <Link href={href("")} prefetch={false} className="pill">All tools</Link>
                {THEMES.map((th) => <Link key={th.id} href={`/${lang}/qubittools?for=${th.id}`} prefetch={false} className="pill" data-active={th.id === theme.id}>{th.label}</Link>)}
              </nav>
            </>
          ) : cat ? (
            // A single kind of tool: the header chips already switch kinds, so the headline and the chip list are only for the home page.
            <h1 className="sr-only">{TOOL_CATEGORIES.find((c) => c.id === cat).label}</h1>
          ) : (
            <>
              <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Every tool you need, in one place</h1>
              <p className="text-muted mx-auto mt-4 max-w-2xl text-lg">{QUBIT_TOOLS.length} free tools for PDFs, pictures, text and more. No sign-up, no upload: everything runs on your device.</p>
              <nav className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Tool categories">
                <Link href={href("")} prefetch={false} className="pill" data-active>All tools <span className="ms-1.5 text-xs opacity-70">{QUBIT_TOOLS.length}</span></Link>
                {TOOL_CATEGORIES.map((c) => <Link key={c.id} href={href(c.id)} prefetch={false} className="pill">{c.label} <span className="ms-1.5 text-xs opacity-70">{count[c.id] || 0}</span></Link>)}
              </nav>
              <section className="mt-8" aria-labelledby="themes-h">
                <h2 id="themes-h" className="text-muted text-sm font-bold uppercase tracking-wide">Suggested tools for you</h2>
                <ul className="mx-auto mt-3 grid max-w-5xl gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {THEMES.map((th) => (
                    <li key={th.id}>
                      <Link href={`/${lang}/qubittools?for=${th.id}`} prefetch={false} className="card card-hover flex h-full items-center gap-3 p-3 text-start">
                        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: th.tone }}><Icon name={th.icon} size={20} /></span>
                        <span className="min-w-0"><span className="block truncate text-sm font-bold">{th.label}</span><span className="text-muted block text-xs">{th.tools.length} tools</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
          <ToolGrid lang={lang} cat={cat} ids={themeIds} />
        </div>
      </section>
      <Workbench lang={lang} tools={QUBIT_TOOLS.map((t) => ({ id: t.id, name: t.name, icon: t.icon, tone: t.tone }))} />
      <section className="container-bq grid gap-4 py-12 sm:grid-cols-3">
        {[
          ["shieldCheck", "Private by design", "Files are processed in your browser. They are never uploaded to a server."],
          ["zap", "Fast and free", "No waiting in a queue, no sign-up, no watermarks on your files."],
          ["globe", "Works anywhere", "Phone, tablet or computer: open the page and start."],
        ].map(([icon, title, text]) => (
          <div key={title} className="card flex gap-4 p-5">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0ea5e9] text-white"><Icon name={icon} size={22} /></span>
            <div><h2 className="font-bold">{title}</h2><p className="text-muted mt-1 text-sm">{text}</p></div>
          </div>
        ))}
      </section>
    </div>
  );
}
