// Which little picture moves in the answer's place while a calculator "works", and the words under it.
const KIND = new Set(["calculators", "conversion", "finance", "health", "math", "statistics"]);
/** Calculators get the loader. Tools for files, texts, tests and lookups do not. */
// The Moon tools, and those marked live, answer as you type, so they take neither the button nor the loader.
export const isCalculator = (t) => t.cat !== "moon" && !t.live && !t.kit && (!!t.file || KIND.has(t.cat) || /calculator|estimator/i.test(`${t.id} ${t.name}`));

// The first line whose word is in the tool's address decides; if none is, its category does.
const WORDS = `
heart | bmi bmr tdee body-mass body-fat calorie calories pulse heart heart-rate blood pregnancy ovulation dose creatinine cholesterol due-date
coins | loan emi mortgage interest salary tax vat gst price discount tip profit margin invest investment savings retirement budget cost currency roi annuity dividend rent payroll wage income debt commission revenue
clock | time hours hour minutes seconds age date days deadline countdown duration timezone
thermo | temperature celsius fahrenheit kelvin heat boiling
wheel | speed mph kmh fuel mileage tyre tire mpg car
bolt | voltage current resistor ohm ohms watt watts power capacitor battery electricity amp amps
drop | water volume litre liter liters gallon gallons flow pool rain tank pipe
scale | weight mass kg lbs pounds grams ounces density
ruler | length height distance area cm inches feet meter meters metre square size
dice | probability chance odds dice lottery random
chart | percent percentage average mean median deviation growth ratio score grade gpa`;
const CATS = `
coins | finance personal-money trading insurance small-business hr-and-payroll sales-tax-and-vat property-investing online-store online-ads appliance-costs countries
heart | health medical-scores nursing lab-results eyes-and-teeth calories-burned
chart | statistics seo rankings youtube web-analytics social-media email-marketing content-marketing website-health local-seo backlinks website-research education quality-and-logistics
flask | chemistry molar-masses chemical-engineering radioactive-isotopes periodic-table biology
wave | physics science-units sfx music audio radio-and-telecom sleep simulators
bolt | electronics electrical-engineering network developer code css
bricks | construction civil-engineering material-weights material-properties home-repair
gears | mechanical-engineering manufacturing 3d-printing automation productivity woodworking
plane | aviation
boat | boating-and-marine
leaf | gardening farming ecology
pot | food kitchen-measures food-calories
paw | pets vets
wheel | vehicles
run | sports fitness
orbit | astronomy astrology vedic-astrology chinese-astrology mayan-astrology numerology panchang vastu tarot palmistry horoscopes
rain | weather earth-science
clock | time-zones countdowns calendars islamic hindu religions
ruler | conversion surveying-and-maps clothing-sizes photography image sewing-and-knitting crafts
thermo | heating-and-cooling
drop | water-and-plumbing
dice | gaming
love | love`;
const read = (s) => s.trim().split("\n").flatMap((l) => { const [scene, w] = l.split(" | "); return w.split(" ").map((x) => [x, scene]); });
const byWord = read(WORDS), byCat = new Map(read(CATS));
// Kinds whose own picture says more than a word in the name would.
const OWN = new Set("pets vets aviation boating-and-marine gardening farming ecology food kitchen-measures food-calories astronomy love molar-masses radioactive-isotopes calories-burned fitness weather construction gaming".split(" "));

const PET = /-(dogs?|cats?|puppy|puppies|kittens?|pets?|horses?|foal|mare|rabbits?|hamsters?|guinea-pigs?)-/;

export function sceneOf(t) {
  if (OWN.has(t.cat)) return byCat.get(t.cat);
  const id = `-${t.id}-`;
  if (PET.test(id) && !/^(electr|network|radio)/.test(t.cat)) return "paw";
  return byWord.find(([w]) => id.includes(`-${w}-`))?.[1] || byCat.get(t.cat) || "sums";
}

/** "Salary calculator" -> "Working out salary"; a name that is a sentence, or long, gives plain words. */
export function wordsOf(name) {
  const s = name.replace(/\s*[:(].*$/, "").replace(/\s+(calculator|estimator)s?$/i, "").trim();
  if (/\bconverter$/i.test(s)) return "Converting";
  if (!s || s.length > 38 || /calculator|\?|^(how|what|when|is|are|can|do)\b/i.test(s)) return "Working it out";
  if (/^\S+( \S+){0,2} to \S+( \S+){0,2}$/.test(s)) return `Converting ${s}`;
  return `Working out ${/^[A-Z][a-z]+( [a-z(]|$)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s}`;
}
