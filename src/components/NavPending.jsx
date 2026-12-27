"use client";

// Feedback the moment a link is clicked, in every app (mounted once, in the root layout).
//   Inside an app: a progress bar and a skeleton shaped like the destination cover the page, under the header and the
//   bottom bar, so those stay usable. A header that has scrolled away leaves the whole screen to the skeleton.
//   Going to another app: that app's own animated loader takes the whole screen until its page is there.
// It clears when the new address shows, on Back/Forward, or after 15 s. New tabs, downloads and #hashes are ignored.
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import AppLoader from "@/components/loader/AppLoader";
import { SkeletonFor, skeletonKind } from "@/components/PageSkeletons";
import { appOf, isOurs } from "@/lib/app-of";

function Pending() {
  const pathname = usePathname();
  const query = useSearchParams()?.toString();
  const [pending, setPending] = useState(null); // { app, switching, kind, rail }
  const timer = useRef(null);
  const since = useRef(0); // when the current app switch started (0: none)

  useEffect(() => {
    const clear = () => { since.current = 0; setPending(null); clearTimeout(timer.current); };
    const show = (url) => {
      const here = appOf(location.hostname, location.pathname), app = appOf(url.hostname, url.pathname);
      const switching = app !== here;
      since.current = switching ? Date.now() : 0;
      const rel = url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
      // rail: the books app has a side rail on wide screens, which the skeleton leaves uncovered.
      // A path alone cannot say which app it is in -- /pdf is a tool here and a page there -- so the app decides.
      setPending({ app, switching, kind: app === "qubittools" ? "tools" : skeletonKind(rel), rail: here === "books" });
      clearTimeout(timer.current);
      timer.current = setTimeout(clear, 15000);
    };
    const wanted = (url) => isOurs(url.hostname, location.hostname) && /^https?:$/.test(url.protocol) && !url.pathname.startsWith("/api/")
      && !(url.origin === location.origin && url.pathname === location.pathname && url.search === location.search);

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.target.closest?.("button, input, select, textarea, label")) return; // a control inside a card link (like, save)
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noPending !== undefined) return;
      const url = new URL(a.href, location.href);
      if (wanted(url)) show(url);
    };
    const onSubmit = (e) => {
      const f = e.target;
      if (e.defaultPrevented || f.method !== "get" || f.target === "_blank") return;
      const url = new URL(f.action, location.href);
      if (isOurs(url.hostname, location.hostname)) show(url);
    };
    // Navigation started from code (the search popups): the same instant loader.
    const onNav = (e) => {
      const href = String(e.detail?.href || "");
      if (href.startsWith("/")) show(new URL(href, location.href));
    };
    window.addEventListener("bq:navigating", onNav);
    window.addEventListener("popstate", clear);
    // Back from another app: the old page is restored as it was left. Only then: "pageshow" also fires when this page
    // finishes loading, which can be after a switch was clicked, and would uncover the page being left.
    const onShow = (e) => { if (e.persisted) clear(); };
    window.addEventListener("pageshow", onShow);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit);
    return () => {
      window.removeEventListener("bq:navigating", onNav);
      window.removeEventListener("popstate", clear);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit);
      clearTimeout(timer.current);
    };
  }, []);

  // The new page is here. After an app switch the loader stays a moment, so its animation is seen, and until the
  // skeleton of the new page (data-bq-loading) has given way to the page itself.
  useEffect(() => {
    const done = () => { since.current = 0; setPending(null); clearTimeout(timer.current); };
    if (!since.current) { done(); return undefined; }
    const wait = setInterval(() => {
      if (!since.current || (Date.now() - since.current >= 800 && !document.querySelector("[data-bq-loading]"))) { clearInterval(wait); done(); }
    }, 100);
    return () => clearInterval(wait);
  }, [pathname, query]);

  if (!pending) return null;
  return (
    <>
      <div className="nav-progress" role="progressbar" aria-label="Loading page" aria-busy="true" />
      {pending.switching ? (
        <div className="nav-pending al-full"><AppLoader app={pending.app} name /></div>
      ) : (
        <div className={`nav-pending fixed inset-x-0 bottom-0 top-0 z-[39] overflow-hidden bg-[var(--bg)] pt-16 ${pending.rail ? "lg:start-16 lg:z-[45]" : ""}`} aria-hidden>
          <SkeletonFor kind={pending.kind} />
        </div>
      )}
    </>
  );
}

export default function NavPending() {
  return (
    <Suspense fallback={null}>
      <Pending />
    </Suspense>
  );
}
