"use client";
// Type scale (the whole platform uses these steps only): text-xl panel title; text-sm section headings, item names,
// tabs and buttons; text-xs descriptions and values; text-base inside form fields (16px stops phones zooming in).

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "../../components/Icon";
import { setFestivalOn, useFestival } from "@/customization/festivals/FestivalSync";
import { FESTIVAL_OPTIONS } from "@/lib/festival-state";
import CustomThemeModal from "../../components/CustomThemeModal";
import { applyTheme } from "../../lib/theme-client";
import { t } from "../../lib/i18n";
import { useFont } from "@/customization/fonts";
import { fontSample } from "@/customization/fonts/font-samples";
import { countryOptions } from "@/customization/regions/countries";
import { countryLabels, languageOptions } from "@/lib/language-labels";
import { isLangAuto, setLangAuto, detectLanguage } from "@/lib/auto-language-client";
import SearchSelect from "./SearchSelect";
import {
  THEME3D_OPTIONS,
  VISUAL_OPTIONS,
  WIDGET_OPTIONS,
  useCustomize,
} from "@/customization/customize-prefs";
import { ART_MODES, EFFECTS, SEASONS, THEMES } from "@/customization/designs/cover-engine";

// i18n returns the key itself when a language has no such string.
const labelOr = (value, key, fallback) => (!value || value === key ? fallback : value);

// Outside-click and Escape handling for a button + panel pair.
function useDismiss(open, close, refs, returnFocusTo) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (refs.some((r) => r.current?.contains(e.target))) return;
      close();
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      close();
      returnFocusTo?.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

