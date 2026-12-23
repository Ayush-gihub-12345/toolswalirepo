import { TOOL_CATEGORIES } from "./qubit-tools.js";

// The kinds of tools, gathered into a few groups. The header's menus and the home page both read this, so people find
// a kind in the same place on both. A kind that is missing here is added to the last group.
const GROUPS = [
  { id: "files", label: "Files", cats: ["pdf", "image", "video", "word", "excel", "csv", "share", "photography"] },
  { id: "money", label: "Money and work", cats: ["finance", "calculators", "everyday", "productivity", "construction"] },
  { id: "health", label: "Health and living", cats: ["health", "sports", "food", "sleep", "pets", "love", "ecology"] },
  { id: "science", label: "Maths and science", cats: ["math", "statistics", "conversion", "physics", "chemistry", "biology", "education"] },
  { id: "code", label: "Text and code", cats: ["text", "markdown", "developer", "data", "utility", "css", "code", "network", "electronics", "automation"] },
  { id: "web", label: "Web and SEO", cats: ["seo"] },
  { id: "media", label: "Media and games", cats: ["youtube", "gaming", "audio", "music"] },
  { id: "faith", label: "Faith and stars", cats: ["islamic", "calendars", "astrology", "numerology", "tarot", "palmistry"] },
];
const placed = new Set(GROUPS.flatMap((g) => g.cats));
export const CAT_GROUPS = GROUPS.map((g, i) => ({
  ...g,
  cats: [...g.cats, ...(i === GROUPS.length - 1 ? TOOL_CATEGORIES.map((c) => c.id).filter((id) => !placed.has(id)) : [])]
    .map((id) => TOOL_CATEGORIES.find((c) => c.id === id)).filter(Boolean),
}));
export const groupOf = (catId) => CAT_GROUPS.find((g) => g.cats.some((c) => c.id === catId))?.id || "";
