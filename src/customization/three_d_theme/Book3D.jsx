"use client";

import { useEffect } from "react";
import { useCustomize } from "../customize-prefs";

// 3D Mode with Three.js: loads the 3D book engine only while 3D Mode is on and stops it when it is turned off.
// three-books.js turns each book cover into a real 3D book; covers it cannot handle keep the CSS tilt (three-d.css).
export default function Book3D() {
  const { prefs } = useCustomize();
  const on = prefs.mode3d;

  useEffect(() => {
    if (!on) return;
    let stop = null;
    let cancelled = false;
    import("./three-books")
      .then((m) => {
        if (!cancelled) stop = m.startBooks();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [on]);

  return null;
}
