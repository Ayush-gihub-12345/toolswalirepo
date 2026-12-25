// Jewellery: metal purity, the weights jewellers use around the world, ring and bangle sizes, alloys, chains and plating.
import { rows, trim } from "./make.js";

/* ---------- metals and purity ---------- */
// name | density g/cm³ | what it is
export const METALS = rows(`
24K gold (999)|19.3|Pure gold, too soft for most jewellery
22K gold (916)|17.7|The usual gold for Indian jewellery
21K gold (875)|17.2|Common in the Gulf
20K gold (833)|16.8|Seen in some Asian markets
18K gold (750)|15.6|The usual gold for fine and set jewellery
14K gold (585)|13.1|Hard-wearing, common in the US and Europe
10K gold (417)|11.6|The lowest that may be called gold in the US
9K gold (375)|11.3|The lowest that may be called gold in the UK
Fine silver (999)|10.49|Pure silver, soft
Sterling silver (925)|10.36|The usual silver for jewellery
Coin silver (900)|10.31|Older silver items
Platinum (950)|20.1|Dense, white and does not tarnish
Palladium (950)|12|Lighter and cheaper than platinum
Rhodium|12.41|Used as plating, not as a body metal
Titanium|4.51|Very light and strong
Stainless steel (316L)|8|Cheap, strong and skin friendly
Brass|8.5|Yellow base metal for fashion jewellery
Bronze|8.8|Warm brown base metal
Copper|8.96|Reddish, tarnishes
Nickel silver|8.7|White base metal with no silver in it
Tungsten carbide|14.5|Very hard, used for men's bands
Niobium|8.57|Anodises to colours, skin friendly
Aluminium|2.7|Very light fashion jewellery
Pewter|7.3|Soft cast base metal
`).map(([name, density, note]) => ({ name, density: Number(density), note, fine: Number((name.match(/\((\d{3})\)/) || [])[1] || 0) / 1000 }));

export const KARATS = [24, 22, 21, 20, 18, 14, 10, 9];
export const fineness = (k) => k / 24;
/** Hallmark number for a karat: 22K is 916. */
export const hallmark = (k) => Math.floor((k / 24) * 1000);

// The weights jewellers and gem dealers use. name | grams | where
export const WEIGHTS = rows(`
gram|1|Everywhere
milligram|0.001|Everywhere
kilogram|1000|Everywhere
carat|0.2|Gemstones, everywhere
point|0.002|One hundredth of a carat, for small diamonds
ratti|0.18125|India, for astrological gems
masha|0.972|India, eight ratti
tola|11.6638|India and Pakistan, a classic gold bar
bhori|11.6638|Bangladesh, also called a vori
sovereign|7.98805|South India, also called a pavan or pon
pavan|7.98805|Kerala and Tamil Nadu, eight grams of gold
baht|15.244|Thailand, gold bars and chains
tael (Hong Kong)|37.429|Hong Kong gold
tael (Taiwan)|37.5|Taiwan gold
chi|3.75|Vietnam, one tenth of a luong
luong|37.5|Vietnam, also called a cay
don|3.75|Korea, one of a pair of wedding rings is sold by this
momme|3.75|Japan, pearls are sold by this
mithqal|4.25|Middle East, old gold weight
dirham (jewellery)|3.125|Gulf states, gold souk weight
troy ounce|31.1035|Bullion, everywhere
pennyweight|1.55517|North American jewellers, also called dwt
grain|0.06479891|Pearls and old recipes
troy pound|373.242|Old bullion weight
avoirdupois ounce|28.3495|Everyday weight, not used for gold
`).map(([name, grams, where]) => ({ name, grams: Number(grams), where }));

/* ---------- ring sizes ---------- */
// The trade conversion chart, which is what jewellers actually work from: the scales do not line up by any formula.
// US size | inside circumference in mm | UK letter | Japan and India number
export const RING_TABLE = rows(`
3|44.2|F|4
3.5|45.5|F½|5
4|46.8|H|7
4.5|48.0|H½|8
5|49.3|J|9
5.5|50.6|J½|10
6|51.9|L|11
6.5|53.1|L½|12
7|54.4|N|13
7.5|55.7|N½|14
8|57.0|P|16
8.5|58.3|P½|17
9|59.5|R|18
9.5|60.8|R½|19
10|62.1|T|20
10.5|63.4|T½|22
11|64.6|V|23
11.5|65.9|V½|24
12|67.2|X|25
12.5|68.5|X½|26
13|69.7|Z|27
13.5|71.0|Z½|28
14|72.3|Z+1|29
14.5|73.6|Z+2|30
15|74.8|Z+3|31
15.5|76.1|Z+4|32
16|77.4|Z+5|33
`).map(([us, mm, uk, jp]) => ({ us: Number(us), mm: Number(mm), uk, jp, diameter: Number(mm) / Math.PI }));

