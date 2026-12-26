"use client";

import { useState } from "react";
import { CLARITY, COLOURS, GEMS, MONTH_GEMS, NAVRATNA, SHAPES, SIGN_GEMS, caratToRatti, colourNote, diamondMm, gemWeight, rattiFor } from "@/lib/qubit-kits/gems.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const gemOf = (name) => GEMS.find((g) => g.name === name);
const shapeOf = (name) => SHAPES.find((s) => s.shape === name);
const soft = (h) => Number(String(h).split("-")[0]) < 7;

export function Gem({ p }) {
  const g = gemOf(p.name);
  const hardness = Number(String(g.hardness).split("-")[0]);
  return (
    <div className="grid gap-5">
      <Panel title={g.name} out>
        <Facts rows={[["Hardness (Mohs)", g.hardness], ["Specific gravity", String(g.sg)], ["Refractive index", g.ri], ["Colours", g.colours], ["Weight of a 1 ct stone", "0.2 g"], ["A 6 mm round weighs about", `${trim(gemWeight({ length: 6, width: 6, depth: 3.6, factor: 0.0018, sg: g.sg }).carats, 2)} ct`]]} />
      </Panel>
      <Panel title="Living with it">
        <Facts rows={[["Good for", hardness >= 8 ? "rings worn every day" : hardness >= 7 ? "rings with some care, and all other jewellery" : hardness >= 5 ? "earrings, pendants and occasional rings" : "pendants and earrings only"], ["Cleaning", soft(g.hardness) || /pearl|opal|emerald|turquoise|coral|amber/i.test(g.name) ? "warm water and a soft cloth, never an ultrasonic" : "warm soapy water and a soft brush"], ["Keep away from", soft(g.hardness) ? "knocks, scratches and household chemicals" : "hard knocks on the edges, which can chip any stone"], ["Store", "in its own soft pouch, away from harder stones"]]} />
      </Panel>
      <p className="text-muted text-sm leading-relaxed">{g.note}</p>
    </div>
  );
}

export function GemCare({ p }) {
  const g = gemOf(p.name);
  const hardness = Number(String(g.hardness).split("-")[0]);
  const risky = /pearl|opal|emerald|turquoise|coral|amber|jet|ivory|malachite|azurite|lapis|moonstone|tanzanite|kunzite|apatite|fluorite|rhodochrosite|charoite|sugilite|larimar|obsidian|moldavite|amazonite|sodalite|serpentine|prehnite|alexandrite|zircon|topaz/i.test(g.name);
  const safe = hardness >= 7.5 && !risky;
  return (
    <div className="grid gap-5">
      <Panel title={safe ? "Usually safe in an ultrasonic" : "Keep it out of the ultrasonic"} out>
        <Facts rows={[["Ultrasonic cleaner", safe ? "Usually safe, if the stone has no cracks or fillings" : "No"], ["Steam cleaner", safe ? "Usually safe" : "No"], ["Warm soapy water", hardness >= 5 ? "Yes, with a soft brush" : "A damp cloth only"], ["Hardness", `${g.hardness} on the Mohs scale`]]} />
      </Panel>
      <Panel title="How to clean it">
        <Facts rows={[["Every week", hardness >= 5 ? "warm water, a drop of washing-up liquid, a soft brush behind the stone" : "wipe with a soft damp cloth"], ["Dry with", "a lint-free cloth, and let it air dry fully before storing"], ["Never use", "bleach, chlorine, acetone or toothpaste"], ["Take it off for", "swimming, cleaning, gardening and the gym"], ["Have it checked", "once a year, so a loose claw is caught before the stone is lost"]]} />
      </Panel>
      <p className="text-muted text-sm leading-relaxed">{g.note} An ultrasonic shakes the stone thousands of times a second, which opens any crack that is already there, so even a hard stone with an inclusion reaching the surface can split.</p>
    </div>
  );
}

