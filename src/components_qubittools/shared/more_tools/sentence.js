// Labels on this site are in sentence case: "Down payment", not "Down Payment". Names keep their capital.
const NAMES = new Set("Latin Army Boer Heron Medicare Twitter Sunday Saturday Dec Hz Mbps I".split(" "));

export const sentence = (text) => String(text).split(" ").map((w, i, all) => {
  const bare = w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
  if (NAMES.has(bare)) return w;
  const low = w.replace(/([-/])([A-Z])(?=[a-z])/g, (_, a, c) => a + c.toLowerCase());
  return i === 0 || /[:.?!]$/.test(all[i - 1]) || !/^[A-Z][a-z]/.test(bare) ? low : low.replace(/[A-Z]/, (c) => c.toLowerCase());
}).join(" ");
