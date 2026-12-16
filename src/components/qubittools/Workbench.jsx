"use client";

// QubitTools' "your workbench": pinned tools and the ones used last. RecordRecent (on a tool's page) fills the second.
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { useFavs } from "@/lib/favs";

const KEY = "bq:tools:recent";
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

export function RecordRecent({ id }) {
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([id, ...read().filter((x) => x !== id)].slice(0, 8))); } catch { /* storage off */ }
  }, [id]);
  return null;
}

export default function Workbench({ tools, lang }) {
  const { list } = useFavs();
  const [recent, setRecent] = useState([]);
  useEffect(() => { setRecent(read()); }, []);
  const byId = new Map(tools.map((t) => [t.id, t]));
  const pinned = (list || []).filter((x) => x.kind === "tool" && x.save).map((x) => byId.get(x.href.split("/").pop())).filter(Boolean);
  const used = recent.map((id) => byId.get(id)).filter((t) => t && !pinned.includes(t));
  if (!pinned.length && !used.length) return null;
  const Chips = ({ label, items, icon }) => items.length > 0 && (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex w-20 shrink-0 items-center gap-1.5 text-sm font-bold text-[var(--muted)]"><Icon name={icon} size={14} />{label}</span>
      {items.map((t) => (
        <Link key={t.id} href={`/${lang}/qubittools/${t.id}`} prefetch={false} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] ps-1.5 pe-3 text-sm font-semibold text-[var(--fg)] hover:border-[#0ea5e9]">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: t.tone }}><Icon name={t.icon} size={15} /></span>{t.name}
        </Link>
      ))}
    </div>
  );
  return (
    <section className="container-bq pt-6" aria-label="Your workbench">
      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[var(--line-strong)] p-4">
        <Chips label="Pinned" items={pinned} icon="bookmark" />
        <Chips label="Recent" items={used.slice(0, 6)} icon="clock" />
      </div>
    </section>
  );
}