export function GemWeightTool({ p }) {
  const g = gemOf(p.gem), s = shapeOf(p.shape);
  const [len, setLen] = useState("8");
  const [wid, setWid] = useState(/Round|Cabochon \(round\)/.test(p.shape) ? "8" : "6");
  const [depth, setDepth] = useState("4");
  const round = /Round|Cabochon \(round\)/.test(p.shape);
  const w = gemWeight({ length: Number(len) || 0, width: round ? Number(len) || 0 : Number(wid) || 0, depth: Number(depth) || 0, factor: s.factor, sg: g.sg });
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label={round ? "Diameter (mm)" : "Length (mm)"} value={len} onChange={setLen} />
        {!round && <Num label="Width (mm)" value={wid} onChange={setWid} />}
        <Num label="Depth (mm)" value={depth} onChange={setDepth} />
      </div>
      <Panel title="Estimated weight" out>
        <Facts rows={[["Carats", `${trim(w.carats, 3)} ct`], ["Grams", `${trim(w.grams, 4)} g`], ["Ratti", `${trim(w.ratti, 2)} ratti`], ["Points", `${trim(w.carats * 100, 1)} pts`], ["Specific gravity used", String(g.sg)], ["Shape factor used", String(s.factor)]]} />
      </Panel>
      <Facts rows={[["How to measure", s.note], ["Depth, as a rule", round ? "about 60% of the diameter on a well-cut stone" : "between 55% and 75% of the width"]]} />
      <p className="text-muted text-sm">An estimate from the size and the density of {g.name.toLowerCase()}. A deep or bulging stone weighs more than it looks, so weigh it on a scale when the price depends on it.</p>
    </div>
  );
}

export function DiamondSize({ p }) {
  const s = shapeOf(p.shape), ct = p.carat;
  const round = p.shape === "Round";
  const mm = round ? diamondMm(ct) : Math.cbrt((ct * 0.0018) / s.factor) * 6.5;
  const ratioOf = { Oval: 1.4, Emerald: 1.45, Pear: 1.55, Marquise: 1.9, Radiant: 1.3, Cushion: 1.1, Princess: 1, Asscher: 1, Heart: 1, Trillion: 1, Baguette: 1.8, "Tapered baguette": 1.8, "Cabochon (round)": 1, "Cabochon (oval)": 1.35, Briolette: 1.3 }[p.shape] || 1;
  const width = mm / Math.sqrt(ratioOf), length = width * ratioOf;
  return (
    <div className="grid gap-5">
      <Panel title={`${trim(ct, 2)} carat ${p.shape.toLowerCase()}`} out>
        <Facts rows={[["Weight", `${trim(ct, 2)} ct`], ["Size, about", round ? `${trim(mm, 2)} mm across` : `${trim(length, 2)} × ${trim(width, 2)} mm`], ["In grams", `${trim(ct * 0.2, 3)} g`], ["In ratti", `${trim(caratToRatti(ct), 2)} ratti`], ["In points", `${trim(ct * 100, 0)} pts`], ["Depth, about", `${trim(width * 0.62, 2)} mm`]]} />
      </Panel>
      <figure className="grid justify-items-center gap-2">
        <svg viewBox="0 0 120 120" className="w-40" role="img" aria-label={`Outline of a ${trim(ct, 2)} carat ${p.shape.toLowerCase()} stone against a 10 mm scale`}>
          <line x1="10" y1="110" x2="10" y2="110" />
          <rect x="10" y="104" width={Math.min(100, length * 5)} height="4" fill="var(--tool)" opacity="0.25" />
          <ellipse cx="60" cy="52" rx={Math.min(48, (length * 5) / 2)} ry={Math.min(48, (width * 5) / 2)} fill="none" stroke="var(--tool)" strokeWidth="2" />
          <text x="10" y="120" fontSize="8" fill="currentColor">{trim(length, 1)} mm wide, drawn to scale</text>
        </svg>
      </figure>
      <Facts rows={[["How big it looks", ct < 0.3 ? "small: good for a side stone or a pavé row" : ct < 0.7 ? "a modest centre stone" : ct < 1.2 ? "a clear centre stone that reads from across a table" : ct < 2 ? "large and obvious" : "a statement stone"], ["Face-up size against a round", round ? "the baseline" : /Oval|Marquise|Pear/.test(p.shape) ? "looks larger than a round of the same weight" : "looks similar or a little smaller than a round of the same weight"], ["Spread", "a shallow stone looks bigger but loses sparkle"]]} />
      <p className="text-muted text-sm">Sizes are for a well-cut stone. Two stones of the same weight can differ by half a millimetre, so ask for the measurements on the certificate, not just the carat.</p>
    </div>
  );
}

