"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendEmailVerification, sendPasswordResetEmail, updateProfile } from "firebase/auth";
import Icon from "@/components/Icon";
import { useToast } from "@/components/Toast";
import { useAllTools } from "@/components_qubittools/use-all-tools";
import { getFirebaseAuth } from "@/lib/firebase";
import { useFavs } from "@/lib/favs";
import { totals } from "@/lib/history/rules";
import { useAccount } from "./use-account";
import { flush, useHistory } from "./history-client";
import { signInError } from "./sign-in-errors";
import { Avatar, Calculation, Empty, Failed, Skeleton, ToolIcon } from "./parts";

const idOf = (href) => href.split("/").pop();
const Row = ({ id, name, cat, children }) => <li><Link href={`/${id}`} prefetch={false} className="qt-row"><ToolIcon cat={cat} /><span className="min-w-0 flex-1 truncate">{name}</span>{children}</Link></li>;

function Pinned() {
  const { list, toggle } = useFavs();
  const pins = useMemo(() => (list || []).filter((x) => x.kind === "tool" && x.save), [list]);
  const [tools, load] = useAllTools();
  const byId = useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);
  const missing = pins.some((p) => !byId.has(idOf(p.href)));
  useEffect(() => { if (missing) load(); }, [missing, load]);
  return (
    <section id="pinned" aria-labelledby="qa-pins" className="qa-box">
      <h2 id="qa-pins">Pinned tools</h2>
      {!list ? <Skeleton rows={2} /> : !pins.length ? <p className="text-muted">Press Pin on a tool’s page and it will be here.</p> : (
        <ul>{pins.map((p) => (
          <li key={p.key} className="flex items-center">
            <Link href={`/${idOf(p.href)}`} prefetch={false} className="qt-row min-w-0 flex-1"><ToolIcon cat={byId.get(idOf(p.href))?.cat} /><span className="truncate">{p.title}</span></Link>
            <button type="button" onClick={() => toggle(p, "save")} aria-label={`Unpin ${p.title}`} title="Unpin" className="qa-x"><Icon name="x" size={16} /></button>
          </li>
        ))}</ul>
      )}
    </section>
  );
}

function Settings({ user, onChange }) {
  const toast = useToast(), [name, setName] = useState(user.displayName || ""), [busy, setBusy] = useState(false);
  const withPassword = user.providerData.some((p) => p.providerId === "password");
  const run = async (work, done) => { setBusy(true); try { await work(); toast(done); } catch (e) { toast(signInError(e?.code) || "That did not work.", "error"); } setBusy(false); };
  return (
    <section aria-labelledby="qa-set" className="qa-box">
      <h2 id="qa-set">Your account</h2>
      <form className="qa-name" onSubmit={(e) => { e.preventDefault(); run(async () => { await updateProfile(user, { displayName: name.trim() }); onChange(); }, "Name saved"); }}>
        <label htmlFor="qa-name">Name</label>
        <div><input id="qa-name" className="input" maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /><button type="submit" disabled={busy || name.trim() === (user.displayName || "")} className="btn btn-soft">Save</button></div>
      </form>
      <dl><div><dt>Email</dt><dd>{user.email}</dd></div>{user.metadata?.creationTime && <div><dt>Joined</dt><dd>{new Date(user.metadata.creationTime).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</dd></div>}</dl>
      <div className="flex flex-wrap gap-2">
        {!user.emailVerified && <button type="button" disabled={busy} className="btn btn-soft btn-sm" onClick={() => run(() => sendEmailVerification(user), "Check your email for the link")}>Confirm my email</button>}
        {withPassword && <button type="button" disabled={busy} className="btn btn-soft btn-sm" onClick={() => run(() => sendPasswordResetEmail(getFirebaseAuth(), user.email), "Check your email for the link")}>Change password</button>}
        <button type="button" className="btn btn-soft btn-sm" onClick={async () => { await flush(user); getFirebaseAuth().signOut(); }}><Icon name="logout" size={16} />Sign out</button>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const account = useAccount(), { user, ready } = account, { entries, error, reload } = useHistory(account);
  const [, redraw] = useState(0);
  const sum = useMemo(() => totals(entries || []), [entries]);
  // The menu links to #pinned from any page; the list is drawn after the page, so the browser cannot find it by itself.
  useEffect(() => { if (ready && window.location.hash === "#pinned") document.getElementById("pinned")?.scrollIntoView(); }, [ready]);
  // The dashboard is for signed-in people: anyone else is taken to the sign-in page and comes back here after it.
  const router = useRouter();
  useEffect(() => { if (ready && !user) router.replace("/login?next=/account"); }, [ready, user, router]);
  if (!user) return <div className="container-bq qa-page"><Skeleton rows={6} /></div>;
  const first = user.displayName?.split(" ")[0];
  return (
    <div className="container-bq qa-page">
      <header className="qa-head">
        <div className="flex items-center gap-4"><Avatar user={user} size={60} /><div className="min-w-0"><h1>{first ? `Hello, ${first}` : "Your dashboard"}</h1>{first && <p className="truncate">{user.email}</p>}</div></div>
      </header>
      <dl className="qa-sums">
        {[["Calculations", sum.all], ["This week", sum.week], ["Tools used", sum.tools]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{entries ? v : "–"}</dd></div>)}
      </dl>
      <div className="qa-grid">
        <section aria-labelledby="qa-recent" className="min-w-0">
          <div className="qa-title"><h2 id="qa-recent">Carry on</h2>{entries?.length > 6 && <Link href="/history" prefetch={false} className="qt-link">See all history</Link>}</div>
          {error ? <Failed error={error} again={reload} /> : !entries ? <Skeleton /> : !entries.length ? <Empty title="No calculations yet">Use any calculator or converter and it will show here.</Empty>
            : <ul>{entries.slice(0, 6).map((e) => <Calculation key={e.id} e={e} />)}</ul>}
        </section>
        <div className="grid content-start gap-5">
          <Pinned />
          {sum.top.length > 1 && <section aria-labelledby="qa-top" className="qa-box"><h2 id="qa-top">Used most</h2><ul>{sum.top.map((t) => <Row key={t.tool} id={t.tool} name={t.name} cat={t.cat}><span className="text-muted text-sm tabular-nums">{t.n}</span></Row>)}</ul></section>}
          <Settings key={user.uid} user={user} onChange={() => redraw((n) => n + 1)} />
        </div>
      </div>
    </div>
  );
}
