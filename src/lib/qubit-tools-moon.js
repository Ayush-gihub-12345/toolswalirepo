// The Moon tools: names only, the screens are in components_qubittools/tools/moon_tools and the sums in lib/qubit/moon.js.
export const MOON_SUBS = [
  ["moon-dates", "Phases and calendar", "Phase, age, next full Moon, supermoons and your birth Moon", "calendar"],
  ["moon-sky", "Position and observing", "Moonrise, height, distance, size and the best time to look", "compass"],
  ["moon-photo", "Photography and telescopes", "Exposure, field of view, eyepieces and lunar features", "eye"],
  ["moon-fun", "Physics and fun", "Your weight, your jump, travel time, tides and scale", "zap"],
  ["moon-events", "Eclipses and events", "Eclipses, occultations, planet meetings and impacts", "sparkles"],
  ["moon-sims", "Simulators", "Phases, orbit, scale, surface, moonrise and crater shadows", "refresh"],
].map(([id, label, about, icon]) => ({ id, cat: "moon", label, about, icon }));

// > group | colour starts a group; then id | name | about | icon | search words
const LIST = `
> moon-dates | #4f46e5
moon-phase-calculator | Moon phase calculator | See the Moon's phase for any date and time, with the four phases coming next. | moon | lunar phase today tonight what is the moon
next-full-moon-calculator | Next full Moon calculator | Get the date and time of the next full Moon and the eleven after it. | moon | when is the next full moon countdown
next-new-moon-calculator | Next new Moon calculator | Get the date and time of the next new Moon and the eleven after it. | moon | when is the next new moon amavasya countdown
full-moon-new-moon-calendar | Full Moon and new Moon calendar | Every full and new Moon of a year, with times in your zone. | calendar | purnima amavasya dates year lunar calendar
moon-phase-simulator | Moon phase simulator | Watch the Moon wax and wane, or drag through the cycle day by day. | refresh | animation waxing waning cycle
moon-phase-by-birthday | Moon phase by birthday | See how the Moon looked on the day you were born. | sparkles | my birth moon birthday phase born
lunar-calendar-converter | Lunar calendar converter | Turn a date into Chinese, Islamic, Hebrew and lunar-month dates. | calendar | chinese lunar date hijri hebrew gregorian convert
supermoon-calculator | Supermoon calculator | Find the supermoons of any year and how close each full Moon comes. | zap | super moon perigee full moon dates
blue-moon-checker | Blue Moon checker | Check whether a year has a blue Moon and when the next one is. | check | second full moon in a month once in a blue moon
black-moon-checker | Black Moon checker | Check whether a year has a black Moon and when the next one is. | check | second new moon in a month
> moon-sky | #0369a1
moonrise-moonset-calculator | Moonrise and moonset calculator | Times the Moon rises, peaks and sets at your place for ten days. | arrowRight | moon rise set time today city
moon-altitude-azimuth-calculator | Moon altitude and azimuth calculator | Where to look: the Moon's height and direction at any moment. | compass | elevation bearing where is the moon now
moon-distance-calculator | Moon distance from Earth calculator | How far the Moon is on any date, drawn to scale. | globe | how far is the moon today km miles
moon-libration-calculator | Moon libration calculator | See how the Moon is tipped and which edge is showing. | refresh | wobble libration latitude longitude
moon-today-dashboard | Moon phase and position today | One screen with tonight's phase, rise, set and place in the sky. | grid | dashboard moon today live
best-moon-viewing-time-calculator | Best Moon viewing time calculator | The time tonight when the Moon is highest in a dark sky. | clock | when to observe moon telescope tonight
> moon-photo | #7c3aed
moon-exposure-calculator | Moon exposure calculator | Shutter speed for a sharp, well exposed Moon photo. | eye | looney 11 rule camera settings iso aperture shutter
moon-fov-simulator | Moon field of view simulator | See how big the Moon will be with your camera and lens. | target | fov framing focal length sensor
moon-telescope-magnification-calculator | Moon telescope magnification calculator | Power, true field and exit pupil for your telescope and eyepiece. | zap | barlow eyepiece focal length power
moon-photography-planner | Moon photography planner | Pick the best nights of the next month for your shot. | calendar | plan shoot moon rise crescent craters
moonlight-brightness-calculator | Moonlight brightness calculator | Estimate moonlight in lux and how many faint stars it hides. | lightbulb | light pollution lux sky brightness stargazing
moon-terminator-simulator | Moon terminator simulator | Move the line between day and night and see which craters stand out. | refresh | terminator craters shadow line
lunar-feature-visibility-calculator | Lunar feature visibility calculator | When a crater or sea is best seen. | search | tycho copernicus apollo sites observe
> moon-fun | #059669
weight-on-moon-calculator | Weight on the Moon calculator | What the scales would say on the Moon and other worlds. | scale | how much would i weigh moon gravity
moon-jump-height-calculator | Jump height on the Moon calculator | Watch your jump on the Earth and on the Moon side by side. | trendingUp | how high can you jump on the moon
moon-gravity-calculator | Moon gravity calculator | Surface gravity and falling time on the Moon or any world. | zap | free fall surface gravity formula
moon-escape-velocity-calculator | Moon escape velocity calculator | The speed needed to leave the Moon or another world. | arrowRight | escape speed orbit speed formula
moon-travel-time-calculator | Moon travel time calculator | How long to reach the Moon on foot, by car, by rocket or as light. | clock | how long to get to the moon
age-in-moons-calculator | Your age in moons calculator | Your age counted in lunar months and lunar years. | user | lunar age birthday months
moon-vs-earth-size-comparison | Moon vs Earth size comparison | Compare width, mass, area, volume and gravity. | gitCompare | how big is the moon compared to earth
moon-distance-scale-visualizer | Moon distance scale visualizer | Build a true scale model of the Earth and Moon. | globe | scale model school project
moon-orbital-period-calculator | Moon orbital period calculator | How long one orbit takes, from Kepler's third law. | refresh | kepler sidereal synodic month
> moon-events | #c2410c
solar-eclipse-visibility-calculator | Solar eclipse visibility calculator | The next solar eclipses you can see from your place. | star | surya grahan date time city
next-lunar-eclipse-calculator | Next lunar eclipse calculator | Dates, types and lengths of the coming eclipses of the Moon. | calendar | chandra grahan blood moon date
moon-occultation-calculator | Moon occultation calculator | When the Moon hides a planet or bright star from your place. | eye | occultation venus jupiter saturn aldebaran
moon-planet-conjunction-calculator | Moon and planet conjunction calculator | The coming meetings of the Moon with bright planets. | sparkles | moon near venus jupiter mars saturn tonight
moon-meteor-impact-calculator | Moon meteor impact energy calculator | The energy and crater of a rock hitting the Moon. | flame | asteroid impact tnt crater size
> moon-sims | #db2777
moon-surface-viewer | Moon surface viewer | Zoom in on seas, craters and Apollo landing sites. | search | moon map craters names
moonrise-direction-simulator | Moonrise direction simulator | See how the rising point swings along the horizon in a month. | compass | where does the moon rise direction
moon-crater-shadow-simulator | Moon crater shadow simulator | Raise the Sun over a crater and watch its shadow shrink. | target | crater depth shadow length
`;
let sub = "", tone = "";
export const MOON_TOOLS = LIST.trim().split("\n").map((line) => {
  const p = line.split(" | ");
  if (line.startsWith(">")) { sub = p[0].slice(2); tone = p[1]; return null; }
  const [id, name, about, icon, keywords] = p;
  return { id, cat: "moon", sub, name, about, icon, tone, keywords: `moon ${keywords}` };
}).filter(Boolean);