export function DiamondGrade({ p }) {
  if (p.clarity) {
    const c = CLARITY.find((x) => x.code === p.clarity);
    const at = CLARITY.findIndex((x) => x.code === p.clarity);
    return (
      <div className="grid gap-5">
        <Panel title={`${c.code}: ${c.name}`} out><Facts rows={[["Grade", c.code], ["In full", c.name], ["What you would see", c.means], ["Clean to the naked eye?", at <= 6 ? "Yes" : at === 7 ? "Usually, but check the stone" : "No"], ["Where it sits", `${at + 1} of ${CLARITY.length} grades`]]} /></Panel>
        <Panel title="The whole scale"><Facts rows={CLARITY.map((x) => [x.code, x.name])} /></Panel>
        <p className="text-muted text-sm">Clarity is graded under ten times magnification by a trained grader. For most buyers a stone that is clean to the eye, around VS2 or SI1, gives the most sparkle for the money.</p>
      </div>
    );
  }
  const at = COLOURS.indexOf(p.colour);
  return (
    <div className="grid gap-5">
      <Panel title={`Colour ${p.colour}`} out><Facts rows={[["Grade", p.colour], ["Group", colourNote(p.colour)], ["Where it sits", `${at + 1} of ${COLOURS.length} grades`], ["Shows colour to the eye?", at <= 3 ? "No" : at <= 6 ? "Only against a whiter stone" : at <= 9 ? "A faint warmth, face up" : "Yes"], ["Suits", at <= 5 ? "white gold and platinum" : at <= 9 ? "yellow or rose gold, which hides the warmth" : "yellow gold, or a stone chosen for its warm colour"]]} /></Panel>
      <Panel title="The scale"><Facts rows={[["D, E, F", "Colourless"], ["G, H, I, J", "Near colourless: the best value for most people"], ["K, L, M", "Faint yellow, warm and often charming in yellow gold"], ["N to R", "Very light yellow"], ["S to Z", "Light yellow"]]} /></Panel>
      <p className="text-muted text-sm">Colour is graded face down against a white card, which is not how anyone wears a ring. In a setting, G to J looks white to almost everyone.</p>
    </div>
  );
}

/* ---------- astrology ---------- */
export function Navratna({ p }) {
  const n = NAVRATNA.find((x) => x.planet === p.planet);
  return (
    <div className="grid gap-5">
      <Panel title={`${n.stone} for ${n.planet}`} out>
        <Facts rows={[["Planet", n.planet], ["Main stone", n.stone], ["Substitutes", n.also], ["Metal", n.metal], ["Finger", n.finger], ["Day to begin", n.day], ["Mantra", n.mantra]]} />
      </Panel>
      <Panel title="Why people wear it"><p className="text-sm leading-relaxed">{n.why}.</p></Panel>
      <Panel title="Before you buy">
        <Facts rows={[["Weight", "usually one ratti for every twelve pounds of body weight"], ["Setting", "the stone must touch the skin, so the back of the setting is left open"], ["Natural stone", "ask for a laboratory report: heated, glass-filled and lab-grown stones are sold as natural every day"], ["Trial", "many astrologers suggest wearing it for a month before buying something costly"]]} />
      </Panel>
      <p className="text-muted text-sm">Gemstone astrology is a matter of belief and tradition, not of science. Nothing here is medical, legal or financial advice, and a stone is no substitute for treatment.</p>
    </div>
  );
}

