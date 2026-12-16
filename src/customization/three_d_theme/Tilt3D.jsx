"use client";

import { useEffect } from "react";
import { useCustomize } from "../customize-prefs";

// 3D Mode, page behavior: (1) covers, shelf cards and small cards lean toward the pointer with a moving light glare and a
// shadow that slides the other way (--px-rx / --px-ry / --gx / --gy / --sx / --sy; the look is in three-d.css);
// (2) page sections swing in from the depth when they scroll into view (from below or from above) and lean like a drum while on screen. Wide boxes (over 420px) never tilt. Tilt is mouse only;
// both are off for reduced motion.
const TILT = ".cover:not([style*='transform']), .card-hover, .card";
const MAX = 12; // degrees, edge to edge
const SMALL = 420; // only items narrower than this tilt

export default function Tilt3D() {
  const { prefs } = useCustomize();
  const on = prefs.mode3d;

  useEffect(() => {
    if (!on) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups = [];

    if (window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      let current = null;
      const VARS = ["--px-rx", "--px-ry", "--gx", "--gy", "--sx", "--sy"];
      const reset = (el) => {
        if (!el) return;
        VARS.forEach((v) => el.style.removeProperty(v));
        el.removeAttribute("data-tilting");
      };
      const onMove = (e) => {
        let el = e.target instanceof Element ? e.target.closest(TILT) : null;
        if (el && (el.offsetWidth > SMALL || el.closest(".bq-drawer"))) el = null;
        if (el !== current) {
          reset(current);
          current = el;
        }
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        el.setAttribute("data-tilting", "");
        el.style.setProperty("--px-ry", `${(nx * MAX).toFixed(2)}deg`);
        el.style.setProperty("--px-rx", `${(-ny * MAX).toFixed(2)}deg`);
        el.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(0)}%`);
        el.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(0)}%`);
        el.style.setProperty("--sx", `${(-nx * 22).toFixed(1)}px`);
        el.style.setProperty("--sy", `${(10 - ny * 14).toFixed(1)}px`);
      };
      const onLeave = () => {
        reset(current);
        current = null;
      };
      // the home headline turns a little toward the pointer (--hx / --hy on the hero, used by three-d.css)
      const heroMove = (e) => {
        const hero = document.querySelector("main section.hero-glow");
        if (!hero) return;
        hero.style.setProperty("--hx", ((e.clientX / innerWidth - 0.5) * 2).toFixed(2));
        hero.style.setProperty("--hy", ((e.clientY / innerHeight - 0.5) * 2).toFixed(2));
      };
      document.addEventListener("pointermove", heroMove, { passive: true });
      cleanups.push(() => document.removeEventListener("pointermove", heroMove));
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      cleanups.push(() => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("blur", onLeave);
        reset(current);
      });
    }

    // Scroll depth, both directions. (1) A section swings in from below when you scroll down and from above when you scroll up,
    // and swings out again when it leaves, so every pass feels the same. (2) While it is on screen it leans like a drum:
    // --sp is its signed distance from the middle of the screen, --sa the same without the sign (three-d.css uses both).
    // Sections that contain sticky or fixed parts only fade (a transform would break them).
    const seen = new WeakSet();
    const live = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const s = e.target;
          if (e.isIntersecting) {
            s.classList.add("bq3d-in");
            setTimeout(() => s.classList.contains("bq3d-in") && s.classList.add("bq3d-live"), 750);
            live.add(s);
          } else {
            s.setAttribute("data-from", e.boundingClientRect.top < 0 ? "top" : "bottom");
            s.classList.remove("bq3d-in", "bq3d-live");
            live.delete(s);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    const scan = () => {
      document.querySelectorAll("main section").forEach((s) => {
        if (seen.has(s)) return;
        seen.add(s);
        s.classList.add("bq3d-rv");
        if (s.querySelector('[class*="sticky"], [class*="fixed"], [style*="sticky"], [style*="fixed"]')) s.setAttribute("data-flat", "");
        const r = s.getBoundingClientRect();
        s.setAttribute("data-from", "bottom");
        if (r.top < innerHeight && r.bottom > 0) {
          s.classList.add("bq3d-in", "bq3d-live");
          live.add(s);
        }
        io.observe(s);
      });
    };
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = innerHeight || 1;
      for (const s of live) {
        if (s.hasAttribute("data-flat")) continue;
        const r = s.getBoundingClientRect();
        const c = r.top + Math.min(r.height, vh) / 2;
        const sp = Math.max(-1, Math.min(1, (c - vh / 2) / vh));
        s.style.setProperty("--sp", sp.toFixed(3));
        s.style.setProperty("--sa", Math.abs(sp).toFixed(3));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    let timer = 0;
    const mo = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        scan();
        onScroll();
      }, 200);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    scan();
    update();
    cleanups.push(() => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mo.disconnect();
      io.disconnect();
      document.querySelectorAll(".bq3d-rv").forEach((s) => {
        s.classList.remove("bq3d-rv", "bq3d-in", "bq3d-live");
        s.removeAttribute("data-from");
        s.removeAttribute("data-flat");
        s.style.removeProperty("--sp");
        s.style.removeProperty("--sa");
      });
    });

    return () => cleanups.forEach((f) => f());
  }, [on]);

  return null;
}
