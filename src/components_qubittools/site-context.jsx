"use client";

// The owner's saved settings (lib/admin/settings.js) in the browser. Pages are ready-made files that show the site's
// defaults; this asks once in a while what the owner changed and passes it on: tools switched off, the announcement, a
// pause for maintenance, the suggested tools, and the theme and currency someone starts with.
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULTS } from "@/lib/admin/settings";
import { QUBIT_TOOLS } from "@/lib/qubit-tools.js";
import { startWithTheme } from "@/lib/theme-client";

const NONE = {
  off: [], offIn: {}, theme: DEFAULTS.theme, currency: DEFAULTS.currency, announcement: DEFAULTS.announcement, noteId: "", maintenance: DEFAULTS.maintenance,
  popular: DEFAULTS.popular.map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean),
};
const KEY = "qt:site", FRESH = 5 * 60 * 1000;
const Site = createContext(NONE);

export const useSite = () => useContext(Site);

const saved = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };

export default function SiteProvider({ children }) {
  const [site, setSite] = useState(NONE);
  useEffect(() => {
    let here = true;
    const take = (v) => { if (here && v && Array.isArray(v.off)) { setSite({ ...NONE, ...v }); startWithTheme(v.theme); } };
    const old = saved();
    take(old?.v);
    if (!old || Date.now() - old.at > FRESH) {
      fetch("/api/qubit/site").then((r) => (r.ok ? r.json() : null)).then((v) => {
        if (!v) return;
        try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), v })); } catch { /* private mode */ }
        if (Array.isArray(v.off)) take(v); else if (here) { setSite(NONE); startWithTheme(NONE.theme); }
      }).catch(() => {}); // the defaults stay
    }
    return () => { here = false; };
  }, []);
  return (
    <Site.Provider value={site}>
      {/* Lists on ready-made pages still name a tool that was switched off since: it is left out of view here. */}
      {site.off.length > 0 && <style>{`${site.off.map((id) => `#main-content li:has(> a[href="/${id}"])`).join(",")}{display:none}`}</style>}
      {children}
    </Site.Provider>
  );
}
