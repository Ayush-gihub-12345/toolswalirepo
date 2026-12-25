// Search titles and intros for the third set of kit categories, and the steps and questions on their pages.
import { KIT3_KINDS } from "../qubit-tools-kits-count.js";

export const KIT_CAT_META3 = `
city-times | Free world clock: the time in any city from any other | Free time zone pairs for the cities people actually compare, with the hours between them and the working hours you share.
sunrise-sunset | Free sunrise and sunset times for cities worldwide | Free sunrise, sunset, day length and golden hour for cities around the world, worked out for any date you choose.
city-guides | Free city time guides: zone, summer time and offset | Free pages for each city's time zone, whether its clocks change, how far it is from you, and the time there right now.
cooking-weights | Free cups to grams converter for every ingredient | Free weights for a cup, spoon or millilitre of flour, sugar, rice and more, with a table of the amounts recipes use.
cooking-times | Free air fryer, oven and pressure cooker time charts | Free cooking times and temperatures for everyday food, with all three methods side by side and the temperature to cook to.
kitchen-swaps | Free ingredient substitutes and cake tin converter | Free substitutes for ingredients you have run out of, with amounts, plus how to scale a recipe to the tin you own.
country-guides | Free country guides: plugs, voltage and dialling codes | Free guides to plugs, sockets, voltage, dialling codes, money and driving side for more than 200 countries.
file-types | Free file extension guide: what opens a file, and is it safe | Free guides to every common file extension: what the file is, which programs open it, and whether it is safe to open.
characters | Free symbol and character finder with HTML codes | Free pages for every symbol with its HTML entity, Unicode number and how to type it on Windows, Mac, Linux and a phone.
command-reference | Free Git, Linux, SQL and Docker command reference | Free explanations of the commands people look up, with the options that matter and examples you can copy.
paper-sizes | Free paper size chart: A4, Letter and envelopes in mm | Free paper sizes in millimetres, inches and pixels at any resolution, for A, B and C series, envelopes, photos and cards.
screen-sizes | Free screen size and PPI calculator by resolution | Free pixel density, width, height and aspect ratio for every common resolution and screen size.
`;

export const KIT_CAT_SEO3 = Object.fromEntries(KIT_CAT_META3.trim().split("\n").map((l) => {
  const [id, title, description] = l.split(" | ");
  return [id, { title: title.replace(/^Free (\w)/, (_, c) => c.toUpperCase()), intro: description.replace(/\bFree (\w)/g, (_, c) => c.toUpperCase()).replace(/,? free\b/gi, "") }];
}));

const clock = [["Read the time in both places, as it is now.", "Put in any time to see what it is there.", "Use the shared hours to pick a time to call."], [["Does it allow for summer time?", "Yes. The times come from your browser's own time zone data, so today's clocks are right. The difference changes on the days either place moves its clocks."], ["Why is the date different?", "When one place is far enough ahead, its clock has already passed midnight, so it is the next day there."]]];
const sun = [["Read today's sunrise, sunset and day length.", "Change the date to plan ahead.", "Use the golden hour times for photographs."], [["How exact are these?", "They are worked out by the standard solar method and are right to about a minute. Hills and tall buildings change what you actually see."], ["What is the golden hour?", "The hour after sunrise and the hour before sunset, when the light is low, warm and soft."]]];
const city = [["See the time there right now.", "Read its zone and whether the clocks change.", "Compare it with other cities."], [["Which time zone is it in?", "The page names the IANA zone, which is what software uses, along with the short name people say."], ["Does the clock change in the year?", "The page says. Many places near the equator never change their clocks."]]];
const weigh = [["Type the amount you have.", "Read it in the measure you need.", "Use the table for the amounts recipes ask for."], [["Why does a cup of flour differ between sites?", "Because how you fill the cup changes the weight by up to a fifth. Scales are always more reliable, which is why the gram figure is the one to trust."], ["Which cup is used here?", "The US cup of 236.6 ml. Metric cups are 250 ml and old imperial cups 284 ml."]]];
const cook = [["Pick how you are cooking it.", "Read the temperature and the time.", "Check it is done with a thermometer."], [["Why does my fryer take longer?", "Fryers and ovens differ by a lot, and food straight from the fridge takes longer. Treat the time as a starting point and look at the food."], ["Do I need to preheat?", "For an air fryer, three to five minutes makes browning more even. For an oven, always."]]];
const swap = [["Read what to use instead.", "Match the amount to what the recipe asks for.", "Expect a small change in texture."], [["Will it taste the same?", "Close. Substitutes usually change texture more than flavour, and in baking the raising agent matters most."], ["Can I halve a substitute?", "Yes, as long as you halve everything in it."]]];
const country = [["Read what the country uses.", "Check your own chargers against it.", "Note the emergency number before you travel."], [["Is an adaptor enough?", "If your charger says 100 to 240 V, yes. Anything made for one voltage alone needs a converter, not just an adaptor."], ["Where does this come from?", "From the countries-list data set, which is kept up to date by its maintainers."]]];
const refer = [["Read what it is.", "Follow the steps that apply to you.", "Copy anything you need."], [["Is this safe to open or run?", "The page says what to watch for. If a file arrived unexpectedly, do not open it until you have checked with the sender."], ["Why will my file not open?", "Usually the wrong program, a part-finished download, or an extension that does not match what the file really is."]]];
const sizes = [["Read the size in the units you use.", "Change the resolution or screen size.", "Use the figures to set up your document or screen."], [["Why is my print the wrong size?", "Printing with &ldquo;fit to page&rdquo; scales the sheet. Print at 100% when the size matters."], ["How many pixels do I need?", "300 dpi for photographs, 150 for text and charts, and 72 or 96 for screen only."]]];
const symbol = [["See the symbol and what it means.", "Copy it, or use its HTML code.", "Learn the keyboard shortcut for next time."], [["Why does it show as a box?", "The font in use has no shape for that character. Another font, or copying it somewhere else, usually fixes it."], ["Which code should I use on a web page?", "Either the named entity or the number: both work. The number always exists; names only exist for some symbols."]]];
const command = [["Read what the command does.", "Copy the example and change it to suit.", "Check the manual for the rest of the options."], [["Will this damage anything?", "The page flags the ones that can delete work. Read those twice, and take a backup first."], ["Where do I type it?", "In a terminal where the tool is installed. On Windows, Git Bash, PowerShell or WSL, depending on the command."]]];

const KINDS3 = {
  clockPair: clock, cityTime: city, sunCity: sun,
  ingredient: weigh, measure: weigh, cookTime: cook, swap, tin: swap,
  countryPlug: country, countryPhone: country, countryFacts: country,
  fileType: refer, character: symbol, command, paperSize: sizes, resolution: sizes, ppi: sizes,
};

/** The steps and questions for a tool of the third set, or null when it belongs to an earlier one. */
export function kitSeo3(t) {
  if (!KIT3_KINDS.includes(t.kit)) return null;
  const [steps, faq] = KINDS3[t.kit];
  return { title: t.name, steps: [`Open ${t.name}. ${steps[0]}`, steps[1], steps[2]], faq };
}
