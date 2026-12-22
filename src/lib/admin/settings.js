// What the owner can change without touching code, with the values the site has when nothing was changed. Everything
// saved or read goes through cleanSettings, so a broken or old entry can never break a page.
import { POPULAR } from "../../components_qubittools/popular.js";

export const TONES = ["info", "good", "warning"];
export const MAX_POPULAR = 8;
export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "BDT", "BRL", "CAD", "CHF", "CNY", "IDR", "JPY", "KRW", "LKR", "MXN", "MYR", "NGN", "NPR", "NZD", "PHP", "PKR", "SAR", "SGD", "THB", "TRY", "VND", "ZAR"];

export const DEFAULTS = {
  off: [], // tools that are switched off
  popular: POPULAR, // the tools suggested in the search box and the footer
  announcement: { on: false, text: "", linkText: "", link: "", tone: "info" },
  maintenance: { on: false, text: "" },
  theme: "bq", // for visitors who have not picked one
  currency: "auto", // "auto" follows each visitor's country
};

const line = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
/** A link to a page here ("/pdf") or a full https address. Anything else, such as javascript:, is dropped. */
export function cleanLink(v) {
  const s = line(v, 300);
  if (/^\/(?![/\\])/.test(s)) return s;
  try { const u = new URL(s); return u.protocol === "https:" && !u.username ? u.href : ""; } catch { return ""; }
}

/** `isTool` and `isTheme` say which ids exist. */
export function cleanSettings(raw, { isTool, isTheme }) {
  const s = raw && typeof raw === "object" ? raw : {};
  const ids = (v) => [...new Set(Array.isArray(v) ? v.filter((x) => typeof x === "string" && isTool(x)) : [])];
  const a = s.announcement || {}, m = s.maintenance || {}, text = line(a.text, 200), link = cleanLink(a.link);
  const popular = ids(s.popular).slice(0, MAX_POPULAR);
  return {
    off: ids(s.off).sort(),
    popular: popular.length ? popular : DEFAULTS.popular,
    announcement: { on: a.on === true && !!text, text, linkText: line(a.linkText, 40), link, tone: TONES.includes(a.tone) ? a.tone : "info" },
    maintenance: { on: m.on === true, text: line(m.text, 200) },
    theme: isTheme(s.theme) ? s.theme : DEFAULTS.theme,
    currency: CURRENCIES.includes(s.currency) ? s.currency : "auto",
  };
}

/** What changed, in plain sentences for the activity list. `nameOf` gives a tool's name. */
export function changes(before, after, nameOf, themeName = (x) => x) {
  const out = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const id of after.off) if (!before.off.includes(id)) out.push(`Turned off ${nameOf(id)}`);
  for (const id of before.off) if (!after.off.includes(id)) out.push(`Turned on ${nameOf(id)}`);
  if (!same(before.popular, after.popular)) out.push(`Changed the popular tools to ${after.popular.map(nameOf).join(", ")}`);
  const a = before.announcement, b = after.announcement;
  if (b.on && !a.on) out.push(`Showed the announcement “${b.text}”`);
  else if (!b.on && a.on) out.push("Hid the announcement");
  else if (!same(a, b)) out.push("Edited the announcement");
  const m = before.maintenance, n = after.maintenance;
  if (n.on !== m.on) out.push(n.on ? "Paused all tools for maintenance" : "Ended maintenance");
  else if (n.text !== m.text) out.push("Edited the maintenance message");
  if (before.theme !== after.theme) out.push(`Changed the starting theme to ${themeName(after.theme)}`);
  if (before.currency !== after.currency) out.push(after.currency === "auto" ? "Set the currency to follow each visitor's country" : `Changed the starting currency to ${after.currency}`);
  return out;
}
