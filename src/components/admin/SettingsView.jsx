"use client";

import { useEffect, useState } from "react";
import { CURRENCIES } from "@/lib/admin/settings";
import { THEMES } from "@/lib/theme-list";
import { codeLabel } from "@/customization/regions/currencies";
import { Panel, Switch } from "./parts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pickOf = (s) => ({ announcement: s.announcement, maintenance: s.maintenance, theme: s.theme, currency: s.currency });

// Changes are collected here and saved together, so nothing goes live half written.
export default function SettingsView({ settings, save }) {
  const [draft, setDraft] = useState(() => pickOf(settings));
  const [busy, setBusy] = useState(false), [sure, setSure] = useState(false);
  useEffect(() => { setDraft(pickOf(settings)); }, [settings]);
  const saved = pickOf(settings), changed = !same(draft, saved);
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: typeof v === "object" ? { ...d[k], ...v } : v }));
  const { announcement: a, maintenance: m } = draft;
  const pausing = m.on && !saved.maintenance.on;
  useEffect(() => {
    if (!changed) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const submit = async (e) => {
    e.preventDefault();
    if (pausing && !sure) { setSure(true); return; }
    setBusy(true);
    await save(Object.fromEntries(Object.entries(draft).filter(([k, v]) => !same(v, saved[k]))), "Settings saved.");
    setBusy(false); setSure(false);
  };

  return (
    <form onSubmit={submit}>
      <Panel id="note" title="Announcement" note="One line above the header on every page. Visitors can close it." side={<Switch on={a.on} onChange={(on) => set("announcement", { on })} label="Show the announcement" />}>
        <div className="ad-fields">
          <label data-wide>Text<textarea rows={2} maxLength={200} value={a.text} required={a.on} onChange={(e) => set("announcement", { text: e.target.value })} /><small>{200 - a.text.length} characters left</small></label>
          <label>Link<input type="text" inputMode="url" value={a.link} maxLength={300} onChange={(e) => set("announcement", { link: e.target.value })} placeholder="/pdf" /><small>Optional. A page here, or an address starting with https://</small></label>
          <label>Words on the link<input type="text" value={a.linkText} maxLength={40} onChange={(e) => set("announcement", { linkText: e.target.value })} placeholder="Read more" /></label>
          <label>Kind<select value={a.tone} onChange={(e) => set("announcement", { tone: e.target.value })}><option value="info">News</option><option value="good">Good news</option><option value="warning">Warning</option></select></label>
        </div>
        {a.text.trim() && <div className="ad-preview"><p>Preview</p><div className="qt-note" data-tone={a.tone}><p>{a.text}{a.link && <> <span className="underline">{a.linkText || "Read more"}</span></>}</p></div></div>}
      </Panel>
      <Panel id="pause" title="Maintenance" note="Pauses every tool. Pages still open, with this message where the tool would be." side={<Switch on={m.on} onChange={(on) => { set("maintenance", { on }); setSure(false); }} label="Pause every tool" />}>
        <div className="ad-fields"><label data-wide>Message<textarea rows={2} maxLength={200} value={m.text} onChange={(e) => set("maintenance", { text: e.target.value })} placeholder="We are doing some maintenance. Please try again in a little while." /></label></div>
      </Panel>
      <Panel id="start" title="What new visitors start with" note="Anyone who has made their own choice keeps it.">
        <div className="ad-fields">
          <label>Theme<select value={draft.theme} onChange={(e) => set("theme", e.target.value)}>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label>Currency<select value={draft.currency} onChange={(e) => set("currency", e.target.value)}><option value="auto">Follow each visitor’s country</option>{CURRENCIES.map((c) => <option key={c} value={c}>{codeLabel(c).name} ({c})</option>)}</select></label>
        </div>
      </Panel>
      <div className="ad-save" data-on={changed || undefined}>
        <p role="status">{sure ? "This pauses every tool for everyone. Save anyway?" : changed ? "You have unsaved changes." : "Everything is saved."}</p>
        <button type="button" className="ad-btn" disabled={!changed || busy} onClick={() => { setDraft(saved); setSure(false); }}>Undo</button>
        <button type="submit" className="ad-btn" data-main disabled={!changed || busy}>{busy ? "Saving…" : sure ? "Pause and save" : "Save changes"}</button>
      </div>
    </form>
  );
}
