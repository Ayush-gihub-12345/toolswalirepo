// The reader's language while they have not picked one: their browser's, and failing that their country's. A country
// picked by hand brings its language with it. A language picked by hand is kept (cookie lang_auto=0).
import { LANGUAGES } from "./languages";

const BY_COUNTRY = { hi: "IN", bn: "BD", ur: "PK", ja: "JP", ko: "KR", fa: "IR AF", tr: "TR", it: "IT SM", fr: "FR MC SN CI", de: "DE AT LI", ru: "RU BY KZ KG", zh: "CN TW HK", pt: "PT BR AO MZ", es: "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY", ar: "SA AE EG IQ JO KW LB LY MA OM QA SD SY TN YE DZ BH PS" };

export const countryLanguage = (code) => Object.keys(BY_COUNTRY).find((l) => BY_COUNTRY[l].split(" ").includes(code)) || "en";

export function autoLanguage({ languages = [], region, picked = false }) {
  if (!picked) {
    const known = languages.map((tag) => String(tag).split("-")[0].toLowerCase()).find((c) => LANGUAGES.some((l) => l.code === c));
    if (known) return known;
  }
  return countryLanguage(region);
}

const HOME = /^\/(en(\/(chapters|prasang|comics|anime|playables|qubittools|academy|think))?\/?)?$/;
export const isHome = (pathname) => HOME.test(pathname);

/** The same home page in `lang`; "/" (an app's own address) stays and is read in the new cookie's language. */
export const autoHome = (pathname, lang) => (pathname === "/" ? "/" : pathname.replace(/^\/en(?=\/|$)/, `/${lang}`));
