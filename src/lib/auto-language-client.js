"use client";
// Where the "language not picked by hand" state lives (a cookie, so every app address shares it) and how to read it.
import { autoLanguage } from "./auto-language";
import { detectRegion } from "@/customization/regions/detect";

const domain = () => (/(^|\.)bookqubit\.com$/.test(location.hostname) ? ";domain=.bookqubit.com" : "");

export const isLangAuto = () => typeof document === "undefined" || !/(?:^|; )lang_auto=0(;|$)/.test(document.cookie);
export const setLangAuto = (auto) => { document.cookie = `lang_auto=${auto ? 1 : 0};path=/;max-age=31536000;samesite=lax${domain()}`; };
export const setLangCookie = (code) => { document.cookie = `lang=${code};path=/;max-age=31536000;samesite=lax${domain()}`; };

/** The language automatic choice gives now. `region` is a country the reader picked by hand, if they did. */
export const detectLanguage = (region) => autoLanguage({
  languages: navigator.languages?.length ? navigator.languages : [navigator.language],
  region: region || detectRegion(),
  picked: !!region,
});