// Small on/off switch drawn inside a button (the button carries role="switch").
function Switch({ on }) {
  return (
    <span aria-hidden className={`flex h-6 w-11 shrink-0 items-center rounded-full border-2 p-[2px] transition-colors ${on ? "border-[var(--color-brand-600)] bg-[var(--color-brand-600)]" : "border-[var(--muted)] bg-[var(--surface)]"}`}>
      <span className={`grid h-4 w-4 place-items-center rounded-full shadow-sm transition-transform motion-reduce:transition-none ${on ? "translate-x-5 bg-white text-[var(--color-brand-700)] rtl:-translate-x-5" : "bg-[var(--muted)]"}`}>
        {on && <svg viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </span>
    </span>
  );
}

// Selected / idle look shared by every option tile in the drawer.
const tile = (on) =>
  `border-[1.5px] transition ${on ? "border-[var(--color-brand-500)] bg-brand-400/10" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)]"}`;

// How each visual style looks as a small sample, drawn with fixed colors so the choice is recognisable in any theme.
const VISUAL_SAMPLE = {
  default: { label: "Aa", className: "border border-[var(--line)] bg-[var(--surface-2)]" },
  minimal: { label: "Aa", className: "border border-[var(--line)] bg-[var(--surface)]" },
  clay: { label: "Clay", className: "text-[#3730a3]", style: { background: "linear-gradient(145deg,#e0e7ff,#c7d2fe)", boxShadow: "inset 2px 2px 4px rgba(255,255,255,.8), 0 3px 6px rgba(79,70,229,.2)" } },
  glass: { label: "Glass", className: "border border-white/60", style: { background: "linear-gradient(135deg,rgba(99,102,241,.25),rgba(14,165,233,.2))" } },
  brutal: { label: "Bold", className: "text-[#09090b]", style: { background: "#fde047", border: "1.5px solid #09090b", boxShadow: "2px 2px 0 #09090b" } },
  paper: { label: "Ed.", className: "font-serif text-[#443627]", style: { background: "#f5efe2", border: "1px dashed #b8a68e" } },
  neu: { label: "Soft", className: "bg-[var(--surface-2)]", style: { boxShadow: "-2px -2px 4px rgba(255,255,255,.65), 2px 2px 5px rgba(15,23,42,.15)" } },
};
const CUBE_GRADIENT = {
  orbit: "linear-gradient(135deg,#6366f1,#8b5cf6)",
  shelf: "linear-gradient(135deg,#d97706,#b45309)",
  holo: "linear-gradient(135deg,#06b6d4,#3b82f6)",
  iso: "linear-gradient(135deg,#10b981,#059669)",
};
const CUBE_ICON = { orbit: "globe", shelf: "layers", holo: "sparkles", iso: "grid" };

// Header preferences drawer: a full-height panel anchored to the right edge of the viewport. Slides in from the right.
// Closed via outside-click, Escape, the X button, or any link that navigates. Three tabs: General (country, language,
// font), Appearance (color theme, visual style, 3D theme) and Widget (page helpers, book covers); Kid Mode and 3D Mode
// are switches above the tabs.
// `appPath` is the app's page under /xx ("/prasang"), for an app whose own address shows its home at "/".
export default function PrefsMenu({ lang, theme, languages, themes, appPath = "" }) {
  const books = appPath !== "/qubittools"; // QubitTools has no books: no cover settings, no shelf or settings page
  const tr = t(lang);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefsTab, setPrefsTab] = useState("general");
  const [showCustomTheme, setShowCustomTheme] = useState(false);
  const [restored, setRestored] = useState(false);
  const router = useRouter();

  const prefsBtn = useRef(null);
  const panel = useRef(null);

  const {
    locale,
    language: activeFontLang,
    availableFonts,
    activeFont,
    activeFontId,
    setLocale,
    setFontForLocale,
    resetFonts,
  } = useFont();

  const {
    prefs: customPrefs,
    setWidget,
    setRegion,
    setCover,
    setKidMode,
    setMode3d,
    setTheme3d,
    setVisual,
    resetCustomize,
  } = useCustomize();

  // Keep FontProvider's locale aligned with the route's active lang.
  useEffect(() => {
    if (lang && lang !== locale) {
      setLocale(lang);
    }
  }, [lang, locale, setLocale]);

  // Close on outside click / Escape. The button itself stays "inside", so toggling works.
  useDismiss(prefsOpen, () => setPrefsOpen(false), [panel, prefsBtn], prefsBtn);

  // Lock page scroll while the drawer is open.
  useEffect(() => {
    if (!prefsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [prefsOpen]);

  // Theme is a cookie read on the server (no flash). Applied on the page at once,
  // saved for the server and for reloads.
  const [currentTheme, setCurrentTheme] = useState(theme);
  const setTheme = (id) => {
    const th = themes.find((x) => x.id === id) || { id };
    setCurrentTheme(id);
    applyTheme(th);
  };

  // Language is a URL segment (see middleware.js): same path with that segment swapped.
  const switchLang = (code) => {
    setLocale(code);
    const domain = /(^|\.)bookqubit\.com$/.test(location.hostname) ? ";domain=.bookqubit.com" : "";
    document.cookie = `lang=${code};path=/;max-age=31536000;samesite=lax${domain}`;
    // At "/" on an app's own address there is no language in the path, and "/xx" alone would leave the app.
    const { pathname, search } = window.location;
    const path = pathname === "/" ? `/${code}${appPath}` : pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${code}`);
    window.location.href = path + search;
  };

  // A language picked by hand is kept; until then it follows the browser and the country.
  const pickLanguage = (code) => {
    setLangAuto(false);
    if (code !== lang) switchLang(code);
  };

  // The home page picks its books for the country, on the server: ask it again after the country changes. While the
  // language is automatic it follows the country too.
  const changeRegion = (code) => {
    setRegion(code);
    const want = isLangAuto() ? detectLanguage(code) : lang;
    if (want !== lang && languages.some((l) => l.code === want)) switchLang(want);
    else router.refresh();
  };

  // Back to how the site first looks: default theme, the language's default font, country from the browser, default
  // widgets, visual style, Kid and 3D mode, and covers (including each book's own cover settings). The language stays.
  const restoreDefaults = () => {
    setTheme("bq");
    resetFonts();
    resetCustomize();
    setLangAuto(true);
    router.refresh();
    setRestored(true);
    setTimeout(() => setRestored(false), 3000);
  };

  const currentLang = languages.find((l) => l.code === lang) || languages[0];
  const kid = customPrefs.kidMode;
  const fest = useFestival();
  const on3d = customPrefs.mode3d;
  const paused = on3d || fest.showing; // Color Theme and Visual Style wait while 3D or a festival has its own look
  const themeName = currentTheme === "custom" ? tr("customThemeLabel") : themes.find((th) => th.id === currentTheme)?.name || "";
  const visualName = VISUAL_OPTIONS.find((v) => v.id === customPrefs.visual)?.name || "Default";
  const theme3dName = THEME3D_OPTIONS.find((o) => o.id === customPrefs.theme3d)?.name || "";

  // Country follows the browser until one is picked.
  const countries = useMemo(() => countryOptions(lang), [lang]);
  const countryList = useMemo(() => countryLabels(countries, lang), [countries, lang]);
  const languageList = useMemo(() => languageOptions(languages, lang), [languages, lang]);
  const selectClass =
    "w-full min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-base font-semibold focus-visible:border-[var(--color-brand-600)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)]/30";

  const fieldHead = (label, hint, icon) => (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-sm font-semibold">
        {icon && <span aria-hidden className="prefs-ico"><Icon name={icon} size={15} /></span>}
        {label}
      </span>
      {hint && <span className="text-muted text-xs">{hint}</span>}
    </div>
  );

  // One on/off setting: the whole row is the switch, with a name and one line saying what it does.
  const switchRow = (key, title, hint, on, onChange, icon) => (
    <button
      key={key}
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] p-3.5 text-start ${tile(on)}`}
    >
      <span className="flex min-w-0 items-start gap-3">
        {icon && <span aria-hidden className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--color-brand-700)]"><Icon name={icon} size={16} /></span>}
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{title}</span>
          {hint && <span className="text-muted mt-0.5 block text-xs leading-snug">{hint}</span>}
        </span>
      </span>
      <Switch on={on} />
    </button>
  );

  // ---- General -------------------------------------------------------------------------------------------------
  const generalPanel = (
    <div className="space-y-4">
      <SearchSelect
          icon="compass"
          label="Country"
          value={customPrefs.region}
          onChange={changeRegion}
          placeholder="Search countries"
          selectClass={selectClass}
          options={countryList}
        />

      <SearchSelect
          icon="globe"
          label="Language"
          value={lang}
          onChange={pickLanguage}
          placeholder="Search languages"
          selectClass={selectClass}
          options={languageList}
        />

      <label className="block space-y-1.5">
        {fieldHead(`Font (${activeFontLang.native})`, "Saved per language", "bookOpen")}
        <span className="relative block">
          <select
            value={activeFontId}
            onChange={(e) => setFontForLocale(e.target.value, lang)}
            className={`${selectClass} appearance-none pe-10`}
            style={{ fontFamily: `${activeFont.cssVar}, sans-serif` }}
          >
            {availableFonts.map((font) => (
              <option key={font.id} value={font.id} style={{ fontFamily: `${font.cssVar}, sans-serif` }}>{font.name}</option>
            ))}
          </select>
          <Icon name="chevronDown" size={18} className="text-muted pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2" />
        </span>
      </label>

    </div>
  );

  // ---- Appearance ----------------------------------------------------------------------------------------------
  const appearancePanel = (
    <div className="space-y-5">
      {/* Only the festival that is on now gets a switch. Every look is on the hidden Festival lab page. */}
      {fest.today && (
        <section>
          {switchRow(
            "festival",
            `${fest.today.name} look`,
            "Festive colours and decorations for the season. It turns off by itself 2 days after the day.",
            fest.showing,
            (v) => setFestivalOn(fest, v),
            FESTIVAL_OPTIONS.find((o) => o.id === fest.today.id)?.icon || "sparkles",
          )}
        </section>
      )}
      {paused && (
        <p className="rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
          {fest.showing
            ? "A festival look is on. It has its own colors, so Color Theme, Visual Style and 3D Mode are paused. Turn the festival look off above to use them."
            : "3D Mode is on. It has its own colors and look, so Color Theme and Visual Style are paused. Turn 3D off to use them again."}
        </p>
      )}
      <section className={`space-y-2 transition ${paused ? "pointer-events-none opacity-40" : ""}`} inert={paused} aria-disabled={paused}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Color Theme</h3>
          <span className="text-xs font-semibold text-[var(--color-brand-700)]">{paused ? "Paused" : themeName}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {themes.map((th) => {
            const on = th.id === currentTheme;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => setTheme(th.id)}
                aria-pressed={on}
                title={th.name}
                className={`flex flex-col items-center gap-1.5 rounded-2xl p-1.5 ${tile(on)}`}
              >
                {/* A small page in that theme: its paper, its colour down the spine, two lines of text. */}
                <span aria-hidden className="prefs-swatch" style={{ background: th.id === "system" ? th.swatch : th.bg, color: th.dark ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.32)" }}>
                  <i style={{ background: th.brand }} />
                  <b />
                  <b />
                  {on && <span className="prefs-check"><Icon name="check" size={11} strokeWidth={3} /></span>}
                </span>
                <span className="w-full text-center text-sm font-semibold leading-tight [overflow-wrap:anywhere]">{th.name}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setPrefsOpen(false);
              setShowCustomTheme(true);
            }}
            aria-pressed={currentTheme === "custom"}
            className={`flex flex-col items-center gap-1.5 rounded-2xl p-1.5 ${tile(currentTheme === "custom")}`}
          >
            <span aria-hidden className="prefs-swatch !items-center !border-dashed !ps-0 !pe-0 text-[var(--color-brand-700)]">
              <Icon name="palette" size={17} />
            </span>
            <span className="w-full text-center text-sm font-semibold leading-tight [overflow-wrap:anywhere]">{tr("customThemeLabel")}</span>
          </button>
        </div>
      </section>

      <section className={`space-y-2 transition ${paused ? "pointer-events-none opacity-40" : ""}`} inert={paused} aria-disabled={paused}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Visual Style</h3>
          <span className="text-xs font-semibold text-[var(--color-brand-700)]">{on3d ? "Paused" : visualName}</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {VISUAL_OPTIONS.map((v) => {
            const on = v.id === customPrefs.visual;
            const sample = VISUAL_SAMPLE[v.id];
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVisual(v.id)}
                aria-pressed={on}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-1.5 py-2 ${tile(on)}`}
              >
                <span className={`flex h-[26px] w-full items-center justify-center rounded-[7px] text-xs font-bold ${sample.className}`} style={sample.style}>
                  {sample.label}
                </span>
                <span className="text-center text-sm font-semibold leading-tight">{v.name}</span>
              </button>
            );
          })}
        </div>
        <p className="text-muted text-xs">Default is the site as it looks now. The other styles keep your color theme.</p>
      </section>

      <section className={`space-y-2 transition ${fest.showing ? "pointer-events-none opacity-40" : ""}`} inert={fest.showing} aria-disabled={fest.showing}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">3D Mode Theme</h3>
          <span className={`text-xs ${on3d ? "font-semibold text-[var(--color-brand-700)]" : "text-muted"}`}>{on3d ? theme3dName : "Off (tap to enable)"}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {THEME3D_OPTIONS.map((o) => {
            const on = on3d && o.id === customPrefs.theme3d;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => setTheme3d(o.id)}
                aria-pressed={on}
                className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left ${tile(on)}`}
              >
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white" style={{ background: CUBE_GRADIENT[o.id] }}>
                  <Icon name={CUBE_ICON[o.id]} size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-tight">{o.name}</span>
                  <span className="text-muted block text-xs">{o.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-muted text-xs">Each 3D theme brings its own colors, surfaces and lighting. Color Theme and Visual Style come back when 3D Mode is off.</p>
      </section>
    </div>
  );

  // ---- Widget --------------------------------------------------------------------------------------------------
  const cssCover = customPrefs.cover.source === "css";
  const row = (key, title, hint, on, onChange) => switchRow(key, title, hint, on, onChange);
  const widgetPanel = (
    <div className="space-y-3">
      <section className="space-y-2 pb-2" aria-labelledby="prefs-modes">
        <h3 id="prefs-modes" className="text-sm font-semibold">Modes</h3>
        {switchRow("kid", "Kid Mode", books ? "Larger text and buttons, rounder shapes and a warm colour. Books stay the same." : "Larger text and buttons, rounder shapes and a warm colour.", kid, (v) => setKidMode(v), "sparkles")}
        {switchRow("3d", "3D Mode", books ? "Covers and cards with depth and lighting. Uses its own colours." : "Cards with depth and lighting. Uses its own colours.", on3d, (v) => { if (!fest.showing) setMode3d(v); }, "layers")}
      </section>
      <h3 className="pt-1 text-sm font-semibold">Page helpers</h3>
      {WIDGET_OPTIONS.map((w) => row(w.id, w.name, w.hint, customPrefs.widgets[w.id], (on) => setWidget(w.id, on)))}
      {/* Book covers exist only on the book sites; QubitTools has none, so their switch and preview would do nothing. */}
      {books && (<>
      {row("css-cover", "CSS Book Covers", "Draw covers as lightweight CSS art instead of the cover image. Off shows the real cover images.", cssCover, (on) => setCover({ source: on ? "css" : "original" }))}

      {cssCover && (
        <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--line)] p-3">
          {[
            ["effect", "Effect", EFFECTS],
            ["theme", "Theme", THEMES],
            ["art", "Art", ART_MODES],
            ["season", "Season", SEASONS],
          ].map(([key, label, options]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold">{label}</span>
              <select
                value={customPrefs.cover[key]}
                onChange={(e) => setCover({ [key]: e.target.value })}
                className="input !min-h-10 !w-auto min-w-0 max-w-[60%] !py-1.5 text-sm"
              >
                {Object.entries(options).map(([value, name]) => (
                  <option key={value} value={value}>{name}</option>
                ))}
              </select>
            </label>
          ))}
          <p className="text-muted text-xs">To change one book only, use Cover on its page.</p>
        </div>
      )}

      {/* Live preview of the two switches above */}
      <div className="space-y-2.5 rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface-2)]/60 p-3">
        <span className="text-muted text-sm font-semibold">Preview</span>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              aria-hidden
              className={`flex h-[60px] w-11 flex-col justify-between p-1.5 text-[9px] font-bold transition ${
                cssCover
                  ? "rounded-[3px_6px_6px_3px] border-l-2 border-white/35 text-white [transform:perspective(220px)_rotateY(-18deg)]"
                  : "rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
              }`}
              style={cssCover ? { background: "linear-gradient(135deg,var(--color-brand-500),#312e81)", boxShadow: "-4px 0 0 #1e1b4b, 4px 5px 10px rgba(15,23,42,.28)" } : undefined}
            >
              <span>BQ</span>
              <span className="text-[7.5px] opacity-85">VOL. I</span>
            </div>
            <div>
              <div className="text-xs font-semibold">{cssCover ? "CSS 3D Cover Active" : "Standard Image Cover"}</div>
              <div className="text-muted mt-0.5 text-xs">{cssCover ? "Fast vector spine & shadow" : "Default rectangular thumbnail"}</div>
            </div>
          </div>
          <span
            aria-hidden
            title="Back to top"
            className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[var(--color-brand-500)] text-[var(--on-brand)] shadow-md transition ${customPrefs.widgets.backToTop ? "" : "scale-90 opacity-25 shadow-none"}`}
          >
            <Icon name="chevronDown" size={16} className="rotate-180" strokeWidth={2.5} />
          </span>
        </div>
      </div>
      </>)}
    </div>
  );

  const tabs = [
    ["general", "Language", "globe"],
    ["appearance", "Appearance", "palette"],
    ["widget", "Extras", "grid"],
  ];

  return (
    <>
      <style jsx global>{`
        @keyframes bq-drawer-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        @keyframes bq-backdrop-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .bq-drawer {
          animation: bq-drawer-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .bq-drawer-backdrop {
          animation: bq-backdrop-in 200ms ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .bq-drawer,
          .bq-drawer-backdrop {
            animation: none;
          }
        }
      `}</style>

      {/* Trigger button — sits in the header where it used to be */}
      <div className="relative shrink-0">
        <button
          ref={prefsBtn}
          type="button"
          onClick={() => setPrefsOpen((o) => !o)}
          aria-expanded={prefsOpen}
          aria-haspopup="dialog"
          aria-label={tr("navPreferences")}
          title={tr("navPreferences")}
          className="btn-icon hdr-round !w-auto gap-1.5 px-3 max-sm:gap-1 max-sm:px-2"
        >
          <Icon name="globe" size={18} />
          <span className="text-xs font-bold uppercase">
            {currentLang.code}
          </span>
          <span
            aria-hidden
            className="ml-0.5 h-3.5 w-3.5 rounded-full border border-[var(--line-strong)] max-sm:hidden"
            style={{ background: "var(--color-brand-500)" }}
          />
        </button>
      </div>

      {/* Full-screen right drawer + backdrop */}
      {/* On <body>: a header that blurs or slides would otherwise trap this fixed panel inside itself. */}
      {prefsOpen && createPortal(
        <>
          <div
            className="bq-drawer-backdrop fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => setPrefsOpen(false)}
          />
          <aside
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={tr("navPreferences")}
            className="bq-drawer sheet-phone fixed z-[70] flex flex-col bg-[var(--surface)] shadow-2xl outline-none max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[86dvh] max-sm:rounded-t-[1.6rem] sm:right-0 sm:top-0 sm:h-[100dvh] sm:w-[420px] sm:rounded-l-2xl sm:border-l sm:border-[var(--line)] lg:w-[40vw] lg:min-w-[420px]"
          >
            <span aria-hidden className="sheet-handle sm:hidden" />
            {/* Header */}
            <div className="px-[18px] pb-3 pt-1 sm:pt-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold leading-tight tracking-tight">{tr("navPreferences")}</h2>
                  {kid && (
                    <span className="inline-flex items-center rounded-full border border-[var(--color-brand-500)]/40 bg-brand-400/15 px-2 py-0.5 text-xs font-bold text-[var(--color-brand-700)]">
                      Kid Mode
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPrefsOpen(false)}
                  aria-label="Close"
                  className="btn-icon !h-10 !min-h-0 !w-10 shrink-0 !rounded-full bg-[var(--surface-2)]"
                >
                  <Icon name="x" size={16} strokeWidth={2.4} />
                </button>
              </div>
              {/* The page as it looks right now: theme, font and language change it as they are picked. */}
              <div dir={activeFontLang.dir} lang={lang} className="prefs-page mt-2.5" style={{ fontFamily: `${activeFont.cssVar}, sans-serif` }}>
                <span aria-hidden className="prefs-aa">Aa</span>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug">“{fontSample(lang)}”</p>
                  <p className="mt-1.5 flex flex-wrap gap-1">
                    {[on3d ? theme3dName : themeName, currentLang.name, activeFont.name].filter(Boolean).map((v, i) => <span key={i} className="prefs-chip">{v}</span>)}
                  </p>
                </div>
              </div>
            </div>

            {/* Tab strip */}
            <div className="border-b border-[var(--line)] px-[18px] pb-3">
              <div role="tablist" aria-label="Preference groups" className="grid grid-cols-3 gap-1 rounded-full bg-[var(--surface-2)] p-1"
                onKeyDown={(e) => {
                  const i = tabs.findIndex(([id]) => id === prefsTab);
                  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                  if (!step) return;
                  e.preventDefault();
                  const next = tabs[(i + step * (document.dir === "rtl" ? -1 : 1) + tabs.length) % tabs.length][0];
                  setPrefsTab(next);
                  e.currentTarget.querySelector(`#prefs-tab-${next}`)?.focus();
                }}>
                {tabs.map(([id, text, icon]) => (
                  <button
                    key={id}
                    id={`prefs-tab-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={prefsTab === id}
                    aria-controls="prefs-panel"
                    tabIndex={prefsTab === id ? 0 : -1}
                    onClick={() => setPrefsTab(id)}
                    className={`flex h-10 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${
                      prefsTab === id ? "bg-[var(--color-brand-600)] text-[var(--on-brand)] shadow-[0_6px_14px_-8px_var(--color-brand-600)]" : "text-[var(--fg)]/75 hover:text-[var(--fg)]"
                    }`}
                  >
                    <Icon name={icon} size={14} />
                    <span className="truncate">{text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div id="prefs-panel" role="tabpanel" aria-labelledby={`prefs-tab-${prefsTab}`} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[18px] py-3.5">
              {prefsTab === "general" ? generalPanel : prefsTab === "appearance" ? appearancePanel : widgetPanel}
            </div>

            {/* Footer */}
            <div className="border-t border-[var(--line)] px-[18px] pb-[calc(.85rem+env(safe-area-inset-bottom))] pt-2.5">
              <div className={`grid gap-2 ${books ? "grid-cols-2" : "grid-cols-1"}`}>
                <button type="button" onClick={restoreDefaults} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--line-strong)] px-2 text-center text-sm font-semibold leading-tight text-[var(--fg)] transition hover:bg-[var(--surface-2)]">
                  <Icon name="refresh" size={15} className="shrink-0" />
                  Restore defaults
                </button>
                {/* The shelf and settings page is BookQubit's; QubitTools has no such page. */}
                {books && <Link
                  href={`/${lang}/settings`}
                  onClick={() => setPrefsOpen(false)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--fg)] px-2 text-center text-sm font-semibold leading-tight text-[var(--bg)] transition hover:opacity-90"
                >
                  {labelOr(tr("navSettings"), "navSettings", "All settings")}
                  <Icon name="arrowRight" size={16} className="shrink-0" />
                </Link>}
              </div>
              <p role="status" aria-live="polite" className="text-muted text-center text-xs [&:not(:empty)]:mt-1.5">
                {restored ? `Defaults restored: theme, font, country, widgets${books ? ", style and covers" : " and style"}.` : ""}
              </p>
            </div>
          </aside>
        </>,
        document.body
      )}

      {showCustomTheme && createPortal(<CustomThemeModal onClose={() => setShowCustomTheme(false)} />, document.body)}
    </>
  );
}
