// Search copy for the virtual labs and their simulators: a title, three steps and two questions each.
import { BENCH_TOOLS, VLAB_TOOLS } from "../qubit-tools-vlab.js";

// address | question for the lab | answer | question for the simulator | answer
const ASK = `
simple-pendulum | Why time twenty swings and not one? | A reaction error of a fifth of a second is shared over twenty swings, so it matters far less. | Does a heavier bob swing slower? | No. The period depends on the length and on gravity, not on the mass.
hookes-law | How is the spring constant found from the readings? | Divide each force by the stretch it caused, or take the slope of the force against stretch graph. | When does Hooke's law stop working? | When a real spring is stretched past its elastic limit and no longer returns to its length.
inclined-plane | What is the angle of repose? | The steepest angle at which the block still stays put. Its tangent is the coefficient of friction. | At what angle does a block start to slide? | When the tangent of the angle is greater than the coefficient of friction.
falling-ball | Which graph gives g from a falling ball? | Height against time squared is a straight line with a slope of half of g. | Do heavy things fall faster? | Not without air resistance. All objects gain speed at the same rate.
lever-balance | What is the principle of moments? | A beam is balanced when the clockwise and anticlockwise moments are equal. | Why does a long spanner help? | The same force further from the pivot gives a larger turning moment.
convex-lens | How is focal length found from u and v? | Use one over f equals one over u plus one over v, with both distances positive for a real image. | When is the image virtual? | When the object is closer to the lens than the focal length.
refraction-snells-law | How is refractive index measured? | Divide the sine of the angle of incidence by the sine of the angle of refraction. | What is total internal reflection? | All the light reflecting back when it meets a less dense material at more than the critical angle.
prism-dispersion | What is minimum deviation? | The smallest bend the prism gives, reached when the light passes through symmetrically. | Why does a prism make a rainbow? | Each colour has a slightly different refractive index, so each bends by a different amount.
resonance-tube | How does resonance give the speed of sound? | At first resonance the column is a quarter wavelength, so speed is four times length times frequency. | Why does the tube get louder at some lengths? | The air column vibrates in step with the fork, which is resonance.
ohms-law | How is an ammeter connected? | In series with the resistor. A voltmeter goes across it, in parallel. | Do all components obey Ohm's law? | No. A diode or a lamp filament does not give a straight line.
series-parallel-circuit | How do you find total resistance from meters? | Divide the supply voltage by the current in the main wire. | Which gives more current, series or parallel? | Parallel, because the total resistance is lower.
wheatstone-bridge | What does a balanced bridge mean? | No current flows through the galvanometer, so P over Q equals R over S. | Why is the bridge method accurate? | It looks for zero current, so the meter's own calibration does not matter.
rc-circuit | How is the time constant read from the graph? | It is the time at which the voltage reaches about 63 percent of the supply. | What is the time constant? | Resistance times capacitance, the time to reach about 63 percent of a full charge.
acid-base-titration | How is acid strength calculated? | Multiply base strength by base volume and divide by the volume of acid. | What shape is the titration curve? | It rises slowly, jumps steeply at the end point, then levels off.
ph-indicator | What colour is litmus in acid? | Red. It turns blue in a base. | What is a universal indicator? | A mix of dyes that shows a different colour across the whole pH scale.
gas-laws | What does Boyle's law say? | At a fixed temperature, pressure times volume stays the same. | Why does pressure rise when a gas is squeezed? | The same particles hit the walls more often in a smaller space.
flame-test | Why clean the wire between samples? | Traces of the last salt, especially sodium, would colour the next flame. | Why does sodium burn yellow? | Its excited electrons fall back and give out light near 589 nanometres.
microscope | Which objective is used first? | The lowest power, to find the specimen and focus safely before moving up. | How is total magnification found? | Multiply the eyepiece power by the objective power.
photosynthesis | Why count bubbles? | The bubbles are mostly oxygen, so their number shows how fast photosynthesis is going. | What limits the rate of photosynthesis? | Whichever of light, carbon dioxide or temperature is in shortest supply.
osmosis | Where does the potato not change mass? | In a solution as strong as its cell sap, found where the graph crosses zero. | Why does potato shrink in strong sugar solution? | Water leaves its cells for the stronger solution outside.
`;
const rows = new Map(ASK.trim().split("\n").map((l) => { const [base, ...p] = l.split(" | "); return [base, p]; }));
export const VLAB_SEO = Object.fromEntries([
  ...VLAB_TOOLS.map((t) => [t.id, {
    title: `${t.name}: a hands-on online practical`,
    steps: ["Pick the apparatus you need from the shelf.", "Do each step, read the instrument and write your reading in.", "Work out the result, answer the viva questions and print your report."],
    faq: [rows.get(t.id.replace("-virtual-lab", "")).slice(0, 2), ["Can this replace a real practical?", "No. It uses ideal models with a little scatter, which help you prepare for and revise a practical done with real apparatus."]],
  }]),
  ...BENCH_TOOLS.map((t) => [t.id, {
    title: `${t.name}: change it and watch`,
    steps: ["Move the controls and watch the bench change.", "Press Record reading to keep a value, then change one thing.", "Compare the table and graph with the theory."],
    faq: [rows.get(t.id.replace("-simulator", "")).slice(2), ["Is there a guided version?", "Yes. The virtual lab of the same name has apparatus, readings to take, a result to work out and a report."]],
  }]),
]);
