// Search copy for the Moon tools: a title, three steps and two questions each. Same shape as tools-sim.js.
import { MOON_TOOLS } from "../qubit-tools-moon.js";

// id | question | answer
const ASK = `
moon-phase-calculator | What are the eight Moon phases? | New Moon, waxing crescent, first quarter, waxing gibbous, full Moon, waning gibbous, last quarter and waning crescent.
next-full-moon-calculator | How often is there a full Moon? | About every 29.5 days, so most years have twelve and some have thirteen.
next-new-moon-calculator | Can you see the new Moon? | No. It is near the Sun in the sky and its dark side faces us, except during a solar eclipse.
full-moon-new-moon-calendar | Why do the dates differ between countries? | A full or new Moon happens at one instant, which can fall on different calendar days in different time zones.
moon-phase-simulator | Why does the Moon have phases? | The Sun lights half of it, and as it goes round the Earth we see more or less of that lit half.
moon-phase-by-birthday | When will the Moon look like my birth Moon again? | Within about a month, because the phases repeat every 29.5 days. The tool shows the date.
lunar-calendar-converter | Why can an Islamic date differ by a day? | Many places start the month when the crescent is sighted, which calculation cannot promise in advance.
supermoon-calculator | What counts as a supermoon? | There is no official rule. This tool counts a full Moon nearer than 360,000 kilometres.
blue-moon-checker | Is a blue Moon really blue? | No. The name is for a second full Moon in one month. Only smoke or ash can tint the Moon blue.
black-moon-checker | Can a black Moon be seen? | No. It is a new Moon, which is dark and close to the Sun.
moonrise-moonset-calculator | Why is there sometimes no moonrise in a day? | The Moon rises about 50 minutes later each day, so about once a month a day passes without a rise.
moon-altitude-azimuth-calculator | What is azimuth? | The compass direction measured from north through east: 90 degrees is east and 180 is south.
moon-distance-calculator | How far is the Moon on average? | About 384,400 kilometres, which is roughly 30 Earth diameters.
moon-libration-calculator | Why can we see more than half the Moon? | Its orbit is oval and tilted, so it seems to rock and shows a little around each edge over time.
moon-today-dashboard | Does the Moon look the same everywhere today? | The phase is the same, but in the southern hemisphere it appears turned upside down.
best-moon-viewing-time-calculator | When is the Moon best seen through a telescope? | When it is high in a dark sky, ideally a few days either side of a quarter phase for long shadows.
moon-exposure-calculator | What is the Looney 11 rule? | For a full Moon, set f/11 and a shutter speed of one over the ISO, such as 1/100 at ISO 100.
moon-fov-simulator | What focal length fills the frame with the Moon? | About 2,000 millimetres on full frame and 1,300 on APS-C.
moon-telescope-magnification-calculator | How is magnification worked out? | Divide the telescope's focal length by the eyepiece's focal length, then multiply by any Barlow.
moon-photography-planner | When is the best night to photograph craters? | Around first and last quarter, when the low Sun throws long shadows.
moonlight-brightness-calculator | How bright is a full Moon? | Between about 0.1 and 0.3 lux on the ground, enough to walk by but far too little to read comfortably.
moon-terminator-simulator | What is the terminator? | The line between day and night on the Moon, where shadows are longest.
lunar-feature-visibility-calculator | Which crater is easiest to find? | Tycho near full Moon for its rays, and Copernicus a day or two after first quarter.
weight-on-moon-calculator | How much lighter are you on the Moon? | You weigh about one sixth as much, 16.5 percent of your weight on Earth.
moon-jump-height-calculator | How high could you jump on the Moon? | About six times higher with the same take-off speed, without a heavy space suit.
moon-gravity-calculator | What is gravity on the Moon? | About 1.62 metres per second squared.
moon-escape-velocity-calculator | What is the escape velocity of the Moon? | About 2.38 kilometres per second, against 11.2 for the Earth.
moon-travel-time-calculator | How long did Apollo take to reach the Moon? | About three days.
age-in-moons-calculator | How many moons old is a ten year old? | About 124 lunar months.
moon-vs-earth-size-comparison | How many Moons would fit inside the Earth? | About 49 by volume.
moon-distance-scale-visualizer | How far apart should a model Earth and Moon be? | About 30 times the width of the model Earth.
moon-orbital-period-calculator | How long is the Moon's orbit? | 27.3 days against the stars, and 29.5 days from one new Moon to the next.
solar-eclipse-visibility-calculator | Why do only some places see a solar eclipse? | The Moon's shadow is small and crosses only part of the Earth.
next-lunar-eclipse-calculator | Is a lunar eclipse safe to look at? | Yes. You can watch it with bare eyes, binoculars or a telescope.
moon-occultation-calculator | What is an occultation? | The Moon passing in front of a planet or star and hiding it for up to about an hour.
moon-planet-conjunction-calculator | What is a conjunction? | Two objects appearing close together in the sky, although they are very far apart in space.
moon-meteor-impact-calculator | How often do rocks hit the Moon? | Small ones hit every day, and telescopes on Earth sometimes record the flash.
moon-surface-viewer | What are the dark patches on the Moon? | Old lava plains, called maria, the Latin word for seas.
moonrise-direction-simulator | Does the Moon always rise in the east? | It rises on the eastern side, but the exact point swings widely north and south during a month.
moon-crater-shadow-simulator | How were crater depths measured? | By timing the Sun's height and measuring the length of the shadow the rim casts.
`;
const STEPS = {
  "moon-dates": ["Choose a date, a time or a year.", "Read the answer and watch the Moon picture change.", "Scroll down for the table of dates."],
  "moon-sky": ["Pick your city, or use your location.", "Choose the date and time.", "Read where the Moon is and follow the picture."],
  "moon-photo": ["Enter your camera or telescope details.", "Change any box and watch the preview.", "Use the figures as your starting settings."],
  "moon-fun": ["Type your own numbers.", "Watch the animation and the bars update.", "Change a number to compare."],
  "moon-events": ["Choose the date, the place or the object.", "Watch the animation of the event.", "Read the table of coming dates."],
  "moon-sims": ["Open the simulator and watch it run.", "Drag the sliders to explore.", "Read the facts beside the picture."],
};
const rows = new Map(ASK.trim().split("\n").map((l) => { const [id, q, a] = l.split(" | "); return [id, [q, a]]; }));
export const MOON_SEO = Object.fromEntries(MOON_TOOLS.map((t) => [t.id, {
  title: `${t.name}: animated and easy to read`,
  steps: STEPS[t.sub],
  faq: [rows.get(t.id), ["How accurate is this?", "Positions come from the open Astronomy Engine library, good to about an arcminute. Simple physics models are marked as estimates."]],
}]));
