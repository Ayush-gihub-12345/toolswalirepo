// The second set of kit tools: jewellery, gemstones, drawings, sound, OCR, signing, maps, and hair, skin and sizes.
// One screen and a table of data make many tools, as in qubit-tools-kits.js. After changing this list run
// node scripts/build-kits.mjs
import { range, slug, trim } from "./qubit-kits/make.js";
import { ALLOYS, BANGLES, BS_GAUGES, CHAIN_LENGTHS, CHAIN_STYLES, HALLMARKS, KARATS, METALS, PLATING_METALS, RING_COUNTRIES, RING_LIST, SETTINGS, WEIGHTS, hallmark, ringSizes } from "./qubit-kits/jewel.js";
import { CLARITY, COLOURS, GEMS, MONTH_GEMS, NAVRATNA, SHAPES, SIGN_GEMS } from "./qubit-kits/gems.js";
import { EPSG, GIS_FORMATS, SCALES, UTM_ZONES } from "./qubit-kits/gis.js";
import { AUDIO_IN, AUDIO_OUT, BITRATES, SAMPLE_RATES } from "./qubit-kits/media.js";
import { LAYOUTS, OCR_LANGS } from "./qubit-kits/ocr.js";
import { FORM_SPECS, PHOTO_SIZES, SIGN_TOOLS } from "./qubit-kits/sign.js";
import { CLOTH, CUPS, GARMENTS, KID_SIZES, KID_SHOES, MEN_SHIRTS, SHOE_RANGE, SHOE_SYSTEMS, TAILOR, WIDTHS, WOMEN_SIZES } from "./qubit-kits/sizes.js";
import { ACTIVES, BEAUTY_MORE, DEVELOPERS, HAIR_TOOLS, LEVELS, NAIL_SIZES, SKIN_TOOLS, TONES } from "./qubit-kits/beauty.js";
import { ALIASES } from "./qubit-tools-alias.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { KIT_CATEGORIES2 } from "./qubit-tools-kit-cats2.js";

export { KIT_CATEGORIES2 };
const TARGET = 10100;