/** The inside circumference in millimetres of a US ring size, interpolated between the sizes in the chart. */
export function usToMm(size) {
  const s = Number(size);
  const exact = RING_TABLE.find((r) => r.us === s);
  if (exact) return exact.mm;
  const below = [...RING_TABLE].reverse().find((r) => r.us < s), above = RING_TABLE.find((r) => r.us > s);
  if (!below) return RING_TABLE[0].mm + (s - RING_TABLE[0].us) * 2.55;
  if (!above) return RING_TABLE.at(-1).mm + (s - RING_TABLE.at(-1).us) * 2.55;
  return below.mm + ((above.mm - below.mm) * (s - below.us)) / (above.us - below.us);
}
/** The US size for an inside circumference in millimetres. */
export function mmToUs(mm) {
  const m = Number(mm);
  const below = [...RING_TABLE].reverse().find((r) => r.mm <= m), above = RING_TABLE.find((r) => r.mm > m);
  if (!below) return RING_TABLE[0].us - (RING_TABLE[0].mm - m) / 2.55;
  if (!above) return RING_TABLE.at(-1).us + (m - RING_TABLE.at(-1).mm) / 2.55;
  return below.us + ((above.us - below.us) * (m - below.mm)) / (above.mm - below.mm);
}
/** The row of the chart nearest a circumference. */
const nearestRing = (mm) => RING_TABLE.reduce((a, b) => (Math.abs(b.mm - mm) < Math.abs(a.mm - mm) ? b : a));
export const ukSize = (mm) => nearestRing(mm).uk;

// id | the full name | a short name for titles | how the size is written
export const RING_COUNTRIES = rows(`
us|US and Canada|US|number
uk|UK, Ireland and Australia|UK|letter
eu|Europe (ISO)|Europe|mm
in|India|India|number
jp|Japan, China and South America|Japan|number
ch|Switzerland|Switzerland|number
`).map(([id, label, short, kind]) => ({ id, label, short, kind }));

/** Every country's name for one ring size, from the inside circumference in millimetres. */
export function ringSizes(mm) {
  const row = nearestRing(mm), us = mmToUs(mm);
  return {
    us: trim(Math.round(us * 2) / 2, 1),
    uk: row.uk,
    eu: trim(mm, 1),
    in: row.jp,
    jp: row.jp,
    ch: trim(mm - 40, 1),
  };
}
export const RING_LIST = RING_TABLE.map((r) => ({ us: r.us, mm: r.mm, diameter: r.diameter }));

// Bangle sizes used in India: size number | inside diameter in inches
export const BANGLES = rows(`
2-0|2.000
2-2|2.125
2-4|2.250
2-6|2.375
2-8|2.500
2-10|2.625
2-12|2.750
2-14|2.875
3-0|3.000
3-2|3.125
3-4|3.250
`).map(([size, inch]) => ({ size, inch: Number(inch), mm: Number(inch) * 25.4, circumference: Number(inch) * 25.4 * Math.PI }));

// Chain and necklace lengths: name | inches | who it suits
export const CHAIN_LENGTHS = rows(`
Collar|13|Sits tight on the neck
Choker|16|At the base of the neck
Princess|18|The most common length, just below the collarbone
Matinee|22|On the chest, good over a kurta or shirt
Opera|30|Long, can be doubled
Rope|36|Very long, can be knotted or doubled
Bracelet (small)|6.5|A slim wrist
Bracelet (medium)|7|An average wrist
Bracelet (large)|7.5|A larger wrist
Anklet (small)|9|A slim ankle
Anklet (medium)|10|An average ankle
Anklet (large)|11|A larger ankle
`).map(([name, inch, note]) => ({ name, inch: Number(inch), note }));

// Chain styles and how heavy they are: style | grams per cm for 1 mm wide in silver
export const CHAIN_STYLES = rows(`
Cable|0.055|Round or oval links, the plainest chain
Curb|0.07|Flat twisted links that lie flat
Figaro|0.062|Short links with one long link between
Rope|0.085|Several strands twisted, looks solid
Box|0.075|Square links, strong and neat
Snake|0.09|Smooth and round, no gaps
Singapore|0.06|A twisted cable that sparkles
Wheat|0.08|Four strands woven, also called spiga
Byzantine|0.11|Heavy woven links
Mariner|0.072|Links with a bar across, like an anchor chain
Bead|0.05|Small balls on a wire
Herringbone|0.095|Flat and shiny, kinks if bent
Rolo|0.065|Round links of even size
Franco|0.085|Tight V-shaped links
Omega|0.1|A flat collar that holds its shape
`).map(([style, perCm, note]) => ({ style, perCm: Number(perCm), note }));

/** Weight of a chain: style, width in mm, length in cm and the metal's density (silver is the base). */
export const chainWeight = (perCm, widthMm, lengthCm, density = 10.36) => perCm * widthMm * lengthCm * (density / 10.36);

