// Land units: converters that ask for the state, since a bigha has no single size, and calculators for plots, shares and
// prices. Names only: the sizes are in lib/qubit/land.js and the screens in components_qubittools/tools/land_tools.
export const LAND_CATEGORY = { id: "land-units", label: "Land units", about: "Bigha, katha, kanal, guntha, acre and more, by state, with British and American units", icon: "ruler", tone: "#15803d" };
export const LAND_SUBS = [
  ["land-work", "Plots, shares and prices", "Measure a plot, divide it and compare prices", "calculator"],
  ["land-bigha", "Bigha converters", "To and from bigha, by state", "ruler"],
  ["land-state", "Bigha in each state", "The size of a bigha where you are", "compass"],
  ["land-india", "Other Indian units", "Katha, biswa, gaj, guntha, cent, kanal and marla", "grid"],
  ["land-steps", "Areas written in steps", "Add and subtract bigha-biswa, kanal-marla, acre-guntha and others", "plus"],
  ["land-west", "British and American units", "Acres, roods, perches, sections and townships", "globe"],
].map(([id, label, about, icon]) => ({ id, cat: "land-units", label, about, icon }));

const SHORT = { bigha: "Bigha", acre: "Acre", sqft: "Square feet", hectare: "Hectare", sqm: "Square metre", gaj: "Gaj", biswa: "Biswa", katha: "Katha", guntha: "Guntha", decimal: "Decimal", cent: "Cent", kanal: "Kanal", marla: "Marla", killa: "Killa", murabba: "Murabba", dhur: "Dhur", lessa: "Lessa", chatak: "Chatak", ankanam: "Ankanam", kuzhi: "Kuzhi", ropani: "Ropani", aana: "Aana", ground: "Ground", nali: "Nali", hide: "Hide", rood: "Rood", perch: "Perch", section: "Section", township: "Township", quarter: "Quarter section", sqchain: "Square chain", sqmile: "Square mile" };
const SLUG = { sqft: "square-feet", sqm: "square-metre", sqchain: "square-chain", sqmile: "square-mile", quarter: "quarter-section" };
const slug = (k) => SLUG[k] || k;
// group: from to place, from to place ...
const PAIRS = {
  "land-bigha": "bigha acre up, bigha sqft up, bigha hectare up, bigha sqm up, bigha gaj up, bigha biswa up, bigha katha bihar, bigha decimal wb, bigha guntha gujarat, acre bigha up, hectare bigha up, sqft bigha up, sqm bigha up, gaj bigha up, biswa bigha up, katha bigha bihar, decimal bigha wb, guntha bigha gujarat",
  "land-india": "biswa sqft up, biswa gaj up, biswa acre up, katha acre bihar, katha decimal bihar, katha dhur bihar, katha gaj bihar, sqft katha wb, acre katha bihar, dhur sqft bihar, chatak sqft wb, lessa sqft assam, acre guntha mh, hectare guntha mh, sqft guntha mh, guntha gaj mh, acre cent tn, sqft cent tn, cent gaj tn, ground cent tn, kuzhi sqft tn, ankanam sqft ap, ankanam gaj ap, acre decimal wb, hectare decimal bihar, acre kanal punjab, kanal marla punjab, sqft marla punjab, gaj marla punjab, hectare kanal punjab, killa bigha haryana, killa gaj haryana, murabba acre punjab, acre gaj up, hectare gaj up, sqft gaj up, sqm gaj up, gaj sqft up, gaj sqm up, nali sqft uk, nali bigha uk, ropani sqft nepal, ropani acre nepal, aana sqft nepal, ropani aana nepal",
  "land-west": "hide acre britain, acre rood britain, acre perch britain, rood sqm britain, acre sqchain britain, section sqmile usa, section hectare usa, quarter acre usa, township acre usa, township sqmile usa",
};
const TONES = { "land-bigha": "#15803d", "land-india": "#b45309", "land-west": "#1d4ed8" };
export const LAND_PAIRS = Object.entries(PAIRS).flatMap(([sub, list]) => list.split(", ").map((x) => { const [from, to, place] = x.split(" "); return { id: `${slug(from)}-to-${slug(to)}-land-converter`, sub, from, to, place }; }));

// address | state | sizes to choose from
export const LAND_STATES = [["uttar-pradesh", "Uttar Pradesh", ["up", "upk"]], ["bihar", "Bihar", ["bihar"]], ["rajasthan", "Rajasthan", ["rajasthan", "rajasthank"]], ["madhya-pradesh", "Madhya Pradesh", ["mp"]], ["gujarat", "Gujarat", ["gujarat"]], ["west-bengal", "West Bengal", ["wb"]], ["assam", "Assam", ["assam"]], ["haryana", "Haryana", ["haryana"]], ["punjab", "Punjab", ["punjab"]], ["delhi", "Delhi", ["delhi"]], ["himachal-pradesh", "Himachal Pradesh", ["hp"]], ["uttarakhand", "Uttarakhand", ["uk"]], ["jharkhand", "Jharkhand", ["jharkhand"]], ["nepal", "Nepal", ["nepal"]], ["bangladesh", "Bangladesh", ["bd"]]].map(([slugName, name, places]) => ({ id: `bigha-in-${slugName}`, name, places }));