// Nothing is built when this file is imported: a Worker has only a few hundred milliseconds to start up.
// The list is made the first time something asks for it, and kept for the life of the isolate.
let made = null;
export const skipped = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES2.map((c) => [c.id, c]));
  // Addresses the calculators already answer. A page here never takes one of them, so nothing existing moves.
  const TAKEN = new Set([...CALC_IDS, ...Object.keys(ALIASES)]);
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = slug(name)) {
    if (TAKEN.has(id)) { skipped.push(id); return; }
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c.icon, tone: c.tone, keywords, kit, p });
  }
  const nice = (s) => s.replace(/^./, (c) => c.toUpperCase());
  // UK sizes carry a half mark, which must survive into the address: A and A½ are different sizes.
  const sizeSlug = (size) => slug(String(size).replace(/½/g, " half").replace(/\+/g, " plus "));

  /* ---------- jewellery ---------- */
  // The weights jewellers work in, converted both ways against the ones they compare against most.
  const HUBS = ["gram", "tola", "troy ounce", "carat", "ratti"];
  for (const from of WEIGHTS) for (const to of WEIGHTS) {
    if (from.name === to.name) continue;
    if (!HUBS.includes(from.name) && !HUBS.includes(to.name)) continue;
    add("jewellery", "weights", "Jewellers' weights", "jewelWeight", `${nice(from.name)} to ${to.name} converter`, `Turn ${from.name} into ${to.name} for gold, silver and gemstones, with a table of common amounts.`, { from: from.name, to: to.name }, "gold weight conversion jeweller");
  }
  for (const k of KARATS) {
    add("jewellery", "purity", "Gold purity", "karat", `${k}K gold purity and hallmark`, `What ${k} karat gold means: its ${hallmark(k)} hallmark, how much is pure gold, and what it is used for.`, { karat: k }, "gold purity fineness hallmark bis 916 750");
    for (const w of WEIGHTS.filter((x) => ["gram", "tola", "sovereign", "pavan", "baht", "troy ounce", "pennyweight", "bhori", "masha", "kilogram"].includes(x.name)))
      add("jewellery", "value", "Gold and silver value", "metalValue", `${k}K gold price per ${w.name} calculator`, `Work out the value of ${k}K gold by the ${w.name} from the rate you were quoted, with making charges and tax.`, { karat: k, unit: w.name }, "gold rate today value making charges gst");
  }
  for (const m of METALS.filter((x) => /^(Fine silver|Sterling silver|Coin silver|Platinum|Palladium)/.test(x.name)))
    for (const w of WEIGHTS.filter((x) => ["gram", "tola", "troy ounce", "kilogram", "pennyweight", "baht"].includes(x.name)))
      add("jewellery", "value", "Gold and silver value", "metalValue", `${m.name.replace(/ \(\d+\)/, "")} price per ${w.name}`, `Work out what ${m.name.replace(/ \(\d+\)/, "").toLowerCase()} is worth by the ${w.name} at the rate you were quoted, with making and tax.`, { metal: m.name, unit: w.name }, "silver platinum rate value weight", `${slug(m.name.replace(/ \(\d+\)/, ""))}-price-per-${slug(w.name)}`);
  for (let i = 0; i < KARATS.length; i++) for (let j = i + 1; j < KARATS.length; j++)
    add("jewellery", "purity", "Gold purity", "karatCompare", `${KARATS[i]}K vs ${KARATS[j]}K gold`, `How ${KARATS[i]} karat and ${KARATS[j]} karat gold differ in purity, colour, strength, price and what each suits.`, { a: KARATS[i], b: KARATS[j] }, "gold karat comparison which is better");
  for (const h of HALLMARKS) add("jewellery", "hallmarks", "Hallmarks by country", "hallmark", `${h.country} gold hallmark guide`, `What the marks stamped on gold and silver in ${h.country} mean, and how to read them.`, { country: h.country }, "assay mark purity stamp identify");
  // Only the metals a jeweller buys by the gram; steel, brass and the rest are already in Material weights.
  const PRECIOUS = METALS.filter((m) => /gold|silver|platinum|palladium|rhodium/i.test(m.name));
  for (const m of PRECIOUS) {
    for (const [shape, label] of [["wire", "wire"], ["sheet", "sheet"], ["tube", "tube"], ["bar", "bar"], ["bead", "beads"]])
      add("jewellery", "weight", "Metal weight", "metalWeight", `${m.name} ${label} weight calculator`, `Work out the weight of ${m.name.toLowerCase()} ${label} from its size, and what it costs at your metal rate.`, { metal: m.name, shape }, "metal weight gram price jewellery making");
    add("jewellery", "casting", "Casting", "casting", `${m.name} casting weight from wax`, `Weigh your wax model and find how much ${m.name.toLowerCase()} the casting will need.`, { metal: m.name }, "lost wax casting weight sprue");
  }
  for (const a of ALLOYS) add("jewellery", "alloys", "Alloys", "alloy", `${a.name} gold alloy mixer`, `How much fine gold, silver, copper and zinc to weigh out for ${a.name} gold.`, { name: a.name }, "alloy recipe karat mixing refining");
  for (const pm of PLATING_METALS) add("jewellery", "plating", "Plating", "plating", `${pm.name} plating time calculator`, `Work out the bath time and metal used to plate ${pm.name.toLowerCase()} to the thickness you want.`, { metal: pm.name }, "electroplating micron faraday rhodium");
  for (const s of SETTINGS) add("jewellery", "settings", "Stone settings", "setting", `${s.name} setting size calculator`, `Seat and metal sizes for a ${s.name.toLowerCase()} setting, and what it suits.`, { name: s.name }, "stone setting bezel prong seat size");
  for (const g of BS_GAUGES) add("jewellery", "gauge", "Wire and sheet gauge", "gauge", `${g.gauge} gauge wire and sheet size`, `What ${g.gauge} gauge means in millimetres and inches on the Brown and Sharpe scale jewellers use.`, { gauge: g.gauge }, "b&s awg wire thickness sheet metal");
  for (const c of CHAIN_STYLES) add("jewellery", "chains", "Chains", "chain", `${c.style} chain weight calculator`, `How much a ${c.style.toLowerCase()} chain weighs for your width and length, and what the style is like to wear.`, { style: c.style }, "chain weight gram length style");
  for (const c of CHAIN_STYLES) for (const m of PRECIOUS.filter((x) => !/rhodium/i.test(x.name)))
    add("jewellery", "chainMetal", "Chain weight by metal", "chain", `${m.name.replace(/ \(\d+\)/, "")} ${c.style.toLowerCase()} chain weight`, `What a ${c.style.toLowerCase()} chain in ${m.name.replace(/ \(\d+\)/, "").toLowerCase()} weighs for your width and length, and its value.`, { style: c.style, metal: m.name }, "chain weight gram gold silver price", `${slug(m.name.replace(/ \(\d+\)/, ""))}-${slug(c.style)}-chain-weight`);
  for (const l of CHAIN_LENGTHS) add("jewellery", "chains", "Chains", "chainLength", `${l.name} chain length guide`, `Where a ${l.inch} inch ${l.name.toLowerCase()} chain sits, who it suits, and the same length in centimetres.`, { name: l.name }, "necklace length inches cm guide");
  const JEWEL_TOOLS = `
  making-charges|Making charges calculator|Work out making charges per gram or as a share, with tax, on a gold bill.
  gold-bill|Gold jewellery bill checker|Check a jeweller's bill line by line: weight, rate, making, stones and tax.
  gold-loan|Gold loan amount calculator|How much a lender will give against your gold at their rate and loan-to-value.
  melt-value|Scrap gold melt value|What old gold is worth by weight and purity, less the refining loss.
  exchange-value|Old gold exchange calculator|What you get when you trade old jewellery for new, after deductions.
  purity-test|Gold purity from weight in water|Work out purity from dry weight and weight in water.
  karat-change|Karat raising and lowering|How much fine gold or alloy to add to change the karat of a batch.
  silver-value|Silver value calculator|Value of silver by weight and purity at your rate.
  platinum-value|Platinum value calculator|Value of platinum by weight and purity at your rate.
  stone-weight-deduct|Net gold weight calculator|Take the stone weight off a gross weight to get the gold you are paying for.
  wastage|Wastage and loss calculator|How much metal a job loses in filing, polishing and casting.
  solder-amount|Solder quantity calculator|How much solder a seam of a given length needs.
  jump-ring|Jump ring aspect ratio|Work out the ratio from wire and mandrel, and which weave it suits.
  chainmaille|Chainmaille ring count|How many rings a weave needs for the length you want.
  bead-count|Bead count for a strand|How many beads of a size fill a necklace or bracelet.
  knot-spacing|Knotted strand length|How much longer a knot between each pearl makes a strand.
  pearl-strand|Pearl strand calculator|Pearls, length and clasp for a strand you are stringing.
  bail-size|Bail and pendant size guide|Pick a bail that fits your chain and pendant.
  ring-metal|Ring metal weight calculator|Metal needed for a plain band of your size, width and thickness.
  bangle-metal|Bangle metal weight calculator|Metal needed for a bangle of your size, section and metal.
  earring-wire|Earring wire length calculator|Work out the wire a pair of hooks, hoops or studs needs, and what it weighs.
  ring-resize-metal|Ring resizing metal calculator|Metal to add or take out to change a ring by sizes.
  engraving-cost|Engraving cost estimator|Price engraving by characters, lines and method.
  polish-time|Polishing time estimator|How long a piece takes to polish by its shape and finish.
  stone-count-price|Stone count and price|Price a row or cluster of small stones by count and size.
  karat-mix|Mixed karat average purity|The average purity of pieces of different karats weighed together.
  hallmark-charges|Hallmarking charge calculator|What hallmarking costs for a batch of pieces.
  display-stock|Jewellery stock value|Value a tray or a shop's stock by weight, purity and rate.
  gold-sip|Gold savings scheme calculator|What a monthly gold savings scheme adds up to.
  gold-vs-fd|Gold against a fixed deposit|Compare putting money in gold with putting it in a deposit.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
  for (const [id, name, about] of JEWEL_TOOLS) add("jewellery", "work", "At the bench and the counter", "jewelCalc", name, about, { tool: id }, "jewellery shop calculator gold", id);

  /* ---------- ring and bangle sizes ---------- */
  for (const a of RING_COUNTRIES) for (const b of RING_COUNTRIES) {
    if (a.id === b.id) continue;
    add("ring-sizes", "convert", "Ring size converters", "ringConvert", `${a.short} to ${b.short} ring size`, `Change a ring size from the ${a.short} scale to the ${b.short} scale, with the inside diameter and circumference in millimetres.`, { from: a.id, to: b.id }, "ring size conversion chart");
  }
  for (const r of RING_LIST) for (const c of RING_COUNTRIES.filter((x) => x.id !== "us"))
    add("ring-sizes", "us", "A US size in other countries", "ringSize", `US ring size ${trim(r.us, 1)} in ${c.label}`, `What US ring size ${trim(r.us, 1)} is called in ${c.label}, with the inside diameter and circumference.`, { us: r.us, to: c.id }, "ring size chart conversion", `us-ring-size-${slug(String(r.us))}-in-${c.id}`);
  // The same pages the other way round: a UK letter, a Japanese number or an Indian number in every other country.
  // Those scales step more coarsely than the US one, so each size is listed once, not once for every US size that lands on it.
  for (const from of RING_COUNTRIES.filter((x) => x.id !== "us" && x.id !== "eu")) {
    const seen = new Set();
    for (const r of RING_LIST) {
      const size = ringSizes(r.mm)[from.id];
      if (seen.has(size)) continue;
      seen.add(size);
      for (const to of RING_COUNTRIES.filter((x) => x.id !== from.id))
        add("ring-sizes", from.id, `A ${from.short} size in other countries`, "ringSize", `${from.short} ring size ${size} in ${to.short}`, `What ${from.short} ring size ${size} is called in ${to.label}, with the inside diameter and circumference.`, { from: from.id, size, to: to.id }, "ring size chart conversion", `${from.id}-ring-size-${sizeSlug(size)}-in-${to.id}`);
    }
  }
  for (const mm of range(44, 70)) add("ring-sizes", "mm", "A size in millimetres", "ringMm", `${mm} mm ring size`, `Which ring size a ${mm} mm inside circumference is in the US, UK, Europe, India and Japan.`, { mm }, "ring size mm circumference diameter");
  for (const b of BANGLES) add("ring-sizes", "bangle", "Bangle sizes", "bangle", `${b.size} bangle size in cm and inches`, `What bangle size ${b.size} means: its inside diameter in inches, centimetres and millimetres.`, { size: b.size }, "bangle size chart india kangan 2-6");
  for (const [id, name, about] of `
  ring-size-from-string|Ring size from a string or paper strip|Measure your finger with a strip of paper and read off your size.
  ring-size-from-ring|Ring size from a ring you own|Measure a ring that already fits and read off the size in every country.
  ring-resize-cost|Ring resizing cost estimator|What it costs to take a ring up or down, by metal, width and number of sizes.
  wide-band-size|Wide band size adjuster|How much larger a wide band has to be to feel the same as a thin one.
  knuckle-ring-size|Ring size for a large knuckle|Pick a size that passes the knuckle and still fits.
  bangle-size-from-hand|Bangle size from your hand|Measure across your hand and find your bangle size.
  bangle-size-from-bangle|Bangle size from a bangle you own|Measure a bangle that fits and find its size.
  ring-size-swell|Ring size for swollen fingers|Allow for fingers that swell in heat, flights or pregnancy.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("ring-sizes", "measure", "Measuring and fitting", "ringTool", name, about, { tool: id }, "ring size measure at home", id);

  /* ---------- gemstones ---------- */
  const WEIGHT_SHAPES = SHAPES;
  for (const g of GEMS) {
    add("gemstones", "stones", "Stone by stone", "gem", `${g.name}: hardness, density and care`, `What ${g.name.toLowerCase()} is: its hardness, density, refractive index, colours, treatments and how to look after it.`, { name: g.name }, "gemstone properties identify care hardness", `${slug(g.name)}-gemstone`);
    for (const s of WEIGHT_SHAPES)
      add("gemstones", "weight", "Weight from measurements", "gemWeight", `${g.name} ${s.shape.toLowerCase()} carat weight`, `Measure a ${s.shape.toLowerCase()} ${g.name.toLowerCase()} and work out its carat weight, grams and ratti.`, { gem: g.name, shape: s.shape }, "gem weight estimate mm carat ratti", `${slug(g.name)}-${slug(s.shape)}-carat-weight`);
  }
  for (const g of GEMS) add("gemstones", "care", "Cleaning and care", "gemCare", `Can you clean ${g.name.toLowerCase()} in an ultrasonic?`, `Whether ${g.name.toLowerCase()} is safe in an ultrasonic or steam cleaner, and how to clean and store it instead.`, { name: g.name, care: true }, "gemstone cleaning ultrasonic steam safe care", `clean-${slug(g.name)}-ultrasonic`);
  for (const c of CLARITY) add("diamond-sizes", "clarity", "Clarity grades", "diamondGrade", `Diamond clarity ${c.code} explained`, `What the diamond clarity grade ${c.code} (${c.name.toLowerCase()}) means, and whether it shows to the eye.`, { clarity: c.code }, "diamond clarity grade gia chart", `diamond-clarity-${c.code.toLowerCase()}`);
  for (const c of COLOURS) add("diamond-sizes", "colour", "Colour grades", "diamondGrade", `Diamond colour ${c} explained`, `What the diamond colour grade ${c} looks like, where it sits on the scale, and which metals suit it.`, { colour: c }, "diamond colour grade gia d e f g", `diamond-colour-${c.toLowerCase()}`);

  /* ---------- gemstone astrology ---------- */
  for (const n of NAVRATNA) {
    add("gem-astrology", "planets", "Stone for each planet", "navratna", `${n.stone} for ${n.planet}: who should wear it`, `${n.stone} is the stone of ${n.planet}: the metal, finger, day, mantra and the substitutes if it is out of reach.`, { planet: n.planet }, "navratna gemstone astrology wear which finger", `${slug(n.stone)}-for-${slug(n.planet)}`);
    add("gem-astrology", "weight", "How heavy a stone to wear", "gemRatti", `${n.stone} weight in ratti for your body weight`, `How many ratti of ${n.stone.toLowerCase()} are usually advised for your body weight, and the same in carats and grams.`, { stone: n.stone }, "ratti weight body weight carat gemstone");
  }
  for (const s of SIGN_GEMS) add("gem-astrology", "signs", "Stone for each sign", "signGem", `Lucky gemstone for ${s.sign}`, `The western birthstone and the Vedic stone for ${s.sign}, its ruling planet, and how each is worn.`, { sign: s.sign }, "zodiac birthstone lucky stone rashi ratna", `lucky-gemstone-for-${slug(s.sign)}`);
  const NAKSHATRAS = "Ashwini, Bharani, Krittika, Rohini, Mrigashira, Ardra, Punarvasu, Pushya, Ashlesha, Magha, Purva Phalguni, Uttara Phalguni, Hasta, Chitra, Swati, Vishakha, Anuradha, Jyeshtha, Mula, Purva Ashadha, Uttara Ashadha, Shravana, Dhanishta, Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada, Revati".split(", ");
  const NAK_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
  NAKSHATRAS.forEach((n, i) => {
    const lord = NAK_LORDS[i % 9], stone = NAVRATNA.find((x) => x.planet === lord);
    add("gem-astrology", "nakshatra", "Stone for each nakshatra", "nakGem", `Gemstone for ${n} nakshatra`, `The stone for ${n} nakshatra, whose lord is ${lord}: which to wear, in which metal, and on which finger.`, { nakshatra: n, lord, stone: stone?.stone || "Ruby" }, "nakshatra gemstone birth star ratna", `gemstone-for-${slug(n)}-nakshatra`);
  });
  for (const m of MONTH_GEMS) add("gem-astrology", "months", "Birthstone by month", "monthGem", `${m.month} birthstone`, `The birthstone for ${m.month}, what it is said to stand for, and what the stone is actually like to wear.`, { month: m.month }, "birthstone month meaning jewellery");
  for (const [id, name, about] of `
  gem-finger|Which finger for a gemstone|The finger and hand each planet's stone is worn on, and why.
  gem-day|Day and time to wear a new stone|The day, hour and simple steps for first wearing a stone.
  gem-metal|Metal for your gemstone|Which metal each planet's stone is set in, and what to use instead.
  gem-substitute|Gemstone substitute finder|A cheaper stone with the same purpose when the main one is out of reach.
  gem-combination|Gemstones you should not wear together|Which stones are said to clash, which go together, and why.
  gem-cleanse|Gemstone cleansing guide|How to clean and energise a stone before wearing it.
  gem-test|Is my gemstone real?|Simple checks at home, and the tests only a lab can do.
  gem-certificate|Gem certificate reader|What every line on a gem laboratory report means, in plain words.
  gem-price|Gemstone price calculator|Price a stone by carat, quality and the rate you were quoted.
  gem-ring-size|Gemstone ring metal weight|Metal and seat size for mounting your stone in a ring.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("gem-astrology", "guides", "Wearing a stone", "gemGuide", name, about, { tool: id }, "gemstone astrology guide", id);

  /* ---------- DXF ---------- */
  for (const [id, name, about] of `
  dxf-viewer|DXF viewer|Open a DXF drawing and look at it layer by layer.
  dxf-to-svg|DXF to SVG converter|Turn a DXF drawing into an SVG for the web or for cutting.
  dxf-to-png|DXF to PNG converter|Save a DXF drawing as a picture at the size you choose.
  dxf-to-pdf|DXF to PDF converter|Put a DXF drawing on a PDF page at the paper size and scale you choose.
  dxf-to-gcode|DXF to G-code converter|Turn drawing outlines into G-code for a laser or router.
  dxf-measure|DXF measure tool|Total line length, closed areas and the size of the drawing.
  dxf-layers|DXF layer list|Every layer in a drawing, with how many objects are on each.
  dxf-entities|DXF entity counter|How many lines, arcs, circles, polylines and texts a drawing holds.
  dxf-text-extract|DXF text extractor|Pull every piece of text out of a drawing, with the layer it sits on.
  dxf-bounding-box|DXF size and bounding box|The width, height and corner coordinates of everything in a drawing.
  dxf-units|DXF unit checker|Which units a drawing was saved in, and what it measures in millimetres and inches.
  dxf-scale|DXF scale changer|Scale a drawing up or down and save it again.
  dxf-layer-split|DXF layer splitter|Save each layer of a drawing as a DXF of its own, ready to cut.
  dxf-clean|DXF cleaner|Drop empty layers and objects of zero length.
  dwg-version|DWG version checker|Which release of AutoCAD saved a DWG file, read from its first bytes.
  dxf-version|DXF version checker|Which release a DXF was written for, and what that means for opening it.
  svg-to-dxf|SVG to DXF converter|Turn an SVG outline into a DXF for CAD and CAM.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("dxf-tools", "", "", "dxf", name, about, { tool: id }, "cad drawing autocad convert laser cnc", id);

  /* ---------- audio ---------- */
  for (const from of AUDIO_IN) for (const to of AUDIO_OUT) {
    if (from.id === to.id) continue;
    add("audio-convert", "convert", "Converters", "audio", `${from.name} to ${to.name} converter`, `Turn a ${from.name} file into ${to.name} in your browser, with the quality you choose.`, { from: from.id, to: to.id }, "audio convert online free no upload", `${from.id}-to-${to.id}`);
  }
  for (const from of AUDIO_IN) for (const b of BITRATES)
    add("audio-convert", "quality", "Converting at a set quality", "audio", `${from.name} to ${b} kbps MP3`, `Turn a ${from.name} file into an MP3 at ${b} kbit/s, and see how large the file comes out.`, { from: from.id, to: "mp3", bitrate: b }, "convert mp3 bitrate quality", `${from.id}-to-${b}-kbps-mp3`);
  for (const b of BITRATES) add("audio-convert", "bitrate", "MP3 quality", "audioBitrate", `Convert audio to ${b} kbps MP3`, `Make an MP3 at ${b} kbit/s from any sound file, and see how big the file will be.`, { bitrate: b }, "mp3 bitrate quality compress size", `convert-to-${b}-kbps-mp3`);
  for (const from of AUDIO_IN) for (const r of [8000, 16000, 22050, 44100, 48000])
    add("audio-convert", "fromRate", "Converting and resampling", "audio", `${from.name} to ${r / 1000} kHz WAV`, `Turn a ${from.name} file into a WAV at ${r} samples a second, for a game, a phone system or a studio.`, { from: from.id, to: "wav", rate: r }, "convert wav resample hz", `${from.id}-to-${r}-hz-wav`);
  for (const r of SAMPLE_RATES) add("audio-convert", "rate", "Sample rate", "audioRate", `Change audio sample rate to ${r / 1000} kHz`, `Resample a sound file to ${r} samples a second, for a game engine, a phone system or a studio.`, { rate: r }, "sample rate convert hz resample", `change-sample-rate-to-${r}-hz`);
  for (const [id, name, about] of `
  audio-mono|Stereo to mono converter|Fold a stereo recording down to a single channel, which halves the file size.
  audio-stereo|Mono to stereo converter|Make a mono recording play on both sides, for players that expect stereo.
  audio-normalise|Audio volume normaliser|Bring a recording up to a standard loudness without clipping.
  audio-gain|Audio volume changer|Make a file louder or quieter by a set number of decibels.
  audio-info|Audio file information|Length, channels, sample rate and bitrate of a sound file.
  audio-size|Audio file size from bitrate|Work out how big a sound file will be at a bitrate and length.
  ringtone-maker|Ringtone maker|Cut a piece out of a song and save it as a ringtone.
  audio-to-text-note|Audio length for transcription|How long a recording takes to type up, and what it costs.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("audio-convert", "more", "More sound tools", "audioTool", name, about, { tool: id }, "audio tool browser", id);

  /* ---------- OCR ---------- */
  for (const l of OCR_LANGS) {
    add("ocr", "image", "Pictures to text", "ocr", `${l.name} OCR: picture to text`, `Read ${l.name} text out of a photograph or scan and copy it as text you can edit.`, { lang: l.code, mode: "image" }, "ocr image to text extract scan", `${slug(l.name)}-ocr`);
    add("ocr", "pdf", "PDFs to text", "ocr", `${l.name} PDF OCR`, `Read ${l.name} text out of a scanned PDF, and save a PDF you can search and copy from.`, { lang: l.code, mode: "pdf" }, "pdf ocr scanned searchable", `${slug(l.name)}-pdf-ocr`);
  }
  for (const l of OCR_LANGS) add("ocr", "word", "Pictures to Word", "ocr", `${l.name} OCR to Word`, `Read ${l.name} text out of a picture or PDF and save it as a Word document you can edit.`, { lang: l.code, mode: "word" }, "ocr to word docx editable scan", `${slug(l.name)}-ocr-to-word`);
  for (const l of OCR_LANGS) add("ocr", "table", "Tables to a spreadsheet", "ocr", `${l.name} table OCR to Excel`, `Read a ${l.name} table out of a picture or PDF and save it as a spreadsheet you can work in.`, { lang: l.code, mode: "table" }, "ocr table to excel csv spreadsheet scan", `${slug(l.name)}-table-ocr`);
  for (const o of LAYOUTS) add("ocr", "layout", "By the shape of the text", "ocr", `OCR for ${o.name.toLowerCase()}`, `Read text laid out as ${o.name.toLowerCase()}: ${o.when.toLowerCase()}.`, { lang: "eng", mode: "image", psm: o.psm }, "ocr page layout column line word", `ocr-${slug(o.name)}`);

  /* ---------- signing ---------- */
  for (const s of SIGN_TOOLS) add("esign", "sign", "Signing", "sign", s.name, s.about, { tool: s.id }, "esign pdf signature stamp fill form", s.id);
  for (const f of FORM_SPECS) {
    add("esign", "photo", "Photographs for forms", "formPhoto", `${f.name}: photo resizer`, `Resize and compress a photograph to the size and file weight ${f.name} asks for.`, { form: f.id, kind: "photo" }, "photo resize kb pixel form exam upload", `${f.id}-photo-resize`);
    add("esign", "signature", "Signatures for forms", "formPhoto", `${f.name}: signature resizer`, `Resize and compress a signature to the size and file weight ${f.name} asks for.`, { form: f.id, kind: "signature" }, "signature resize kb pixel form exam upload", `${f.id}-signature-resize`);
  }
  for (const p of PHOTO_SIZES) add("esign", "photoSizes", "Photograph sizes", "photoSize", `${p.name} photo maker`, `Make a ${p.name.toLowerCase()} photograph at the right size in millimetres and pixels, ready to print or upload.`, { name: p.name }, "passport photo size mm pixels print", `${slug(p.name)}-photo`);

  /* ---------- maps ---------- */
  const COORDS = [["dd", "decimal degrees"], ["dms", "degrees, minutes and seconds"], ["utm", "UTM"], ["mgrs", "MGRS"], ["geohash", "geohash"], ["pluscode", "Plus Code"]];
  for (const [fromId, from] of COORDS) for (const [toId, to] of COORDS) {
    if (fromId === toId) continue;
    add("gis", "coords", "Coordinate converters", "coord", `${nice(from)} to ${to} converter`, `Change a position from ${from} to ${to}, and see it written every other way too.`, { from: fromId, to: toId }, "coordinate convert latitude longitude gps", `${fromId}-to-${toId}-converter`);
  }
  for (const from of GIS_FORMATS) for (const to of GIS_FORMATS) {
    if (from.id === to.id) continue;
    add("gis", "files", "Map file converters", "geoFile", `${from.name} to ${to.name} converter`, `Turn a ${from.name} file into ${to.name} in your browser. ${to.about}.`, { from: from.id, to: to.id }, "gis convert map file geojson kml gpx", `${from.id}-to-${to.id}`);
  }
  for (const [id, name, about] of `
  distance-between-points|Distance between two coordinates|Great-circle and ellipsoid distance, with the bearing.
  bearing-calculator|Bearing between two points|The compass bearing from one point to another, and back.
  destination-point|Destination from a bearing|Where you end up going a distance on a bearing.
  midpoint-calculator|Midpoint between two points|The point halfway along the shortest path.
  polygon-area|Area of a polygon on the map|Work out the area inside a ring of coordinates, in hectares, acres and square metres.
  route-length|Route length calculator|Add up the length of a route from its coordinates, and see each leg on its own.
  bounding-box|Bounding box of your data|Find the box that holds all of your points, ready to paste into a map service.
  centroid-calculator|Centroid of your points|The average position of a set of coordinates.
  coordinate-cleaner|Coordinate list cleaner|Fix mixed formats, swapped pairs and stray characters in a list.
  gps-accuracy|GPS accuracy explainer|See what the accuracy figure on your phone or receiver means in metres on the ground.
  map-scale|Map scale to ground distance|Turn a distance measured on a map into a distance on the ground.
  scale-bar|Scale bar maker|Draw a scale bar for a map at any scale, with a round figure to label it.
  drone-gsd|Drone ground sample distance|Centimetres per pixel from your camera and height.
  drone-overlap|Drone photo overlap planner|Work out line spacing, photograph count and flight time for a drone survey.
  contour-interval|Contour interval chooser|A sensible contour interval for your scale and ground.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("gis", "measure", "Measuring and planning", "geoTool", name, about, { tool: id }, "gis map measure calculate", id);
  for (const z of range(0, 22)) add("gis", "tiles", "Map zoom levels", "tileLevel", `Map zoom level ${z}`, `What zoom level ${z} covers on a web map: metres per pixel, the scale, and how many tiles the world takes.`, { z }, "slippy map tile zoom resolution scale", `map-zoom-level-${z}`);
  for (const s of SCALES) add("gis", "scales", "Map scales", "mapScale", `Map scale 1:${s.toLocaleString("en-US")}`, `What a 1:${s.toLocaleString("en-US")} map shows: ground distance for each centimetre, and what it is used for.`, { scale: s }, "map scale ratio distance paper", `map-scale-1-${s}`);
  for (const z of UTM_ZONES) add("map-grids", "utm", "UTM zones", "utmZone", `UTM zone ${z.zone}${z.hemisphere}`, `Where UTM zone ${z.zone}${z.hemisphere} covers, its central meridian, EPSG code ${z.epsg} and which places fall in it.`, { zone: z.zone, hemisphere: z.hemisphere }, "utm zone map epsg central meridian", `utm-zone-${z.zone}${z.hemisphere.toLowerCase()}`);
  for (const e of EPSG) add("map-grids", "epsg", "EPSG codes", "epsgCode", `EPSG:${e.code} — ${e.name}`, `What EPSG:${e.code} (${e.name}) is for: ${e.use.toLowerCase()}, with its units and where it applies.`, { code: e.code }, "epsg srid projection crs wkt proj4", `epsg-${e.code}`);

  /* ---------- hair ---------- */
  for (const l of LEVELS) {
    add("hair-colour", "levels", "Hair colour levels", "hairLevel", `Hair colour level ${l.level}: ${l.name.toLowerCase()}`, `What level ${l.level} hair looks like, what lies underneath it, and what it can be lifted to.`, { level: l.level }, "hair colour level chart lift underlying pigment", `hair-colour-level-${l.level}`);
    for (const t of TONES)
      add("hair-colour", "shades", "Shade numbers", "hairShade", `Hair colour ${l.level}.${t.code} explained`, `What the shade number ${l.level}.${t.code} means: a ${l.name.toLowerCase()} base with a ${t.tone.toLowerCase()} tone, and who it suits.`, { level: l.level, tone: t.code }, "hair colour number meaning shade chart", `hair-colour-${l.level}-${t.code}`);
  }
  for (const l of LEVELS) for (const first of TONES) for (const second of TONES) {
    if (first.code === "0" || second.code === "0" || first.code === second.code) continue;
    add("hair-colour", "double", "Shades with two tones", "hairShade", `Hair colour ${l.level}.${first.code}${second.code} explained`, `What ${l.level}.${first.code}${second.code} means on a tube: a ${l.name.toLowerCase()} base, mostly ${first.tone.toLowerCase()} with a touch of ${second.tone.toLowerCase()}.`, { level: l.level, tone: first.code, second: second.code }, "hair colour number meaning shade", `hair-colour-${l.level}-${first.code}${second.code}`);
  }
  for (const d of DEVELOPERS) add("hair-colour", "developer", "Developer", "developer", `${d.volume} volume developer guide`, `What ${d.volume} volume (${d.percent}%) developer does, how much to mix, and when to choose it.`, { volume: d.volume }, "developer volume peroxide lift mix ratio", `${d.volume}-volume-developer`);
  for (const t of HAIR_TOOLS) add("hair-colour", "tools", "Hair tools", "hairTool", t.name, t.about, { tool: t.id }, "hair colour mix care calculator", t.id);

  /* ---------- skin and beauty ---------- */
  for (const a of ACTIVES) add("skincare", "actives", "Active ingredients", "active", `${a.name} guide`, `What ${a.name.replace(/ \(.*\)/, "").toLowerCase()} does, the strength to look for, and what not to use with it.`, { name: a.name }, "skincare ingredient percentage layering", `${slug(a.name.replace(/ \(.*\)/, ""))}-guide`);
  for (const t of SKIN_TOOLS) add("skincare", "tools", "Skin tools", "skinTool", t.name, t.about, { tool: t.id }, "skincare routine spf shade", t.id);
  for (const n of NAIL_SIZES) add("beauty", "nails", "Nail sizes", "nail", `Press-on nail size ${n.size}`, `What press-on nail size ${n.size} fits: the finger it is cut for and how to measure your own nails.`, { size: n.size }, "press on nail size chart measure", `press-on-nail-size-${n.size}`);
  for (const t of BEAUTY_MORE) add("beauty", "tools", "Beauty and dressing", "beautyTool", t.name, t.about, { tool: t.id }, "beauty guide planner calculator", t.id);

  /* ---------- shoes, clothes and bras ---------- */
  for (const a of SHOE_SYSTEMS) for (const b of SHOE_SYSTEMS) {
    if (a.id === b.id) continue;
    add("shoe-sizes", "convert", "Shoe size converters", "shoeConvert", `${a.label} to ${b.label} shoe size`, `Change a shoe size from the ${a.label} scale to ${b.label}, with the length of the foot in centimetres.`, { from: a.id, to: b.id }, "shoe size conversion chart men women", `${a.id}-to-${b.id}-shoe-size`);
  }
  for (const [system, sizes] of Object.entries(SHOE_RANGE)) {
    const label = SHOE_SYSTEMS.find((s) => s.id === system).label;
    for (const size of sizes) add("shoe-sizes", "sizes", "One size in every country", "shoeSize", `${label} shoe size ${trim(size, 1)}`, `What ${label} shoe size ${trim(size, 1)} is in the UK, US, Europe, Japan and India, and the foot length it fits.`, { system, size }, "shoe size chart convert foot length", `${system}-shoe-size-${slug(String(size))}`);
  }
  for (const [system, sizes] of Object.entries(KID_SHOES)) {
    const label = SHOE_SYSTEMS.find((s) => s.id === system)?.label || system;
    for (const size of sizes) add("shoe-sizes", "kids", "Children's shoe sizes", "shoeSize", `Kids ${label} shoe size ${trim(size, 1)}`, `What children's ${label} shoe size ${trim(size, 1)} is in other countries, with the foot length and the usual age.`, { system, size, kids: true }, "kids shoe size chart age foot length", `kids-${system}-shoe-size-${slug(String(size))}`);
  }
  for (const [system, sizes] of [["br", range(33, 45)], ["mx", range(21, 31, 0.5)], ["eu", []]])
    for (const size of sizes) add("shoe-sizes", "more", "Brazilian and Mexican sizes", "shoeSize", `${SHOE_SYSTEMS.find((x) => x.id === system).label} shoe size ${trim(size, 1)}`, `What ${SHOE_SYSTEMS.find((x) => x.id === system).label} shoe size ${trim(size, 1)} is in the UK, US and Europe, with the foot length.`, { system, size }, "shoe size conversion chart", `${system}-shoe-size-${slug(String(size))}`);
  for (const w of WIDTHS) add("shoe-sizes", "width", "Shoe widths", "shoeWidth", `Shoe width ${w.code} explained`, `What shoe width ${w.code} (${w.name.toLowerCase()}) means, and how to measure the width of your own foot.`, { code: w.code }, "shoe width chart d ee narrow wide", `shoe-width-${slug(w.code)}`);
  const DRESS_SYSTEMS = [["us", "US"], ["uk", "UK"], ["eu", "EU"], ["it", "Italy"], ["fr", "France"], ["in", "India"]];
  for (const w of WOMEN_SIZES) for (const [id, label] of DRESS_SYSTEMS)
    add("size-charts", "women", "Women's sizes", "dressSize", `${label} dress size ${w[id]} measurements`, `Bust, waist and hip for ${label} dress size ${w[id]}, and what it is called in every other country.`, { size: w.us, system: id }, "dress size chart conversion bust waist hip", `${id}-dress-size-${slug(String(w[id]))}`);
  for (const eu of range(32, 58, 2)) for (const [id, label] of [["us", "US"], ["uk", "UK"], ["it", "Italy"], ["fr", "France"], ["in", "India"]])
    add("size-charts", "euNumbers", "European sizes", "dressSize", `EU size ${eu} in ${label}`, `What a European dress size ${eu} is in ${label}, with the bust, waist and hip it is cut for.`, { eu, system: id }, "dress size conversion europe", `eu-size-${eu}-in-${id}`);
  for (const s of MEN_SHIRTS) add("size-charts", "men", "Men's sizes", "shirtSize", `Men's shirt size ${s.collar} inch collar`, `What a ${s.collar} inch collar means: the European size, the letter size and the chest it fits.`, { collar: s.collar }, "shirt size chart collar neck chest", `mens-shirt-collar-${slug(String(s.collar))}`);
  for (const k of KID_SIZES) add("size-charts", "kids", "Children's sizes", "kidSize", `Kids clothes size for ${k.age}`, `The clothing size for a child of ${k.age}: height, and what it is called in the US, UK and Europe.`, { age: k.age }, "kids clothes size chart age height", `kids-clothes-size-${slug(k.age)}`);
  for (const g of GARMENTS) add("size-charts", "charts", "Size charts", "sizeChart", `${g.label} size chart`, `A size chart for ${g.label.toLowerCase()}, with the measurements each size is cut for and how to measure yourself.`, { garment: g.id }, "size chart measurements fit guide", `${g.id}-size-chart`);
  for (const band of range(28, 48, 2)) for (const cup of CUPS["uk-us"])
    add("bra-sizes", "sizes", "Band and cup", "braSize", `${band}${cup.split(" ")[0]} bra size`, `What a ${band}${cup.split(" ")[0]} bra measures, its sister sizes, and the same size in the UK, US, Europe and Australia.`, { band, cup: cup.split(" ")[0] }, "bra size chart conversion sister size", `${band}${slug(cup.split(" ")[0])}-bra-size`);
  // The same sizes as the European, French and Australian trade write them.
  for (const [scale, label, bands] of [["eu", "European", range(60, 105, 5)], ["fr", "French", range(75, 120, 5)], ["au", "Australian", range(6, 24, 2)]])
    for (const band of bands) for (const cup of (scale === "au" ? CUPS.au : CUPS.eu).filter((c) => !c.includes(" ")))
      add("bra-sizes", scale, `${label} sizes`, "braSize", `${label} bra size ${band}${cup}`, `What a ${label.toLowerCase()} ${band}${cup} bra measures, and the same size in UK, US and Australian sizing.`, { band, cup, scale }, "bra size conversion chart europe france australia", `${label.toLowerCase()}-bra-size-${band}${slug(cup)}`);
  for (const [id, name, about] of `
  bra-size-calculator|Bra size calculator|Measure under the bust and across it, and find your band and cup.
  sister-size|Sister size finder|The nearby sizes that hold the same cup volume.
  bra-size-convert|Bra size converter|The same bra in UK, US, EU, French and Australian sizing.
  bra-fit-check|Bra fit checker|Work out whether the band, cup and straps actually fit.
  breast-volume|Cup volume estimator|Work out roughly how much volume and weight a band and cup size holds, for comparing sizes.
  bra-strap-length|Bra strap and band length|Band and strap lengths for sewing or altering a bra.
  `.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()))) add("bra-sizes", "tools", "Fitting", "braTool", name, about, { tool: id }, "bra fitting measure chart", id);
  for (const t of TAILOR) add("tailoring", "measure", "Measurements", "tailorGuide", `${t.garment} measurements`, `Every measurement a tailor needs for a ${t.garment.toLowerCase()}, and how to take each one.`, { garment: t.garment }, "tailor measurement chart stitching", `${slug(t.garment)}-measurements`);
  for (const c of CLOTH) add("tailoring", "cloth", "Cloth needed", "cloth", `Cloth needed for a ${c.garment.toLowerCase()}`, `How much cloth a ${c.garment.toLowerCase()} takes at 44 and 60 inch widths, with an allowance for matching.`, { garment: c.garment }, "fabric required metres garment stitching", `cloth-for-${slug(c.garment)}`);

  /* ---------- diamond sizes, which fill the list to the number we aim for ---------- */
  // Carat to millimetres for every cut: the size people ask for when buying a stone.
  // The weights people actually read off a certificate: every hundredth up to three carats, then tenths up to ten.
  const CARATS = [...range(1, 300).map((n) => n / 100), ...range(31, 100).map((n) => n / 10)];
  fill: for (const ct of CARATS) for (const s of SHAPES) {
    if (tools.length >= TARGET) break fill;
    const size = trim(ct, 2);
    add("diamond-sizes", "carat", "Carat to millimetres", "diamondSize", `${size} carat ${s.shape.toLowerCase()} diamond size`, `How wide a ${size} carat ${s.shape.toLowerCase()} diamond is in millimetres, and how big it looks in a ring.`, { carat: ct, shape: s.shape }, "diamond mm size carat chart", `${slug(size)}-carat-${slug(s.shape)}-diamond-size`);
  }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools2 = () => once().tools;
export const kitSubs2 = () => once().subs;