/* ---------- alloys and work ---------- */
// Making an alloy: karat and colour -> parts of gold, silver, copper and zinc in 100
export const ALLOYS = rows(`
22K yellow|91.6|5|3.4|0
21K yellow|87.5|6|6.5|0
18K yellow|75|15|10|0
18K rose|75|5|20|0
18K pink|75|9.5|15.5|0
18K white (palladium)|75|0|0|0
18K green|75|25|0|0
14K yellow|58.5|25|16.5|0
14K rose|58.5|9|32.5|0
14K white (nickel)|58.5|0|0|0
10K yellow|41.7|33|25.3|0
9K yellow|37.5|37|25.5|0
`).map(([name, gold, silver, copper, zinc]) => ({ name, gold: Number(gold), silver: Number(silver), copper: Number(copper), zinc: Number(zinc) }));

// Brown and Sharpe gauge, which jewellers use for wire and sheet: each gauge is 0.890526 times the one before.
export const BS_GAUGES = Array.from({ length: 31 }, (_, i) => i + 2).map((g) => ({ gauge: g, mm: Number((7.348 * 0.890526 ** (g - 2)).toFixed(3)) }));

// Settings and stones: how much bigger the seat is than the stone
export const SETTINGS = rows(`
Bezel|A rim of metal all round the stone|0.2|Safest for soft stones and for people who work with their hands
Prong (4 claws)|Four claws hold the stone|0.1|Lets the most light in, catches on clothes
Prong (6 claws)|Six claws hold the stone|0.1|Holds a round stone more safely than four
Channel|Stones sit in a groove between two walls|0.05|Good for a row of small stones
Pavé|Tiny stones held by beads of metal|0.05|Looks like a sheet of stones
Flush (gypsy)|The stone is sunk into the metal|0.1|Very safe, good for men's rings
Tension|The stone is held by the spring of the metal|0|Needs a hard stone and a skilled setter
Halo|Small stones ring a bigger one|0.1|Makes the centre stone look larger
Cluster|Several stones grouped as one head|0.1|A big look for a small budget
Invisible|Stones are grooved and slid onto rails|0|Looks like unbroken colour, hard to repair
`).map(([name, how, extra, note]) => ({ name, how, extra: Number(extra), note }));

/** Electroplating: how long to plate, from Faraday's law. */
export function plating({ area, thickness, density, current, grams, valence, efficiency = 0.95 }) {
  const mass = (area * thickness * 1e-4 * density) / 1000; // cm² × µm → grams
  const seconds = (mass * valence * 96485) / (grams * current * efficiency);
  return { mass: mass * 1000, minutes: seconds / 60 };
}
export const PLATING_METALS = rows(`
Gold|19.3|196.97|1|Hard gold for wear, 0.5 to 2.5 µm
Rhodium|12.41|102.91|3|White and hard, 0.1 to 0.25 µm on white gold
Silver|10.49|107.87|1|Bright but tarnishes, 2 to 5 µm
Nickel|8.9|58.69|2|An undercoat that stops copper migrating
Copper|8.96|63.55|2|An undercoat that levels the surface
Palladium|12|106.42|2|A white undercoat for people allergic to nickel
Ruthenium|12.45|101.07|3|Dark grey, very hard
`).map(([name, density, grams, valence, note]) => ({ name, density: Number(density), grams: Number(grams), valence: Number(valence), note }));

// Hallmarks: country | what is stamped | what it means
export const HALLMARKS = rows(`
India|BIS mark, purity number and a six-character HUID|Since 2021 gold jewellery must carry the BIS logo, the purity (such as 22K916) and a unique HUID code.
United Kingdom|Sponsor's mark, assay office, fineness and often a date letter|Four assay offices: London (leopard), Birmingham (anchor), Sheffield (rose) and Edinburgh (castle).
United States|A fineness mark such as 14K or 585, with the maker's mark|There is no government assay office; the maker is responsible for the mark being true.
Switzerland|A fineness number with the St Bernard dog head for watch cases|Swiss law requires a responsibility mark and a control mark on precious metal cases.
France|An eagle head for 18K gold, a boar or crab for silver|Old French marks tell you both purity and the period.
Italy|A fineness number with a province number and a star|Written as 750 and the maker's number, such as 123 AL.
China|A fineness mark such as Au750 or S925|The letters say the metal and the number its parts per thousand.
Turkey|A fineness number with the Turkish assay mark|Common finenesses are 916, 875 and 585.
UAE|A fineness number, often with a Dubai Central Laboratory mark|Gold in the souks is usually 22K (916) or 21K (875).
Russia|A fineness mark in a spade-shaped shield|Finenesses are given as 585, 750 and 958.
Netherlands|A fineness mark with the Dutch lion or sword|The Waarborg mark shows the piece was tested.
Portugal|A fineness mark with a head or an eagle|19.2K (800) is a traditional Portuguese gold.
`).map(([country, mark, means]) => ({ country, mark, means }));
