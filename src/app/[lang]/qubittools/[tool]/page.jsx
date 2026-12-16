import { appHref } from "@/lib/app-address";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import ToolRunner from "@/components_qubittools/ToolRunner";
import FavButtons from "@/components/fav/FavButtons";
import { RecordRecent } from "@/components/qubittools/Workbench";
import { QUBIT_TOOLS, toolById } from "@/lib/qubit-tools";

export async function generateMetadata({ params }) {
  const { tool, lang } = await params;
  const t = toolById(tool);
  if (!t) return {};
  return { alternates: { canonical: appHref(lang, `/qubittools/${tool}`) }, title: `${t.name}: free online tool | QubitTools`, description: `${t.about} Free, no sign-up, and it runs in your browser so your files stay private.` };
}

// One tool: a header, the tool itself (client-side, lazy-loaded) and a few related tools.
export default async function ToolPage({ params }) {
  const { tool, lang } = await params;
  const t = toolById(tool);
  if (!t) notFound();
  const related = QUBIT_TOOLS.filter((x) => x.cat === t.cat && x.id !== t.id).slice(0, 4);
  return (
    <div className="container-bq py-8 sm:py-10">
      <Link href={`/${lang}/qubittools`} prefetch={false} className="text-muted hover:text-[var(--fg)] inline-flex items-center gap-1 text-sm font-medium">
        <Icon name="chevronLeft" size={16} /> All tools
      </Link>
      <header className="mx-auto mt-4 max-w-3xl text-center">
        <span aria-hidden className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg" style={{ background: t.tone }}><Icon name={t.icon} size={32} /></span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">{t.name}</h1>
        <p className="text-muted mt-2 text-lg">{t.about}</p>
        <RecordRecent id={t.id} />
        <FavButtons item={{ kind: "tool", href: `/qubittools/${t.id}`, title: t.name }} only="save" labels={{ on: "Pinned", off: "Pin to workbench" }} className="mt-4 justify-center" />
      </header>
      <div className="mx-auto mt-8 max-w-5xl"><ToolRunner id={t.id} tone={t.tone} /></div>
      <p className="text-muted mx-auto mt-6 flex max-w-5xl items-center justify-center gap-2 text-center text-sm">
        <Icon name="shieldCheck" size={16} /> {t.privacy || "Private: this tool runs in your browser. Your files and text are not uploaded."}
      </p>
      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl" aria-labelledby="more-tools">
          <h2 id="more-tools" className="mb-4 text-lg font-extrabold">More tools like this</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={`/${lang}/qubittools/${r.id}`} prefetch={false} className="card card-hover flex items-center gap-3 p-4">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: r.tone }}><Icon name={r.icon} size={20} /></span>
                  <span className="text-sm font-bold">{r.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
