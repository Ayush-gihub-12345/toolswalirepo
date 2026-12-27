// What a visitor chose on the welcome card, kept in the cookie qt_ok: yes, or no for only what is needed.
export const OK = "qt_ok", ASK = "qt-welcome", CHOSEN = "qt-consent";
const YEAR = 31536000;
export const readCookie = (name, all = document.cookie) => all.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) || "";
export const keepCookie = (name, value) => { document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`; };
