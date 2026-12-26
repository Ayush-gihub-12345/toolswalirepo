import { TOOL_CATEGORIES } from "./qubit-tools.js";

// QubitTools is three sections, each with its own home page, its own colour and its own kinds of tool: the tools and
// calculators, Canvas for design work, and Astro for panchang and horoscopes. One tab bar switches between them.
// `slug` is the section's address ("" is the hub itself); `accent` tints its tab, its title and its search box.
export const TOOL_SECTIONS = [
  { id: "tools", slug: "", tab: "Tools", name: "QubitTools", about: "Tools and calculators", accent: "#4f1dff",
    title: "Find a tool or calculator", hint: "Try “merge pdf” or “bmi”", icon: "zap" },
  { id: "canvas", slug: "canvas", tab: "Canvas", name: "QubitTools Canvas", about: "Colours, gradients and CSS", accent: "#d6247f",
    title: "Design it in seconds", hint: "Try “gradient” or “emoji”", icon: "palette" },
  { id: "astro", slug: "astro", tab: "Astro", name: "QubitTools Astro", about: "Panchang, horoscopes and numbers", accent: "#b86200",
    title: "Your sky, in one place", hint: "Try “panchang” or “kundli”", icon: "sparkles" },
];
export const sectionById = (id) => TOOL_SECTIONS.find((s) => s.id === id) || TOOL_SECTIONS[0];
/** "canvas" or "astro" from an address; anything else is the hub itself. */
export const sectionBySlug = (slug) => TOOL_SECTIONS.find((s) => s.slug && s.slug === slug) || null;

// The kinds of tools, gathered into a few groups, each group inside one section. The tab bar, the header's menus, the
// home pages and the docs all read this, so a kind sits in the same place everywhere. The group marked `rest` picks up
// any kind that is missing here.
const GROUPS = [
  { id: "files", section: "tools", label: "Files", cats: ["pdf", "image", "psd-tools", "gif-tools", "video", "word", "excel", "powerpoint", "files", "csv", "share", "photography", "templates", "printable-paper", "printable-calendars", "generators", "esign", "ocr", "dxf-tools", "file-types", "paper-sizes", "sample-files"] },
  { id: "money", section: "tools", label: "Money and work", tab: "Money", cats: ["finance", "personal-money", "small-business", "property-investing", "land-units", "hr-and-payroll", "insurance", "trading", "sales-tax-and-vat", "calculators", "time-zones", "countdowns", "everyday", "countries", "vehicles", "productivity", "jewellery", "gemstones", "diamond-sizes", "ring-sizes", "city-times", "city-guides", "country-guides"] },
  { id: "health", section: "tools", label: "Health and living", tab: "Health", cats: ["health", "fitness", "medical-scores", "lab-results", "nursing", "eyes-and-teeth", "vets", "sports", "food", "food-calories", "calories-burned", "sleep", "pets", "love", "personality", "ecology", "hair-colour", "skincare", "beauty", "shoe-sizes", "size-charts", "bra-sizes", "tailoring", "cooking-weights", "cooking-times", "kitchen-swaps"] },
  { id: "science", section: "tools", label: "Maths and science", tab: "Science", cats: ["virtual-lab", "math", "statistics", "conversion", "science-units", "astronomy", "weather", "earth-science", "gis", "map-grids", "sunrise-sunset", "physics", "chemistry", "molar-masses", "radioactive-isotopes", "material-properties", "moon", "periodic-table", "biology", "biotech", "education", "worksheets", "electronics", "electronic-parts", "simulators"] },
  { id: "engineering", section: "tools", label: "Engineering", cats: ["gear-drawings", "sprocket-drawings", "fastener-drawings", "part-drawings", "hole-tolerances", "shaft-tolerances", "civil-engineering", "electrical-engineering", "mechanical-engineering", "manufacturing", "3d-printing", "heating-and-cooling", "water-and-plumbing", "radio-and-telecom", "chemical-engineering", "quality-and-logistics", "aviation", "boating-and-marine", "surveying-and-maps"] },
  { id: "home", section: "tools", label: "Home and garden", tab: "Home", cats: ["construction", "material-weights", "home-repair", "appliance-costs", "gardening", "farming", "kitchen-measures", "woodworking", "sewing-and-knitting", "crafts", "clothing-sizes"] },
  { id: "text", section: "tools", label: "Text and typing", tab: "Text", cats: ["text", "keyboards", "markdown"] },
  { id: "code", section: "tools", label: "Developer", cats: ["developer", "automation", "code", "data", "utility", "network", "cyber-security", "dsa", "command-reference"] },
  { id: "web", section: "tools", label: "Web and SEO", cats: ["seo", "backlinks", "website-research", "rankings", "website-health", "content-marketing", "online-ads", "local-seo", "social-media", "email-marketing", "structured-data", "web-analytics", "online-store", "copywriting"] },
  { id: "media", section: "tools", label: "Media and games", tab: "Media", cats: ["youtube", "gaming", "audio", "audio-convert", "radio", "sfx", "music"] },
  { id: "more", section: "tools", label: "More tools", cats: [], rest: true },

  { id: "canvas-colour", section: "canvas", label: "Colour and CSS", cats: ["css", "paint"] },
  { id: "canvas-symbols", section: "canvas", label: "Symbols and screens", cats: ["characters", "screen-sizes"] },

  { id: "astro-today", section: "astro", label: "Today", cats: ["panchang", "horoscopes", "prayer-times-cities"] },
  { id: "astro-birth", section: "astro", label: "Birth chart", cats: ["astrology", "vedic-astrology", "chinese-astrology", "mayan-astrology", "numerology"] },
  { id: "astro-readings", section: "astro", label: "Readings", cats: ["tarot", "palmistry", "vastu", "gem-astrology", "rudraksha"] },
  { id: "faith", section: "astro", label: "Faith and festivals", cats: ["hindu", "islamic", "religions", "calendars", "faith-calendars", "festival-dates"] },
];
const placed = new Set(GROUPS.flatMap((g) => g.cats));
export const CAT_GROUPS = GROUPS.map((g) => ({
  ...g,
  cats: [...g.cats, ...(g.rest ? TOOL_CATEGORIES.map((c) => c.id).filter((id) => !placed.has(id)) : [])]
    .map((id) => TOOL_CATEGORIES.find((c) => c.id === id)).filter(Boolean),
})).filter((g) => g.cats.length);
export const groupOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.id || "";

/** The groups of one section, in order. */
export const groupsInSection = (id) => CAT_GROUPS.filter((g) => g.section === id);
/** Every kind of tool in one section. */
export const catsInSection = (id) => groupsInSection(id).flatMap((g) => g.cats);
/** Which section a kind of tool belongs to; "tools" for anything unplaced. */
export const sectionOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.section || "tools";
