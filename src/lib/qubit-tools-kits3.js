// The third set of kit tools: world clocks, sunrise times, cooking weights and times, country guides and the things
// people look up. Built from tables of data as the other sets are. After changing this list run
// node scripts/build-kits.mjs
import { range, slug } from "./qubit-kits/make.js";
import { CITIES } from "./qubit-kits/cities.js";
import { COOK_TIMES, INGREDIENTS, MEASURES, SUBSTITUTES, TIN_SIZES } from "./qubit-kits/kitchen.js";
import { CHARACTERS, COMMANDS, FILE_TYPES, PAPER, RESOLUTIONS } from "./qubit-kits/lookup.js";
import { COUNTRIES } from "./qubit/countries.js";
import { ALIASES } from "./qubit-tools-alias.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { KIT_CATEGORIES3 } from "./qubit-tools-kit-cats3.js";

export { KIT_CATEGORIES3 };
const TARGET = 20000;

// Nothing is built when this file is imported: a Worker has only a few hundred milliseconds to start up.
// The list is made the first time something asks for it, and kept for the life of the isolate.
let made = null;
export const skipped3 = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES3.map((c) => [c.id, c]));
  const TAKEN = new Set([...CALC_IDS, ...Object.keys(ALIASES)]);
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = slug(name)) {
    if (TAKEN.has(id)) { skipped3.push(id); return; }
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c.icon, tone: c.tone, keywords, kit, p });
  }

  /* ---------- cities: the time there, and the Sun ---------- */
  const region = (city) => (/^(America|Pacific)/.test(city.zone) ? "americas" : /^(Europe|Atlantic|Africa)/.test(city.zone) ? "europe-africa" : /^Australia/.test(city.zone) ? "oceania" : "asia");
  const REGION_LABEL = { americas: "The Americas", "europe-africa": "Europe and Africa", asia: "Asia and the Middle East", oceania: "Australia and the Pacific" };
  for (const city of CITIES) {
    add("city-guides", region(city), REGION_LABEL[region(city)], "cityTime", `Time in ${city.name} now`, `The time in ${city.name} right now, its time zone and summer time, and how far ahead or behind it is of you.`, { city: city.id }, "current local time zone utc offset dst", `time-in-${city.id}`);
    add("sunrise-sunset", region(city), REGION_LABEL[region(city)], "sunCity", `Sunrise and sunset in ${city.name}`, `Today's sunrise, sunset, day length and golden hour in ${city.name}, and how they change through the year.`, { city: city.id }, "sunrise sunset time today day length golden hour", `sunrise-sunset-in-${city.id}`);
  }

  /* ---------- cooking ---------- */
  const CUP_UNITS = [["cup", "cups"], ["tablespoon", "tablespoons"], ["teaspoon", "teaspoons"], ["ml", "millilitres"], ["gram", "grams"], ["ounce", "ounces"], ["pound", "pounds"]];
  for (const ing of INGREDIENTS) {
    add("cooking-weights", slug(ing.group), ing.group, "ingredient", `${ing.name} cup to grams`, `What a cup, spoon and millilitre of ${ing.name.toLowerCase()} weigh, with a table from a teaspoon to a kilogram.`, { name: ing.name }, "cups to grams conversion weight baking", `${slug(ing.name)}-cup-to-grams`);
    for (const [from] of CUP_UNITS) for (const [to] of CUP_UNITS) {
      if (from === to) continue;
      add("cooking-weights", "pairs", "One measure into another", "ingredient", `${ing.name}: ${from} to ${to}`, `Turn ${from}s of ${ing.name.toLowerCase()} into ${to}s, with a table of the amounts recipes use.`, { name: ing.name, from, to }, "recipe conversion weight volume", `${slug(ing.name)}-${from}-to-${to}`);
    }
  }
  for (const m of MEASURES) add("cooking-weights", "measures", "The measures themselves", "measure", `${m.name}: how much is it?`, `How much a ${m.name.toLowerCase()} holds in millilitres, and how it compares with every other kitchen measure.`, { name: m.name }, "cup tablespoon teaspoon ml difference", `${slug(m.name)}-how-much`);
  for (const c of COOK_TIMES) {
    if (c.airMin) add("cooking-times", "airfryer", "Air fryer", "cookTime", `${c.food} in an air fryer`, `The temperature and time for ${c.food.toLowerCase()} in an air fryer, with oven and pressure cooker times to compare.`, { food: c.food, how: "air" }, "air fryer time temperature how long", `${slug(c.food)}-air-fryer-time`);
    if (c.ovenMin) add("cooking-times", "oven", "Oven", "cookTime", `${c.food} in the oven`, `The temperature and time for ${c.food.toLowerCase()} in the oven, with air fryer and pressure cooker times to compare.`, { food: c.food, how: "oven" }, "oven time temperature how long bake roast", `${slug(c.food)}-oven-time`);
    if (c.pressureMin) add("cooking-times", "pressure", "Pressure cooker", "cookTime", `${c.food} in a pressure cooker`, `How long ${c.food.toLowerCase()} takes under pressure, and the oven and air fryer times for the same food.`, { food: c.food, how: "pressure" }, "pressure cooker instant pot time whistles", `${slug(c.food)}-pressure-cooker-time`);
  }
  for (const s of SUBSTITUTES) add("kitchen-swaps", "swaps", "Substitutes", "swap", `${s.name} substitute`, `What to use instead of ${s.name.toLowerCase()} when you have run out, and how much of it to use.`, { name: s.name }, "substitute replacement instead of baking", `${slug(s.name)}-substitute`);
  for (const t of TIN_SIZES) add("kitchen-swaps", "tins", "Cake tins", "tin", `${t.name} cake tin: how much batter?`, `How much batter a ${t.name.toLowerCase()} holds, how many it serves, and how to scale a recipe to fit it.`, { name: t.name }, "cake tin size conversion batter servings", `${slug(t.name)}-cake-tin`);

  /* ---------- countries ---------- */
  const named = COUNTRIES.filter((c) => c.name && c.capital && c.phone?.length);
  for (const c of named) {
    add("country-guides", "plugs", "Plugs and voltage", "countryPlug", `Plugs in ${c.name}`, `Which plug and socket ${c.name} uses, its voltage and frequency, and whether you need an adaptor or a converter.`, { code: c.code, topic: "plug" }, "plug type socket voltage adapter travel", `plugs-in-${slug(c.name)}`);
    add("country-guides", "dialling", "Dialling codes", "countryPhone", `How to call ${c.name}`, `The dialling code for ${c.name}, how to write a number in full, and what to dial from abroad and at home.`, { code: c.code, topic: "phone" }, "country code call international dialling prefix", `how-to-call-${slug(c.name)}`);
    add("country-guides", "profile", "Country facts", "countryFacts", `${c.name}: country facts`, `The capital, continent, money, languages, dialling code, internet ending and driving side of ${c.name}.`, { code: c.code, topic: "facts" }, "capital currency language country profile", `${slug(c.name)}-facts`);
  }

  /* ---------- things people look up ---------- */
  for (const f of FILE_TYPES) add("file-types", slug(f.kind), `${f.kind} files`, "fileType", `What is a .${f.ext} file?`, `What a .${f.ext} file is, which programs open it, how to convert it, and whether it is safe to open.`, { ext: f.ext }, "file extension open convert what is", `${f.ext}-file`);
  for (const ch of CHARACTERS) add("characters", "symbols", "Symbols", "character", `${ch.name} (${ch.char}) symbol`, `The ${ch.name.toLowerCase()} symbol: how to type it, its HTML and Unicode codes, and what it is used for.`, { code: ch.code }, "symbol copy paste html entity unicode alt code", `${slug(ch.name)}-symbol`);
  for (const c of COMMANDS) {
    const label = { git: "Git", linux: "Linux and Mac", sql: "SQL", docker: "Docker", npm: "npm and Node" }[c.tool];
    add("command-reference", c.tool, label, "command", `${c.command} explained`, `What ${c.command} does, the options you will actually use, and worked examples you can copy.`, { tool: c.tool, command: c.command }, `${c.tool} command example cheat sheet how to`, `${slug(c.command)}-command`);
  }
  for (const p of PAPER) {
    add("paper-sizes", slug(p.series), `${p.series} sizes`, "paperSize", `${p.name} paper size`, `${p.name} in millimetres, centimetres, inches and pixels at every resolution, and what it is used for.`, { name: p.name }, "paper size mm inches pixels dpi print", `${slug(p.name)}-paper-size`);
    for (const dpi of [72, 150, 300, 600]) add("paper-sizes", "pixels", "In pixels", "paperSize", `${p.name} at ${dpi} dpi in pixels`, `How many pixels wide and tall ${p.name} is at ${dpi} dpi, and the file size to expect.`, { name: p.name, dpi }, "paper size pixels dpi photoshop canvas", `${slug(p.name)}-at-${dpi}-dpi`);
  }
  for (const r of RESOLUTIONS) add("screen-sizes", "resolutions", "Resolutions", "resolution", `${r.name} resolution (${r.w} × ${r.h})`, `What ${r.name} means: its pixels, aspect ratio, how many megapixels it is, and which screens use it.`, { name: r.name }, "resolution aspect ratio pixels screen", `${slug(r.name)}-resolution`);
  for (const inches of [5, 5.5, 6, 6.1, 6.7, 7, 8, 9.7, 10.1, 11, 12.9, 13.3, 14, 15.6, 16, 17.3, 21.5, 24, 27, 32, 34, 43, 55, 65, 75]) {
    add("screen-sizes", "ppi", "Pixel density", "ppi", `${inches} inch screen: pixels per inch`, `The pixel density of a ${inches} inch screen at every common resolution, and how close you can sit before pixels show.`, { inches }, "ppi pixel density screen size dpi retina", `${slug(String(inches))}-inch-screen-ppi`);
    add("screen-sizes", "dimensions", "Width and height", "ppi", `${inches} inch screen size in cm`, `How wide and tall a ${inches} inch screen is in centimetres and inches, for each aspect ratio.`, { inches, dims: true }, "screen size cm width height diagonal", `${slug(String(inches))}-inch-screen-in-cm`);
  }

  /* ---------- world clock: the pairs, which fill the list to the number we aim for ---------- */
  // The cities people most often compare, so the pairs are ones somebody actually looks up.
  const HUBS = CITIES.filter((c) => /New York|Los Angeles|Chicago|Toronto|Vancouver|Mexico City|Sao Paulo|Buenos Aires|London|Dublin|Paris|Berlin|Madrid|Amsterdam|Zurich|Rome|Stockholm|Warsaw|Moscow|Istanbul|Dubai|Doha|Riyadh|Tel Aviv|Cairo|Lagos|Nairobi|Johannesburg|Delhi|Mumbai|Bengaluru|Hyderabad|Chennai|Kolkata|Pune|Karachi|Lahore|Dhaka|Colombo|Kathmandu|Bangkok|Singapore|Kuala Lumpur|Jakarta|Manila|Hong Kong|Taipei|Beijing|Shanghai|Seoul|Tokyo|Osaka|Sydney|Melbourne|Perth|Brisbane|Auckland|Honolulu|Denver|Seattle|San Francisco|Boston|Washington DC|Miami|Atlanta|Dallas|Houston|Phoenix|Las Vegas|Frankfurt|Munich|Vienna|Prague|Budapest|Athens|Lisbon|Oslo|Copenhagen|Helsinki|Kyiv|Abu Dhabi|Tehran|Jeddah|Casablanca|Accra|Addis Ababa|Cape Town|Ahmedabad|Jaipur|Lucknow|Kochi|Islamabad|Hanoi|Ho Chi Minh City|Shenzhen|Guangzhou|Wellington|Brussels|Geneva|Milan|Barcelona|Manchester|Edinburgh|Montreal|Calgary|Bogota|Lima|Santiago|Rio de Janeiro|Panama City|Bali|Macau|Adelaide|Saint Petersburg|Almaty|Tashkent|Baghdad|Amman|Beirut|Jerusalem|Muscat|Kuwait City|Manama|Tunis|Algiers|Abuja|Dar es Salaam|Kampala|Durban|Guadalajara|Havana|Caracas|San Juan|Anchorage|Reykjavik|Bucharest|Chandigarh|Fiji/.test(c.name));
  fill: for (const from of HUBS) for (const to of HUBS) {
    if (from.id === to.id) continue;
    if (tools.length >= TARGET) break fill;
    add("city-times", from.id.slice(0, 1), `From cities beginning with ${from.name[0]}`, "clockPair", `Time in ${to.name} when it is noon in ${from.name}`, `What time it is in ${to.name} for any time in ${from.name}, the hours between them, and the working hours you share.`, { from: from.id, to: to.id }, "time difference zone converter meeting planner", `time-in-${to.id}-from-${from.id}`);
  }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools3 = () => once().tools;
export const kitSubs3 = () => once().subs;
