// Search and sharing details for QubitTools: the live address, page titles, category intros, each tool's steps and
// questions, and the structured data (schema.org JSON-LD) that tells search engines what a page is.
// Everything here is also shown on the page, so search engines and readers see the same thing.
import { QUBIT_TOOLS, TOOL_CATEGORIES, toolById } from "@/lib/qubit-tools";
import { DOC_SEO } from "./tools-docs";
import { CALC_SEO } from "./tools-calc";
import { WEB_SEO } from "./tools-web";
import { LIFE_SEO } from "./tools-life";
import { DATA_SEO } from "./tools-data";
import { STATS_SEO } from "./tools-stats";
import { PROB_SEO } from "./tools-prob";
import { DIST_SEO } from "./tools-dist";
import { CSV_SEO } from "./tools-csv";

export const QT_ORIGIN = "https://qubittools.bookqubit.com";
export const QT_NAME = "QubitTools";
// qubittools.bookqubit.com reaches this Worker through BookQubit's Worker, whose own files answer /icons/... first.
// So this app's pictures (favicons, the sharing image) load from this Worker's own address, as next.config.mjs does
// for the built scripts. Locally they are served from this app as usual.
const WORKER = process.env.NEXT_PUBLIC_APP_ENV === "dev" ? "https://qubittools-dev.toolsqubit.workers.dev" : "https://qubittools-prod.toolsqubit.workers.dev";
export const QT_ASSETS = process.env.NODE_ENV === "production" ? WORKER : "";
export const QT_ICONS = `${QT_ASSETS}/icons/qubittools`;
export const QT_OG_IMAGE = `${QT_ASSETS || QT_ORIGIN}/icons/qubittools/og.png`;
// When the tools or this copy last changed: the sitemap's lastmod. Move it forward when either changes.
export const CONTENT_UPDATED = "2026-12-19";

const TOOL_SEO = { ...DOC_SEO, ...CALC_SEO, ...WEB_SEO, ...LIFE_SEO, ...DATA_SEO, ...STATS_SEO, ...PROB_SEO, ...DIST_SEO, ...CSV_SEO };

// Every page's main address is the English one: the other language copies show the same English text.
export const qtUrl = (path = "") => (path ? `${QT_ORIGIN}/en/qubittools${path}` : `${QT_ORIGIN}/`);

