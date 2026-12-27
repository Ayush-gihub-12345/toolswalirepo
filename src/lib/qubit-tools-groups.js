import { TOOL_CATEGORIES } from "./qubit-tools.js";

// QubitTools is six sections. Tools is the hub and holds everything; the other five are ways into one part of it:
// Files for what you make or change and keep, Calculators for working out a number, Canvas for design, Forge for
// developer tools and SEO for search and marketing. One tab bar switches between them, and the panchang and horoscope
// tools moved to AstroQubit, a site of their own.
// `slug` is the section's address ("" is the hub itself); `accent` tints its tab, its title and its search box; `short`
// is the tab's word on a phone, where six do not fit. A slug never matches a kind of tool: /files, /calculators, /seo
// and /developer are kinds, so the sections sit beside them.
export const TOOL_SECTIONS = [
  { id: "tools", slug: "", tab: "Tools", name: "QubitTools", about: "Everything on the site", accent: "#4f1dff", all: true,
    title: "Find a tool or calculator", hint: "Try \u201cmerge pdf\u201d or \u201cbmi\u201d", icon: "zap" },
  { id: "files", slug: "file-tools", tab: "Files", name: "QubitTools Files", about: "Files, text and media", accent: "#0369a1",
    title: "Change a file in seconds", hint: "Try \u201cmerge pdf\u201d or \u201ccompress\u201d", icon: "layers" },
  { id: "calc", slug: "calc", tab: "Calculators", short: "Calc", name: "QubitTools Calc", about: "Work out a number", accent: "#b45309",
    title: "Work it out in seconds", hint: "Try \u201cbmi\u201d or \u201cemi\u201d", icon: "calculator" },
  { id: "canvas", slug: "canvas", tab: "Canvas", name: "QubitTools Canvas", about: "Colours, gradients and CSS", accent: "#d6247f",
    title: "Design it in seconds", hint: "Try \u201cgradient\u201d or \u201cemoji\u201d", icon: "palette" },
  { id: "forge", slug: "forge", tab: "Forge", name: "QubitTools Forge", about: "Developer tools", accent: "#047857",
    title: "Tools for building things", hint: "Try \u201cjson\u201d or \u201cuuid\u201d", icon: "code" },
  { id: "seo", slug: "seo-tools", tab: "SEO", name: "QubitTools SEO", about: "Search and marketing", accent: "#1d4ed8",
    title: "Get found in search", hint: "Try \u201cmeta tag\u201d or \u201cserp\u201d", icon: "trendingUp" },
];
/** The hub, which holds every kind of tool rather than a part of them. */
export const HUB = TOOL_SECTIONS.find((s) => s.all);
export const sectionById = (id) => TOOL_SECTIONS.find((s) => s.id === id) || TOOL_SECTIONS[0];
/** The section at an address ("calc", "canvas", "forge", "seo-tools"); anything else is the hub itself. */
export const sectionBySlug = (slug) => TOOL_SECTIONS.find((s) => s.slug && s.slug === slug) || null;

// The kinds of tools, gathered into a few groups, each group inside one section. The tab bar, the header's menus, the
// home pages and the docs all read this, so a kind sits in the same place everywhere. The group marked `rest` picks up
// any kind that is missing here.
const GROUPS = [
  { id: "files", section: "files", label: "Files", cats: ["pdf", "image", "psd-tools", "gif-tools", "video", "word", "excel", "powerpoint", "files", "csv", "share", "photography", "templates", "printable-calendars", "generators", "esign", "ocr", "dxf-tools", "paper-sizes", "sample-files"] },
  { id: "money", section: "calc", label: "Money and work", tab: "Money", cats: ["finance", "personal-money", "small-business", "property-investing", "land-units", "hr-and-payroll", "insurance", "trading", "sales-tax-and-vat", "calculators", "time-zones", "countdowns", "everyday", "countries", "vehicles", "productivity", "jewellery", "gemstones", "diamond-sizes", "ring-sizes", "city-times", "city-guides", "country-guides"] },
  { id: "health", section: "calc", label: "Health and living", tab: "Health", cats: ["health", "fitness", "medical-scores", "lab-results", "nursing", "eyes-and-teeth", "vets", "sports", "food", "food-calories", "calories-burned", "sleep", "pets", "love", "personality", "ecology", "hair-colour", "skincare", "beauty", "shoe-sizes", "size-charts", "bra-sizes", "tailoring", "cooking-weights", "cooking-times", "kitchen-swaps"] },
  { id: "science", section: "calc", label: "Maths and science", tab: "Science", cats: ["virtual-lab", "math", "statistics", "conversion", "science-units", "astronomy", "weather", "earth-science", "gis", "map-grids", "sunrise-sunset", "physics", "chemistry", "molar-masses", "radioactive-isotopes", "material-properties", "moon", "periodic-table", "biology", "biotech", "education", "electronics", "electronic-parts", "simulators"] },
  { id: "engineering", section: "calc", label: "Engineering", cats: ["gear-drawings", "sprocket-drawings", "fastener-drawings", "part-drawings", "hole-tolerances", "shaft-tolerances", "civil-engineering", "electrical-engineering", "mechanical-engineering", "manufacturing", "3d-printing", "heating-and-cooling", "water-and-plumbing", "radio-and-telecom", "chemical-engineering", "quality-and-logistics", "aviation", "boating-and-marine", "surveying-and-maps"] },
  { id: "home", section: "calc", label: "Home and garden", tab: "Home", cats: ["construction", "material-weights", "home-repair", "appliance-costs", "gardening", "farming", "kitchen-measures", "woodworking", "sewing-and-knitting", "crafts", "clothing-sizes"] },
  { id: "text", section: "files", label: "Text and typing", tab: "Text", cats: ["text", "keyboards", "markdown"] },
  { id: "code", section: "forge", label: "Code and data", cats: ["developer", "code", "data", "utility"] },
  { id: "net", section: "forge", label: "Network and security", cats: ["network", "cyber-security"] },
  { id: "automation", section: "forge", label: "Automation and reference", cats: ["automation", "dsa", "command-reference"] },
  { id: "web", section: "seo", label: "Search", cats: ["seo", "local-seo", "rankings", "backlinks", "structured-data"] },
  { id: "site", section: "seo", label: "Site and content", cats: ["website-research", "website-health", "web-analytics", "content-marketing", "copywriting"] },
  { id: "ads", section: "seo", label: "Ads and selling", cats: ["online-ads", "social-media", "email-marketing", "online-store"] },
  { id: "media", section: "files", label: "Media and games", tab: "Media", cats: ["youtube", "gaming", "audio", "audio-convert", "radio", "sfx", "music"] },
  { id: "more", section: "files", label: "More tools", cats: [], rest: true },

  { id: "canvas-colour", section: "canvas", label: "Colour and CSS", cats: ["css", "paint"] },
  { id: "canvas-symbols", section: "canvas", label: "Symbols and screens", cats: ["characters", "screen-sizes"] },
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
