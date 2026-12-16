import { appHref } from "@/lib/app-address";
import Link from "next/link";
import Icon from "@/components/Icon";
import ToolGrid from "@/components_qubittools/ToolGrid";
import Workbench from "@/components/qubittools/Workbench";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools";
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
  const href = (id) => `/${lang}/qubittools${id ? `?cat=${id}` : ""}`;
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--line)]" style={{ background: "radial-gradient(900px 340px at 50% -10%, color-mix(in srgb, #0ea5e9 22%, transparent), transparent)" }}>
        <div className="container-bq py-12 text-center sm:py-16">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Every tool you need, in one place</h1>
          <p className="text-muted mx-auto mt-4 max-w-2xl text-lg">{QUBIT_TOOLS.length} free tools for PDFs, pictures, text and more. No sign-up, no upload: everything runs on your device.</p>
          <nav className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Tool categories">
            <Link href={href("")} prefetch={false} className="pill" data-active={cat === ""}>All tools</Link>
            {TOOL_CATEGORIES.map((c) => <Link key={c.id} href={href(c.id)} prefetch={false} className="pill" data-active={cat === c.id}>{c.label}</Link>)}
          </nav>
          <ToolGrid lang={lang} cat={cat} />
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