// Category pages: a title people search for and a short intro shown under the heading.
export const CAT_SEO = {
  pdf: { title: "PDF tools: merge, split, compress and convert PDFs online", intro: "Join PDFs, pull out pages, shrink files to email, add page numbers or a watermark, and turn pages into pictures and back. Every PDF tool works inside your browser, so your documents stay on your device." },
  image: { title: "Image tools: compress, resize and convert JPG, PNG and WebP", intro: "Make pictures smaller without changing how they look, set exact sizes, switch formats, turn or mirror photos, make photo collages and create favicons, all in your browser." },
  text: { title: "Text tools: word counter, case converter and line sorter", intro: "Count words and characters, change text to UPPER, Title or camelCase, and sort or clean up lists." },
  markdown: { title: "Markdown tools: editor, Markdown to HTML and PDF", intro: "Write Markdown with a live preview, turn it into clean HTML or a PDF, or turn a web page back into Markdown." },
  video: { title: "Video tools: screenshots, crop and resize, and video collage", intro: "Save frames from a video as pictures, crop and resize a clip for Shorts or Reels, and play several clips in one frame, all in your browser." },
  csv: { title: "CSV tools: viewer, editor, validator and CSV converters", intro: "Open, search and edit CSV files, check them for broken rows, remove duplicates and blank rows, filter by value, and convert to and from JSON, XML, YAML and SQL." },
  statistics: { title: "Statistics tools: probability, distributions, charts, odds and tests", intro: "Work out probabilities and odds, flip coins and roll dice, find chances on the normal, binomial, Poisson and other distributions, draw histograms, box plots and pie charts, build frequency tables, test with chi-square, ANOVA and confidence intervals, and explore famous paradoxes with live simulations." },
  data: { title: "Data tools: JSON, XML, YAML, TOML and CSV converters", intro: "Convert between JSON and XML, YAML, TOML, CSV and query strings, decode JWT tokens, make hashes, test regular expressions and compare two texts." },
  excel: { title: "Excel tools: view, convert, merge and split spreadsheets", intro: "Open XLSX, ODS and CSV files without Excel, convert to and from CSV and JSON, and merge or split workbooks." },
  word: { title: "Word tools: open, convert and create DOCX files", intro: "Read Word files without Word, turn them into text, HTML or Markdown, make a new .docx and count what's in it." },
  calculators: { title: "Online calculators: percentage, EMI, BMI, age and more", intro: "Everyday maths in one place: percentages, loan EMIs, discounts, tips, interest, age, BMI and a full scientific calculator." },
  conversion: { title: "Converters: units, number bases, colours, time zones and cooking", intro: "Convert units, number bases and Roman numerals, write numbers in words, switch colour formats and fuel economy, and plan across time zones." },
  biology: { title: "Biology tools: DNA sequences and Punnett squares", intro: "Work with DNA and RNA sequences and cross parents in a Punnett square to see genotype and phenotype ratios." },
  chemistry: { title: "Chemistry tools: molar mass, pH and equation balancer", intro: "Find the molar mass of any formula, move between pH, pOH and concentrations, and balance chemical equations." },
  numerology: { title: "Numerology calculators: life path, name number, Mulank and Bhagyank", intro: "Work out your life path, expression and soul urge numbers, the number of any name, and your Mulank and Bhagyank." },
  astrology: { title: "Astrology tools: zodiac sign, moon sign, moon phase and compatibility", intro: "Find your sun sign and Chinese zodiac animal, your Vedic moon sign and nakshatra, the moon phase and tithi for any date, and how two signs match." },
  tarot: { title: "Tarot online: card readings, card of the day and all 78 meanings", intro: "Draw a spread for your question, turn over today's card, or look up the upright and reversed meaning of any of the 78 cards." },
  palmistry: { title: "Palmistry: palm reader and guide to the lines of the hand", intro: "Answer a few questions about your palm for a reading, or learn what each line and mount traditionally means." },
  calendars: { title: "Calendars: Hijri, Vedic panchang, Hindu calendar and date converters", intro: "Today's Hijri date, the panchang for any place, a Hindu calendar with festivals, conversions between calendars and a date calculator." },
  islamic: { title: "Islamic tools: prayer times, Ramadan timetable, Qibla and zakat", intro: "Prayer times for any place and method, a printable Ramadan timetable, the Qibla direction, a zakat calculator and a tasbih counter." },
  love: { title: "Love tools: love calculator, FLAMES and days together", intro: "A love percentage and FLAMES result for two names, just for fun, and a counter for the days since you got together." },
  pets: { title: "Pet calculators: dog and cat age, and feeding amounts", intro: "Turn your dog's or cat's age into human years and work out how much food they need each day." },
  automation: { title: "Automation tools: cron expression builder and mail merge", intro: "Read and build cron schedules in plain English, and fill a template from a table to make one message per row." },
  utility: { title: "Utilities: JSON formatter, Base64, QR codes and passwords", intro: "Format and check JSON, encode and decode Base64 and URLs, make QR codes and create strong passwords on your device." },
  share: { title: "Share tools: send files between devices and short links", intro: "Send files straight from one device to another with a 6-digit code, and make short links without an account." },
  network: { title: "Network tools: speed test, IP, DNS, ping and subnet calculator", intro: "Test your connection, see your IP, look up DNS records, and work with subnets, CIDR blocks, ports and HTTP status codes." },
  audio: { title: "Audio tools: trim, join, tone generator, metronome and tuner", intro: "Cut and join audio files, play test tones, keep time with a metronome, find a song's BPM and tune your instrument." },
  sleep: { title: "Sleep sounds: rain, ocean, white noise and binaural beats", intro: "Mix rain, waves and noise with a sleep timer, play binaural beats or a gentle music box, and follow a calm breathing guide." },
  music: { title: "Music tools: virtual piano, guitar, synth and drum machine", intro: "Play a piano, guitar, synthesizer or theremin on screen, make a beat, hear chord progressions and find any scale." },
  css: { title: "CSS tools: gradient, box shadow, clamp() and flexbox generators", intro: "Make gradients, shadows and rounded corners, fluid font sizes with clamp(), convert CSS units, minify CSS and try flexbox live." },
  code: { title: "Run code online: JavaScript, Lua, SQL and more", intro: "Write and run code in several languages right in your browser, with nothing to install." },
};

