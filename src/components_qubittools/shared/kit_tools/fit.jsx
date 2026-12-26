"use client";

import { useState } from "react";
import { CLOTH, CUPS, GARMENTS, KID_SIZES, MEN_SHIRTS, SHOE_SYSTEMS, TAILOR, WIDTHS, WOMEN_SIZES, footLength, shoeSize, sisterSizes } from "@/lib/qubit-kits/sizes.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Field, Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const sysLabel = (id) => SHOE_SYSTEMS.find((s) => s.id === id)?.label || id;
const EVERY = ["uk", "us-men", "us-women", "eu", "cm", "in", "br", "mx"];

function ShoeTable({ mm }) {
  return <Facts rows={[["Foot length", `${trim(mm / 10, 1)} cm`], ["In inches", `${trim(mm / 25.4, 2)} in`], ...EVERY.map((id) => [sysLabel(id), String(shoeSize(id, mm))])]} />;
}

export function ShoeConvert({ p }) {
  const [size, setSize] = useState(p.from === "eu" ? "42" : p.from === "cm" ? "26" : "8");
  const mm = footLength(p.from, Number(size) || 0);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label={`${sysLabel(p.from)} size`} value={size} onChange={setSize} /></div>
      {mm > 0 ? (
        <>
          <Panel title={`${sysLabel(p.from)} ${size} is ${sysLabel(p.to)} ${shoeSize(p.to, mm)}`} out><ShoeTable mm={mm} /></Panel>
          <p className="text-muted text-sm">Sizes are matched through the length of the foot, which is the only thing the scales agree on. Brands still differ by up to half a size, so try before you buy where you can.</p>
        </>
      ) : <p className="text-muted text-sm">Enter a size above zero.</p>}
    </div>
  );
}

export function ShoeSizePage({ p }) {
  const mm = footLength(p.system, p.size);
  const age = p.kids ? KID_SIZES.find((k) => Math.abs(k.height - (mm / 10) * 6.5) < 12) : null;
  return (
    <div className="grid gap-5">
      <Panel title={`${p.kids ? "Children's " : ""}${sysLabel(p.system)} size ${trim(p.size, 1)}`} out><ShoeTable mm={mm} /></Panel>
      {p.kids && <Facts rows={[["Usually fits", age ? `a child of about ${age.age}` : "ages vary widely at this size"], ["Growing room", "leave about 1.2 cm in front of the longest toe"], ["Check the fit", "every two to three months while they are growing"]]} />}
      <p className="text-muted text-sm">Measure the foot in the evening, standing, with the socks you will wear. Add 1 cm to the longest toe for everyday shoes, and 1.5 cm for running shoes.</p>
    </div>
  );
}

export function ShoeWidth({ p }) {
  const w = WIDTHS.find((x) => x.code === p.code);
  return (
    <div className="grid gap-5">
      <Panel title={`Width ${w.code}`} out><Facts rows={[["Code", w.code], ["Name", w.name], ["What it means", w.note], ["Each step changes the width by", "about 5 mm"], ["Who it is for", /A/.test(w.code) && w.code !== "D" ? "narrow feet, which slide forward in standard shoes" : w.code === "D" || w.code === "B" ? "most people" : "wide feet, bunions, or feet that swell"]]} /></Panel>
      <Panel title="All the widths"><Facts rows={WIDTHS.map((x) => [x.code, `${x.name} — ${x.note.toLowerCase()}`])} /></Panel>
      <p className="text-muted text-sm">Width letters only mean something alongside a length: a 9 EE is wider than a 9 D, not longer. Measure across the ball of the foot where it is widest.</p>
    </div>
  );
}

