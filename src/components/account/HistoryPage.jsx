"use client";

import { useMemo, useRef, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { useToast } from "@/components/Toast";
import { firebaseEnabled } from "@/lib/firebase";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { byDay, pairs } from "@/lib/history/rules";
import { useAccount } from "./use-account";
import { isPaused, setPaused, useHistory } from "./history-client";
import { Calculation, Empty, Failed, Skeleton } from "./parts";

const kindName = (id) => TOOL_CATEGORIES.find((c) => c.id === id)?.label || id;
const STEP = 40;

export default function HistoryPage() {
  const account = useAccount(), { entries, error, reload, remove, clear } = useHistory(account), toast = useToast();
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [many, setMany] = useState(STEP), [off, setOff] = useState(null);
  const paused = off ?? (entries ? isPaused() : false);
  const sure = useRef(null);
  const kinds = useMemo(() => { const n = {}; for (const e of entries || []) n[e.cat] = (n[e.cat] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]); }, [entries]);
  const found = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return (entries || []).filter((e) => (!kind || e.cat === kind) && (!words.length || (() => { const text = `${e.name} ${e.out} ${pairs(e).map((p) => `${p.l} ${p.v}`).join(" ")}`.toLowerCase(); return words.every((w) => text.includes(w)); })()));
  }, [entries, q, kind]);
  const attempt = async (work, done) => { try { await work(); toast(done); } catch (e) { toast(e.message, "error"); } };

  return (
    <div className="container-bq qa-page">
      <header className="qa-head">
        <div><h1>History</h1><p>Your calculations, with the values you put in. Open one to carry on from it.</p></div>
        <label className="qa-switch"><input type="checkbox" role="switch" checked={!paused} onChange={(e) => { setPaused(!e.target.checked); setOff(!e.target.checked); }} /><span aria-hidden />Keep my history</label>
      </header>
      {account.ready && !account.user && firebaseEnabled && <p className="qa-hint"><Link href="/login?next=/history" prefetch={false} className="qt-link">Sign in</Link> to see your history on every device.</p>}

      {entries?.length > 0 && (
        <div className="qa-tools">
          <label className="qa-search"><Icon name="search" size={18} /><input type="search" className="input" placeholder="Search your calculations" aria-label="Search your calculations" value={q} onChange={(e) => { setQ(e.target.value); setMany(STEP); }} /></label>
          {kinds.length > 1 && (
            <select aria-label="Kind of tool" className="input !w-auto" value={kind} onChange={(e) => { setKind(e.target.value); setMany(STEP); }}>
              <option value="">All kinds</option>{kinds.map(([id, n]) => <option key={id} value={id}>{kindName(id)} ({n})</option>)}
            </select>
          )}
          <button type="button" className="btn-ghost" onClick={() => sure.current.showModal()}>Delete all</button>
        </div>
      )}

      {error ? <Failed error={error} again={reload} /> : !entries ? <Skeleton rows={6} />
        : !entries.length ? <Empty title={paused ? "Your history is switched off" : "No calculations yet"}>{paused ? "Switch it on above and new calculations will show here." : "Use any calculator or converter and it will show here."}</Empty>
          : !found.length ? <Empty title="Nothing matches" action="">Try another word or kind.</Empty>
            : byDay(found.slice(0, many)).map(([day, list]) => (
              <section key={day} aria-label={day} className="qa-day"><h2>{day}</h2><ul>{list.map((e) => <Calculation key={e.id} e={e} onRemove={(id) => attempt(() => remove(id), "Deleted")} />)}</ul></section>
            ))}
      {found.length > many && <button type="button" className="btn-ghost mx-auto mt-8 flex" onClick={() => setMany((n) => n + STEP)}>Show more</button>}

      <dialog ref={sure} aria-labelledby="qa-sure" className="qa-dialog">
        <h2 id="qa-sure">Delete all your history?</h2>
        <p>{entries?.length === 1 ? "1 calculation" : `${entries?.length || 0} calculations`} will be deleted. This cannot be undone.</p>
        <div><button type="button" className="btn-ghost" onClick={() => sure.current.close()}>Keep it</button><button type="button" className="btn qa-danger" onClick={() => { sure.current.close(); attempt(clear, "History deleted"); }}>Delete all</button></div>
      </dialog>
    </div>
  );
}
