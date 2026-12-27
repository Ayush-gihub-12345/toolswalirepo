import { TOOL_CATEGORIES } from "./qubit-tools.js";

// QubitTools is fifteen sections. Tools is the hub and holds everything; the other fourteen are ways into one part
// of it. Earning and Habits are the thin ones on purpose: Earning takes what a business and the markets pay rather
// than repeating Finance, and Habits holds the trackers and timers, which is what the site has of them today.
// `slug` is the section's address ("" is the hub itself); `accent` tints its tab, its title and its search box. A
// slug never matches a kind of tool: /files, /calculators, /finance, /seo and /developer are kinds, so the sections
// sit beside them.
export const TOOL_SECTIONS = [
  { id: "tools", slug: "", tab: "Tools", name: "QubitTools", about: "Everything on the site", accent: "#4f1dff", all: true,
    title: "Find a tool or calculator", hint: "Try \u201cmerge pdf\u201d or \u201cbmi\u201d", icon: "zap" },
  { id: "files", slug: "file-tools", tab: "Files", name: "QubitTools Files", about: "Files, text and media", accent: "#0369a1",
    title: "Change a file in seconds", hint: "Try \u201cmerge pdf\u201d or \u201ccompress\u201d", icon: "layers" },
  { id: "calc", slug: "calc", tab: "Calculators", name: "QubitTools Calc", about: "Health, home and sizes", accent: "#b45309",
    title: "Work it out in seconds", hint: "Try \u201cbmi\u201d or \u201cpaint\u201d", icon: "calculator" },
  { id: "everyday", slug: "everyday-tools", tab: "Everyday", name: "QubitTools Everyday", about: "Time, places and people", accent: "#4d7c0f",
    title: "The small things, settled", hint: "Try \u201ctime zone\u201d or \u201cage\u201d", icon: "clock" },
  { id: "habits", slug: "habits", tab: "Habits", name: "QubitTools Habits", about: "Trackers, timers and sleep", accent: "#6d28d9",
    title: "Keep it up, day by day", hint: "Try \u201chabit\u201d or \u201cpomodoro\u201d", icon: "target" },
  { id: "finance", slug: "money", tab: "Finance", name: "QubitTools Finance", about: "Money, tax and cover", accent: "#7e22ce",
    title: "Know what it costs", hint: "Try \u201cemi\u201d or \u201cgst\u201d", icon: "dollar" },
  { id: "earning", slug: "earning", tab: "Earning", name: "QubitTools Earning", about: "What a business and the markets pay", accent: "#a16207",
    title: "What it brings in", hint: "Try \u201crunway\u201d or \u201cmargin\u201d", icon: "receipt" },
  { id: "career", slug: "career", tab: "Career", name: "QubitTools Career", about: "Pay, leave and hiring", accent: "#0f766e",
    title: "Pay, leave and hiring", hint: "Try \u201choliday pay\u201d or \u201cnotice\u201d", icon: "briefcase" },
  { id: "skills", slug: "skills", tab: "Skills", name: "QubitTools Skills", about: "Study, typing and tests", accent: "#c2410c",
    title: "Get better at it", hint: "Try \u201cgpa\u201d or \u201ctyping speed\u201d", icon: "graduation" },
  { id: "science", slug: "science", tab: "Science", name: "QubitTools Science", about: "Maths, physics and the sky", accent: "#0e7490",
    title: "Work out the science", hint: "Try \u201cmolar mass\u201d or \u201cohm\u201d", icon: "droplet" },
  { id: "eng", slug: "engineering", tab: "Engineering", name: "QubitTools Engineering", about: "Drawings, fits and trades", accent: "#334155",
    title: "Work to the drawing", hint: "Try \u201cgear\u201d or \u201ch7\u201d", icon: "ruler" },
  { id: "creator", slug: "creator", tab: "Creator", name: "QubitTools Creator", about: "Video, sound and posts", accent: "#be123c",
    title: "Make it worth watching", hint: "Try \u201cthumbnail\u201d or \u201cmp3\u201d", icon: "play" },
  { id: "canvas", slug: "canvas", tab: "Canvas", name: "QubitTools Canvas", about: "Colours, gradients and CSS", accent: "#d6247f",
    title: "Design it in seconds", hint: "Try \u201cgradient\u201d or \u201cemoji\u201d", icon: "palette" },
  { id: "dev", slug: "developer-tools", tab: "Developer tools", name: "QubitTools Developer", about: "Tools for building things", accent: "#047857",
    title: "Tools for building things", hint: "Try \u201cjson\u201d or \u201cuuid\u201d", icon: "code" },
  { id: "seo", slug: "seo-tools", tab: "SEO", name: "QubitTools SEO", about: "Search and marketing", accent: "#1d4ed8",
    title: "Get found in search", hint: "Try \u201cmeta tag\u201d or \u201cserp\u201d", icon: "trendingUp" },
];
/** The hub, which holds every kind of tool rather than a part of them. */
export const HUB = TOOL_SECTIONS.find((s) => s.all);
export const sectionById = (id) => TOOL_SECTIONS.find((s) => s.id === id) || TOOL_SECTIONS[0];
/** The section at an address ("calc", "canvas", "developer-tools", "seo-tools"); anything else is the hub itself. */
export const sectionBySlug = (slug) => TOOL_SECTIONS.find((s) => s.slug && s.slug === slug) || null;