const OWN = `
indian-land-unit-converter | land-work | Indian land unit converter | One area in every local unit, for the state you choose. | refresh | bigha ekad acre katha guntha kanal marla cent jameen zameen jamin
land-plot-area-calculator | land-work | Land plot area calculator | Enter the sides in feet, gaj, karam or hath and get bigha, acre and more. | ruler | khet field uneven irregular four sides diagonal naap patwari
land-price-per-unit-calculator | land-work | Land price per unit calculator | Turn a price per bigha into one per square foot, gaj, acre and others. | dollar | rate property zameen plot price per gaj acre
land-share-calculator | land-work | Land share calculator | Divide land between heirs or partners by shares such as 1/3. | users | hissa inheritance batwara khata khewat partition ancestral
bigha-size-by-state-chart | land-work | Bigha size by state chart | See how much a bigha changes from state to state. | barChart | compare bigha states one bigha how much
land-size-visualizer | land-work | Land size visualizer | See an area next to a tennis court, a football pitch and an acre. | eye | how big is an acre bigha compare
land-length-unit-converter | land-work | Land length unit converter | Convert karam, gatha, jarib, hath, chain, rod and feet. | ruler | kadi link pole perch furlong zarib measurement
british-land-unit-converter | land-west | British land unit converter | Acres, roods, perches, square chains and hides in one place. | globe | uk imperial old deeds pole
american-land-unit-converter | land-west | American land unit converter | Acres, forties, quarter sections, sections and townships. | globe | us usa plss ranch homestead
aliquot-parts-acreage-calculator | land-west | Aliquot parts acreage calculator | Acres from a description such as NE1/4 of the SW1/4, with a map. | target | plss legal description quarter quarter section deed
bigha-biswa-biswansi-calculator | land-steps | Bigha, biswa and biswansi calculator | Add or subtract areas from a khatauni in bigha, biswa and biswansi. | plus | khasra up rajasthan total
bigha-katha-dhur-calculator | land-steps | Bigha, katha and dhur calculator | Add or subtract areas in bigha, katha and dhur. | plus | bihar jamabandi nepal kattha total
bigha-katha-chatak-calculator | land-steps | Bigha, katha and chatak calculator | Add or subtract areas in bigha, katha and chatak. | plus | bengal kolkata bangladesh total
bigha-katha-lessa-calculator | land-steps | Bigha, katha and lessa calculator | Add or subtract areas in bigha, katha and lessa. | plus | assam guwahati patta total
kanal-marla-sarsai-calculator | land-steps | Kanal, marla and sarsai calculator | Add or subtract areas from a fard in kanal, marla and sarsai. | plus | punjab haryana jamabandi pakistan total
acre-guntha-anna-calculator | land-steps | Acre, guntha and anna calculator | Add or subtract areas in acre, guntha and anna. | plus | maharashtra karnataka rtc pahani total
hectare-are-square-metre-calculator | land-steps | Hectare, are and square metre calculator | Add or subtract areas written as H-R-sq m on a 7/12 extract. | plus | satbara utara maharashtra aar total
acre-cent-calculator | land-steps | Acre and cent calculator | Add or subtract areas in acres and cents. | plus | kerala tamil nadu andhra total
ropani-aana-paisa-daam-calculator | land-steps | Ropani, aana, paisa and daam calculator | Add or subtract areas from a lalpurja in ropani, aana, paisa and daam. | plus | nepal kathmandu total
acre-rood-perch-calculator | land-steps | Acre, rood and perch calculator | Add or subtract areas in A-R-P from old deeds. | plus | uk ireland australia tithe map total
`;
const own = OWN.trim().split("\n").map((l) => { const [id, sub, name, about, icon, keywords] = l.split(" | "); return { id, sub, name, about, icon, keywords, tone: { "land-work": "#0f766e", "land-steps": "#7c3aed" }[sub] || TONES[sub] }; });
const local = (p) => (["bigha", "katha", "biswa"].some((k) => k === p.from || k === p.to) ? ", with the size used in your state" : "");
export const LAND_TOOLS = [
  ...own.filter((t) => t.sub === "land-work"),
  ...LAND_PAIRS.map((p) => ({ id: p.id, sub: p.sub, name: `${SHORT[p.from]} to ${SHORT[p.to].toLowerCase()} land converter`, about: `Convert ${SHORT[p.from].toLowerCase()} to ${SHORT[p.to].toLowerCase()}${local(p)}.`, icon: "refresh", tone: TONES[p.sub], keywords: `${p.from} ${p.to} land area jameen zameen` })),
  ...LAND_STATES.map((s) => ({ id: s.id, sub: "land-state", name: `Bigha in ${s.name}`, about: `How much land a bigha is in ${s.name}, in acres, square feet, gaj and hectares.`, icon: "compass", tone: "#c2410c", keywords: `1 bigha ${s.name} land size jameen zameen` })),
  ...own.filter((t) => t.sub !== "land-work"),
].map((t) => ({ ...t, cat: "land-units", live: true }));
