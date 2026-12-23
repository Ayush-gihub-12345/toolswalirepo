"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getFirebaseAuth, firebaseEnabled } from "@/lib/firebase";
import Icon from "./Icon";
import ProfilePanel from "./profile/ProfilePanel";
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n-en";
import { isAdmin } from "@/components/admin/is-admin";

const DEFAULT_LABELS = { signIn: "Sign in", signOut: "Sign out", likedBooks: "Liked books", notifications: "Notifications" };

// The profile button of every BookQubit app. It opens the reader's drawer (profile/ProfilePanel.jsx): saves and likes,
// and, signed in, everything that belongs to the account.
//   mainHref  where BookQubit's own pages are from here ("/en", or https://www... on an app's own address)
//   canSignIn false where signing in cannot reach this address (no shared sign-in set up)
//   compact   an icon only, for the headers that have no room for the words; `className` styles that button
export default function AuthButton({ labels = DEFAULT_LABELS, notifCount = 0, mainHref, canSignIn = true, compact = false, className }) {
  const lang = useLang();
  const tr = t(lang);
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [admin, setAdmin] = useState(false); // the server says whether this account may open the admin pages
  const close = useCallback(() => setOpen(false), []);
  // Where to come back to after signing in, for apps on their own address (the login page checks it is ours).
  const [next, setNext] = useState("");
  useEffect(() => { setNext(/\/(login|verify-email|onboarding)(\/|$)/.test(window.location.pathname) ? "" : window.location.href); }, [pathname]);

  useEffect(() => {
    const auth = firebaseEnabled ? getFirebaseAuth() : null;
    return auth?.onAuthStateChanged(setUser);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (!user) setAdmin(false); else if (open) isAdmin(user).then(setAdmin); }, [user, open]);

  const base = mainHref || `/${lang}`;
  const mine = admin ? [{ href: "/admin", icon: "gauge", label: "Admin" }] : [];
  const links = user
    ? [...mine, ...[
        { href: "/account", icon: "bookmark", label: tr("navSettings") },
        { href: "/settings", icon: "sparkles", label: tr("navSettingsPage") },
        { href: "/liked", icon: "heart", label: labels.likedBooks },
        { href: "/notifications", icon: "bell", label: labels.notifications, count: notifCount },
        { href: "/achievements", icon: "award", label: tr("navAchievements") },
        { href: "/wrapped", icon: "barChart", label: tr("navWrapped") },
        { href: "/leaderboard", icon: "trophy", label: tr("navBookwormRanking") },
        { href: `/readers/${user.uid}`, icon: "user", label: tr("navPublicProfile") },
      ].map((l) => ({ ...l, href: `${base}${l.href}` }))]
    : [];

  const avatar = user?.photoURL ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.photoURL} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-500/40" referrerPolicy="no-referrer" />
  ) : user ? (
    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 font-bold" style={{ color: "var(--on-brand, #fff)" }}>
      {(user.displayName || user.email || "U")[0].toUpperCase()}
    </span>
  ) : (
    <Icon name="user" size={18} />
  );

  const wide = !compact && !user;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}
        aria-label={user ? tr("navAccountMenu") : `${labels.signIn} or open your profile`} title={user ? tr("navAccountMenu") : "Your profile"}
        className={className || (wide
          ? "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 text-sm font-bold text-[var(--fg)] hover:border-[var(--ring)] sm:px-3.5"
          : "grid h-10 w-10 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)]")}>
        {avatar}
        {wide && canSignIn && <span className="max-sm:hidden xl:hidden">{labels.signIn}</span>}
      </button>
      {open && (
        <ProfilePanel lang={lang} user={user} canSignIn={canSignIn && firebaseEnabled} labels={labels} links={links} onClose={close}
          signInHref={`${base}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          onSignOut={async () => { await getFirebaseAuth().signOut(); close(); }} />
      )}
    </>
  );
}
