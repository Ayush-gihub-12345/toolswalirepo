"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCustomize } from "../customize-prefs";

// 3D Mode, hero scene: a few floating books behind the home hero only (Three.js, loaded only while 3D Mode is on
// and the device is strong enough, see three-world.js). Re-checked on every page change.
export default function World3D() {
  const { prefs } = useCustomize();
  const path = usePathname();
  const on = prefs.mode3d;

  useEffect(() => {
    if (!on) return;
    let stop = null;
    let cancelled = false;
    let tries = 0;
    let timer = 0;
    let mod = null;
    // the hero is rendered by the page (it can stream in late), so look for it for a few seconds after each navigation
    const attempt = () => {
      if (cancelled) return;
      const run = (m) => {
        const s = m.startWorld();
        if (s) stop = s;
        else if (++tries < 75) timer = setTimeout(attempt, 400);
      };
      if (mod) run(mod);
      else
        import("./three-world")
          .then((m) => {
            mod = m;
            if (!cancelled) run(m);
          })
          .catch(() => {});
    };
    timer = setTimeout(attempt, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop?.();
    };
  }, [on, path]);

  return null;
}