export function GemRatti({ p }) {
  const [kg, setKg] = useState("60");
  const ratti = rattiFor(Number(kg) || 0);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label="Your body weight (kg)" value={kg} onChange={setKg} /></div>
      <Panel title={`${p.stone} weight`} out>
        <Facts rows={[["Body weight", `${trim(Number(kg) || 0, 1)} kg, ${trim((Number(kg) || 0) * 2.20462, 1)} lb`], ["Suggested weight", `${trim(ratti, 2)} ratti`], ["In carats", `${trim(ratti * 0.90625, 2)} ct`], ["In grams", `${trim(ratti * 0.18125, 3)} g`], ["Round up to", `${Math.ceil(ratti)} ratti, as stones are sold in whole ratti`]]} />
      </Panel>
      <Facts rows={[["The rule used", "one ratti for every twelve pounds of body weight"], ["One ratti", "0.18125 g, or about 0.906 carat"], ["Lighter stones", "a smaller stone is often advised for a first trial"]]} />
      <p className="text-muted text-sm">Astrologers differ on weight, and some go by the chart rather than by the body. This is the most commonly quoted rule, not a settled one.</p>
    </div>
  );
}

export function SignGem({ p }) {
  const s = SIGN_GEMS.find((x) => x.sign === p.sign);
  const vedic = NAVRATNA.find((x) => x.stone === s.vedic) || NAVRATNA.find((x) => x.planet === s.planet);
  return (
    <div className="grid gap-5">
      <Panel title={`Stones for ${s.sign}`} out>
        <Facts rows={[["Western birthstone", s.western], ["Vedic stone", s.vedic], ["Ruling planet", s.planet], ["Metal", vedic?.metal || "gold or silver"], ["Finger", vedic?.finger || "ring finger"], ["Day to begin", vedic?.day || "the planet's own day"]]} />
      </Panel>
      <Panel title="The two traditions">
        <Facts rows={[["Western", "goes by the month you were born in, and is mostly a modern jewellery custom"], ["Vedic", "goes by the planet ruling your sign or your moon sign, and is older"], ["Which to follow", "they often disagree; pick the tradition you actually follow, not both at once"]]} />
      </Panel>
      <p className="text-muted text-sm">Written for interest. A stone chosen by a chart reading, rather than by sun sign alone, is what a Vedic astrologer would advise.</p>
    </div>
  );
}

export function MonthGem({ p }) {
  const m = MONTH_GEMS.find((x) => x.month === p.month);
  const at = MONTH_GEMS.findIndex((x) => x.month === p.month);
  const sign = SIGN_GEMS[(at + 3) % 12];
  return (
    <div className="grid gap-5">
      <Panel title={`${m.month} birthstone`} out><Facts rows={[["Stone", m.stone], ["Said to stand for", m.means], ["Signs in this month", `${SIGN_GEMS[(at + 9) % 12].sign} and ${sign.sign}`]]} /></Panel>
      <Panel title="All twelve months"><Facts rows={MONTH_GEMS.map((x) => [x.month, x.stone])} /></Panel>
      <p className="text-muted text-sm">The modern birthstone list was settled by the American jewellery trade in 1912 and has been added to since. Older lists differ, which is why you sometimes see two stones for a month.</p>
    </div>
  );
}

export function NakGem({ p }) {
  const n = NAVRATNA.find((x) => x.planet === p.lord);
  return (
    <div className="grid gap-5">
      <Panel title={`${p.nakshatra} nakshatra`} out>
        <Facts rows={[["Nakshatra", p.nakshatra], ["Ruling planet", p.lord], ["Stone", n?.stone || p.stone], ["Substitutes", n?.also || "ask your astrologer"], ["Metal", n?.metal || "gold or silver"], ["Finger", n?.finger || "ring finger"], ["Day to begin", n?.day || "the planet's own day"], ["Mantra", n?.mantra || ""]]} />
      </Panel>
      <p className="text-muted text-sm">A nakshatra is the lunar mansion the Moon sat in at your birth, worked out from your birth time and place. The stone follows the planet that rules it.</p>
    </div>
  );
}
