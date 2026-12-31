"use client";

// Who is looking: checks the sign-in with the server, then shows the admin pages or says what is missing.
import { useCallback, useEffect, useState } from "react";
import Link from "@/components/Link";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { authFetch } from "@/lib/authFetch";
import { firebaseEnabled, getFirebaseAuth } from "@/lib/firebase";
import { BrandMark } from "@/components/Logo";
import AdminFrame from "./AdminFrame";

/** Asks the admin address and returns its answer, or throws an Error with a sentence that can be shown. */
export async function callAdmin(query, body, fetcher = authFetch) {
  let r;
  try {
    r = await fetcher(`/api/qubit/admin${query ? `?${new URLSearchParams(query)}` : ""}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
  } catch { throw new Error("The site could not be reached. Check your connection and try again."); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong. Try again in a moment."), { status: r.status, reason: data.reason });
  return data;
}

export default function AdminApp({ loginHref }) {
  const [state, setState] = useState({ step: "checking" });
  const check = useCallback(async (user) => {
    if (!user) return setState({ step: "signed-out" });
    setState({ step: "checking" });
    try { const { email } = await callAdmin({ view: "me" }); return setState({ step: "in", email }); }
    catch (e) { return setState({ step: e.reason === "signed-out" ? "signed-out" : "refused", why: e.message, email: user.email }); }
  }, []);
  useEffect(() => {
    if (!firebaseEnabled) { setState({ step: "no-key" }); return undefined; }
    return getFirebaseAuth().onAuthStateChanged(check);
  }, [check]);

  const signIn = async () => {
    if (loginHref) { window.location.href = `${loginHref}?next=${encodeURIComponent(window.location.pathname)}`; return; }
    try { await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider()); }
    catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) setState({ step: "signed-out", why: e.code === "auth/unauthorized-domain" ? "Google sign-in is not allowed on this address yet. Add it to the authorised domains in Firebase." : "Sign-in did not finish. Try again." }); }
  };
  const signOut = () => getFirebaseAuth()?.signOut();

  if (state.step === "in") return <AdminFrame email={state.email} call={callAdmin} onSignOut={signOut} />;
  return (
    <main className="ad-gate">
      <BrandMark app="qubittools" size={52} />
      <h1>QubitTools admin</h1>
      {state.step === "checking" && <p role="status">Checking your sign-in…</p>}
      {state.step === "signed-out" && <><p>{state.why || "Sign in with the owner’s account to continue."}</p><button type="button" className="ad-btn" data-main onClick={signIn}>{loginHref ? "Sign in" : "Sign in with Google"}</button></>}
      {state.step === "refused" && <><p role="alert">{state.why}</p>{state.email && <p>You are signed in as <b>{state.email}</b>.</p>}<div className="flex gap-2"><button type="button" className="ad-btn" data-main onClick={() => check(getFirebaseAuth().currentUser)}>Check again</button><button type="button" className="ad-btn" onClick={signOut}>Use another account</button></div></>}
      {state.step === "no-key" && <p>Sign-in is not set up on this copy of the site. Add <code>NEXT_PUBLIC_FIREBASE_API_KEY</code> to the file <code>.env.local</code> and start the site again.</p>}
      <Link href="/" prefetch={false} className="qt-link">Back to the tools</Link>
    </main>
  );
}
