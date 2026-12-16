"use client";

import { useEffect, useRef } from "react";
import { useCustomize } from "../customize-prefs";

// Thin bar at the top of the viewport showing how far down the page you are.
// Off by default; turned on from Preferences > Customize > Widgets.
export default function ReadingProgress() {
  const { prefs } = useCustomize();
  const on = prefs.widgets.readingProgress;
  const bar = useRef(null);

  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${pct})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[3px]">
      <div
        ref={bar}
        className="h-full origin-left bg-brand-500"
        style={{ transform: "scaleX(0)", transformOrigin: "left" }}
      />
    </div>
  );
}
