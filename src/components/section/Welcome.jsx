"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/Logo";
import { ASK, CHOSEN, keepCookie, OK, readCookie } from "@/lib/consent";

// The card a first-time visitor sees: yes or no to counting visits. The footer opens it again.
export default function Welcome() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!readCookie(OK)) setOpen(true);
    const ask = () => setOpen(true);
    window.addEventListener(ASK, ask);
    return () => window.removeEventListener(ASK, ask);
  }, []);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  const answer = (ok) => { keepCookie(OK, ok); setOpen(false); window.dispatchEvent(new CustomEvent(CHOSEN, { detail: ok })); };
  return (
    <dialog ref={ref} aria-labelledby="wl-title" onCancel={(e) => { e.preventDefault(); answer(readCookie(OK) || "no"); }} className="wl">
      {open && (
        <>
          <BrandMark app="qubittools" size={46} />
          <h2 id="wl-title">Welcome to QubitTools</h2>
          <p className="text-muted mb-5 mt-1">We use cookies to keep your settings and count visits.</p>
          <button type="button" onClick={() => answer("yes")} className="wl-yes">Accept all</button>
          <button type="button" onClick={() => answer("no")} className="wl-no">Only what is needed</button>
        </>
      )}
    </dialog>
  );
}

export function WelcomeButton({ className }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(ASK))}>Cookies</button>;
}
