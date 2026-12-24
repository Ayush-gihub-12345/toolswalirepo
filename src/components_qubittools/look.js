import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";

// Pictures for kinds whose first tool's own icon says little about the whole kind.
const ICON = { image: "image", video: "play", word: "bookOpen", powerpoint: "layers", files: "layers", excel: "grid", csv: "list", photography: "crop", math: "calculator", calculators: "percent", text: "penSquare", biology: "activity", chemistry: "droplet", music: "headphones", audio: "sparkles", utility: "key", network: "globe", css: "palette", conversion: "ruler" };

// Each kind of tool has its own icon and colour, or borrows those of its first tool, so a category and its tools look related.
export const catLook = (catId) => {
  const l = TOOL_CATEGORIES.find((c) => c.id === catId && c.icon) || QUBIT_TOOLS.find((t) => t.cat === catId) || { icon: "grid", tone: "#64748b" };
  return { icon: ICON[catId] || l.icon, tone: l.tone };
};
