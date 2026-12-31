"use client";

// The line of pinned and last used tools under the home page's search. RecordRecent (on a tool's page) fills the second.
import { useEffect, useState } from "react";
import Link from "@/components/Link";
import { useFavs } from "@/lib/favs";
import { useAllTools } from "@/components_qubittools/use-all-tools";
import { count } from "@/components_qubittools/count";

export const RECENT_KEY = "bq:tools:recent";
export const RECENT_EVENT = "bq:tools:recent-change";
const KEY = RECENT_KEY;
export const readRecent = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

// The rail's "remove" buttons: drop one tool from the recent list, or the whole list.
const saveRecent = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); window.dispatchEvent(new Event(RECENT_EVENT)); } catch { /* storage off */ } };
export const removeRecent = (id) => saveRecent(readRecent().filter((x) => x !== id));
export const clearRecent = () => saveRecent([]);

export function RecordRecent({ id }) {
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, 8))); window.dispatchEvent(new Event(RECENT_EVENT)); } catch { /* storage off */ }
    count({ open: id });
  }, [id]);
  return null;
}

export default function Workbench() {
  const { list } = useFavs();
  const [recent, setRecent] = useState([]);
  useEffect(() => { setRecent(readRecent()); }, []);
  // The full tool list is only fetched when something here is not one of the main tools.
  const wanted = [...recent, ...(list || []).filter((x) => x.kind === "tool" && x.save).map((x) => x.href.split("/").pop())];
  const [tools, loadTools] = useAllTools();
  const byId = new Map(tools.map((t) => [t.id, t]));
  const more = wanted.some((id) => !byId.has(id));
  useEffect(() => { if (more) loadTools(); }, [more, loadTools]);
  const pinned = (list || []).filter((x) => x.kind === "tool" && x.save).map((x) => byId.get(x.href.split("/").pop())).filter(Boolean);
  const used = recent.map((id) => byId.get(id)).filter((t) => t && !pinned.includes(t));
  if (!pinned.length && !used.length) return null;
  const line = (label, items) => items.length > 0 && (
    <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
      <span className="text-[var(--muted)]">{label}</span>
      {items.map((t) => <Link key={t.id} href={`/${t.id}`} prefetch={false} className="qt-link inline-flex min-h-8 items-center">{t.name}</Link>)}
    </p>
  );
  return (
    <nav className="mt-5 grid gap-1 text-sm" aria-label="Your tools">
      {line("Pinned", pinned.slice(0, 8))}
      {line("Used last", used.slice(0, 6))}
    </nav>
  );
}
