// Small helpers for the kit tools: one screen and a table of data make many tools.
export const slug = (s) => String(s).toLowerCase().replace(/µ/g, "u").replace(/['’]/g, "").replace(/\+/g, " plus ").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
export const trim = (n, dp = 3) => String(Number(Number(n).toFixed(dp)));
/** Rows written one a line, with the fields split by "|". */
export const rows = (text) => text.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
