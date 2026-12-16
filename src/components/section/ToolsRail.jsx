"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { QUBIT_TOOLS } from "@/lib/qubit-tools.js";
import { useFavs } from "@/lib/favs";
import { RECENT_EVENT, clearRecent, readRecent, removeRecent } from "@/components/qubittools/Workbench";

// QubitTools' desktop left rail (lg+), built like BookQubit's side rail (same styles: icons only, the names slide out over
// the page on hover or keyboard focus). It is the reader's workbench, not a menu: All tools, then the tools they pinned
// (the "Pin to workbench" button on a tool's page) and the ones used last. It sits under the two-row header (114px).
const BY_ID = new Map(QUBIT_TOOLS.map((t) => [t.id, t]));
const idOf = (href) => String(href || "").split("/").pop();

function ToolItem({ tool, base, active, onRemove, removeLabel }) {
  return (
    <div className="relative flex shrink-0 items-center">
      <Link href={`${base}/${tool.id}`} prefetch={false} title={tool.name} aria-current={active ? "page" : undefined}
        className={`rail-item group flex min-w-0 flex-1 items-center gap-3 py-1 text-sm font-semibold transition-colors ${active ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}>
        <span className="grid h-9 w-[43px] shrink-0 place-items-center">
          <span aria-hidden className={`grid h-7 w-7 place-items-center rounded-lg text-white transition-shadow ${active ? "ring-2 ring-[var(--fg)] ring-offset-2 ring-offset-[var(--bg)]" : ""}`} style={{ background: tool.tone }}><Icon name={tool.icon} size={15} /></span>
        </span>
        <span className="rail-label min-w-0 flex-1 truncate whitespace-nowrap pe-8">{tool.name}</span>
      </Link>
      <button type="button" onClick={onRemove} aria-label={removeLabel} title={removeLabel}
        className="rail-act absolute end-1 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]">
        <Icon name="x" size={13} />
      </button>
    </div>
  );
}

function Heading({ icon, children, action }) {
  return (
    <div className="relative mt-1 flex shrink-0 items-center gap-3 py-1 text-xs font-bold text-[var(--muted)]">
      <span className="grid w-[43px] shrink-0 place-items-center"><Icon name={icon} size={14} /></span>
      <span className="rail-label whitespace-nowrap">{children}</span>
      {action}
    </div>
  );
}

export default function ToolsRail({ base }) {
  const pathname = usePathname() || "";
  const { list, toggle } = useFavs();
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    const load = () => setRecent(readRecent());
    load();
    window.addEventListener(RECENT_EVENT, load);
    window.addEventListener("storage", load);
    return () => { window.removeEventListener(RECENT_EVENT, load); window.removeEventListener("storage", load); };
  }, [pathname]);
  const segs = pathname.split("/").filter(Boolean);
  const here = QUBIT_TOOLS.find((t) => segs.includes(t.id))?.id;
  const atHome = pathname === base || pathname === "/";
  const pinned = (list || []).filter((x) => x.kind === "tool" && x.save).map((x) => BY_ID.get(idOf(x.href))).filter(Boolean);
  const used = recent.map((id) => BY_ID.get(id)).filter((t) => t && !pinned.includes(t)).slice(0, 8);
  return (
    <nav aria-label="Your workbench" className="side-rail qt-under-nav sticky top-[var(--qt-nav-h)] z-30 hidden h-[calc(100dvh-var(--qt-nav-h))] w-16 shrink-0 lg:block">
      <div className="rail-panel absolute inset-y-0 start-0 flex flex-col overflow-hidden border-e border-[var(--line)] px-2.5 pb-3 pt-4">
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
          <Link href={base} prefetch={false} title="All tools" aria-current={atHome ? "page" : undefined} data-active={atHome ? "true" : "false"}
            className={`rail-item group flex shrink-0 items-center gap-3 py-1 text-sm font-semibold transition-colors ${atHome ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}>
            <span data-active={atHome ? "true" : "false"} className="rail-bubble grid shrink-0 place-items-center"><Icon name="grid" size={19} strokeWidth={atHome ? 2.3 : 1.9} /></span>
            <span className="rail-label whitespace-nowrap">All tools</span>
          </Link>
          <span aria-hidden className="rail-divider ms-1.5 my-2 h-px w-8 shrink-0 bg-[var(--line)]" />
          <Heading icon="bookmark">Pinned</Heading>
          {pinned.map((t) => <ToolItem key={t.id} tool={t} base={base} active={here === t.id} removeLabel={`Unpin ${t.name}`} onRemove={() => toggle({ kind: "tool", href: `/qubittools/${t.id}`, title: t.name }, "save")} />)}
          {list && pinned.length === 0 && (
            <Link href={base} prefetch={false} title="Open a tool and tap Pin to workbench" className="rail-item group flex shrink-0 items-center gap-3 py-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)]">
              <span className="grid h-9 w-[43px] shrink-0 place-items-center"><span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg border border-dashed border-[var(--line-strong)]"><Icon name="plus" size={13} /></span></span>
              <span className="rail-label whitespace-nowrap leading-tight">Pin a tool<span className="block font-normal">Tap "Pin to workbench"</span></span>
            </Link>
          )}
          <span aria-hidden className="rail-divider ms-1.5 my-2 h-px w-8 shrink-0 bg-[var(--line)]" />
          <Heading icon="clock" action={used.length > 0 && (
            <button type="button" onClick={clearRecent} aria-label="Clear recently used" className="rail-act absolute end-1 top-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-[11px] font-bold normal-case tracking-normal hover:bg-[var(--surface-2)] hover:text-[var(--fg)]">Clear</button>
          )}>Recently used</Heading>
          {used.map((t) => <ToolItem key={t.id} tool={t} base={base} active={here === t.id} removeLabel={`Remove ${t.name} from recently used`} onRemove={() => removeRecent(t.id)} />)}
          {used.length === 0 && (
            <div className="flex shrink-0 items-center gap-3 py-1 text-xs text-[var(--muted)]">
              <span className="grid w-[43px] shrink-0 place-items-center"><Icon name="clock" size={15} /></span>
              <span className="rail-label whitespace-nowrap">Tools you open show here</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
