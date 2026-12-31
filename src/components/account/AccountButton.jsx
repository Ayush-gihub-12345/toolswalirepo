"use client";

// The round button at the end of the header, and its menu: who is signed in (or a way to), the last calculations, and
// the person's own pages.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { isAdmin } from "@/components/admin/is-admin";
import { firebaseEnabled, getFirebaseAuth } from "@/lib/firebase";
import { useAccount } from "./use-account";
import { useFavs } from "@/lib/favs";
import { flush, useHistory } from "./history-client";
import { Avatar, Calculation } from "./parts";

function Menu({ account, close, admin }) {
  const { user } = account, { entries } = useHistory(account), pathname = usePathname() || "/";
  const pinned = (useFavs().list || []).filter((x) => x.kind === "tool" && x.save).slice(0, 5);
  const signOut = async () => { await flush(user); await getFirebaseAuth().signOut(); close(); };
  const links = [...(user ? [["/account", "grid", "Dashboard"]] : []), ["/history", "clock", "History"], ...(admin ? [["/admin", "gauge", "Admin"]] : [])];
  return (
    <>
      {user ? (
        <div className="qa-who"><Avatar user={user} size={44} /><p><b>{user.displayName || user.email}</b>{user.displayName && <span>{user.email}</span>}</p></div>
      ) : firebaseEnabled && (
        <div className="qa-join">
          <p>Sign in to see your history on every device.</p>
          <Link href={`/login?next=${encodeURIComponent(pathname)}`} prefetch={false} className="btn-primary w-full">Sign in</Link>
        </div>
      )}
      {entries?.length > 0 && (
        <section aria-labelledby="qa-last"><h2 id="qa-last">Last calculations</h2><ul>{entries.slice(0, 3).map((e) => <Calculation key={e.id} e={e} compact />)}</ul></section>
      )}
      {pinned.length > 0 && (
        <section aria-labelledby="qa-menu-pins"><h2 id="qa-menu-pins">Pinned tools</h2>
          {pinned.map((p) => <Link key={p.key} href={`/${p.href.split("/").pop()}`} prefetch={false} onClick={close} className="qa-link"><Icon name="bookmark" size={18} /><span className="truncate">{p.title}</span></Link>)}
        </section>
      )}
      <nav aria-label="Your pages">
        {links.map(([href, icon, label]) => <Link key={href} href={href} prefetch={false} onClick={close} aria-current={pathname === href ? "page" : undefined} className="qa-link"><Icon name={icon} size={18} />{label}</Link>)}
        {user && <button type="button" onClick={signOut} className="qa-link"><Icon name="logout" size={18} />Sign out</button>}
      </nav>
    </>
  );
}

export default function AccountButton() {
  const account = useAccount(), { user, ready } = account;
  const [open, setOpen] = useState(false), [admin, setAdmin] = useState(false);
  const box = useRef(null), button = useRef(null), pathname = usePathname();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (user) flush(user); }, [user]); // whatever was made before signing in, or offline
  useEffect(() => { if (!user) setAdmin(false); else if (open) isAdmin(user).then(setAdmin); }, [user, open]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", away); document.addEventListener("focusin", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Your account" title="Your account" className="qa-button">
        {ready && user ? <Avatar user={user} size={34} /> : <Icon name="user" size={18} />}
      </button>
      {open && <div className="qa-menu" role="region" aria-label="Your account"><Menu account={account} close={() => setOpen(false)} admin={admin} /></div>}
    </div>
  );
}
