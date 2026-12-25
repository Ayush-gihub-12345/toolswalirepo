// Search titles and intros for the Faith and stars kit categories, and the steps and questions on their pages.
import { KIT4_KINDS } from "../qubit-tools-kits-count.js";

export const KIT_CAT_META4 = `
festival-dates | Free festival date finder for any year, worked out | Free dates for every moving festival in any year from 2024 to 2040, worked out for your own city rather than copied from a list.
faith-calendars | Free festival calendars by faith and year | Free year-by-year calendars of Hindu, Muslim, Christian, Sikh, Jewish, Jain, Buddhist and Parsi festivals, in the order they fall.
rudraksha | Free rudraksha guide: every mukhi and its planet | Free guides to rudraksha beads from one mukhi to twenty-one, with the planet each answers to and how a bead is worn.
prayer-times-cities | Free prayer times by city: fajr to isha today | Free prayer times for cities around the world, worked out from the Sun with the calculation method and Asr school you choose.
`;

export const KIT_CAT_SEO4 = Object.fromEntries(KIT_CAT_META4.trim().split("\n").map((l) => {
  const [id, title, description] = l.split(" | ");
  return [id, { title: title.replace(/^Free (\w)/, (_, c) => c.toUpperCase()), intro: description.replace(/\bFree (\w)/g, (_, c) => c.toUpperCase()).replace(/,? free\b/gi, "") }];
}));

const dates = [["Pick the year.", "Choose the city the date should be worked out for.", "Read the date, and what the festival marks."], [["Why does the date move?", "These festivals follow the Moon or a lunar calendar, which does not line up with the Gregorian one, so the date shifts each year."], ["Why does my calendar say a different day?", "Hindu and Jain dates depend on the tithi at a particular moment, which differs by city. Muslim dates can also move by a day with the sighting of the Moon, and some are set locally."]]];
const year = [["Pick the year.", "Choose the city the dates are worked out for.", "Read the festivals in the order they fall."], [["Are these dates official?", "They are worked out by the same methods panchangs use, but committees and local temples sometimes keep a different day. Check with your own community."], ["Which festivals are listed?", "The ones whose date can be worked out: the fixed ones, and the moving ones that follow the Moon."]]];
const bead = [["Read what the bead stands for.", "See the planet it answers to.", "Follow the notes on wearing and caring for it."], [["How do I know a bead is real?", "A real bead sinks in water, has uneven natural lines, and its faces run unbroken from end to end. Rare beads are widely faked."], ["Which mukhi should I wear?", "Five mukhi is the usual one to start with. For anything else, ask someone who reads your chart."]]];
const prayer = [["Check the date.", "Pick the calculation method and the Asr school you follow.", "Read the five prayer times."], [["Why do times differ from my mosque?", "Methods differ in the angle used for fajr and isha, and mosques round the times. Follow your local mosque where it differs."], ["Which method should I choose?", "The one your country or mosque uses. The page lists the common ones with a note on where each is used."]]];

const KINDS4 = { festivalDate: dates, faithYear: year, rudraksha: bead, prayerCity: prayer };

/** The steps and questions for a Faith and stars kit tool, or null when it belongs to another set. */
export function kitSeo4(t) {
  if (!KIT4_KINDS.includes(t.kit)) return null;
  const [steps, faq] = KINDS4[t.kit];
  return { title: t.name, steps: [`Open ${t.name}. ${steps[0]}`, steps[1], steps[2]], faq };
}
