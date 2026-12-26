"use client";

// The step-by-step working of a calculator listed in older-steps.js. inputs: [{ k, l, u }]; values: what the fields hold,
// as numbers or text; results: the text of the answer, to check the working against.
import { useMemo } from "react";
import { show } from "./engine.js";
import { OLDER } from "./older-steps.js";
import { olderWorking } from "./working.js";
import Working from "./Working.jsx";

const bare = (l) => l.replace(/\s*\([^)]*\)\s*$/, "");
export default function OlderWorking({ id, inputs, values, results }) {
  const w = useMemo(() => (OLDER[id] ? olderWorking(OLDER[id], inputs, values, results) : null), [id, inputs, values, results]);
  if (!w) return null;
  const given = inputs.filter((i) => w.used.includes(i.k)).map((i) => [`${bare(i.l)}${w.letters ? ` (${i.k})` : ""}`, i.names?.[values[i.k]] || (typeof values[i.k] === "number" ? `${show(values[i.k])}${i.u === "%" ? "%" : ""}` : String(values[i.k]))]);
  return <Working given={given} steps={w.steps.map((s) => ({ ...s, text: show(s.value) }))} />;
}
