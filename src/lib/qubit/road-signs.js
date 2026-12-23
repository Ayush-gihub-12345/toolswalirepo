// Road signs as used in India, Britain, most of Europe and many other countries. Shapes and colours tell the kind:
// a red ring forbids, a blue disc orders, a red triangle warns, a blue square informs.
const LIST = `
stop | order | Stop | Stop fully at the line, look both ways, and go only when it is clear. | It is the only sign with eight sides, so you know it even under snow or from behind.
give-way | order | Give way | Slow down and let traffic on the other road go first. | The only triangle that stands on its point.
no-entry | order | No entry | No vehicle may drive in here. | You will often see it at the end of a one-way street.
no-vehicles | order | Closed to all vehicles | No vehicle may use the road in either direction. | You may usually still push a bicycle.
no-parking | order | No parking | You may stop to let someone in or out, but not leave the vehicle. | One bar: no parking. Two bars: no stopping.
no-stopping | order | No stopping | Do not stop here, not even for a moment. | A cross of two bars is stricter than one bar.
speed-limit | order | Speed limit | Do not go faster than the number. | It is a limit and not a target: slow down in rain, fog and crowds.
no-overtaking | order | No overtaking | Do not pass a moving vehicle in front of you. | It stands where you cannot see far enough, such as before a bend or a crest.
no-left-turn | order | No left turn | Do not turn left. | Go straight on or turn right, if that is allowed.
no-right-turn | order | No right turn | Do not turn right. | Go straight on or turn left, if that is allowed.
no-u-turn | order | No U-turn | Do not turn round here. | Drive on to the next place where it is allowed.
no-horn | order | No horn | Do not sound your horn. | Common near hospitals, schools and courts.
no-cycles | order | No cycles | Bicycles may not use this road. | Look for a cycle path nearby.
no-pedestrians | order | No pedestrians | People on foot may not walk here. | Use the footbridge or subway.
keep-left | must | Keep left | Pass this sign on its left side. | Blue discs tell you what you must do.
ahead-only | must | Straight ahead only | Drive straight on. | Turning is not allowed here.
roundabout | must | Roundabout | Go round in the direction of the arrows. | Give way to traffic that is already on it.
cycle-track | must | Cycle track | A path for bicycles. | Do not walk, ride a motorbike or park on it.
bend-right | warn | Bend to the right | A bend to the right is coming. Slow down before it. | Brake before a bend and not in it.
bend-left | warn | Bend to the left | A bend to the left is coming. Slow down before it. | Stay in your lane and do not cut the bend.
crossroads | warn | Crossroads | Two roads cross ahead. | Look both ways even if you have the right of way.
side-road | warn | Side road | A road joins from the side. | Watch for vehicles turning in.
steep-hill | warn | Steep hill down | The road goes down steeply. | Use a low gear, so that your brakes stay cool.
slippery | warn | Slippery road | The surface can be slippery. | Slow down, keep more distance and do not brake hard.
hump | warn | Hump or rough road | A hump or an uneven stretch is ahead. | Slow down before it.
narrow | warn | Road gets narrow | The road is narrower ahead. | Be ready to wait for traffic coming the other way.
pedestrians | warn | Pedestrian crossing | People cross here. | Never overtake in front of a crossing.
school | warn | School or children | Children may run into the road. | Drive slowly enough to stop at once.
animals | warn | Animals on the road | Cattle or other animals may be on the road. | Slow down, do not sound the horn and pass with room.
road-works | warn | Road works | People are working on the road. | Follow the lower speed limit and the marked lane.
signals | warn | Traffic lights ahead | Traffic lights are coming. | Be ready to stop, above all behind a bend.
level-crossing | warn | Railway crossing without gate | A railway crosses the road and there is no gate. | Stop, look and listen. Never stop on the tracks.
falling-rocks | warn | Falling rocks | Stones may lie on the road or fall. | Do not stop here to take pictures.
danger | warn | Other danger | Something dangerous is ahead that has no sign of its own. | Slow down and look for a second plate with details.
parking | info | Parking | You may park here. | A plate below may give times or a fee.
hospital | info | Hospital | A hospital is near. | Drive quietly and keep the way clear for ambulances.
fuel | info | Fuel station | You can fill up ahead. | On long roads a plate shows how far it is to the next.
no-through | info | No through road | This road has no way out at the end. | People on foot can often get through.
`;
export const SIGN_KINDS = { order: ["Must stop or must not", "red ring"], must: ["Must do", "blue disc"], warn: ["Warnings", "red triangle"], info: ["Information", "blue square"] };
export const SIGNS = LIST.trim().split("\n").map((l) => { const [id, kind, name, means, tip] = l.split(" | "); return { id, kind, name, means, tip }; });

