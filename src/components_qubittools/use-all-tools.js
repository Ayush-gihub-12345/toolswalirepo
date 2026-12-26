"use client";

// The full tool list in the browser. It starts as the main tools and grows to every tool once `load` is called, which the
// search box does the first time it is used. One download serves every part of the page.
import { useCallback, useEffect, useMemo, useState } from "react";
import { QUBIT_TOOLS } from "@/lib/qubit-tools.js";
import { useSite } from "./site-context";

let all = null, loading = null;
export const loadAllTools = () => (loading ??= Promise.all([import("@/lib/qubit-tools-calc.js"), import("@/lib/qubit-tools-kits.js"), import("@/lib/qubit-tools-kits2.js"), import("@/lib/qubit-tools-kits3.js"), import("@/lib/qubit-tools-kits4.js"), import("@/lib/qubit-tools-kits5.js"), import("@/lib/qubit-tools-kits6.js")]).then(([c, k, k2, k3, k4, k5, k6]) => (all = [...QUBIT_TOOLS, ...c.CALC_TOOLS, ...k.kitTools(), ...k2.kitTools2(), ...k3.kitTools3(), ...k4.kitTools4(), ...k5.kitTools5(), ...k6.kitTools6()])).catch((e) => { loading = null; throw e; }));

export function useAllTools(now = false) {
  // The admin pages sit outside the site's provider, so there nothing is left out.
  const [tools, setTools] = useState(all || QUBIT_TOOLS);
  const load = useCallback(() => { loadAllTools().then(setTools).catch(() => {}); }, []);
  useEffect(() => { if (now) load(); }, [now, load]);
  // Tools the owner has switched off are left out everywhere.
  const { off } = useSite();
  const on = useMemo(() => (off.length ? tools.filter((t) => !off.includes(t.id)) : tools), [tools, off]);
  return [on, load];
}