export function DressSize({ p }) {
  const row = p.eu !== undefined ? WOMEN_SIZES.find((w) => w.eu === p.eu) || WOMEN_SIZES.reduce((a, b) => (Math.abs(b.eu - p.eu) < Math.abs(a.eu - p.eu) ? b : a)) : WOMEN_SIZES.find((w) => w.us === p.size) || WOMEN_SIZES[0];
  return (
    <div className="grid gap-5">
      <Panel title={`Size ${row.letter}`} out>
        <Facts rows={[["US", String(row.us)], ["UK", String(row.uk)], ["Europe", String(row.eu)], ["Italy", String(row.it)], ["France", String(row.fr)], ["India", String(row.in)], ["Letter", row.letter], ["Bust", `${row.bust} in`], ["Waist", `${row.waist} in`], ["Hips", `${row.hip} in`]]} />
      </Panel>
      <Panel title="The whole chart">
        <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead><tr>{["Letter", "US", "UK", "EU", "Bust", "Waist", "Hip"].map((h) => <th key={h} className="py-1 text-left font-semibold">{h}</th>)}</tr></thead>
            <tbody>{WOMEN_SIZES.map((w, i) => <tr key={i} className={`border-t border-[var(--line)] ${w.us === row.us ? "font-bold" : ""}`}><td className="py-1">{w.letter}</td><td>{w.us}</td><td>{w.uk}</td><td>{w.eu}</td><td>{w.bust}</td><td>{w.waist}</td><td>{w.hip}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
      <p className="text-muted text-sm">Clothing sizes are not standardised, and vanity sizing means a size 10 in one shop is a 12 in another. Measure yourself and go by the bust, waist and hip instead.</p>
    </div>
  );
}

export function ShirtSize({ p }) {
  const s = MEN_SHIRTS.find((x) => x.collar === p.collar) || MEN_SHIRTS[0];
  return (
    <div className="grid gap-5">
      <Panel title={`${s.collar} inch collar`} out><Facts rows={[["Collar", `${s.collar} in, ${trim(s.collar * 2.54, 1)} cm`], ["European size", String(s.eu)], ["Letter size", s.letter], ["Chest it fits", s.chest], ["Sleeve, regular", s.collar < 15 ? "32 to 33 in" : s.collar < 16.5 ? "33 to 34 in" : "34 to 35 in"]]} /></Panel>
      <Panel title="The whole chart"><Facts rows={MEN_SHIRTS.map((x) => [`${x.collar} in (EU ${x.eu})`, `${x.letter} — ${x.chest}`])} /></Panel>
      <p className="text-muted text-sm">Measure round the base of the neck and add a finger's width. If you can slide two fingers under a done-up collar, it fits.</p>
    </div>
  );
}

export function KidSize({ p }) {
  const k = KID_SIZES.find((x) => x.age === p.age) || KID_SIZES[0];
  return (
    <div className="grid gap-5">
      <Panel title={`Size for ${k.age}`} out><Facts rows={[["Age", k.age], ["Height", `${k.height} cm`], ["US size", k.us], ["UK size", k.uk], ["European size", k.eu]]} /></Panel>
      <Panel title="The whole chart"><Facts rows={KID_SIZES.map((x) => [x.age, `${x.height} cm — US ${x.us}, UK ${x.uk}, EU ${x.eu}`])} /></Panel>
      <p className="text-muted text-sm">Children's sizes go by height rather than age, and children of the same age differ by a lot. Measure the child standing against a wall, without shoes.</p>
    </div>
  );
}

export function SizeChart({ p }) {
  const g = GARMENTS.find((x) => x.id === p.garment);
  const rows = g.who === "women" || p.garment === "dress" || p.garment === "top" ? WOMEN_SIZES.map((w) => [`${w.letter} (US ${w.us}, UK ${w.uk}, EU ${w.eu})`, `bust ${w.bust}, waist ${w.waist}, hip ${w.hip} in`])
    : p.garment === "kids" || p.garment === "baby" ? KID_SIZES.map((k) => [k.age, `${k.height} cm — US ${k.us}, UK ${k.uk}, EU ${k.eu}`])
      : p.garment === "shirt" ? MEN_SHIRTS.map((s) => [`${s.collar} in collar (EU ${s.eu})`, `${s.letter} — ${s.chest}`])
        : p.garment === "rings" ? [["US 5", "49.3 mm"], ["US 6", "51.9 mm"], ["US 7", "54.4 mm"], ["US 8", "57.0 mm"], ["US 9", "59.5 mm"], ["US 10", "62.1 mm"], ["US 11", "64.6 mm"], ["US 12", "67.2 mm"]]
          : p.garment === "gloves" ? [["XS", "17 cm round the palm"], ["S", "18 to 19 cm"], ["M", "20 to 21 cm"], ["L", "22 to 23 cm"], ["XL", "24 to 25 cm"], ["XXL", "26 cm and over"]]
            : p.garment === "hats" ? [["S", "54 to 55 cm round the head"], ["M", "56 to 57 cm"], ["L", "58 to 59 cm"], ["XL", "60 to 61 cm"], ["XXL", "62 to 63 cm"]]
              : p.garment === "socks" ? [["UK 3 to 5", "EU 35 to 38"], ["UK 6 to 8", "EU 39 to 42"], ["UK 9 to 11", "EU 43 to 46"], ["UK 12 to 14", "EU 47 to 50"]]
                : p.garment === "belts" ? [["S", "waist 28 to 30 in, belt 34 in"], ["M", "waist 32 to 34 in, belt 38 in"], ["L", "waist 36 to 38 in, belt 42 in"], ["XL", "waist 40 to 42 in, belt 46 in"]]
                  : p.garment === "trousers" ? [["30", "waist 30 in, hip 36 in"], ["32", "waist 32 in, hip 38 in"], ["34", "waist 34 in, hip 40 in"], ["36", "waist 36 in, hip 42 in"], ["38", "waist 38 in, hip 44 in"], ["40", "waist 40 in, hip 46 in"]]
                    : p.garment === "suit" ? [["36R", "chest 36 in, regular"], ["38R", "chest 38 in, regular"], ["40R", "chest 40 in, regular"], ["42R", "chest 42 in, regular"], ["44R", "chest 44 in, regular"], ["46R", "chest 46 in, regular"]]
                      : p.garment === "tshirt" ? [["XS", "chest 32 to 34 in"], ["S", "chest 35 to 37 in"], ["M", "chest 38 to 40 in"], ["L", "chest 41 to 43 in"], ["XL", "chest 44 to 46 in"], ["XXL", "chest 47 to 49 in"]]
                        : p.garment === "jeans-women" ? WOMEN_SIZES.map((w) => [`US ${w.us} (UK ${w.uk})`, `waist ${w.waist}, hip ${w.hip} in`])
                          : WOMEN_SIZES.map((w) => [`${w.letter} (US ${w.us})`, `bust ${w.bust}, waist ${w.waist}, hip ${w.hip} in`]);
  const how = { dress: "Bust at the fullest part, waist at the narrowest, hips 20 cm below the waist.", top: "Bust at the fullest part, with a bra on and the tape level.", "jeans-women": "Waist where you actually wear the jeans, and hips at the fullest part.", skirt: "Waist at the narrowest point and hips at the fullest.", "coat-women": "Over the clothes you would wear under the coat.", shirt: "Round the base of the neck, plus a finger's width.", trousers: "Waist where the waistband sits, and the inside leg from crotch to floor.", suit: "Chest under the arms, with a shirt on, the tape level at the back.", tshirt: "Chest at the fullest part, tape level.", kids: "Height against a wall without shoes, and chest at the fullest part.", baby: "Length lying down, and weight.", socks: "By shoe size.", gloves: "Round the palm at the knuckles, not including the thumb.", hats: "Round the head about a centimetre above the ears.", rings: "The inside circumference of a ring that fits.", belts: "Through the belt loops of trousers that fit, or waist plus two inches." }[p.garment];
  return (
    <div className="grid gap-5">
      <Panel title={`${g.label} sizes`} out><Facts rows={rows} /></Panel>
      <Panel title="How to measure"><p className="text-sm">{how}</p></Panel>
      <p className="text-muted text-sm">Charts differ between brands, so use this as a starting point and check the shop&apos;s own chart against your measurements before ordering.</p>
    </div>
  );
}

export function Bra({ p }) {
  const ukCups = CUPS["uk-us"].map((c) => c.split(" ")[0]);
  const scale = p.scale || "uk";
  const inches = scale === "eu" || scale === "fr" ? (scale === "eu" ? p.band - 10 : p.band - 15) : scale === "au" ? p.band + 20 : p.band;
  const cupIndex = (scale === "uk" ? ukCups : CUPS.eu).indexOf(p.cup) >= 0 ? (scale === "uk" ? ukCups : CUPS.eu).indexOf(p.cup) : 0;
  const sisters = sisterSizes(inches, cupIndex);
  const us = ["AA", "A", "B", "C", "D", "DD", "DDD", "G", "H", "I", "J", "K"];
  return (
    <div className="grid gap-5">
      <Panel title={`${p.band}${p.cup}${scale === "uk" ? "" : ` (${scale === "eu" ? "European" : scale === "fr" ? "French" : "Australian"})`}`} out>
        <Facts rows={[["Under the bust", `${inches} in, ${trim(inches * 2.54, 0)} cm`], ["Cup step", `${cupIndex} inch${cupIndex === 1 ? "" : "es"} of difference`], ["UK", `${inches}${ukCups[cupIndex]}`], ["US", `${inches}${us[Math.min(cupIndex, us.length - 1)]}`], ["European", `${inches + 10}${CUPS.eu[cupIndex]}`], ["French", `${inches + 15}${CUPS.eu[cupIndex]}`], ["Australian", `${(inches - 20) / 2}${ukCups[cupIndex]}`]]} />
      </Panel>
      <Panel title="Sister sizes"><Facts rows={sisters.map((s) => [`${s.band}${s.cup}`, s.band === inches ? "your size" : s.band < inches ? "tighter band, bigger cup" : "looser band, smaller cup"])} /></Panel>
      <p className="text-muted text-sm">The band carries most of the weight and should be snug. If the band rides up at the back, go down a band and up a cup: the cup stays the same size.</p>
    </div>
  );
}

export function TailorGuide({ p }) {
  const t = TAILOR.find((x) => x.garment === p.garment);
  const list = t.measures.split(/,\s*/);
  return (
    <div className="grid gap-5">
      <Panel title={`Measurements for a ${t.garment.toLowerCase()}`} out>
        <ol className="grid list-decimal gap-1.5 pl-5 text-sm">{list.map((m) => <li key={m}>{m[0].toUpperCase()}{m.slice(1)}</li>)}</ol>
      </Panel>
      <Panel title="Taking them">
        <Facts rows={[["Clothes", "measure over close-fitting clothes, not over a jumper"], ["Tape", "snug but not tight: you should fit a finger under it"], ["Lengths", "from the shoulder bone down, with the person standing straight"], ["Write down", "every measurement in one unit, and date the list"], ["Ease", "the tailor adds the ease; do not add it yourself"]]} />
      </Panel>
      <p className="text-muted text-sm">Give the tailor measurements, not sizes. If you are sending them to be stitched remotely, send a photograph of a garment that already fits as well.</p>
    </div>
  );
}

export function Cloth({ p }) {
  const c = CLOTH.find((x) => x.garment === p.garment);
  const [width, setWidth] = useState("44");
  const w = Number(width) || 44;
  const metres = c.metres * (44 / w);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Field label="Cloth width (inches)"><select className="input" value={width} onChange={(e) => setWidth(e.target.value)}>{["36", "44", "54", "58", "60"].map((x) => <option key={x}>{x}</option>)}</select></Field></div>
      <Panel title={`Cloth for a ${c.garment.toLowerCase()}`} out>
        <Facts rows={[[`At ${w} inches wide`, `${trim(metres, 2)} m`], ["In yards", `${trim(metres * 1.0936, 2)} yd`], ["At 44 inches", `${trim(c.metres, 2)} m`], ["Add for matching a print or stripe", `${trim(metres * 0.15, 2)} m`], ["Buy", `${trim(metres * 1.15, 2)} m to be safe`]]} />
      </Panel>
      {c.note && <p className="text-sm">{c.note}.</p>}
      <p className="text-muted text-sm">Wider cloth goes further, so the same garment needs less of it. Wash cotton and linen before cutting: they shrink, and a stitched garment cannot shrink neatly.</p>
    </div>
  );
}
