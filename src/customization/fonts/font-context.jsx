"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getDefaultFontForLocale,
  getLanguageConfig,
  LANGUAGE_FONT_CATALOG,
  STORAGE_KEY,
} from "./font-constants";

const FontContext = createContext(null);

function buildInitialFontMap() {
  const map = {};
  for (const lang of LANGUAGE_FONT_CATALOG) {
    map[lang.code] = lang.fonts[0].id;
  }
  return map;
}

function applyFontsToHtml(locale, fontByLocale) {
  if (typeof document === "undefined") return;
  const langCfg = getLanguageConfig(locale);
  const selectedId = fontByLocale[locale] || langCfg.fonts[0].id;
  const fontObj =
    langCfg.fonts.find((f) => f.id === selectedId) || langCfg.fonts[0];

  const root = document.documentElement;
  root.lang = langCfg.code;
  root.dir = langCfg.dir;
  root.dataset.fontLocale = langCfg.code;
  root.dataset.fontId = fontObj.id;

  // CRITICAL: Do not append ", sans-serif" here. Just pass the variable.
  root.style.setProperty("--font-active-family", fontObj.cssVar);
}

export function FontProvider({ children, initialLocale = "en" }) {
  const safeStartLocale = getLanguageConfig(initialLocale).code;

  const [state, setState] = useState(() => ({
    locale: safeStartLocale,
    fontByLocale: buildInitialFontMap(),
  }));

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        applyFontsToHtml(state.locale, state.fontByLocale);
        return;
      }
      const parsed = JSON.parse(raw);
      // The language comes from the address (see middleware.js), never from storage. A saved locale of "zh" from an
      // earlier automatic switch would otherwise set <html lang> and open the page in Chinese on every visit.
      const locale = safeStartLocale;
      const fontByLocale = {
        ...buildInitialFontMap(),
        ...(parsed.fontByLocale && typeof parsed.fontByLocale === "object"
          ? parsed.fontByLocale
          : {}),
      };
      const next = { locale, fontByLocale };
      setState(next);
      applyFontsToHtml(next.locale, next.fontByLocale);
    } catch {
      applyFontsToHtml(state.locale, state.fontByLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistAndApply = useCallback((next) => {
    applyFontsToHtml(next.locale, next.fontByLocale);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(`${STORAGE_KEY}-change`));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = useCallback(
    (nextLocale) => {
      const validCode = getLanguageConfig(nextLocale).code;
      setState((prev) => {
        const next = { ...prev, locale: validCode };
        persistAndApply(next);
        return next;
      });
    },
    [persistAndApply],
  );

  const setFontForLocale = useCallback(
    (fontId, targetLocale) => {
      setState((prev) => {
        const loc = targetLocale
          ? getLanguageConfig(targetLocale).code
          : prev.locale;
        const cfg = getLanguageConfig(loc);
        const validFont = cfg.fonts.some((f) => f.id === fontId)
          ? fontId
          : cfg.fonts[0].id;
        const next = {
          ...prev,
          fontByLocale: { ...prev.fontByLocale, [loc]: validFont },
        };
        persistAndApply(next);
        return next;
      });
    },
    [persistAndApply],
  );

  const resetFonts = useCallback(() => {
    const next = {
      locale: safeStartLocale,
      fontByLocale: buildInitialFontMap(),
    };
    setState(next);
    persistAndApply(next);
  }, [safeStartLocale, persistAndApply]);

  const value = useMemo(() => {
    const currentLang = getLanguageConfig(state.locale);
    const availableFonts = currentLang.fonts;
    const activeFontId =
      state.fontByLocale[currentLang.code] ||
      getDefaultFontForLocale(currentLang.code).id;
    const activeFont =
      availableFonts.find((f) => f.id === activeFontId) || availableFonts[0];

    return {
      locale: currentLang.code,
      language: currentLang,
      languages: LANGUAGE_FONT_CATALOG,
      dir: currentLang.dir,
      isRtl: currentLang.dir === "rtl",
      availableFonts,
      activeFont,
      activeFontId: activeFont.id,
      setLocale,
      setFontForLocale,
      resetFonts,
    };
  }, [state, setLocale, setFontForLocale, resetFonts]);

  return <FontContext.Provider value={value}>{children}</FontContext.Provider>;
}

export function useFont() {
  const ctx = useContext(FontContext);
  if (!ctx) {
    throw new Error("useFont must be used within a FontProvider");
  }
  return ctx;
}
