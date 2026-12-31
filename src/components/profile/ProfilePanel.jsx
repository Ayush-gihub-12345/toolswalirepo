"use client";

// The reader's own drawer, the same in every app: who they are, and what they saved and liked across BookQubit.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { KINDS, readFavs, toggleFav, writeFavs } from "@/lib/favs";

const readList = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const drop = (key, keep) => {
  try { localStorage.setItem(key, JSON.stringify(readList(key).filter(keep))); } catch { return; }
  window.dispatchEvent(new Event(`${key}-change`));
};

/** Everything kept in this browser, from each app's own list, as one. */
function gather() {
  const favs = readFavs().map((x) => ({ ...x, remove: (tab) => writeFavs(toggleFav(readFavs(), x, tab)) }));
  const poems = readList("prasang:saved").filter((x) => x?.href?.startsWith("/")).map((x) => ({
    key: `poem:${x.href}`, kind: "poem", href: x.href, title: x.title, sub: x.poet, save: true,
    remove: () => drop("prasang:saved", (y) => y.href !== x.href),
  }));
  const reads = readList("bq-chapters-saved").filter((x) => x?.slug).map((x) => ({
    key: `chapter:${x.slug}`, kind: "chapter", href: `/chapters/${x.slug}`, title: x.title, sub: x.author, image: x.cover_url, save: true,
    remove: () => drop("bq-chapters-saved", (y) => y.slug !== x.slug),
  }));
  return [...favs, ...poems, ...reads];
}

const ICONS = { anime: "eye", comic: "bookOpen", tool: "zap", game: "dice", topic: "layers", thinker: "user", poem: "feather", chapter: "book" };

export default function ProfilePanel({ lang, user, canSignIn, signInHref, links, onSignOut, onClose, labels }) {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("save");
  const [kind, setKind] = useState("");
  const closeBtn = useRef(null);

  useEffect(() => {
    const load = () => setItems(gather());
    load();
    const events = ["bq:favs-change", "prasang:saved-change", "bq-chapters-saved-change", "storage"];
    events.forEach((e) => window.addEventListener(e, load));
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      events.forEach((e) => window.removeEventListener(e, load));
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const inTab = items.filter((x) => x[tab]);
  const kinds = [...new Set(inTab.map((x) => x.kind))];
  const shown = kind && kinds.includes(kind) ? inTab.filter((x) => x.kind === kind) : inTab;
  const open = (href) => (/^\/[a-z]{2}\//.test(href) ? href : `/${lang}${href}`);
  const name = user ? user.displayName || user.email : "Your profile";

  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Your profile">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-y-0 end-0 flex w-[min(400px,100%)] flex-col bg-[var(--bg)] text-[var(--fg)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--line)] p-4">
          {user?.photoURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-lg font-bold">
              {user ? name[0].toUpperCase() : <Icon name="user" size={22} />}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <b className="block truncate text-base">{name}</b>
            <span className="block truncate text-xs text-[var(--muted)]">{user ? (user.displayName && user.email) || "Signed in" : "Saved on this device"}</span>
          </span>
          <button ref={closeBtn} type="button" onClick={onClose} className="btn-icon" aria-label="Close"><Icon name="x" size={18} /></button>
        </div>

        {!user && canSignIn && (
          <div className="m-4 mb-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <p className="text-sm">Sign in to keep your saves and likes on every device and every BookQubit app.</p>
            <Link href={signInHref} prefetch={false} onClick={onClose} className="btn-primary mt-3 !min-h-10 w-full justify-center text-sm">{labels.signIn}</Link>
          </div>
        )}

        <div className="flex gap-1 p-4 pb-2" role="tablist">
          {[["save", "Saved", "bookmark"], ["like", "Liked", "heart"]].map(([id, label, icon]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setKind(""); }}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-sm font-bold ${tab === id ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-[var(--surface-2)] text-[var(--muted)]"}`}>
              <Icon name={icon} size={15} /> {label} <span className="opacity-70">{items.filter((x) => x[id]).length}</span>
            </button>
          ))}
        </div>
        {kinds.length > 1 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
            {["", ...kinds].map((k) => (
              <button key={k || "all"} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                className={`h-8 shrink-0 rounded-full border px-3 text-xs font-bold ${kind === k ? "border-transparent bg-[var(--fg)] text-[var(--bg)]" : "border-[var(--line)] bg-[var(--surface)]"}`}>
                {k ? KINDS[k] || k : "All"}
              </button>
            ))}
          </div>
        )}

        <ul className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {shown.length === 0 && (
            <li className="mt-6 rounded-2xl border border-dashed border-[var(--line-strong)] p-6 text-center text-sm text-[var(--muted)]">
              {tab === "save" ? "Nothing saved yet. Tap the bookmark on anything you want to come back to." : "No likes yet. Tap the heart on something you enjoy."}
            </li>
          )}
          {shown.map((x) => (
            <li key={x.key} className="flex items-center gap-3 border-b border-[var(--line)] py-2.5 last:border-0">
              <a href={open(x.href)} className="flex min-w-0 flex-1 items-center gap-3">
                {x.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={x.image} alt="" loading="lazy" className="h-14 w-10 shrink-0 rounded-md object-cover" />
                ) : (
                  <span className="grid h-14 w-10 shrink-0 place-items-center rounded-md bg-[var(--surface-2)]"><Icon name={ICONS[x.kind] || "bookmark"} size={17} /></span>
                )}
                <span className="min-w-0">
                  <b className="line-clamp-2 text-sm leading-snug">{x.title}</b>
                  <span className="block truncate text-xs text-[var(--muted)]">{[KINDS[x.kind], x.sub].filter(Boolean).join(" · ")}</span>
                </span>
              </a>
              <button type="button" onClick={() => x.remove(tab)} className="btn-icon shrink-0" aria-label={`Remove ${x.title}`} title="Remove"><Icon name="x" size={15} /></button>
            </li>
          ))}
        </ul>

        {user && (
          <nav className="border-t border-[var(--line)] p-2" aria-label="Account">
            <div className="grid max-h-[34vh] grid-cols-2 gap-0.5 overflow-y-auto">
              {links.map((l) => (
                <a key={l.href} href={l.href} className="menu-item !text-sm">
                  <Icon name={l.icon} size={15} className="text-muted" />
                  <span className="truncate">{l.label}</span>
                  {l.count > 0 && <span className="tab-count ml-auto">{l.count > 9 ? "9+" : l.count}</span>}
                </a>
              ))}
            </div>
            <button type="button" onClick={onSignOut} className="menu-item w-full !text-sm"><Icon name="logout" size={15} className="text-muted" /> {labels.signOut}</button>
          </nav>
        )}
      </div>
    </div>,
    document.body,
  );
}
