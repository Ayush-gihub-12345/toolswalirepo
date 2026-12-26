"use client";

import { ACTIVES, DEVELOPERS, LEVELS, NAIL_SIZES, TONES } from "@/lib/qubit-kits/beauty.js";
import { Panel } from "../../kit.jsx";
import { Facts } from "./facts.jsx";

const UNDER = ["", "red", "red", "red", "red-orange", "orange-red", "orange", "orange-gold", "gold", "pale gold", "pale yellow"];
const SWATCH = ["#000000", "#1c1410", "#2e2018", "#4a3425", "#6b4a32", "#8b6440", "#a87f4f", "#c49b64", "#dcb885", "#ead5ad", "#f3e6c8"];

export function HairLevel({ p }) {
  const l = LEVELS.find((x) => x.level === p.level);
  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-4">
        <span aria-hidden className="h-20 w-20 shrink-0 rounded-full border border-[var(--line-strong)]" style={{ background: SWATCH[p.level] }} />
        <div><p className="text-2xl font-extrabold">Level {l.level}</p><p className="text-muted">{l.name}</p></div>
      </div>
      <Panel title={`Level ${l.level}: ${l.name.toLowerCase()}`} out>
        <Facts rows={[["Level", String(l.level)], ["Name", l.name], ["Underlying pigment", l.under], ["Lifts to, with 20 volume", `level ${Math.min(10, l.level + 2)}, showing ${UNDER[Math.min(10, l.level + 2)]}`], ["Lifts to, with 30 volume", `level ${Math.min(10, l.level + 3)}, showing ${UNDER[Math.min(10, l.level + 3)]}`], ["To go lighter than that", l.level >= 7 ? "a high lift colour may be enough" : "bleach, then tone"], ["Tone that cancels it", /red/.test(l.under) ? "green or blue-green" : /orange/.test(l.under) ? "blue" : "violet"]]} />
      </Panel>
      <Panel title="The whole scale">
        <ul className="grid gap-1 text-sm">{LEVELS.map((x) => (
          <li key={x.level} className="flex items-center gap-3"><span aria-hidden className="h-6 w-6 shrink-0 rounded-full border border-[var(--line)]" style={{ background: SWATCH[x.level] }} /><b className="w-6 tabular-nums">{x.level}</b><span>{x.name}</span><span className="text-muted ml-auto text-xs">{x.under}</span></li>
        ))}</ul>
      </Panel>
      <p className="text-muted text-sm">Every head of hair has warm pigment underneath. Lifting exposes it, which is why bleached hair goes orange before it goes pale, and why a toner is needed at the end.</p>
    </div>
  );
}

export function HairShade({ p }) {
  const l = LEVELS.find((x) => x.level === p.level), t = TONES.find((x) => x.code === p.tone), second = p.second ? TONES.find((x) => x.code === p.second) : null;
  const code = `${p.level}.${p.tone}${p.second || ""}`;
  return (
    <div className="grid gap-5">
      <Panel title={`Shade ${code}`} out>
        <Facts rows={[["Written as", `${code}, or ${code.replace(".", "/")} by some brands`], ["Base", `level ${l.level}, ${l.name.toLowerCase()}`], ["Main tone", `${t.tone} — ${t.does.toLowerCase()}`], ...(second ? [["Second tone", `${second.tone}, a smaller amount`]] : []), ["Underlying pigment at this level", l.under], ["Developer to use", "20 volume on the same level, 30 to lift two levels"], ["Grey coverage", p.tone === "0" ? "good, because a natural tone holds on grey" : "add a natural shade of the same level for stubborn grey"]]} />
      </Panel>
      <Panel title="How shade numbers work">
        <Facts rows={[["The figure before the dot", "how light or dark it is, 1 is black and 10 the lightest blonde"], ["The first figure after", "the main tone"], ["A second figure after", "a smaller amount of another tone"], ...TONES.map((x) => [`Tone ${x.code}`, `${x.tone} — ${x.does.toLowerCase()}`])]} />
      </Panel>
      <p className="text-muted text-sm">Brands number shades slightly differently, so {code} from one maker is not exactly {code} from another. The level before the dot is always the reliable part.</p>
    </div>
  );
}

