"use client";

import { useMemo, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { MAX_POPULAR } from "@/lib/admin/settings";
import { rankTools } from "@/components_qubittools/ToolSearch";
import { useAllTools } from "@/components_qubittools/use-all-tools";
import { Panel, Switch, num } from "./parts";

const label = (id) => TOOL_CATEGORIES.find((c) => c.id === id)?.label || id;
const STEP = 40;

// Every tool: search it, switch it off or on, and choose the ones suggested to visitors.
export default function ToolsView({ settings, save }) {
  const [tools] = useAllTools(true);
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [only, setOnly] = useState("all"), [shown, setShown] = useState(STEP), [busy, setBusy] = useState("");
  const { off, popular } = settings;
  const byId = useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);
  const list = useMemo(() => {
    const some = tools.filter((t) => (!cat || t.cat === cat) && (only === "off" ? off.includes(t.id) : only === "popular" ? popular.includes(t.id) : true));
    return q.trim() ? rankTools(q, some, null, 200) : some;
  }, [tools, q, cat, only, off, popular]);
  const reset = (fn) => (v) => { fn(v); setShown(STEP); };
  const run = async (id, change, said) => { setBusy(id); await save(change, said); setBusy(""); };
  const star = (t) => {
    const has = popular.includes(t.id);
    return run(t.id, { popular: has ? popular.filter((x) => x !== t.id) : [...popular, t.id] }, has ? `${t.name} is no longer suggested.` : `${t.name} is now suggested.`);
  };
  const move = (i) => { const p = [...popular]; [p[i - 1], p[i]] = [p[i], p[i - 1]]; return run(p[i - 1], { popular: p }, "Order saved."); };

  return (
    <>
      <Panel id="pop" title="Popular tools" note={`Suggested in the search box and listed in the footer, in this order. Up to ${MAX_POPULAR}.`}>
        <ol className="ad-pop">{popular.map((id, i) => {
          const name = byId.get(id)?.name || id;
          return <li key={id}><span>{name}{off.includes(id) && <small> (off, so not shown)</small>}</span>
            {i > 0 && <button type="button" disabled={!!busy} onClick={() => move(i)} aria-label={`Move ${name} up`} title="Move up"><Icon name="chevronUp" size={16} /></button>}
            {popular.length > 1 && <button type="button" disabled={!!busy} onClick={() => star({ id, name })} aria-label={`Remove ${name} from popular tools`} title="Remove"><Icon name="x" size={16} /></button>}</li>;
        })}</ol>
      </Panel>
      <Panel id="all" title="All tools" note={`${num(tools.length)} tools, ${num(off.length)} switched off. A tool that is off leaves the search, its category and the sitemap.`}>
        <div className="ad-filter">
          <label className="ad-search"><Icon name="search" size={17} /><span className="sr-only">Search tools</span><input type="search" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Search tools" autoComplete="off" /></label>
          <label><span className="sr-only">Category</span><select value={cat} onChange={(e) => reset(setCat)(e.target.value)}><option value="">Every category</option>{TOOL_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
          <label><span className="sr-only">Show</span><select value={only} onChange={(e) => reset(setOnly)(e.target.value)}><option value="all">On and off</option><option value="off">Switched off</option><option value="popular">Popular</option></select></label>
        </div>
        <ul className="ad-tools">{list.slice(0, shown).map((t) => {
          const isOff = off.includes(t.id), isPop = popular.includes(t.id), full = !isPop && popular.length >= MAX_POPULAR;
          return (
            <li key={t.id} data-off={isOff || undefined}>
              <span className="ad-tool"><Link href={`/${t.id}`} prefetch={false}>{t.name}</Link><small>{label(t.cat)}{isOff && ", switched off"}</small></span>
              <button type="button" className="ad-star" aria-pressed={isPop} disabled={!!busy || full || (isPop && popular.length === 1)} onClick={() => star(t)} aria-label={`Popular: ${t.name}`} title={full ? `Remove one first: there is room for ${MAX_POPULAR}` : isPop ? "Remove from popular" : "Add to popular"}><Icon name="star" size={18} filled={isPop} /></button>
              <Switch on={!isOff} disabled={!!busy} label={t.name} onChange={(on) => run(t.id, { tool: t.id, on }, `${t.name} is ${on ? "on" : "off"}.`)} />
            </li>
          );
        })}</ul>
        {!list.length && <p className="ad-none">{only === "off" && !q ? "Every tool is on." : "No tool matches."}</p>}
        {list.length > shown && <button type="button" className="ad-btn" onClick={() => setShown(shown + STEP * 2)}>Show more ({num(list.length - shown)} left)</button>}
      </Panel>
    </>
  );
}