export const categoryById = (id) => TOOL_CATEGORIES.find((c) => c.id === id) || null;

// The tab and search-result title. Google shows about 60 characters, so a long title goes without the site name.
export const pageTitle = (title) => (title.length + 13 <= 65 ? `${title} | ${QT_NAME}` : title);

// A tool's title, three steps and questions. A tool without its own copy still gets a sensible title and steps.
export function toolSeo(t) {
  const own = TOOL_SEO[t.id];
  if (own) return own;
  return {
    title: `${t.name} online`,
    steps: [`Open ${t.name}.`, "Add your file or type what you need.", "Copy or download the result."],
    faq: [],
  };
}

const crumb = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

const KIND = { calculators: "UtilitiesApplication", conversion: "UtilitiesApplication", music: "MultimediaApplication", audio: "MultimediaApplication", sleep: "MultimediaApplication", network: "UtilitiesApplication", code: "DeveloperApplication", css: "DeveloperApplication", utility: "DeveloperApplication", automation: "DeveloperApplication", data: "DeveloperApplication", statistics: "UtilitiesApplication", csv: "DeveloperApplication", video: "MultimediaApplication" };

// Structured data for one tool page: what the tool is, the steps, the questions shown on the page and where it sits.
export function toolJsonLd(t, faq) {
  const cat = categoryById(t.cat);
  const seo = toolSeo(t);
  const url = qtUrl(`/${t.id}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: t.name,
        url,
        description: t.about,
        applicationCategory: KIND[t.cat] || "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires a current web browser",
        isPartOf: { "@type": "WebSite", name: QT_NAME, url: QT_ORIGIN },
      },
      {
        "@type": "HowTo",
        name: `How to use ${t.name}`,
        step: seo.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      faq.length > 0 && {
        "@type": "FAQPage",
        mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      crumb([["All tools", qtUrl()], [cat?.label || "Tools", qtUrl(`/${t.cat}`)], [t.name, url]]),
    ].filter(Boolean),
  };
}

// Structured data for a category page: a list of its tools and where it sits.
export function categoryJsonLd(cat, tools) {
  const seo = CAT_SEO[cat.id];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: seo?.title || cat.label,
        url: qtUrl(`/${cat.id}`),
        description: seo?.intro || cat.about,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: tools.length,
          itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: qtUrl(`/${t.id}`) })),
        },
      },
      crumb([["All tools", qtUrl()], [cat.label, qtUrl(`/${cat.id}`)]]),
    ],
  };
}

// Structured data for the home page: the site, who runs it, and the search box.
export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: QT_NAME,
        url: QT_ORIGIN,
        description: `${QUBIT_TOOLS.length} online tools for PDFs, images, text, maths and more that work in your browser.`,
        publisher: { "@type": "Organization", name: "BookQubit", url: "https://www.bookqubit.com" },
      },
      {
        "@type": "ItemList",
        name: "Tool categories",
        itemListElement: TOOL_CATEGORIES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, url: qtUrl(`/${c.id}`) })),
      },
    ],
  };
}

// Open Graph and Twitter details for a page, with the QubitTools sharing image.
export function shareMeta(title, description, url) {
  return {
    openGraph: { title, description, url, siteName: QT_NAME, type: "website", images: [{ url: QT_OG_IMAGE, width: 1200, height: 630, alt: QT_NAME }] },
    twitter: { card: "summary_large_image", title, description, images: [QT_OG_IMAGE] },
  };
}

export { toolById };
