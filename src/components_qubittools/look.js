import { QUBIT_TOOLS } from "@/lib/qubit-tools.js";

// Each kind of tool borrows the icon and colour of its first tool, so a category and its tools look related.
export const catLook = (catId) => QUBIT_TOOLS.find((t) => t.cat === catId) || { icon: "grid", tone: "#64748b" };