export function Developer({ p }) {
  const d = DEVELOPERS.find((x) => x.volume === p.volume);
  return (
    <div className="grid gap-5">
      <Panel title={`${d.volume} volume (${d.percent}% peroxide)`} out>
        <Facts rows={[["Strength", `${d.percent}% hydrogen peroxide`], ["What it does", d.does], ["Mixing, with tube colour", "one part colour to one part developer"], ["Mixing, with bleach", "one part powder to two parts developer, by weight"], ["Processing time", d.volume >= 30 ? "up to 45 minutes, watched closely" : "30 to 40 minutes"], ["Use it for", d.volume === 5 ? "glosses and toners" : d.volume === 10 ? "depositing colour, or darkening" : d.volume === 20 ? "grey coverage and one or two levels of lift" : d.volume === 30 ? "two to three levels of lift" : "three to four levels, on strong hair only"]]} />
      </Panel>
      <Panel title="All the volumes"><Facts rows={DEVELOPERS.map((x) => [`${x.volume} volume (${x.percent}%)`, x.does])} /></Panel>
      <p className="text-muted text-sm">Never use 40 volume on the scalp for bleaching: body heat speeds it up and it burns. Two applications of 20 volume are safer than one of 40.</p>
    </div>
  );
}

export function Active({ p }) {
  const a = ACTIVES.find((x) => x.name === p.name);
  const short = a.name.replace(/ \(.*\)/, "");
  return (
    <div className="grid gap-5">
      <Panel title={short} out>
        <Facts rows={[["Usual strength", a.strength], ["What it is for", a.what], ["Mixing", a.avoid], ["When to use it", /retinol|retinal|tretinoin|adapalene/i.test(short) ? "at night only, on dry skin" : /vitamin c/i.test(short) ? "in the morning, under sunscreen" : "morning or night"], ["How often to start", /retino|tretinoin|adapalene|glycolic|salicylic/i.test(short) ? "twice a week, building up slowly" : "daily"], ["Sunscreen needed?", /retino|acid|tretinoin|adapalene/i.test(short) ? "Yes, every morning without fail" : "Yes, as always"]]} />
      </Panel>
      <Panel title="What to expect">
        <Facts rows={[["First change", /retino/i.test(short) ? "dryness and flaking in the first fortnight" : /acid/i.test(short) ? "smoother skin within a week or two" : "a gradual change over four to eight weeks"], ["Real results", /retino|tretinoin/i.test(short) ? "three to six months" : "eight to twelve weeks"], ["Stop if", "you get burning, swelling, or redness that lasts more than a day"], ["Pregnancy", /retino|tretinoin|hydroquinone/i.test(short) ? "not advised: ask your doctor" : "usually considered fine, but ask your doctor"]]} />
      </Panel>
      <p className="text-muted text-sm">For information only, not medical advice. If you have a skin condition, a dermatologist will get you there faster than a shelf of serums.</p>
    </div>
  );
}

export function Nail({ p }) {
  const widths = { 0: 16.5, 1: 15.9, 2: 15.3, 3: 14.3, 4: 13.3, 5: 12.3, 6: 11.3, 7: 10.5, 8: 9.5, 9: 8.7, 10: 7.9 };
  const size = NAIL_SIZES.find((x) => x.size === String(p.size)) || NAIL_SIZES[0];
  return (
    <div className="grid gap-5">
      <Panel title={`Size ${p.size}`} out>
        <Facts rows={[["Nail bed width", `${widths[p.size]} mm`], ["In inches", `${(widths[p.size] / 25.4).toFixed(3)} in`], ["Usually fits", size.finger], ["Size name", size.name]]} />
      </Panel>
      <Panel title="Every size"><Facts rows={NAIL_SIZES.map((x) => [`Size ${x.size} (${widths[x.size]} mm)`, x.finger])} /></Panel>
      <p className="text-muted text-sm">Measure across the widest part of the nail bed with a ruler or a strip of paper. Between two sizes, take the larger and file the sides down: a tip that is too small lifts at the corners.</p>
    </div>
  );
}
