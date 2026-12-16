"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { QUBIT_TOOLS, TOOL_CATEGORIES, searchTools } from "@/lib/qubit-tools.js";

function ToolCard({ t, lang }) {
  return (
    <li>
      <Link href={`/${lang}/qubittools/${t.id}`} prefetch={false}
        className="card card-hover group relative flex h-full flex-col gap-3 p-5 outline-none focus-visible:ring-4 focus-visible:ring-[color-mix(in_srgb,var(--ring)_30%,transparent)]">
        <span aria-hidden className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-md transition-transform group-hover:scale-110" style={{ background: t.tone }}>
          <Icon name={t.icon} size={24} />
        </span>
        <div className="flex-1">
          <h3 className="text-base font-bold leading-snug">{t.name}</h3>
          <p className="text-muted mt-1 text-sm leading-relaxed">{t.about}</p>
        </div>
        <span aria-hidden className="absolute right-4 top-4 text-[var(--muted)] opacity-0 transition-opacity group-hover:opacity-100"><Icon name="arrowRight" size={18} /></span>
      </Link>
    </li>
  );
}

// The hub's search box and grid. `cat` comes from the URL (?cat=pdf); `ids` is a theme's tool list (?for=business), kept in its order;
// with neither and no search the tools are grouped by kind.
export default function ToolGrid({ lang, cat, ids }) {
  const [q, setQ] = useState("");
  const base = useMemo(() => (ids ? ids.map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean) : cat ? QUBIT_TOOLS.filter((t) => t.cat === cat) : QUBIT_TOOLS), [cat, ids]);
  const found = useMemo(() => { const hit = new Set(searchTools(q).map((t) => t.id)); return base.filter((t) => hit.has(t.id)); }, [base, q]);
  const grouped = !cat && !ids && !q.trim();
  return (
    <div>
      <div className="relative mx-auto mt-8 max-w-xl">
        <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"><Icon name="search" size={20} /></span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools: merge, compress, QR, JSON…" aria-label="Search tools" className="input !h-14 !rounded-full !pl-12 text-base shadow-sm" />
      </div>
      <div className="mt-8">
        {found.length === 0 && <p className="text-muted py-12 text-center">No tool matches &ldquo;{q}&rdquo;. Try &ldquo;pdf&rdquo; or &ldquo;image&rdquo;.</p>}
        {grouped ? TOOL_CATEGORIES.map((c) => (
          <section key={c.id} className="mb-10" aria-labelledby={`cat-${c.id}`}>
            <div className="mb-4 flex items-baseline gap-3">
              <h2 id={`cat-${c.id}`} className="text-xl font-extrabold">{c.label}</h2>
              <p className="text-muted hidden text-sm sm:block">{c.about}</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{found.filter((t) => t.cat === c.id).map((t) => <ToolCard key={t.id} t={t} lang={lang} />)}</ul>
          </section>
        )) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{found.map((t) => <ToolCard key={t.id} t={t} lang={lang} />)}</ul>
        )}
      </div>
    </div>
  );
}
