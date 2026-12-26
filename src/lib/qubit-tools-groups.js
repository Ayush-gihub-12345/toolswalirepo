import { TOOL_CATEGORIES } from "./qubit-tools.js";

// The kinds of tools, gathered into a few groups. The header's menus and the home page both read this, so people find
// a kind in the same place on both. A kind that is missing here is added to the last group.
const GROUPS = [
  { id: "files", label: "Files", cats: ["pdf", "image", "psd-tools", "gif-tools", "video", "word", "excel", "powerpoint", "files", "csv", "share", "photography", "templates", "printable-paper", "printable-calendars", "generators", "esign", "ocr", "dxf-tools", "file-types", "paper-sizes", "sample-files"] },
  { id: "money", label: "Money and work", tab: "Money", cats: ["finance", "personal-money", "small-business", "property-investing", "land-units", "hr-and-payroll", "insurance", "trading", "sales-tax-and-vat", "calculators", "time-zones", "countdowns", "everyday", "countries", "vehicles", "productivity", "jewellery", "gemstones", "diamond-sizes", "ring-sizes", "city-times", "city-guides", "country-guides"] },
  { id: "health", label: "Health and living", tab: "Health", cats: ["health", "fitness", "medical-scores", "lab-results", "nursing", "eyes-and-teeth", "vets", "sports", "food", "food-calories", "calories-burned", "sleep", "pets", "love", "personality", "ecology", "hair-colour", "skincare", "beauty", "shoe-sizes", "size-charts", "bra-sizes", "tailoring", "cooking-weights", "cooking-times", "kitchen-swaps"] },
  { id: "science", label: "Maths and science", tab: "Science", cats: ["virtual-lab", "math", "statistics", "conversion", "science-units", "astronomy", "weather", "earth-science", "gis", "map-grids", "sunrise-sunset", "physics", "chemistry", "molar-masses", "radioactive-isotopes", "material-properties", "moon", "periodic-table", "biology", "biotech", "education", "worksheets", "electronics", "electronic-parts", "simulators"] },
  { id: "engineering", label: "Engineering", cats: ["gear-drawings", "sprocket-drawings", "fastener-drawings", "part-drawings", "hole-tolerances", "shaft-tolerances", "civil-engineering", "electrical-engineering", "mechanical-engineering", "manufacturing", "3d-printing", "heating-and-cooling", "water-and-plumbing", "radio-and-telecom", "chemical-engineering", "quality-and-logistics", "aviation", "boating-and-marine", "surveying-and-maps"] },
  { id: "home", label: "Home and garden", tab: "Home", cats: ["construction", "material-weights", "home-repair", "appliance-costs", "gardening", "farming", "kitchen-measures", "woodworking", "sewing-and-knitting", "crafts", "clothing-sizes"] },
  { id: "text", label: "Text and typing", tab: "Text", cats: ["text", "keyboards", "markdown"] },
  { id: "code", label: "Developer", cats: ["developer", "automation", "code", "css", "data", "utility", "network", "cyber-security", "dsa", "command-reference", "characters", "screen-sizes"] },
  { id: "web", label: "Web and SEO", cats: ["seo", "backlinks", "website-research", "rankings", "website-health", "content-marketing", "online-ads", "local-seo", "social-media", "email-marketing", "structured-data", "web-analytics", "online-store", "copywriting"] },
  { id: "media", label: "Media and games", tab: "Media", cats: ["paint", "youtube", "gaming", "audio", "audio-convert", "radio", "sfx", "music"] },
  { id: "faith", label: "Faith and stars", tab: "Faith", cats: ["hindu", "islamic", "religions", "calendars", "panchang", "horoscopes", "astrology", "vedic-astrology", "chinese-astrology", "mayan-astrology", "numerology", "tarot", "palmistry", "vastu", "gem-astrology", "festival-dates", "faith-calendars", "rudraksha", "prayer-times-cities"] },
];
const placed = new Set(GROUPS.flatMap((g) => g.cats));
export const CAT_GROUPS = GROUPS.map((g, i) => ({
  ...g,
  cats: [...g.cats, ...(i === GROUPS.length - 1 ? TOOL_CATEGORIES.map((c) => c.id).filter((id) => !placed.has(id)) : [])]
    .map((id) => TOOL_CATEGORIES.find((c) => c.id === id)).filter(Boolean),
}));
export const groupOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.id || "";
