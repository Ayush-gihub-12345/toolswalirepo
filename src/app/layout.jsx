import Script from "next/script";
import { FontProvider } from "@/customization/fonts/font-context";
import { headers } from "next/headers";
import {
  Noto_Sans, Noto_Sans_Devanagari, Noto_Sans_Bengali, Noto_Sans_Tamil, Noto_Sans_Telugu,
  Noto_Sans_Gujarati, Noto_Sans_Kannada, Noto_Sans_Malayalam, Noto_Sans_Gurmukhi,
  Noto_Sans_Arabic, Noto_Nastaliq_Urdu, Jost, Fraunces, Roboto,
  Mountains_of_Christmas, Yatra_One, Amiri, Fredoka, Creepster,
} from "next/font/google";
import "./globals.css";
import "@/customization/designs/cover-designs.css";
import "@/customization/visulals/visual-styles.css";
import "@/customization/kidsmode/kidsmode.css";
import "@/customization/three_d_theme/three-d.css";
import "@/customization/festivals/festival.css";

// One type family across every script the site ships a UI in.
//
// The site offers 21 interface languages, ten of them Indian, but it used to
// load only Inter and Sora with `subsets: ["latin"]`. A Hindi page therefore
// rendered its Devanagari in whatever the visitor's device happened to have
// (verified on production: /hi carries ~450 Devanagari characters and loads
// only Inter's Latin glyphs), so the product's headline promise looked
// different — and often worse — on every phone.
//
// Noto Sans is one design across Latin, Cyrillic, Devanagari and the other
// scripts below, so a reader in Tamil gets the same weight and rhythm as one
// in English. Every face is declared here but costs an English visitor
// nothing: each @font-face carries a unicode-range for its own script, and
// characters from that range. `preload` is off for all of them except the
// Latin face, so no script a visitor doesn't use is ever fetched early.
// (Options are written out per call because next/font only accepts values it
// can read statically; a shared spread object is a build error.)
//
// CJK (zh/ja/ko) deliberately stays on the system fonts: those are good on
// every platform and a web CJK face is several MB.
const noto = Noto_Sans({ display: "swap", preload: false, subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-noto" });
const deva = Noto_Sans_Devanagari({ display: "swap", preload: false, subsets: ["devanagari"], variable: "--font-deva" });
const beng = Noto_Sans_Bengali({ display: "swap", preload: false, subsets: ["bengali"], variable: "--font-beng" });
const taml = Noto_Sans_Tamil({ display: "swap", preload: false, subsets: ["tamil"], variable: "--font-taml" });
const telu = Noto_Sans_Telugu({ display: "swap", preload: false, subsets: ["telugu"], variable: "--font-telu" });
const gujr = Noto_Sans_Gujarati({ display: "swap", preload: false, subsets: ["gujarati"], variable: "--font-gujr" });
const knda = Noto_Sans_Kannada({ display: "swap", preload: false, subsets: ["kannada"], variable: "--font-knda" });
const mlym = Noto_Sans_Malayalam({ display: "swap", preload: false, subsets: ["malayalam"], variable: "--font-mlym" });
const guru = Noto_Sans_Gurmukhi({ display: "swap", preload: false, subsets: ["gurmukhi"], variable: "--font-guru" });
const arab = Noto_Sans_Arabic({ display: "swap", preload: false, subsets: ["arabic"], variable: "--font-arab" });
// Urdu is conventionally set in Nastaliq, not the Naskh-style Arabic face.
const urdu = Noto_Nastaliq_Urdu({ display: "swap", preload: false, subsets: ["arabic"], variable: "--font-urdu" });
// Headings and body text for Latin and Cyrillic. A variable font, so every weight is one file. Noto Sans stays in the
// stack behind it for the characters Jost does not have. Italic is loaded when first used (quotes, the home headline).
const jost = Jost({ display: "swap", subsets: ["latin", "latin-ext", "cyrillic"], style: ["normal", "italic"], variable: "--font-jost" });
// The logo tile only ("book / qubit"): one weight, Latin glyphs, so it costs a single small file.
const fraunces = Fraunces({ display: "swap", subsets: ["latin"], weight: "600", variable: "--font-fraunces" });
// The small "written by AI" and "from Open Library" notes (.source-note): one light weight, fetched when first shown.
const roboto = Roboto({ display: "swap", preload: false, subsets: ["latin"], weight: "300", variable: "--font-roboto" });
// Festival headings only (see festival.css). preload:false so they download only when a festival look is showing.
const xmas = Mountains_of_Christmas({ display: "swap", preload: false, subsets: ["latin"], weight: ["700"], variable: "--font-xmas" });
const yatra = Yatra_One({ display: "swap", preload: false, subsets: ["latin", "devanagari"], weight: "400", variable: "--font-yatra" });
const amiri = Amiri({ display: "swap", preload: false, subsets: ["latin", "arabic"], weight: ["700"], variable: "--font-amiri" });
const fredoka = Fredoka({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-fredoka" });
const creep = Creepster({ display: "swap", preload: false, subsets: ["latin"], weight: "400", variable: "--font-creep" });
const FONT_VARS = [xmas, yatra, amiri, fredoka, creep, roboto, fraunces, jost, noto, deva, beng, taml, telu, gujr, knda, mlym, guru, arab, urdu].map((f) => f.variable).join(" ");
import { getLang, RTL } from "@/lib/lang";
import { getTheme, getCustomThemeColors, SYSTEM_THEME_SCRIPT, THEMES } from "@/lib/theme";
import { paletteToCssVars } from "@/lib/customTheme";
import { ToastProvider } from "@/components/Toast";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import ThemeColorSync from "@/components/ThemeColorSync";
import FestivalSync from "@/customization/festivals/FestivalSync";
import ReadingProgress from "@/customization/widgets/ReadingProgress";
import Tilt3D from "@/customization/three_d_theme/Tilt3D";
import Book3D from "@/customization/three_d_theme/Book3D";
import World3D from "@/customization/three_d_theme/World3D";
import { isDevEnv } from "@/lib/env";
import SsoSync from "@/components/SsoSync";
import SavedSync from "@/components/SavedSync";
import NavPending from "@/components/NavPending";
import PageTranslator from "@/components/PageTranslator";
import AutoLanguage from "@/components/AutoLanguage";
import { LIVE, PREFETCH_RULES } from "@/lib/app-address";
import { ANALYTICS_TAG } from "@/lib/analytics-tag";
import { QT_ICONS, QT_OG_IMAGE, QT_ORIGIN } from "@/lib/qubit-seo";

// This deployment serves QubitTools only, so the defaults every page starts from are QubitTools' own. Pages set
// their own title, description, main address and sharing details (lib/qubit-seo).
export const metadata = {
  metadataBase: new URL(QT_ORIGIN),
  title: { default: "QubitTools: PDF, image, text and everyday tools online", template: "%s | QubitTools" },
  description: "Online tools for PDFs, images, text, maths and more. They run in your browser, so your files stay on your device.",
  applicationName: "QubitTools",
  openGraph: { siteName: "QubitTools", type: "website", images: [{ url: QT_OG_IMAGE, width: 1200, height: 630, alt: "QubitTools" }] },
  twitter: { card: "summary_large_image", images: [QT_OG_IMAGE] },
  robots: LIVE ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: false },
};

// The browser/app chrome (status bar, and the bottom bar of an installed app) takes the page's own background colour,
// like YouTube does, instead of a fixed brand colour. "Match device" follows the OS light/dark setting.
export async function generateViewport() {
  const id = await getTheme();
  const t = THEMES.find((x) => x.id === id);
  return {
    themeColor: id === "system"
      ? [{ media: "(prefers-color-scheme: light)", color: "#f7f3ea" }, { media: "(prefers-color-scheme: dark)", color: "#121110" }]
      : t ? t.bg : "#f7f3ea",
    viewportFit: "cover", // lets env(safe-area-inset-*) work on notched phones
  };
}

export default async function RootLayout({ children }) {
  // The dev deployment must not feed the production Google Analytics property:
  // its traffic is test traffic and would pollute the real numbers.
  const devEnv = isDevEnv();
  const [lang, theme] = await Promise.all([getLang(), getTheme(), headers()]); // headers(): render per request, as before
  // Each app shows its own mark in the browser tab: Prasang and Chapters on their own addresses, BookQubit everywhere else.
  // This deployment is QubitTools only, so its tab icon is always the QubitTools mark (see QT_ICONS for where from).
  const iconDir = QT_ICONS;
  // Only reads the customTheme cookie when it could possibly matter — every
  // other theme switch is a plain CSS-class-driven [data-theme="X"] block,
  // no extra cookie read needed.
  const customColors = theme === "custom" ? await getCustomThemeColors() : null;
  const customStyle = customColors ? paletteToCssVars(customColors) : undefined;

  return (
    <html
      lang={lang}
      dir={RTL.includes(lang) ? "rtl" : "ltr"}
      data-theme={theme === "system" ? "light" : theme}
      suppressHydrationWarning
      style={customStyle}
      translate="no"
      className={`${FONT_VARS} notranslate`}
    >
      <head>
        {LIVE && <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(PREFETCH_RULES) }} />}
        <script dangerouslySetInnerHTML={{ __html: SYSTEM_THEME_SCRIPT }} />
        <link rel="icon" href={`${iconDir}/favicon.ico`} sizes="48x48" />
        <link rel="icon" type="image/svg+xml" href={`${iconDir}/icon.svg`} />
        <link rel="icon" type="image/png" sizes="48x48" href={`${iconDir}/favicon-48.png`} />
        <link rel="icon" type="image/png" sizes="96x96" href={`${iconDir}/favicon-96.png`} />
        <link rel="icon" type="image/png" sizes="192x192" href={`${iconDir}/favicon-192.png`} />
        <link rel="icon" type="image/png" sizes="32x32" href={`${iconDir}/favicon-32.png`} />
        <link rel="icon" type="image/png" sizes="16x16" href={`${iconDir}/favicon-16.png`} />
        <link rel="apple-touch-icon" href={`${iconDir}/apple-touch-icon.png`} />
        {/* The site already ships its own translation/transliteration for
            every language (i18n.js dictionaries, Translated/TitleTransliterated
            components) — Chrome's own "Translate this page?" prompt only
            confuses things on top of that (it sees a `lang` attribute that
            doesn't match the mostly-English HTML Chrome parses before our
            client-side translation swaps text in). `notranslate` + `translate="no"`
            tells Chrome (and other browsers honoring the convention) to never
            offer its own translate UI here. */}
        <meta name="google" content="notranslate" />
        {/* No font <link> — next/font inlines @font-face and serves the files
            from this origin, so the googleapis/gstatic preconnects are gone
            too (they warmed connections we no longer make).
            Preconnect to the cover CDN instead: every card image comes from
            there, so paying that handshake early is a real win. */}
        {/* No crossOrigin: <img> requests are not CORS, and a CORS-mode preconnect opens a connection they cannot use.
            covers.openlibrary.org redirects to archive.org, so that one is warmed too. */}

      </head>
      <body className="flex min-h-screen flex-col antialiased">
        {!devEnv && (
          <>
        <Script id="gtag-init" strategy="afterInteractive">{ANALYTICS_TAG}</Script>
        <ServiceWorkerRegister />
        <ThemeColorSync />
        <FestivalSync />
          </>
        )}
        <ReadingProgress />
        <Tilt3D />
        <Book3D />
        <World3D />
        {/* The reader's chosen font, on every app (BookQubit, Chapters, Prasang, Kan't Think, comics, tools). */}
        <FontProvider initialLocale={lang}>
          <ToastProvider>{children}<SsoSync /><SavedSync /><NavPending />
          <PageTranslator />
          <AutoLanguage /></ToastProvider>
        </FontProvider>
      </body>
    </html>
  );
}
