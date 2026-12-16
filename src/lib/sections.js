// The sections that are apps of their own (own header, footer and address): ComicQubit, Apex Play, BookQubit Academy, QubitTools
// and AnimeQubit.
// Each has a route group under app/[lang]/ whose layout draws the shared SectionShell with one of these entries.
// `id` is the app's id in the app switcher (components/AppMenu.jsx); `segment` is its path under /xx/.
export const SECTIONS = {
  comics: {
    id: "comics", segment: "comics", name: "ComicQubit", about: "Comics and graphic novels", icon: "sparkles", accent: "#e5484d",
    tagline: "Comics, manga and graphic novels, from superheroes to slice of life.",
    links: [{ label: "Comics", path: "" }, { label: "Characters", path: "/characters" }, { label: "Creators", path: "/people" }],
  },
  anime: {
    id: "anime", segment: "anime", name: "AnimeQubit", about: "Find your next anime, with smart picks", icon: "sparkles", accent: "#c026d3",
    tagline: "Find your next anime: what's airing, all-time greats, and picks generated for your mood.",
    links: [{ label: "Discover", path: "" }, { label: "This season", path: "?view=season" }, { label: "Top rated", path: "?view=top" }, { label: "Movies", path: "?view=movies" }],
  },
  playables: {
    id: "play", segment: "playables", name: "Apex Play", about: "Book games, mind games and chess", icon: "dice", accent: "#0e9f6e",
    tagline: "Free games for readers: book games, mind games and chess. No sign-up.",
    links: [{ label: "All games", path: "" }, { label: "Chess", path: "/chess" }, { label: "Bookdle", path: "/bookdle" }],
  },
  qubittools: {
    id: "qubittools", segment: "qubittools", name: "QubitTools", about: "Free PDF, image, text and network tools", icon: "zap", accent: "#0ea5e9",
    tagline: "Free online tools for PDFs, images, text and more. They run in your browser, so your files stay private.",
    links: [{ label: "All tools", path: "" }, { label: "PDF", path: "?cat=pdf" }, { label: "Image", path: "?cat=image" }, { label: "Text", path: "?cat=text" }, { label: "Markdown", path: "?cat=markdown" }, { label: "Excel tools", path: "?cat=excel" }, { label: "Word tools", path: "?cat=word" }, { label: "Calculators", path: "?cat=calculators" }, { label: "Conversion", path: "?cat=conversion" }, { label: "Calendars", path: "?cat=calendars" }, { label: "Islamic tools", path: "?cat=islamic" }, { label: "Tarot", path: "?cat=tarot" }, { label: "Palmistry", path: "?cat=palmistry" }, { label: "CSS tools", path: "?cat=css" }, { label: "Audio tools", path: "?cat=audio" }, { label: "Music instruments", path: "?cat=music" }, { label: "Sleep sounds", path: "?cat=sleep" }, { label: "Biology", path: "?cat=biology" }, { label: "Chemistry", path: "?cat=chemistry" }, { label: "Numerology", path: "?cat=numerology" }, { label: "Astrology", path: "?cat=astrology" }, { label: "Love", path: "?cat=love" }, { label: "Pets", path: "?cat=pets" }, { label: "Automation", path: "?cat=automation" }, { label: "Utilities", path: "?cat=utility" }, { label: "Share", path: "?cat=share" }, { label: "Network", path: "?cat=network" }, { label: "Code", path: "?cat=code" }],
  },
  academy: {
    id: "academy", segment: "academy", name: "BookQubit Academy", about: "Reading and learning courses", icon: "trophy", accent: "#d97706",
    tagline: "Reading and learning courses. Coming soon.",
    links: [{ label: "Home", path: "" }],
  },
  think: {
    id: "think", segment: "think", name: "Kan't Think", about: "Philosophy, essays and ideas", icon: "layers", accent: "#8b5cf6",
    tagline: "Essays, thinkers and big questions.",
    links: [{ label: "Home", path: "" }, { label: "Topics", path: "/topics" }, { label: "Thinkers", path: "/thinkers" }],
  },
};
