// The 20 practicals. Each has the apparatus to pick (need, and not: things that do not belong), the steps to do, the
// instrument to read, the result to work out and viva questions. A step: say (what to do), v (bench settings), and
// optionally adjust (a knob the student turns until ok). read(v) is the instrument; what it shows carries a little
// scatter, as real readings do.
import * as L from "@/lib/qubit/vlab.js";

const R = Math.PI / 180;
export const scatter = (x, i, share = 0.008) => x * (1 + share * Math.sin((i + 1) * 12.9898));
const dial = (value, max, unit, label, step = max / 50) => ({ kind: "dial", value, min: 0, max, unit, label, step });
const scale = (value, unit, label, step) => ({ kind: "scale", value, unit, label, step });
const watch = (value, unit, label, step) => ({ kind: "digital", value, unit, label, step });
const choice = (answer, options, label) => ({ kind: "choice", answer, options, label });
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const q = (ask, right, ...wrong) => ({ ask, right, wrong });
const each = (values, say, v) => values.map((x) => ({ say: say(x), v: v(x) }));

export const EXPERIMENTS = {
  "simple-pendulum": {
    need: ["Retort stand", "Bob and thread", "Metre scale", "Stopwatch"], not: ["Spring balance", "Beaker"],
    steps: each([0.4, 0.6, 0.8, 1, 1.2], (l) => `Set the length to ${l} m, pull the bob 8° aside, let go and time 20 swings.`, (l) => ({ L: l, a: 8, m: 100, g: "9.81" })),
    read: (v) => watch(20 * L.pendulumPeriod(v.L, 9.81, v.a), "s", "Time for 20 swings", 0.01),
    cols: (v, r) => [["L (m)", v.L], ["t for 20 (s)", r], ["T (s)", (r / 20).toFixed(3)], ["g (m/s²)", ((4 * Math.PI ** 2 * v.L) / (r / 20) ** 2).toFixed(2)]],
    plot: ["Length (m)", "T² (s²)", (v, r) => [v.L, (r / 20) ** 2]],
    result: { ask: "The mean value of g", unit: "m/s²", value: (rows) => mean(rows.map(({ v, r }) => (4 * Math.PI ** 2 * v.L) / (r / 20) ** 2)), tol: 0.02, how: "For each row T = t ÷ 20 and g = 4π²L ÷ T². Then take the mean of the g column." },
    viva: [q("What happens to the period if the length is made four times longer?", "It doubles", "It becomes four times", "It stays the same"), q("Why keep the swing small?", "The formula holds only for small angles", "A large swing snaps the thread", "To save time"), q("Does the mass of the bob change the period?", "No", "Yes, heavier is slower", "Yes, heavier is faster")],
  },
  "hookes-law": {
    need: ["Spring", "Slotted masses", "Vertical ruler", "Retort stand"], not: ["Ammeter", "Thermometer"],
    steps: each([100, 200, 300, 400, 500], (m) => `Hang ${m} g on the spring, wait for it to stop and read how far it has stretched.`, (m) => ({ m, k: 25 })),
    read: (v) => scale(L.springStretch(v.m, v.k) * 100, "cm", "Stretch on the ruler", 0.1),
    cols: (v, r) => [["Mass (g)", v.m], ["Force (N)", ((v.m / 1000) * 9.81).toFixed(2)], ["Stretch (cm)", r], ["k (N/m)", (((v.m / 1000) * 9.81) / (r / 100)).toFixed(1)]],
    plot: ["Stretch (cm)", "Force (N)", (v, r) => [r, (v.m / 1000) * 9.81]],
    result: { ask: "The spring constant k", unit: "N/m", value: (rows) => mean(rows.map(({ v, r }) => ((v.m / 1000) * 9.81) / (r / 100))), tol: 0.03, how: "k = force in newtons ÷ stretch in metres. Take the mean." },
    viva: [q("What is the shape of the force against stretch graph?", "A straight line through the origin", "A curve", "A flat line"), q("A stiffer spring has", "a larger k", "a smaller k", "the same k"), q("Hooke's law holds only", "within the elastic limit", "for heavy loads", "in a vacuum")],
  },
  "inclined-plane": {
    need: ["Ramp with a hinge", "Wooden block", "Protractor"], not: ["Stopwatch", "Magnet", "Burette"],
    steps: [0.3, 0.45, 0.6, 0.75].map((mu, i) => ({ say: `Surface ${i + 1}: raise the ramp slowly until the block just begins to slide, then read the protractor.`, v: { a: 0, mu, m: 2 }, adjust: { k: "a", label: "Raise the ramp", min: 0, max: 60, step: 1, ok: (v) => L.incline(v.m, v.a, v.mu).slips && !L.incline(v.m, v.a - 2, v.mu).slips, hint: (v) => (L.incline(v.m, v.a, v.mu).slips ? "It was already sliding before this. Lower the ramp until it only just moves." : "The block has not moved yet. Raise it more.") } })),
    read: (v) => dial(v.a, 90, "°", "Protractor", 1),
    exact: true,
    cols: (v, r) => [["Trial angle (°)", r], ["μ = tan θ", Math.tan(r * R).toFixed(2)]],
    result: { ask: "μ for the roughest surface (the last one)", unit: "", value: (rows) => Math.tan(rows.at(-1).r * R), tol: 0.03, how: "μ = tan θ, with θ from the last row." },
    viva: [q("The angle of repose depends on", "the two surfaces", "the mass of the block", "the length of the ramp"), q("Friction on a resting block acts", "up the slope", "down the slope", "straight down"), q("On a smoother surface the block slides", "at a smaller angle", "at a larger angle", "never")],
  },
  "falling-ball": {
    need: ["Steel ball", "Electromagnet release", "Electronic timer", "Metre scale"], not: ["Lens", "Test tube"],
    steps: each([2, 4, 6, 8, 10], (h) => `Set the release at ${h} m, drop the ball and read the timer.`, (h) => ({ h, g: "9.81" })),
    read: (v) => watch(L.fallTime(v.h, 9.81), "s", "Fall time", 0.001),
    cols: (v, r) => [["h (m)", v.h], ["t (s)", r], ["g = 2h/t² (m/s²)", ((2 * v.h) / r ** 2).toFixed(2)]],
    plot: ["t² (s²)", "Height (m)", (v, r) => [r * r, v.h]],
    result: { ask: "The mean value of g", unit: "m/s²", value: (rows) => mean(rows.map(({ v, r }) => (2 * v.h) / r ** 2)), tol: 0.02, how: "g = 2h ÷ t² for each row, then the mean." },
    viva: [q("The slope of the h against t² graph is", "g ÷ 2", "g", "2g"), q("A heavier steel ball would fall", "in the same time", "faster", "slower"), q("The main error left out here is", "air resistance", "the colour of the ball", "the room's size")],
  },
  "lever-balance": {
    need: ["Metre rule", "Knife-edge pivot", "Slotted masses", "Thread loops"], not: ["Voltmeter", "Prism"],
    steps: [[200, 30, 150], [100, 40, 200], [300, 20, 200], [250, 24, 150]].map(([m1, d1, m2], i) => ({ say: `Trial ${i + 1}: ${m1} g hangs ${d1} cm to the left. Slide the ${m2} g mass on the right until the beam is level.`, v: { m1, d1, m2, d2: 5 }, adjust: { k: "d2", label: "Slide the right mass", min: 5, max: 50, step: 1, ok: (v) => L.balance(v.m1, v.d1, v.m2, v.d2).level, hint: (v) => (L.balance(v.m1, v.d1, v.m2, v.d2).turn > 0 ? "The right side is down. Move the mass towards the pivot." : "The left side is down. Move the mass outwards.") } })),
    read: (v) => scale(v.d2, "cm", "Distance from the pivot", 1),
    exact: true,
    cols: (v, r) => [["m₁d₁ (g·cm)", v.m1 * v.d1], ["m₂ (g)", v.m2], ["d₂ (cm)", r], ["m₂d₂ (g·cm)", v.m2 * r]],
    result: { ask: "An unknown mass balances 200 g at 30 cm when it hangs 24 cm on the other side. Its mass is", unit: "g", value: () => 250, tol: 0.001, how: "Moments are equal: 200 × 30 = m × 24." },
    viva: [q("The unit of a moment is", "newton metre", "newton", "kilogram"), q("To balance a heavier mass with a lighter one, the lighter one goes", "further from the pivot", "nearer the pivot", "on the same side"), q("The pivot force does not turn the beam because", "its distance from the pivot is zero", "it is very small", "it points up")],
  },
  "convex-lens": {
    need: ["Optical bench", "Convex lens", "Candle or lit object", "White screen"], not: ["Concave mirror", "Beaker"],
    steps: each([25, 30, 40, 50], (u) => `Put the object ${u} cm from the lens. The screen is moved to the sharpest image. Read its distance.`, (u) => ({ f: 15, u })),
    read: (v) => scale(L.lens(v.f, v.u).v, "cm", "Lens to screen", 0.1),
    cols: (v, r) => [["u (cm)", v.u], ["v (cm)", r], ["f = uv/(u+v) (cm)", ((v.u * r) / (v.u + r)).toFixed(2)]],
    plot: ["1/u (1/cm)", "1/v (1/cm)", (v, r) => [1 / v.u, 1 / r]],
    result: { ask: "The focal length of the lens", unit: "cm", value: (rows) => mean(rows.map(({ v, r }) => (v.u * r) / (v.u + r))), tol: 0.02, how: "f = uv ÷ (u + v) for each row, then the mean." },
    viva: [q("An object at 2F gives an image", "at 2F, the same size", "at F, smaller", "at infinity"), q("A real image from a convex lens is", "inverted", "upright", "not visible on a screen"), q("No screen image forms when the object is", "inside the focal length", "beyond 2F", "at 2F")],
  },
  "refraction-snells-law": {
    need: ["Glass slab", "Ray box", "Protractor", "White paper"], not: ["Stopwatch", "Magnet"],
    steps: each([20, 30, 40, 50, 60], (i) => `Aim the ray at ${i}° to the normal and measure the angle of refraction inside the glass.`, (i) => ({ i, n1: "1", n2: "1.5" })),
    read: (v) => dial(L.refract(v.i, 1, 1.5).angle, 90, "°", "Angle of refraction", 0.5),
    cols: (v, r) => [["i (°)", v.i], ["r (°)", r], ["sin i / sin r", (Math.sin(v.i * R) / Math.sin(r * R)).toFixed(2)]],
    plot: ["sin r", "sin i", (v, r) => [Math.sin(r * R), Math.sin(v.i * R)]],
    result: { ask: "The refractive index of the glass", unit: "", value: (rows) => mean(rows.map(({ v, r }) => Math.sin(v.i * R) / Math.sin(r * R))), tol: 0.03, how: "n = sin i ÷ sin r for each row, then the mean." },
    viva: [q("Going from air into glass, the ray bends", "towards the normal", "away from the normal", "not at all"), q("At i = 0° the ray", "goes straight through", "is reflected back", "bends the most"), q("Light in glass travels", "slower than in air", "faster than in air", "at the same speed")],
  },
  "prism-dispersion": {
    need: ["Glass prism", "Ray box", "Protractor", "Drawing sheet"], not: ["Concave lens", "Burette"],
    steps: each([40, 45, 50, 55, 65], (i) => `Set the angle of incidence to ${i}° and measure the deviation of the ray.`, (i) => ({ i, A: 60, n: 1.52 })),
    read: (v) => dial(L.prism(v.i, v.A, v.n).deviation, 90, "°", "Angle of deviation", 0.5),
    cols: (v, r) => [["i (°)", v.i], ["δ (°)", r]],
    plot: ["Incidence (°)", "Deviation (°)", (v, r) => [v.i, r]],
    result: { ask: "The smallest deviation you measured", unit: "°", value: (rows) => Math.min(...rows.map((x) => x.r)), tol: 0.02, how: "Look down the δ column for the lowest value." },
    viva: [q("As incidence increases, deviation", "falls, then rises", "only rises", "stays the same"), q("Which colour deviates most?", "Violet", "Red", "Green"), q("At minimum deviation the ray inside an equal prism is", "parallel to the base", "along a face", "reflected")],
  },
  "resonance-tube": {
    need: ["Resonance tube with water", "Tuning fork", "Rubber hammer", "Thermometer"], not: ["Galvanometer", "Slide"],
    steps: [320, 384, 480, 512].map((f) => ({ say: `Strike the ${f} Hz fork. Lengthen the air column until the sound is loudest.`, v: { f, len: 5, T: 25 }, adjust: { k: "len", label: "Lower the water", min: 5, max: 40, step: 0.5, ok: (v) => L.resonance(v.f, v.len, v.T).loud > 0.85, hint: (v) => `The note is ${L.resonance(v.f, v.len, v.T).loud > 0.4 ? "getting loud. Move a little." : "faint. Keep moving."}`, meter: (v) => L.resonance(v.f, v.len, v.T).loud } })),
    read: (v) => scale(v.len, "cm", "Length of the air column", 0.5),
    exact: true,
    cols: (v, r) => [["f (Hz)", v.f], ["L (cm)", r], ["v = 4fL (m/s)", (0.04 * v.f * r).toFixed(0)]],
    result: { ask: "The speed of sound (mean of 4fL)", unit: "m/s", value: (rows) => mean(rows.map(({ v, r }) => 0.04 * v.f * r)), tol: 0.02, how: "v = 4 × f × L, with L in metres, then the mean. The end correction is ignored." },
    viva: [q("At first resonance the column is", "a quarter wavelength", "half a wavelength", "a full wavelength"), q("A higher frequency fork needs", "a shorter column", "a longer column", "the same column"), q("On a hotter day sound travels", "faster", "slower", "at the same speed")],
  },
  "ohms-law": {
    need: ["Battery supply", "Resistor", "Ammeter", "Voltmeter", "Connecting wires"], not: ["Lens", "Spring balance"],
    steps: each([2, 4, 6, 8, 10], (V) => `Set the supply to ${V} V, close the switch and read the ammeter.`, (V) => ({ V, R: 20, hidden: true })),
    read: (v) => dial(L.ohm(v.V, v.R), 1, "A", "Ammeter", 0.02),
    cols: (v, r) => [["V (volt)", v.V], ["I (amp)", r], ["R = V/I (Ω)", (v.V / r).toFixed(1)]],
    plot: ["Current (A)", "Voltage (V)", (v, r) => [r, v.V]],
    result: { ask: "The resistance of the resistor", unit: "Ω", value: (rows) => mean(rows.map(({ v, r }) => v.V / r)), tol: 0.04, how: "R = V ÷ I for each row, then the mean." },
    viva: [q("An ammeter is connected", "in series", "in parallel", "across the battery"), q("A good voltmeter has", "very high resistance", "very low resistance", "no resistance"), q("Doubling the voltage makes the current", "double", "half", "four times")],
  },
  "series-parallel-circuit": {
    need: ["Battery supply", "Two resistors", "Ammeter", "Connecting wires"], not: ["Stopwatch", "Beaker"],
    steps: [["series", 10, 20], ["series", 30, 30], ["parallel", 10, 20], ["parallel", 30, 30]].map(([mode, r1, r2]) => ({ say: `Connect ${r1} Ω and ${r2} Ω in ${mode} across 9 V and read the main current.`, v: { mode, V: 9, r1, r2 } })),
    read: (v) => dial(L.network(v.V, v.r1, v.r2, v.mode).current, 2, "A", "Ammeter in the main wire", 0.02),
    cols: (v, r) => [["Connection", v.mode], ["R₁, R₂ (Ω)", `${v.r1}, ${v.r2}`], ["I (A)", r], ["Total R = V/I (Ω)", (v.V / r).toFixed(1)]],
    result: { ask: "The total resistance of 20 Ω and 30 Ω in parallel", unit: "Ω", value: () => 12, tol: 0.01, how: "1/R = 1/20 + 1/30." },
    viva: [q("In series, each resistor has the same", "current", "voltage", "power"), q("Adding a resistor in parallel makes total resistance", "smaller", "larger", "zero"), q("House lamps are wired", "in parallel", "in series", "either way, no difference")],
  },
  "wheatstone-bridge": {
    need: ["Battery supply", "Galvanometer", "Ratio arms", "Resistance box", "Unknown coil"], not: ["Thermometer", "Prism"],
    steps: [["47", 100, 100], ["68", 100, 100], ["120", 100, 100]].map(([S, P, Q], i) => ({ say: `Coil ${i + 1}: with P = Q = 100 Ω, turn the resistance box until the galvanometer reads zero.`, v: { P, Q, Rk: 20, S }, adjust: { k: "Rk", label: "Resistance box (Ω)", min: 1, max: 200, step: 1, ok: (v) => L.bridge(v.P, v.Q, v.Rk, +v.S).balanced, hint: (v) => (L.bridge(v.P, v.Q, v.Rk, +v.S).diff > 0 ? "The needle leans right." : "The needle leans left."), meter: (v) => 1 - Math.min(1, Math.abs(L.bridge(v.P, v.Q, v.Rk, +v.S).diff)) } })),
    read: (v) => watch(v.Rk, "Ω", "Resistance box", 1),
    exact: true,
    cols: (v, r) => [["P/Q", v.P / v.Q], ["R at balance (Ω)", r]],
    result: { ask: "The resistance of coil 3", unit: "Ω", value: (rows) => (rows.at(-1).r * rows.at(-1).v.Q) / rows.at(-1).v.P, tol: 0.01, how: "S = R × Q ÷ P, using the last row." },
    viva: [q("At balance, the galvanometer current is", "zero", "greatest", "equal to the battery's"), q("Swapping the battery and galvanometer at balance", "keeps it balanced", "breaks the balance", "damages it"), q("The bridge is most sensitive when the four arms are", "of similar size", "very different", "all zero")],
  },
  "rc-circuit": {
    need: ["Battery supply", "Capacitor", "Resistor", "Voltmeter", "Stopwatch"], not: ["Lens", "Magnet"],
    steps: each([2, 4, 6, 10, 15], (t) => `Close the switch and read the voltmeter ${t} seconds later.`, (t) => ({ mode: "charge", V: 10, R: 10, C: 470, t })),
    read: (v) => dial(L.rc(v.V, v.R, v.C, v.t, v.mode).vc, 10, "V", "Voltage across the capacitor", 0.2),
    cols: (v, r) => [["t (s)", v.t], ["Vc (V)", r]],
    plot: ["Time (s)", "Voltage (V)", (v, r) => [v.t, r]],
    result: { ask: "The time constant τ = R × C (R = 10 kΩ, C = 470 µF)", unit: "s", value: () => 4.7, tol: 0.02, how: "Ohms times farads: 10,000 × 0.000470." },
    viva: [q("After one time constant the voltage is about", "63% of the supply", "50% of the supply", "the full supply"), q("A bigger resistor makes charging", "slower", "faster", "no different"), q("When fully charged the current is", "almost zero", "greatest", "constant")],
  },
  "acid-base-titration": {
    need: ["Burette", "Pipette", "Conical flask", "Indicator", "White tile"], not: ["Ammeter", "Protractor"],
    steps: [1, 2, 3].map((n) => ({ say: `Titration ${n}: 25 mL of acid is in the flask with phenolphthalein. Open the burette and stop at the first pink.`, v: { added: 0, acid: 0.12, base: 0.1, ind: "phenolphthalein" }, adjust: { k: "added", label: "Run in base (mL)", min: 0, max: 50, step: 0.1, ok: (v) => { const p = L.titration(v.acid, 25, v.base, v.added).ph; return p >= 8.2 && L.titration(v.acid, 25, v.base, v.added - 0.4).ph < 8.2; }, hint: (v) => (L.titration(v.acid, 25, v.base, v.added).ph >= 8.2 ? "Too far: it was pink before this. Go back to the first drop that turns it." : "Still colourless. Add more.") } })),
    read: (v) => scale(v.added, "mL", "Burette reading", 0.1),
    exact: true,
    cols: (v, r) => [["Acid (mL)", 25], ["Base used (mL)", r]],
    result: { ask: "The strength of the acid (base is 0.1 M)", unit: "M", value: (rows) => (0.1 * mean(rows.map((x) => x.r))) / 25, tol: 0.03, how: "M₁ × 25 = 0.1 × mean base volume." },
    viva: [q("The end point colour with phenolphthalein is", "faint pink", "deep blue", "yellow"), q("Why swirl the flask?", "To mix the drops in", "To cool it", "To remove water"), q("The white tile is there to", "show the colour change clearly", "keep the flask warm", "weigh the flask")],
  },
  "ph-indicator": {
    need: ["Test tubes", "Universal indicator", "Dropper", "Sample liquids"], not: ["Galvanometer", "Metre scale"],
    steps: [["2.3", "Acid"], ["8.3", "Base"], ["7", "Neutral"], ["12.5", "Base"], ["5", "Acid"]].map(([s, a], i) => ({ say: `Unknown ${i + 1}: add two drops of universal indicator and judge from the colour.`, v: { s, ind: "universal" }, answer: a })),
    read: (v, step) => choice(step.answer, ["Acid", "Neutral", "Base"], "This liquid is"),
    cols: (v, r, i) => [["Unknown", i + 1], ["Nature", r]],
    result: { ask: "How many of the five liquids were acids?", unit: "", value: (rows) => rows.filter((x) => x.r === "Acid").length, tol: 0, how: "Count the rows marked Acid." },
    viva: [q("A pH of 7 means", "neutral", "strong acid", "strong base"), q("Each step down in pH means the solution is", "ten times more acidic", "twice as acidic", "slightly weaker"), q("Litmus turns red in", "acid", "base", "pure water")],
  },
  "gas-laws": {
    need: ["Gas syringe or piston", "Pressure gauge", "Volume scale", "Thermometer"], not: ["Slide", "Tuning fork"],
    steps: each([20, 16, 12, 8, 5], (V) => `Set the piston to ${V} L, let the gas settle and read the pressure gauge.`, (V) => ({ V, T: 27, n: 1 })),
    read: (v) => dial(L.pressure(v.n, v.T, v.V), 600, "kPa", "Pressure gauge", 10),
    cols: (v, r) => [["V (L)", v.V], ["P (kPa)", r], ["P × V", Math.round(r * v.V)]],
    plot: ["1 / Volume (1/L)", "Pressure (kPa)", (v, r) => [1 / v.V, r]],
    result: { ask: "The mean value of P × V", unit: "kPa·L", value: (rows) => mean(rows.map(({ v, r }) => r * v.V)), tol: 0.03, how: "Multiply each pressure by its volume, then take the mean." },
    viva: [q("Boyle's law needs the temperature to be", "constant", "rising", "zero"), q("Halving the volume makes the pressure", "double", "half", "unchanged"), q("The graph of P against 1/V is", "a straight line", "a circle", "a flat line")],
  },
  "flame-test": {
    need: ["Bunsen burner", "Nichrome wire loop", "Hydrochloric acid", "Salt samples"], not: ["Stopwatch", "Voltmeter"],
    steps: [["#facc15|Sodium|Golden yellow|589", "Sodium"], ["#22d3ee|Copper|Blue-green|510", "Copper"], ["#ef4444|Lithium|Crimson|671", "Lithium"], ["#c084fc|Potassium|Lilac|766", "Potassium"], ["#84cc16|Barium|Apple green|554", "Barium"], ["#f97316|Calcium|Brick red|622", "Calcium"]].map(([salt, a], i) => ({ say: `Sample ${i + 1}: clean the loop in acid, pick up the salt and hold it in the flame.`, v: { salt }, answer: a })),
    read: (v, step) => choice(step.answer, ["Barium", "Calcium", "Copper", "Lithium", "Potassium", "Sodium"], "The metal in this salt is"),
    cols: (v, r, i) => [["Sample", i + 1], ["Metal", r]],
    result: { ask: "The wavelength of sodium's strong yellow light", unit: "nm", value: () => 589, tol: 0.005, how: "Sodium's D lines are close to 589 nm." },
    viva: [q("The wire is cleaned with acid to", "remove traces of earlier salts", "make it hotter", "stop it melting"), q("Flame colour comes from", "electrons falling to lower levels", "the salt burning like wood", "the wire glowing"), q("Which colour light has the most energy?", "Violet", "Red", "Yellow")],
  },
  microscope: {
    need: ["Microscope", "Glass slide", "Cover slip", "Stain"], not: ["Burette", "Spring"],
    steps: [["onion", "Onion skin"], ["blood", "Blood"], ["yeast", "Yeast"], ["cheek", "Cheek cells"]].map(([slide, a], i) => ({ say: `Slide ${i + 1}: turn the focus knob until the picture is sharp, then say what it is.`, v: { slide, obj: "10", eye: "10", focus: 10 }, answer: a, adjust: { k: "focus", label: "Focus knob", min: 0, max: 100, step: 1, ok: (v) => Math.abs(v.focus - 60) <= 3, hint: () => "Still blurred. Turn the knob slowly.", meter: (v) => 1 - Math.abs(v.focus - 60) / 60 } })),
    read: (v, step) => choice(step.answer, ["Blood", "Cheek cells", "Onion skin", "Yeast"], "This slide shows"),
    cols: (v, r, i) => [["Slide", i + 1], ["Specimen", r]],
    result: { ask: "Total magnification with a 15× eyepiece and a 40× objective", unit: "×", value: () => 600, tol: 0, how: "Multiply the two powers." },
    viva: [q("Plant cells differ from cheek cells because they have", "a cell wall", "no nucleus", "no membrane"), q("The stain is used to", "make parts easier to see", "kill the lens dust", "magnify more"), q("Red blood cells in humans have", "no nucleus", "two nuclei", "a cell wall")],
  },
  photosynthesis: {
    need: ["Water plant", "Beaker of water", "Lamp", "Metre scale", "Sodium bicarbonate"], not: ["Ammeter", "Prism"],
    steps: each([10, 15, 20, 30, 40], (d) => `Put the lamp ${d} cm from the beaker, wait a minute and count the bubbles for one minute.`, (d) => ({ d, co2: 0.1, T: 25 })),
    read: (v) => watch(Math.round(L.photosynthesis(v.d, v.co2, v.T)), "bubbles", "Bubble counter, one minute", 1),
    cols: (v, r) => [["Distance (cm)", v.d], ["1/d² ", (1 / v.d ** 2).toFixed(4)], ["Bubbles/min", r]],
    plot: ["Lamp distance (cm)", "Bubbles per minute", (v, r) => [v.d, r]],
    result: { ask: "How many more bubbles per minute at 10 cm than at 40 cm?", unit: "", value: (rows) => rows[0].r - rows.at(-1).r, tol: 0.02, how: "Subtract the last count from the first." },
    viva: [q("The gas in the bubbles is mainly", "oxygen", "carbon dioxide", "nitrogen"), q("Sodium bicarbonate supplies", "carbon dioxide", "light", "heat"), q("Very close to the lamp the rate levels off because", "something else is now limiting", "the plant sleeps", "light stops")],
  },
  osmosis: {
    need: ["Potato", "Cork borer or knife", "Sugar solutions", "Balance", "Beakers"], not: ["Lens", "Galvanometer"],
    steps: each([0, 0.2, 0.4, 0.6, 0.8], (M) => `Leave a 5.00 g potato strip in ${M} M sugar solution for 30 minutes, dry it and weigh it.`, (M) => ({ M, t: 30 })),
    read: (v) => watch(5 * (1 + L.osmosis(v.M, v.t) / 100), "g", "Balance", 0.01),
    cols: (v, r) => [["Sugar (M)", v.M], ["Final mass (g)", r], ["Change (%)", (((r - 5) / 5) * 100).toFixed(1)]],
    plot: ["Sugar solution (M)", "Mass change (%)", (v, r) => [v.M, ((r - 5) / 5) * 100]],
    result: { ask: "The sugar strength at which the mass would not change", unit: "M", value: () => 0.3, tol: 0.1, how: "Find where the graph crosses zero, between the gain and the loss." },
    viva: [q("Water moves by osmosis towards", "the stronger solution", "the weaker solution", "neither"), q("Osmosis needs", "a partially permeable membrane", "sunlight", "an electric current"), q("A strip in pure water becomes", "firm and heavier", "soft and lighter", "unchanged")],
  },
};

/** What the instrument shows for one step: the true value with a little scatter, rounded to what can be read. */
export function shown(exp, i, v) {
  const got = exp.read(v, exp.steps[i]);
  if (got.kind === "choice") return got;
  const value = exp.exact ? got.value : scatter(got.value, i), places = Math.max(0, Math.ceil(-Math.log10(got.step)));
  return { ...got, value: Number((Math.round(value / got.step) * got.step).toFixed(places + (got.step % 1 && places === 1 && got.step === 0.02 ? 1 : 0))) };
}
/** Whether what the student typed matches the instrument: within half a small division (a whole one on a dial). */
export function accepts(read, typed) {
  if (read.kind === "choice") return typed === read.answer;
  const n = Number(String(typed).replace(",", ".")), room = read.kind === "digital" ? read.step / 2 : read.step;
  return String(typed).trim() !== "" && Math.abs(n - read.value) <= room + 1e-9;
}
export const resultRight = (result, truth, typed) => String(typed).trim() !== "" && Math.abs(Number(String(typed).replace(",", ".")) - truth) <= Math.abs(truth) * result.tol + 1e-9;
