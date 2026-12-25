// Search copy for the land tools. The answers are worked out from the sizes in lib/qubit/land.js, so they always agree
// with the tool on the page.
import { LAND_PAIRS, LAND_STATES, LAND_TOOLS } from "../qubit-tools-land.js";
import { ACRE, STEPS, convert, neat, region, word } from "../qubit/land.js";

const VARY = ["Is a bigha the same everywhere?", "No. It runs from about 6,800 square feet in Uttarakhand to 27,225 in Bihar, and can change between districts. Check the size your revenue office uses."];
const is = (from, to, r) => { const x = convert(1, from, to, r); return `1 ${word(from, 1)} is ${neat(x)} ${word(to, x)}`; };
const pair = ({ from, to, place }) => {
  const r = region(place), local = r.local.includes(from) || r.local.includes(to), changes = ["bigha", "katha", "biswa", "dhur"].some((k) => k === from || k === to);
  return {
    steps: [changes ? "Choose the state or region." : "Check the region shown.", `Type the area in ${word(from)}.`, `Read it in ${word(to)}, and in the other units below.`],
    faq: [[`How many ${word(to)} is 1 ${word(from, 1)}?`, `${is(from, to, r)}${local ? ` in ${r.name.replace(/ \(.*/, "")}` : ""}.`], changes ? VARY : [`How do I go from ${word(to)} to ${word(from)}?`, `Press Swap, or use this: ${is(to, from, r)}.`]],
  };
};
const state = (s) => { const r = region(s.places[0]); return {
  steps: [s.places.length > 1 ? "Choose the pucca or the kachha bigha." : "Check the size shown for a bigha.", "Type your area in any unit.", "Read it in all the others."],
  faq: [[`How many acres is 1 bigha in ${s.name}?`, `${is("bigha", "acre", r)}, so an acre is about ${neat(ACRE / r.units.bigha)} bigha.`], [`How many square feet is 1 bigha in ${s.name}?`, `${is("bigha", "sqft", r)}, or ${neat(r.units.bigha / 9)} gaj. ${r.note}`]],
}; };
const steps = (id) => { const s = STEPS[id]; return {
  steps: ["Type each area on its own line.", "Choose plus or minus for every line.", "Read the total, already carried over into the larger units."],
  faq: [[`How many ${word(s.units[1])} make 1 ${word(s.units[0], 1)}?`, `${s.per[0]} ${word(s.units[1])} make 1 ${word(s.units[0], 1)}${s.per[1] ? `, and ${s.per[1]} ${word(s.units[2])} make 1 ${word(s.units[1], 1)}` : ""}.`], ["Can I type a decimal?", "Yes. A decimal in any box is turned into the smaller units for you."]],
}; };
const OWN = {
  "indian-land-unit-converter": [["Choose your state or region.", "Type the area and its unit.", "Read it in every unit used there."], [["Is ekad the same as acre?", "Yes. Ekad is the Indian word for acre, which is 43,560 square feet or 4,840 gaj everywhere."], VARY]],
  "land-plot-area-calculator": [["Choose the shape and the unit you measured in.", "Type the sides, and the diagonal for an uneven plot.", "Read the area in your state's units."], [["Why is the diagonal needed?", "Four sides alone do not fix a shape, since the corners can lean. The diagonal cuts it into two triangles with one exact area."], ["What if I have no diagonal?", "The tool multiplies the average of opposite sides, as is often done by hand. For a plot that leans it gives too much."]]],
  "land-price-per-unit-calculator": [["Choose the state, then type the price and the unit it is for.", "Add the area of the land if you want the full price.", "Compare the price in every other unit."], [["How do I compare two plots?", "Bring both to a price per square foot or per gaj, because those are the same size in every state."], VARY]],
  "land-share-calculator": [["Type the whole area and choose its unit.", "Add each person and their share, such as 1/3 or 2.", "Read what each one gets."], [["How should I write the shares?", "As fractions of the whole, like 1/3, as percentages, or as plain parts, like 2 and 1."], ["Does it know inheritance law?", "No. It divides by the shares you type. A lawyer or the revenue office can tell you what the shares should be."]]],
  "bigha-size-by-state-chart": [["Look down the bars to compare states.", "Choose the unit you know best.", "Open your state's page for a full converter."], [["Which bigha is the largest?", "Nepal's, at 72,900 square feet. In India the largest is the pucca bigha of 27,225, used in Bihar, Rajasthan and Uttar Pradesh."], ["What are pucca and kachha bigha?", "Pucca is the full official size. Kachha is a smaller local one, and which is meant should be written in the deal."]]],
  "land-size-visualizer": [["Type an area and its unit.", "Compare the squares, all drawn to one scale.", "Read how many courts or pitches would fit."], [["How big is an acre?", "About 209 feet on each side if it is square, a little over half of a football pitch."], ["How long is one side of my land?", "The tool shows the side of a square with the same area."]]],
  "land-length-unit-converter": [["Type a length.", "Choose its unit.", "Read it in all the others."], [["How long is a karam?", "Five and a half feet in Punjab and Haryana. One square karam is a sarsai."], ["Is a jarib the same as a chain?", "Not always. The Shahjahani jarib is 165 feet, and Gunter's chain is 66 feet."]]],
  "british-land-unit-converter": [["Type an area.", "Choose its unit.", "Read it in the other British units, hectares and square metres."], [["How many perches make an acre?", "160. There are 40 perches in a rood and 4 roods in an acre."], ["Is a perch a length or an area?", "Both. As a length it is 16.5 feet, and as an area it is that length squared."]]],
  "american-land-unit-converter": [["Type an area.", "Choose its unit.", "Read it in acres, sections and the rest."], [["How many acres are in a section?", "640, which is one square mile. A quarter section is 160 acres and a quarter-quarter is 40."], ["What is a township?", "A square six miles on each side, holding 36 sections or 23,040 acres."]]],
  "aliquot-parts-acreage-calculator": [["Type the description as written in the deed.", "Check the shaded part of the section.", "Read the acres."], [["Why is it read from right to left?", "The last part is the largest. Each part before it is cut out of the one that follows."], ["Are real sections exactly 640 acres?", "Often not. Surveys had errors, and strips along the north and west edges took them up, so trust the recorded acreage."]]],
};
export const LAND_SEO = Object.fromEntries(LAND_TOOLS.map((t) => {
  const p = LAND_PAIRS.find((x) => x.id === t.id), s = LAND_STATES.find((x) => x.id === t.id);
  const body = p ? pair(p) : s ? state(s) : STEPS[t.id] ? steps(t.id) : { steps: OWN[t.id][0], faq: OWN[t.id][1] };
  return [t.id, { title: s ? `${t.name}: size in acres, square feet and gaj` : `${t.name}: quick answer and table`, ...body }];
}));
