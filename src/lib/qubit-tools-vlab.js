// Twenty experiments, each in two forms: a hands-on virtual lab (components_qubittools/tools/vlab_tools) and a free-play
// simulator under Simulators (components_qubittools/tools/simulator_tools/bench-sim.jsx). Names only.
const GROUPS = [
  ["mech", "Mechanics", "Pendulum, spring, ramp, falling ball and balance", "scale"],
  ["optics", "Optics and waves", "Lenses, refraction, prism and the resonance tube", "eye"],
  ["elec", "Electricity", "Ohm's law, circuits, the Wheatstone bridge and capacitors", "zap"],
  ["chem", "Chemistry", "Titration, indicators, gas laws and the flame test", "droplet"],
  ["bio", "Biology", "Microscope, photosynthesis and osmosis", "activity"],
];
export const VLAB_SUBS = GROUPS.map(([g, label, about, icon]) => ({ id: `vl-${g}`, cat: "virtual-lab", label: `${label} lab`, about, icon }));
export const BENCH_SUBS = GROUPS.map(([g, label, about, icon]) => ({ id: `sim-bench-${g}`, cat: "simulators", label: `${label} bench`, about, icon }));

// > group | colour starts a group; then address | name | what the lab has you do | what the simulator does | icon | search words
const LIST = `
> mech | #b45309
simple-pendulum | Simple pendulum | Time the swings at five lengths and work out g. | Change length, swing and planet and watch the period. | activity | time period length gravity
hookes-law | Hooke's law spring | Load a spring, read the ruler and find the spring constant. | Change the mass and stiffness and watch the spring stretch. | scale | spring constant elasticity extension
inclined-plane | Inclined plane | Tilt the ramp until the block slips and find the friction. | Change the angle and friction and watch the block slide. | trendingUp | friction angle of repose
falling-ball | Falling ball | Drop a ball from five heights and work out g. | Drop a ball on different planets. | target | free fall gravity drop time
lever-balance | Lever and moments | Move a mass until the beam is level and test the moments. | Load both sides of a beam and watch it tip. | scale | principle of moments torque seesaw
> optics | #7c3aed
convex-lens | Convex lens | Measure image distances and find the focal length. | Move an object and watch the ray diagram. | eye | focal length image ray diagram
refraction-snells-law | Refraction and Snell's law | Measure angles of refraction and find the index of glass. | Bend light between air, water, glass and diamond. | arrowRight | refractive index critical angle
prism-dispersion | Prism deviation | Measure deviation and find the angle of the least. | Split white light into a spectrum. | sparkles | dispersion rainbow minimum deviation
resonance-tube | Resonance tube | Tune the air column by ear and find the speed of sound. | Change the fork, column and temperature. | headphones | sound tuning fork wavelength
> elec | #0369a1
ohms-law | Ohm's law | Read the ammeter and find an unknown resistance. | Vary voltage and resistance and watch the current. | zap | voltage current resistance
series-parallel-circuit | Series and parallel circuits | Wire resistors both ways and measure the total resistance. | Switch between series and parallel. | gitCompare | resistors combination
wheatstone-bridge | Wheatstone bridge | Balance the galvanometer and find an unknown coil. | Change all four arms of the bridge. | gauge | meter bridge unknown resistance
rc-circuit | Capacitor charging | Read the voltage over time and find the time constant. | Charge and discharge a capacitor. | clock | rc time constant
> chem | #059669
acid-base-titration | Acid-base titration | Run the burette to the colour change and find the acid strength. | Watch pH and colour as base is added. | droplet | neutralisation end point burette
ph-indicator | pH and indicators | Test unknown liquids and judge acid or base by colour. | Drop indicators into everyday liquids. | palette | acid base litmus
gas-laws | Boyle's law | Squeeze a gas, read the gauge and test P times V. | Squeeze and heat a gas. | layers | boyle charles ideal gas pressure volume
flame-test | Flame test | Identify six unknown salts from their flames. | See the flame colour of each metal. | flame | metal ions salt analysis
> bio | #db2777
microscope | Microscope | Focus four slides and identify what you see. | Change objective, eyepiece and focus. | search | cells slide magnification onion
photosynthesis | Photosynthesis | Count bubbles at five lamp distances. | Change light, carbon dioxide and temperature. | lightbulb | oxygen rate light intensity
osmosis | Osmosis in potato | Weigh potato strips and find the matching sugar strength. | Watch water move into or out of potato. | activity | membrane concentration diffusion
`;
let group = "", tone = "";
const ROWS = LIST.trim().split("\n").map((line) => {
  const p = line.split(" | ");
  if (line.startsWith(">")) { group = p[0].slice(2); tone = p[1]; return null; }
  const [base, name, lab, sim, icon, keywords] = p;
  return { base, name, lab, sim, icon, keywords, group, tone };
}).filter(Boolean);
export const VLAB_TOOLS = ROWS.map((r) => ({ id: `${r.base}-virtual-lab`, cat: "virtual-lab", sub: `vl-${r.group}`, name: `${r.name} lab`, about: r.lab, icon: r.icon, tone: r.tone, keywords: `virtual lab practical experiment ${r.keywords}` }));
export const BENCH_TOOLS = ROWS.map((r) => ({ id: `${r.base}-simulator`, cat: "simulators", sub: `sim-bench-${r.group}`, name: `${r.name} simulator`, about: r.sim, icon: r.icon, tone: r.tone, keywords: `simulator simulation ${r.keywords}` }));
