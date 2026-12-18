// Labels for the Language and Country dropdowns.
//   Language: the language in its own script, then its name in the page language, e.g. English page: "हिंदी (Hindi)",
//             Hindi page: "English (अंग्रेज़ी)". The page language itself is shown once, in its own script.
//   Country:  the name in the page language, then the English name, e.g. Hindi page: "भारत (India)". An English page shows the English name once.
// Names come from the browser (Intl.DisplayNames), so there is no list to maintain. Search matches the code, the own-script name,
// the page-language name and the English name.

const plain = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const displayNames = (lang, type) => {
  try { return new Intl.DisplayNames([lang, "en"], { type }); } catch { return null; }
};
const nameOf = (dn, code) => {
  try { const n = dn && dn.of(code); return n && n !== code ? n : ""; } catch { return ""; }
};

export function languageOptions(languages, uiLang) {
  const inUi = displayNames(uiLang, "language");
  const inEn = displayNames("en", "language");
  return languages.map((l) => {
    const ui = nameOf(inUi, l.code);
    const en = nameOf(inEn, l.code);
    const same = l.code === uiLang || !ui || plain(ui) === plain(l.name);
    return { value: l.code, label: same ? l.name : `${l.name} (${ui})`, keywords: [l.code, ui, en].filter(Boolean).join(" "), lang: l.code };
  });
}

/** countries: [{ code, name }] already named in the page language. */
export function countryLabels(countries, uiLang) {
  if (uiLang === "en") return countries.map((c) => ({ value: c.code, label: c.name, keywords: c.code }));
  const inEn = displayNames("en", "region");
  return countries.map((c) => {
    const en = nameOf(inEn, c.code);
    const same = !en || plain(en) === plain(c.name);
    return { value: c.code, label: same ? c.name : `${c.name} (${en})`, keywords: [c.code, en].filter(Boolean).join(" ") };
  });
}
