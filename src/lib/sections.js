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
    id: "qubittools", segment: "qubittools", name: "QubitTools", about: "PDF, image, text and network tools", icon: "zap", accent: "#4f1dff",
    tagline: "Online tools for PDFs, images, text and more.",
    links: [{ label: "All tools", path: "" }, { label: "PDF", path: "/pdf" }, { label: "Image", path: "/image" }, { label: "Video tools", path: "/video" }, { label: "YouTube tools", path: "/youtube" }, { label: "Finance", path: "/finance" }, { label: "Health", path: "/health" }, { label: "Maths", path: "/math" }, { label: "Education", path: "/education" }, { label: "Productivity", path: "/productivity" }, { label: "Gaming", path: "/gaming" }, { label: "Developer tools", path: "/developer" }, { label: "Data tools", path: "/data" }, { label: "CSV tools", path: "/csv" }, { label: "Statistics", path: "/statistics" }, { label: "Text", path: "/text" }, { label: "Markdown", path: "/markdown" }, { label: "Excel tools", path: "/excel" }, { label: "Word tools", path: "/word" }, { label: "Calculators", path: "/calculators" }, { label: "Conversion", path: "/conversion" }, { label: "Calendars", path: "/calendars" }, { label: "Islamic tools", path: "/islamic" }, { label: "Tarot", path: "/tarot" }, { label: "Palmistry", path: "/palmistry" }, { label: "CSS tools", path: "/css" }, { label: "Audio tools", path: "/audio" }, { label: "Music instruments", path: "/music" }, { label: "Sleep sounds", path: "/sleep" }, { label: "Biology", path: "/biology" }, { label: "Chemistry", path: "/chemistry" }, { label: "Numerology", path: "/numerology" }, { label: "Astrology", path: "/astrology" }, { label: "Love", path: "/love" }, { label: "Pets", path: "/pets" }, { label: "Automation", path: "/automation" }, { label: "Utilities", path: "/utility" }, { label: "Share", path: "/share" }, { label: "Network", path: "/network" }, { label: "Code", path: "/code" }],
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
