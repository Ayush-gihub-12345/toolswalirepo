"use client";

// The frame of the admin pages: a side menu on a wide screen, the same menu in a drawer on a phone, and one page at a time.
// The page is kept in the address (/admin#tools), so Back and reload work.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { BrandMark } from "@/components/Logo";
import { useToast } from "@/components/Toast";
import Overview from "./Overview";
import ToolsView from "./ToolsView";
import SettingsView from "./SettingsView";
import StatusView from "./StatusView";
import ActivityView from "./ActivityView";
import { Waiting, useView } from "./parts";

const PAGES = [
  { id: "overview", label: "Overview", icon: "barChart", View: Overview },
  { id: "tools", label: "Tools", icon: "grid", View: ToolsView, settings: true },
  { id: "settings", label: "Settings", icon: "settings", View: SettingsView, settings: true },
  { id: "status", label: "Status", icon: "gauge", View: StatusView },
  { id: "activity", label: "Activity", icon: "activity", View: ActivityView },
];

function Menu({ page, email, onSignOut, onPick }) {
  return (
    <>
      <nav aria-label="Admin pages">
        <ul>{PAGES.map((p) => <li key={p.id}><a href={`#${p.id}`} onClick={onPick} aria-current={p.id === page ? "page" : undefined} className="ad-nav"><Icon name={p.icon} size={18} />{p.label}</a></li>)}</ul>
      </nav>
      <div className="ad-me">
        <Link href="/" prefetch={false} className="ad-nav"><Icon name="external" size={18} />View site</Link>
        <button type="button" onClick={onSignOut} className="ad-nav"><Icon name="logout" size={18} />Sign out</button>
        <p title={email}>{email}</p>
      </div>
    </>
  );
}

export default function AdminFrame({ email, call, onSignOut }) {
  const [page, setPage] = useState("overview");
  const [drawer, setDrawer] = useState(false);
  const dialog = useRef(null), title = useRef(null), first = useRef(true);
  const toast = useToast();
  const [said, setSaid] = useState("");
  const saved = useView(call, "settings");
  const [settings, setSettings] = useState(null);
  useEffect(() => { if (saved.data) setSettings(saved.data); }, [saved.data]);

  useEffect(() => {
    const read = () => { const id = window.location.hash.slice(1); setPage(PAGES.some((p) => p.id === id) ? id : "overview"); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  // A new page starts at the top, and a screen reader hears its name.
  useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo(0, 0); title.current?.focus(); }, [page]);
  useEffect(() => { const d = dialog.current; if (drawer && !d.open) d.showModal(); if (!drawer && d.open) d.close(); }, [drawer]);

  /** Saves a change. Resolves to true when it was saved; the message says what happened either way. */
  const save = useCallback(async (change, done) => {
    try {
      const r = await call(null, change);
      setSettings(r.settings);
      const text = r.changed.length ? done || r.changed[0] : "Nothing to change.";
      toast(text); setSaid(text);
      return true;
    } catch (e) { toast(e.message, "error"); setSaid(e.message); return false; }
  }, [call, toast]);

  const { label, View, settings: needs } = PAGES.find((p) => p.id === page);
  const menu = { page, email, onSignOut };
  return (
    <div className="ad">
      <a href="#ad-main" className="skip-link" onClick={(e) => { e.preventDefault(); title.current?.focus(); }}>Skip to content</a>
      <aside className="ad-side">
        <p className="ad-brand"><BrandMark app="qubittools" size={30} />Admin</p>
        <Menu {...menu} />
      </aside>
      <header className="ad-top">
        <button type="button" aria-haspopup="dialog" aria-label="Menu" onClick={() => setDrawer(true)}><Icon name="menu" size={22} /></button>
        <p className="ad-brand"><BrandMark app="qubittools" size={26} />Admin</p>
      </header>
      <dialog ref={dialog} aria-label="Menu" className="qt-drawer ad-drawer" onClose={() => setDrawer(false)} onClick={(e) => { if (e.target === dialog.current) setDrawer(false); }}>
        <div className="ad-drawer-in">
          <p className="ad-brand"><BrandMark app="qubittools" size={28} />Admin<button type="button" aria-label="Close menu" onClick={() => setDrawer(false)}><Icon name="x" size={20} /></button></p>
          <Menu {...menu} onPick={() => setDrawer(false)} />
        </div>
      </dialog>
      <main id="ad-main" className="ad-main">
        <h1 ref={title} tabIndex={-1}>{label}</h1>
        {needs && !settings ? <Waiting error={saved.error} again={saved.again} /> : <View key={page} call={call} settings={settings} save={save} />}
      </main>
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
}
