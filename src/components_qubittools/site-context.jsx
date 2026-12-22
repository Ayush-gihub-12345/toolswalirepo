"use client";

// The owner's saved settings (lib/admin/settings.js) for the parts of the page that run in the browser: which tools are
// switched off, which are suggested, and the theme and currency someone starts with.
import { createContext, useContext } from "react";
import { DEFAULTS } from "@/lib/admin/settings";

const NONE = { off: [], offIn: {}, popular: null, theme: DEFAULTS.theme, currency: DEFAULTS.currency };
const Site = createContext(NONE);

export const useSite = () => useContext(Site);
export default function SiteProvider({ value, children }) {
  return <Site.Provider value={value}>{children}</Site.Provider>;
}