// The lights on a dashboard. Red: stop. Amber: soon. Green and blue: only information.
const LIGHTS_LIST = `
oil | red | Oil pressure | The engine has too little oil pressure and can break within minutes. | Stop safely, switch the engine off and check the oil level. Do not drive on while it is lit.
temp | red | Engine too hot | The cooling water is too hot. | Stop and let it cool for half an hour. Never open the cap while it is hot.
battery | red | Battery not charging | The alternator does not charge the battery. | Switch off what you do not need and drive to a workshop. The car will stop when the battery is empty.
brake | red | Brake system | The handbrake is on, or brake fluid is low. | Release the handbrake. If it stays on, stop and call for help.
airbag | red | Airbag fault | The airbags may not open in a crash. | Drive with care and have it checked soon.
belt | red | Seat belt | Someone is not wearing a belt. | Put it on. A heavy bag on the seat can set it off too.
door | red | Door open | A door, the bonnet or the boot is not shut. | Stop and close it.
steering | red | Power steering | The steering help has failed. | The wheel turns, but it is very heavy. Stop, start again, and have it checked.
engine | amber | Check engine | The engine computer has stored a fault. | Steady: drive gently and have the code read soon. Flashing: slow down and stop, or the catalytic converter may be damaged.
abs | amber | ABS fault | The anti-lock system is off. Normal braking still works. | Brake early, above all in the wet, and have it checked.
esp | amber | Stability control | Flashing: it is working now because the road is slippery. Steady: it is off or has a fault. | Flashing: slow down. Steady: press its button, or have it checked.
tyre | amber | Tyre pressure | At least one tyre is low. | Check all tyres when cold and fill them to the figure on the door frame.
fuel | amber | Low fuel | You are on the reserve. | Fill up soon. Many cars go 40 to 60 km, but do not count on it.
glow | amber | Glow plugs (diesel) | The engine is warming up before the start. | Wait until it goes out, then start. If it flashes while driving, have it checked.
dpf | amber | Diesel particle filter | The filter is full of soot. | Drive 15 to 20 minutes at a steady speed on an open road. If it stays on, go to a workshop.
washer | amber | Washer fluid | The washer bottle is almost empty. | Fill it. In winter add anti-freeze.
key | amber | Key or immobiliser | The car does not know the key, or its battery is low. | Hold the key against the start button, and change its battery.
rearfog | amber | Rear fog light | The rear fog light is on. | Use it only in thick fog. It dazzles drivers behind you.
highbeam | blue | High beam | The full headlights are on. | Dip them when someone comes towards you or drives ahead.
lowbeam | green | Headlights | The dipped headlights are on. | Nothing to do.
indicator | green | Indicator | A turn signal is on. Very fast blinking means a bulb has failed. | Switch it off after the turn.
cruise | green | Cruise control | The car holds its speed by itself. | Brake to switch it off. Do not use it on wet roads.
`;
export const LIGHTS = LIGHTS_LIST.trim().split("\n").map((l) => { const [id, tone, name, means, act] = l.split(" | "); return { id, tone, name, means, act }; });