// The kinds of tools, gathered into a few groups, each group inside one section. The tab bar, the header's menus, the
// home pages and the docs all read this, so a kind sits in the same place everywhere. The group marked `rest` picks up
// any kind that is missing here.
const GROUPS = [
  { id: "files", section: "files", label: "Files", cats: ["pdf", "image", "word", "excel", "powerpoint", "files", "csv", "share", "templates", "generators", "esign", "ocr", "dxf-tools", "paper-sizes", "sample-files"] },
  { id: "text", section: "files", label: "Text", tab: "Text", cats: ["text", "markdown"] },
  { id: "media", section: "files", label: "Games", cats: ["gaming"] },
  { id: "more", section: "files", label: "More tools", cats: [], rest: true },

  { id: "sums", section: "calc", label: "Everyday sums", cats: ["calculators", "land-units"] },
  { id: "stones", section: "calc", label: "Stones and sizes", cats: ["jewellery", "gemstones", "diamond-sizes", "ring-sizes"] },
  { id: "health", section: "calc", label: "Health and living", tab: "Health", cats: ["health", "fitness", "medical-scores", "lab-results", "nursing", "eyes-and-teeth", "vets", "sports", "food", "food-calories", "calories-burned", "ecology", "hair-colour", "skincare", "beauty", "shoe-sizes", "size-charts", "bra-sizes", "tailoring", "cooking-weights", "cooking-times", "kitchen-swaps"] },
  { id: "home", section: "calc", label: "Home and garden", tab: "Home", cats: ["construction", "material-weights", "home-repair", "appliance-costs", "gardening", "farming", "kitchen-measures", "woodworking", "sewing-and-knitting", "crafts", "clothing-sizes"] },

  { id: "banking", section: "finance", label: "Money and banking", cats: ["finance", "personal-money"] },
  { id: "invest", section: "finance", label: "Investing and cover", cats: ["property-investing", "insurance"] },
  { id: "tax", section: "finance", label: "Tax", cats: ["sales-tax-and-vat"] },

  { id: "trade", section: "earning", label: "Markets", cats: ["trading"] },
  { id: "business", section: "earning", label: "Running a business", cats: ["small-business"] },

  { id: "pay", section: "career", label: "Pay and leave", cats: ["hr-and-payroll"] },
  { id: "study", section: "skills", label: "Study and grades", cats: ["education"] },
  { id: "typing", section: "skills", label: "Typing", cats: ["keyboards"] },
  { id: "tests", section: "skills", label: "Tests and quizzes", cats: ["personality"] },

  { id: "day", section: "everyday", label: "Time and dates", cats: ["time-zones", "city-times", "countdowns", "everyday"] },
  { id: "places", section: "everyday", label: "Places", cats: ["countries", "city-guides", "country-guides"] },
  { id: "living", section: "everyday", label: "You and yours", cats: ["love", "pets", "vehicles"] },

  { id: "work", section: "habits", label: "Trackers and timers", cats: ["productivity"] },
  { id: "rest", section: "habits", label: "Sleep", cats: ["sleep"] },

  { id: "maths", section: "science", label: "Maths and units", cats: ["math", "statistics", "conversion", "science-units"] },
  { id: "matter", section: "science", label: "Physics and chemistry", cats: ["physics", "chemistry", "molar-masses", "periodic-table", "radioactive-isotopes", "material-properties"] },
  { id: "sky", section: "science", label: "Earth and sky", cats: ["astronomy", "weather", "earth-science", "gis", "map-grids", "sunrise-sunset", "moon"] },
  { id: "life", section: "science", label: "Biology and the lab", cats: ["biology", "biotech", "virtual-lab"] },
  { id: "circuits", section: "science", label: "Electronics", cats: ["electronics", "electronic-parts", "simulators"] },

  { id: "canvas-colour", section: "canvas", label: "Colour and CSS", cats: ["css", "paint"] },
  { id: "canvas-symbols", section: "canvas", label: "Symbols and screens", cats: ["characters", "screen-sizes"] },

  { id: "video", section: "creator", label: "Video", cats: ["youtube", "video"] },
  { id: "sound", section: "creator", label: "Sound", cats: ["audio", "audio-convert", "music", "sfx", "radio"] },
  { id: "pictures", section: "creator", label: "Pictures", cats: ["photography", "gif-tools", "psd-tools"] },
  { id: "posts", section: "creator", label: "Posts and words", cats: ["social-media", "content-marketing", "copywriting"] },

  { id: "code", section: "dev", label: "Code and data", cats: ["developer", "code", "data", "utility"] },
  { id: "net", section: "dev", label: "Network and security", cats: ["network", "cyber-security"] },
  { id: "automation", section: "dev", label: "Automation and reference", cats: ["automation", "dsa", "command-reference"] },

  { id: "drawings", section: "eng", label: "Drawings and fits", cats: ["gear-drawings", "sprocket-drawings", "fastener-drawings", "part-drawings", "hole-tolerances", "shaft-tolerances"] },
  { id: "trades", section: "eng", label: "Trades", cats: ["civil-engineering", "electrical-engineering", "mechanical-engineering", "chemical-engineering", "manufacturing", "3d-printing"] },
  { id: "systems", section: "eng", label: "Systems and transport", cats: ["heating-and-cooling", "water-and-plumbing", "radio-and-telecom", "quality-and-logistics", "aviation", "boating-and-marine", "surveying-and-maps"] },

  { id: "web", section: "seo", label: "Search", cats: ["seo", "local-seo", "rankings", "backlinks", "structured-data"] },
  { id: "site", section: "seo", label: "Site and content", cats: ["website-research", "website-health", "web-analytics"] },
  { id: "ads", section: "seo", label: "Ads and selling", cats: ["online-ads", "email-marketing", "online-store"] },
];

const placed = new Set(GROUPS.flatMap((g) => g.cats));
export const CAT_GROUPS = GROUPS.map((g) => ({
  ...g,
  cats: [...g.cats, ...(g.rest ? TOOL_CATEGORIES.map((c) => c.id).filter((id) => !placed.has(id)) : [])]
    .map((id) => TOOL_CATEGORIES.find((c) => c.id === id)).filter(Boolean),
})).filter((g) => g.cats.length);
export const groupOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.id || "";

/** The groups of one section, in order; the hub holds them all. */
export const groupsInSection = (id) => (id === HUB.id ? CAT_GROUPS : CAT_GROUPS.filter((g) => g.section === id));
/** Every kind of tool in one section. */
export const catsInSection = (id) => groupsInSection(id).flatMap((g) => g.cats);
/** Which section a kind of tool belongs to. Never the hub: the hub shows every kind, but owns none of them. */
export const sectionOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.section || "files";
