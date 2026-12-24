"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, updateProfile } from "firebase/auth";
import Icon from "@/components/Icon";
import { BrandMark } from "@/components/Logo";
import { firebaseEnabled, getFirebaseAuth } from "@/lib/firebase";
import { nextPath } from "@/lib/history/rules";
import { useAccount } from "./use-account";
import { signInError } from "./sign-in-errors";
import { ToolIcon } from "./parts";

const G = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10.1 10.1 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z" />
    <path fill="#34A853" d="M24 46c6 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7A22 22 0 0 0 24 46z" />
    <path fill="#FBBC05" d="M11.7 28.1a13.2 13.2 0 0 1 0-8.4V14H4.3a22 22 0 0 0 0 19.8z" />
    <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.3 14l7.4 5.7c1.7-5.2 6.6-9 12.3-9z" />
  </svg>
);

const TEXT = {
  in: { title: "Welcome back", go: "Sign in", busy: "Signing in…" },
  new: { title: "Create your account", go: "Create account", busy: "Creating…" },
  reset: { title: "Reset your password", go: "Send the link", busy: "Sending…" },
};
const SAMPLE = [["finance", "Loan calculator", "25,000 at 6% for 5 years", "483.32 a month"], ["health", "BMI calculator", "70 kg, 175 cm", "22.9"], ["conversion", "Unit converter", "12 miles", "19.31 km"]];

export default function LoginPage() {
  const { user, ready } = useAccount(), router = useRouter();
  const [mode, setMode] = useState("in"), [email, setEmail] = useState(""), [password, setPassword] = useState(""), [name, setName] = useState("");
  const [see, setSee] = useState(false), [busy, setBusy] = useState(""), [error, setError] = useState(""), [sent, setSent] = useState("");
  useEffect(() => { if (ready && user && !busy) router.replace(nextPath(new URLSearchParams(window.location.search).get("next"))); }, [ready, user, busy, router]);

  const run = async (what, work) => {
    setBusy(what); setError(""); setSent("");
    try { await work(getFirebaseAuth()); } catch (e) { setError(signInError(e?.code)); }
    setBusy("");
  };
  const google = () => run("google", (auth) => signInWithPopup(auth, new GoogleAuthProvider()));
  const submit = (ev) => {
    ev.preventDefault();
    const at = email.trim();
    run("form", async (auth) => {
      if (mode === "in") return signInWithEmailAndPassword(auth, at, password);
      if (mode === "reset") {
        // The answer is the same whether or not the address has an account, so nobody can use this to find out.
        try { await sendPasswordResetEmail(auth, at); } catch (e) { if (e?.code !== "auth/user-not-found") throw e; }
        return setSent(`If ${at} has an account, a link to choose a new password is on its way.`);
      }
      const { user: made } = await createUserWithEmailAndPassword(auth, at, password);
      if (name.trim()) await updateProfile(made, { displayName: name.trim() }).catch(() => {});
      return sendEmailVerification(made).catch(() => {});
    });
  };
  const change = (m) => { setMode(m); setError(""); setSent(""); };
  const t = TEXT[mode];

  return (
    <div className="container-bq qa-login">
      <section className="qa-form" aria-labelledby="qa-title">
        <BrandMark app="qubittools" size={44} />
        <h1 id="qa-title">{firebaseEnabled ? t.title : "Sign-in is not open yet"}</h1>
        {!firebaseEnabled ? (
          <><p className="text-muted">Every tool works without it, and your calculations are already in your history.</p><Link href="/history" prefetch={false} className="btn-primary mt-6">See your history</Link></>
        ) : (
          <>
            {mode !== "reset" && (
              <>
                <button type="button" onClick={google} disabled={!!busy} className="btn-ghost qa-google"><G />{busy === "google" ? "Waiting for Google…" : "Continue with Google"}</button>
                <p className="qa-or"><span>or use your email</span></p>
              </>
            )}
            <form onSubmit={submit}>
              {mode === "new" && <label>Name<input className="input" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>}
              <label>Email<input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              {mode !== "reset" && (
                <div>
                  <div className="flex items-baseline justify-between"><label htmlFor="qa-pass">Password</label>{mode === "in" && <button type="button" onClick={() => change("reset")} className="qt-link text-sm">Forgot it?</button>}</div>
                  <span className="relative block">
                    <input id="qa-pass" className="input pe-12" type={see ? "text" : "password"} required minLength={mode === "new" ? 8 : undefined} autoComplete={mode === "new" ? "new-password" : "current-password"} aria-describedby={mode === "new" ? "qa-rule" : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" onClick={() => setSee((s) => !s)} aria-label={see ? "Hide password" : "Show password"} className="qa-see"><Icon name={see ? "eyeOff" : "eye"} size={18} /></button>
                  </span>
                  {mode === "new" && <p id="qa-rule" className="text-muted mt-1.5 text-sm">At least 8 characters.</p>}
                </div>
              )}
              {error && <p role="alert" className="qa-error">{error}</p>}
              {sent && <p role="status" className="qa-sent">{sent}</p>}
              <button type="submit" disabled={!!busy} className="btn-primary w-full">{busy === "form" ? t.busy : t.go}</button>
            </form>
            <p className="mt-6 text-center">
              {mode === "in" ? <>New here? <button type="button" onClick={() => change("new")} className="qt-link">Create an account</button></> : <>{mode === "new" ? "Already have an account? " : ""}<button type="button" onClick={() => change("in")} className="qt-link">{mode === "new" ? "Sign in" : "Back to sign in"}</button></>}
            </p>
          </>
        )}
      </section>
      <aside className="qa-side" aria-hidden="true">
        <p>Pick up any calculation where you left it.</p>
        <ul>{SAMPLE.map(([cat, tool, put, out]) => <li key={tool}><ToolIcon cat={cat} /><span><b>{tool}</b>{put}</span><strong>{out}</strong></li>)}</ul>
      </aside>
    </div>
  );
}
