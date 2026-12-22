// Made from calculators/physics-motion.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, cosd, deg, g0, mod, rad, sind, tand } from "../lib.js";
const { PI, abs, acosh, asin, atan, atan2, cbrt, cos, exp, hypot, max, min, sin, sqrt, tan } = Math;
const ALL = {
  "acceleration-calculator": {
    solve: ["v","t"],
    in: [{"k":"u","l":"Starting speed","t":"num","u":"m/s","d":"0"},{"k":"v","l":"Final speed","t":"num","u":"m/s","d":"27"},{"k":"t","l":"Time taken","t":"num","u":"s","d":"6"}],
    out: [{"k":"a","l":"Acceleration","u":"m/s²"},{"k":"g","l":"Compared with gravity","u":"× g"}],
    calc: ({ u, v, t }) => { const a = (v-u)/t; const g = a/g0; return [a, g]; },
  },
  "magnitude-of-acceleration-from-components": {
    solve: ["x","y"],
    in: [{"k":"x","l":"X component","t":"num","u":"m/s²","d":"3"},{"k":"y","l":"Y component","t":"num","u":"m/s²","d":"4"},{"k":"z","l":"Z component","opt":1,"t":"num","u":"m/s²","d":"0"}],
    out: [{"k":"a","l":"Magnitude","u":"m/s²"},{"k":"d","l":"Direction in the xy plane","u":"°"}],
    calc: ({ x, y, z }) => { const a = hypot(x,y,z); const d = deg(atan2(y,x)); return [a, d]; },
  },
  "velocity-calculator": {
    solve: ["s","t"],
    in: [{"k":"s","l":"Distance","t":"num","u":"m","d":"100"},{"k":"t","l":"Time","t":"num","u":"s","d":"9.58"}],
    out: [{"k":"v","l":"Velocity","u":"m/s"}],
    calc: ({ s, t }) => { const v = s/t; return [v]; },
  },
  "displacement-calculator": {
    solve: ["u","a","t"],
    in: [{"k":"u","l":"Starting speed","t":"num","u":"m/s","d":"5"},{"k":"a","l":"Acceleration","t":"num","u":"m/s²","d":"2"},{"k":"t","l":"Time","t":"num","u":"s","d":"10"}],
    out: [{"k":"s","l":"Displacement","u":"m"},{"k":"v","l":"Final speed","u":"m/s"}],
    calc: ({ u, a, t }) => { const s = u*t+a*t**2/2; const v = u+a*t; return [s, v]; },
  },
  "suvat-calculator": {
    solve: ["a","t"],
    in: [{"k":"u","l":"Initial velocity u","t":"num","u":"m/s","d":"0"},{"k":"a","l":"Acceleration a","t":"num","u":"m/s²","d":"9.81"},{"k":"t","l":"Time t","t":"num","u":"s","d":"3"}],
    out: [{"k":"s","l":"Displacement s","u":"m"},{"k":"v","l":"Final velocity v","u":"m/s"},{"k":"w","l":"Average velocity","u":"m/s"}],
    calc: ({ u, a, t }) => { const s = u*t+a*t**2/2; const v = u+a*t; const w = u+a*t/2; return [s, v, w]; },
  },
  "free-fall-calculator": {
    solve: ["t","g"],
    in: [{"k":"t","l":"Time falling","t":"num","u":"s","d":"3"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"h","l":"Distance fallen","u":"m"},{"k":"v","l":"Speed","u":"m/s"}],
    note: "Air resistance is left out, so light or fast objects fall more slowly than this.",
    calc: ({ t, g }) => { const h = g*t**2/2; const v = g*t; return [h, v]; },
  },
  "free-fall-time-calculator": {
    solve: ["h","g"],
    in: [{"k":"h","l":"Height","t":"num","u":"m","d":"20"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"t","l":"Fall time","u":"s"},{"k":"v","l":"Landing speed","u":"m/s"}],
    calc: ({ h, g }) => { const t = sqrt(2*h/g); const v = sqrt(2*g*h); return [t, v]; },
  },
  "free-fall-with-air-resistance-calculator": {
    solve: ["m","h","k","g"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"75"},{"k":"h","l":"Height","t":"num","u":"m","d":"1000"},{"k":"k","l":"Drag factor k = ½ρCdA","t":"num","u":"kg/m","d":"0.24"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"v","l":"Landing speed","u":"m/s"},{"k":"t","l":"Fall time","u":"s"},{"k":"w","l":"Terminal speed","u":"m/s"}],
    calc: ({ m, h, k, g }) => { const vt = sqrt(m*g/k); const v = vt*sqrt(1-exp(-2*k*h/m)); const t = vt/g*acosh(exp(k*h/m)); const w = vt; return [v, t, w]; },
  },
  "speed-calculator": {
    solve: ["d","h","m"],
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"150"},{"k":"h","l":"Hours","t":"num","u":"","d":"1"},{"k":"m","l":"Minutes","t":"num","u":"","d":"30"}],
    out: [{"k":"V","l":"Speed","u":"km/h"},{"k":"k","l":"Speed in mph","u":"mph"},{"k":"s","l":"Speed in metres per second","u":"m/s"},{"k":"p","l":"Minutes for each km","u":"min"}],
    calc: ({ d, h, m }) => { const V = d/(h+m/60); const k = d/1.609344/(h+m/60); const s = d/3.6/(h+m/60); const p = (h*60+m)/d; return [V, k, s, p]; },
  },
  "terminal-velocity-calculator": {
    solve: ["m","A","C","r","g"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"75"},{"k":"A","l":"Frontal area","t":"num","u":"m²","d":"0.7"},{"k":"C","l":"Drag coefficient","t":"num","u":"","d":"1"},{"k":"r","l":"Air density","t":"num","u":"kg/m³","d":"1.225"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"v","l":"Terminal velocity","u":"m/s"}],
    calc: ({ m, A, C, r, g }) => { const v = sqrt(2*m*g/(r*C*A)); return [v]; },
  },
  "projectile-motion-calculator": {
    solve: ["v","a","g"],
    in: [{"k":"v","l":"Launch speed","t":"num","u":"m/s","d":"20"},{"k":"a","l":"Launch angle","t":"num","u":"°","d":"45"},{"k":"h","l":"Launch height","opt":1,"t":"num","u":"m","d":"0"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"R","l":"Range","u":"m"},{"k":"H","l":"Greatest height","u":"m"},{"k":"t","l":"Flight time","u":"s"},{"k":"w","l":"Landing speed","u":"m/s"}],
    calc: ({ v, a, h, g }) => { const T = (v*sind(a)+sqrt((v*sind(a))**2+2*g*h))/g; const R = v*cosd(a)*T; const H = h+(v*sind(a))**2/(2*g); const t = T; const w = sqrt(v**2+2*g*h); return [R, H, t, w]; },
  },
  "horizontal-projectile-motion-calculator": {
    solve: ["v","h","g"],
    in: [{"k":"v","l":"Horizontal speed","t":"num","u":"m/s","d":"10"},{"k":"h","l":"Height","t":"num","u":"m","d":"20"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"R","l":"Distance travelled","u":"m"},{"k":"t","l":"Time in the air","u":"s"},{"k":"w","l":"Landing speed","u":"m/s"}],
    calc: ({ v, h, g }) => { const R = v*sqrt(2*h/g); const t = sqrt(2*h/g); const w = sqrt(v**2+2*g*h); return [R, t, w]; },
  },
  "car-jump-distance-calculator": {
    solve: ["v","a"],
    in: [{"k":"v","l":"Speed","t":"num","u":"km/h","d":"80"},{"k":"a","l":"Ramp angle","t":"num","u":"°","d":"15"},{"k":"h","l":"Take-off height above landing","opt":1,"t":"num","u":"m","d":"1"}],
    out: [{"k":"R","l":"Jump distance","u":"m"},{"k":"q","l":"Time in the air","u":"s"}],
    note: "For learning only. Real jumps also depend on drag, suspension and how the car turns in the air.",
    calc: ({ v, a, h }) => { const s = v/3.6; const t = (s*sind(a)+sqrt((s*sind(a))**2+2*g0*h))/g0; const R = s*cosd(a)*t; const q = t; return [R, q]; },
  },
  "stopping-distance-calculator": {
    solve: ["v","r"],
    in: [{"k":"v","l":"Speed","t":"num","u":"km/h","d":"50"},{"k":"r","l":"Reaction time","t":"num","u":"s","d":"1.5"},{"k":"f","l":"Tyre grip","t":"pick","o":[["Dry road",0.7],["Wet road",0.4],["Snow",0.2],["Ice",0.1]]},{"k":"g","l":"Road slope (uphill positive)","opt":1,"t":"num","u":"%","d":"0"}],
    out: [{"k":"d","l":"Stopping distance","u":"m"},{"k":"b","l":"Braking distance","u":"m"},{"k":"x","l":"Reaction distance","u":"m"}],
    calc: ({ v, r, f, g }) => { const s = v/3.6; const d = s*r+s**2/(2*g0*(f+g/100)); const b = s**2/(2*g0*(f+g/100)); const x = s*r; return [d, b, x]; },
  },
  "reaction-time-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Distance the ruler fell","t":"num","u":"cm","d":"20"}],
    out: [{"k":"t","l":"Reaction time","u":"s"}],
    calc: ({ d }) => { const t = sqrt(2*d/100/g0); return [t]; },
  },
  "quarter-mile-time-calculator": {
    solve: ["w","p"],
    in: [{"k":"w","l":"Weight with driver","t":"num","u":"lb","d":"3500"},{"k":"p","l":"Power at the wheels","t":"num","u":"hp","d":"300"}],
    out: [{"k":"t","l":"Quarter mile time","u":"s"},{"k":"v","l":"Trap speed","u":"mph"}],
    note: "Uses Hale's formula, a rule of thumb. Grip, gearing and the driver change the real result.",
    calc: ({ w, p }) => { const t = 5.825*cbrt(w/p); const v = 234*cbrt(p/w); return [t, v]; },
  },
  "resultant-velocity-calculator": {
    solve: ["a","b","t"],
    in: [{"k":"a","l":"Velocity 1","t":"num","u":"m/s","d":"5"},{"k":"b","l":"Velocity 2","t":"num","u":"m/s","d":"3"},{"k":"t","l":"Angle between them","t":"num","u":"°","d":"60"}],
    out: [{"k":"R","l":"Resultant velocity","u":"m/s"},{"k":"d","l":"Angle from velocity 1","u":"°"}],
    calc: ({ a, b, t }) => { const R = sqrt(a**2+b**2+2*a*b*cosd(t)); const d = deg(atan2(b*sind(t),a+b*cosd(t))); return [R, d]; },
  },
  "coriolis-effect-calculator": {
    solve: ["v","L"],
    in: [{"k":"v","l":"Speed","t":"num","u":"m/s","d":"800"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"1"},{"k":"L","l":"Latitude","t":"num","u":"°","d":"45"}],
    out: [{"k":"a","l":"Coriolis acceleration","u":"m/s²"},{"k":"F","l":"Coriolis force","u":"N"}],
    calc: ({ v, m, L }) => { const a = 2*7.2921e-5*v*sind(L); const F = 2*m*7.2921e-5*v*sind(L); return [a, F]; },
  },
  "newtons-second-law-calculator": {
    solve: ["m","a"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"},{"k":"a","l":"Acceleration","t":"num","u":"m/s²","d":"9.81"}],
    out: [{"k":"F","l":"Force","u":"N"}],
    calc: ({ m, a }) => { const F = m*a; return [F]; },
  },
  "g-force-calculator": {
    solve: ["v","t"],
    in: [{"k":"u","l":"Starting speed","t":"num","u":"m/s","d":"0"},{"k":"v","l":"Final speed","t":"num","u":"m/s","d":"27.78"},{"k":"t","l":"Time taken","t":"num","u":"s","d":"3"}],
    out: [{"k":"g","l":"G-force","u":"× g"},{"k":"a","l":"Acceleration","u":"m/s²"}],
    calc: ({ u, v, t }) => { const g = (v-u)/(t*g0); const a = (v-u)/t; return [g, a]; },
  },
  "car-crash-force-calculator": {
    solve: ["m","v","d"],
    in: [{"k":"m","l":"Mass of the person","t":"num","u":"kg","d":"70"},{"k":"v","l":"Speed","t":"num","u":"km/h","d":"50"},{"k":"d","l":"Stopping distance","t":"num","u":"m","d":"0.5"}],
    out: [{"k":"F","l":"Average force","u":"N"},{"k":"g","l":"G-force","u":"× g"},{"k":"t","l":"Time to stop","u":"s"}],
    calc: ({ m, v, d }) => { const F = m*(v/3.6)**2/(2*d); const g = (v/3.6)**2/(2*d*g0); const t = 2*d/(v/3.6); return [F, g, t]; },
  },
  "impact-force-from-speed": {
    solve: ["m","v","t"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"2000"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"15"},{"k":"t","l":"Time to stop","t":"num","u":"s","d":"0.1"}],
    out: [{"k":"F","l":"Average force","u":"N"}],
    calc: ({ m, v, t }) => { const F = m*v/t; return [F]; },
  },
  "friction-calculator": {
    solve: ["u","N"],
    in: [{"k":"u","l":"Friction coefficient","t":"num","u":"","d":"0.3"},{"k":"N","l":"Normal force","t":"num","u":"N","d":"100"}],
    out: [{"k":"F","l":"Friction force","u":"N"}],
    calc: ({ u, N }) => { const F = u*N; return [F]; },
  },
  "friction-coefficient-calculator": {
    solve: ["F","N"],
    in: [{"k":"F","l":"Friction force","t":"num","u":"N","d":"30"},{"k":"N","l":"Normal force","t":"num","u":"N","d":"100"}],
    out: [{"k":"u","l":"Friction coefficient","u":""},{"k":"a","l":"Angle where it starts to slide","u":"°"}],
    calc: ({ F, N }) => { const u = F/N; const a = deg(atan(F/N)); return [u, a]; },
  },
  "normal-force-calculator": {
    solve: ["m","g"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"50"},{"k":"a","l":"Slope angle","opt":1,"t":"num","u":"°","d":"30"},{"k":"P","l":"Extra force pushing down","opt":1,"t":"num","u":"N","d":"0"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"N","l":"Normal force","u":"N"}],
    calc: ({ m, a, P, g }) => { const N = m*g*cosd(a)+P; return [N]; },
  },
  "inclined-plane-calculator": {
    solve: ["a","u"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"},{"k":"a","l":"Slope angle","t":"num","u":"°","d":"30"},{"k":"u","l":"Friction coefficient","t":"num","u":"","d":"0.2"},{"k":"L","l":"Slope length","t":"num","u":"m","d":"5"}],
    out: [{"k":"c","l":"Acceleration down the slope","u":"m/s²"},{"k":"F","l":"Net force","u":"N"},{"k":"t","l":"Time to slide down","u":"s"},{"k":"v","l":"Final speed","u":"m/s"},{"k":"N","l":"Normal force","u":"N"}],
    calc: ({ m, a, u, L }) => { const k = max(0,g0*(sind(a)-u*cosd(a))); const c = k; const F = m*k; const t = k>0 ? sqrt(2*L/k) : "It does not slide"; const v = sqrt(2*k*L); const N = m*g0*cosd(a); return [c, F, t, v, N]; },
  },
  "sled-ride-calculator": {
    solve: ["h","a","u"],
    in: [{"k":"h","l":"Hill height","t":"num","u":"m","d":"10"},{"k":"a","l":"Hill angle","t":"num","u":"°","d":"20"},{"k":"u","l":"Friction coefficient on snow","t":"num","u":"","d":"0.05"}],
    out: [{"k":"v","l":"Speed at the bottom","u":"m/s"},{"k":"d","l":"Slide on the flat","u":"m"}],
    calc: ({ h, a, u }) => { const v = sqrt(max(0,2*g0*h*(1-u/tand(a)))); const d = max(0,h*(1-u/tand(a)))/u; return [v, d]; },
  },
  "rolling-resistance-calculator": {
    solve: ["c","m"],
    in: [{"k":"c","l":"Rolling resistance coefficient","t":"num","u":"","d":"0.01"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"1500"},{"k":"v","l":"Speed","opt":1,"t":"num","u":"km/h","d":"100"}],
    out: [{"k":"F","l":"Rolling resistance","u":"N"},{"k":"P","l":"Power to overcome it","u":"W"}],
    calc: ({ c, m, v }) => { const F = c*m*g0; const P = c*m*g0*v/3.6; return [F, P]; },
  },
  "drag-equation-calculator": {
    solve: ["r","v","C","A"],
    in: [{"k":"r","l":"Fluid density","t":"num","u":"kg/m³","d":"1.225"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"30"},{"k":"C","l":"Drag coefficient","t":"num","u":"","d":"0.3"},{"k":"A","l":"Frontal area","t":"num","u":"m²","d":"2.2"}],
    out: [{"k":"F","l":"Drag force","u":"N"},{"k":"P","l":"Power to overcome it","u":"W"}],
    calc: ({ r, v, C, A }) => { const F = r*v**2*C*A/2; const P = r*v**3*C*A/2; return [F, P]; },
  },
  "resultant-force-calculator": {
    solve: ["a","b","q"],
    in: [{"k":"a","l":"Force 1","t":"num","u":"N","d":"10"},{"k":"p","l":"Angle 1","t":"num","u":"°","d":"0"},{"k":"b","l":"Force 2","t":"num","u":"N","d":"10"},{"k":"q","l":"Angle 2","t":"num","u":"°","d":"90"},{"k":"c","l":"Force 3","opt":1,"t":"num","u":"N","d":"0"},{"k":"r","l":"Angle 3","opt":1,"t":"num","u":"°","d":"0"}],
    out: [{"k":"R","l":"Resultant force","u":"N"},{"k":"d","l":"Direction","u":"°"}],
    calc: ({ a, p, b, q, c, r }) => { const x = a*cosd(p)+b*cosd(q)+c*cosd(r); const y = a*sind(p)+b*sind(q)+c*sind(r); const R = hypot(x,y); const d = deg(atan2(y,x)); return [R, d]; },
  },
  "tension-calculator": {
    solve: ["m","a","b"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"},{"k":"a","l":"Angle of rope 1 from horizontal","t":"num","u":"°","d":"45"},{"k":"b","l":"Angle of rope 2 from horizontal","t":"num","u":"°","d":"30"}],
    out: [{"k":"T","l":"Tension in rope 1","u":"N"},{"k":"U","l":"Tension in rope 2","u":"N"}],
    calc: ({ m, a, b }) => { const T = m*g0*cosd(b)/sind(a+b); const U = m*g0*cosd(a)/sind(a+b); return [T, U]; },
  },
  "newtons-third-law-calculator": {
    solve: ["F","a"],
    in: [{"k":"F","l":"Force between them","t":"num","u":"N","d":"100"},{"k":"a","l":"Mass 1","t":"num","u":"kg","d":"50"},{"k":"b","l":"Mass 2","t":"num","u":"kg","d":"80"}],
    out: [{"k":"p","l":"Acceleration of object 1","u":"m/s²"},{"k":"q","l":"Acceleration of object 2","u":"m/s²"}],
    calc: ({ F, a, b }) => { const p = F/a; const q = F/b; return [p, q]; },
  },
  "thrust-to-weight-ratio-calculator": {
    solve: ["T","m"],
    in: [{"k":"T","l":"Thrust","t":"num","u":"N","d":"7600000"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"549000"}],
    out: [{"k":"r","l":"Thrust to weight ratio","u":""},{"k":"v","l":"Meaning","u":""}],
    calc: ({ T, m }) => { const r = T/(m*g0); const v = T/(m*g0)>1 ? "It can climb straight up" : "It cannot climb straight up"; return [r, v]; },
  },
  "hookes-law-calculator": {
    solve: ["k","x"],
    in: [{"k":"k","l":"Spring constant","t":"num","u":"N/m","d":"100"},{"k":"x","l":"Stretch","t":"num","u":"m","d":"0.2"}],
    out: [{"k":"F","l":"Force","u":"N"}],
    calc: ({ k, x }) => { const F = k*x; return [F]; },
  },
  "spring-rate-calculator": {
    solve: ["d","D","n","G"],
    in: [{"k":"d","l":"Wire diameter","t":"num","u":"mm","d":"2"},{"k":"D","l":"Mean coil diameter","t":"num","u":"mm","d":"20"},{"k":"n","l":"Active coils","t":"num","u":"","d":"8"},{"k":"G","l":"Shear modulus","t":"num","u":"GPa","d":"79.3"}],
    out: [{"k":"k","l":"Spring rate","u":"N/mm"},{"k":"C","l":"Spring index","u":""}],
    calc: ({ d, D, n, G }) => { const k = G*1000*d**4/(8*D**3*n); const C = D/d; return [k, C]; },
  },
  "torsion-spring-calculator": {
    solve: ["k","a"],
    in: [{"k":"k","l":"Torsion constant","t":"num","u":"N·m/rad","d":"0.5"},{"k":"a","l":"Twist angle","t":"num","u":"°","d":"90"}],
    out: [{"k":"T","l":"Torque","u":"N·m"},{"k":"E","l":"Stored energy","u":"J"}],
    calc: ({ k, a }) => { const T = k*rad(a); const E = k*rad(a)**2/2; return [T, E]; },
  },
  "reduced-mass-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Mass 1","t":"num","u":"kg","d":"2"},{"k":"b","l":"Mass 2","t":"num","u":"kg","d":"3"}],
    out: [{"k":"u","l":"Reduced mass","u":"kg"}],
    calc: ({ a, b }) => { const u = a*b/(a+b); return [u]; },
  },
  "magnus-force-calculator": {
    solve: ["r","w","v","d"],
    in: [{"k":"r","l":"Ball radius","t":"num","u":"m","d":"0.11"},{"k":"w","l":"Spin","t":"num","u":"rev/s","d":"8"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"25"},{"k":"d","l":"Air density","t":"num","u":"kg/m³","d":"1.225"}],
    out: [{"k":"F","l":"Magnus force","u":"N"}],
    note: "An ideal formula for a smooth ball. Real balls curve less, usually a third to a half of this.",
    calc: ({ r, w, v, d }) => { const F = 16/3*PI**2*r**3*w*d*v; return [F]; },
  },
  "impact-energy-calculator": {
    solve: ["m","h"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"2"},{"k":"h","l":"Drop height","t":"num","u":"m","d":"10"},{"k":"d","l":"Stopping distance","t":"num","u":"m","d":"0.05"}],
    out: [{"k":"E","l":"Impact energy","u":"J"},{"k":"F","l":"Average force","u":"N"},{"k":"v","l":"Impact speed","u":"m/s"}],
    calc: ({ m, h, d }) => { const E = m*g0*h; const F = m*g0*h/d; const v = sqrt(2*g0*h); return [E, F, v]; },
  },
  "momentum-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1200"},{"k":"v","l":"Velocity","t":"num","u":"m/s","d":"25"}],
    out: [{"k":"p","l":"Momentum","u":"kg·m/s"}],
    calc: ({ m, v }) => { const p = m*v; return [p]; },
  },
  "impulse-and-momentum-calculator": {
    solve: ["F","t"],
    in: [{"k":"F","l":"Force","t":"num","u":"N","d":"500"},{"k":"t","l":"Time","t":"num","u":"s","d":"0.2"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"0.45"}],
    out: [{"k":"J","l":"Impulse","u":"N·s"},{"k":"v","l":"Change in velocity","u":"m/s"}],
    calc: ({ F, t, m }) => { const J = F*t; const v = F*t/m; return [J, v]; },
  },
  "conservation-of-momentum-calculator": {
    solve: ["a","u","b","w","e"],
    in: [{"k":"a","l":"Mass 1","t":"num","u":"kg","d":"2"},{"k":"u","l":"Velocity 1 before","t":"num","u":"m/s","d":"5"},{"k":"b","l":"Mass 2","t":"num","u":"kg","d":"3"},{"k":"w","l":"Velocity 2 before","t":"num","u":"m/s","d":"-2"},{"k":"e","l":"Bounciness (0 sticks, 1 perfect bounce)","t":"num","u":"","d":"1"}],
    out: [{"k":"p","l":"Velocity 1 after","u":"m/s"},{"k":"q","l":"Velocity 2 after","u":"m/s"},{"k":"L","l":"Kinetic energy lost","u":"J"}],
    calc: ({ a, u, b, w, e }) => { const p = (a*u+b*w+b*e*(w-u))/(a+b); const q = (a*u+b*w+a*e*(u-w))/(a+b); const L = (1-e**2)*a*b*(u-w)**2/(2*(a+b)); return [p, q, L]; },
  },
  "flywheel-energy-storage-calculator": {
    solve: ["m","r","n"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"100"},{"k":"r","l":"Radius","t":"num","u":"m","d":"0.5"},{"k":"n","l":"Speed","t":"num","u":"rpm","d":"3000"},{"k":"k","l":"Shape","t":"pick","o":[["Solid disc",0.5],["Ring",1],["Solid sphere",0.4]]}],
    out: [{"k":"E","l":"Stored energy","u":"kJ"},{"k":"I","l":"Moment of inertia","u":"kg·m²"}],
    calc: ({ m, r, n, k }) => { const E = k*m*r**2*(n*2*PI/60)**2/2000; const I = k*m*r**2; return [E, I]; },
  },
  "work-calculator": {
    solve: ["F","d"],
    in: [{"k":"F","l":"Force","t":"num","u":"N","d":"100"},{"k":"d","l":"Distance","t":"num","u":"m","d":"5"},{"k":"a","l":"Angle between them","opt":1,"t":"num","u":"°","d":"0"}],
    out: [{"k":"W","l":"Work","u":"J"}],
    calc: ({ F, d, a }) => { const W = F*d*cosd(a); return [W]; },
  },
  "work-and-power-calculator": {
    solve: ["W","t"],
    in: [{"k":"W","l":"Work","t":"num","u":"J","d":"5000"},{"k":"t","l":"Time","t":"num","u":"s","d":"10"}],
    out: [{"k":"P","l":"Power","u":"W"}],
    calc: ({ W, t }) => { const P = W/t; return [P]; },
  },
  "work-to-change-speed": {
    solve: ["m","u","v"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1000"},{"k":"u","l":"Starting speed","t":"num","u":"m/s","d":"10"},{"k":"v","l":"Final speed","t":"num","u":"m/s","d":"30"}],
    out: [{"k":"W","l":"Work","u":"J"}],
    calc: ({ m, u, v }) => { const W = m*(v**2-u**2)/2; return [W]; },
  },
  "kinetic-energy-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1000"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"20"}],
    out: [{"k":"E","l":"Kinetic energy","u":"J"}],
    calc: ({ m, v }) => { const E = m*v**2/2; return [E]; },
  },
  "potential-energy-calculator": {
    solve: ["m","h","g"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"},{"k":"h","l":"Height","t":"num","u":"m","d":"5"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"E","l":"Potential energy","u":"J"}],
    calc: ({ m, h, g }) => { const E = m*g*h; return [E]; },
  },
  "elastic-potential-energy-calculator": {
    solve: ["k","x"],
    in: [{"k":"k","l":"Spring constant","t":"num","u":"N/m","d":"200"},{"k":"x","l":"Stretch","t":"num","u":"m","d":"0.1"}],
    out: [{"k":"E","l":"Stored energy","u":"J"},{"k":"F","l":"Force at that stretch","u":"N"}],
    calc: ({ k, x }) => { const E = k*x**2/2; const F = k*x; return [E, F]; },
  },
  "efficiency-calculator": {
    solve: ["o","i"],
    in: [{"k":"o","l":"Useful energy out","t":"num","u":"J","d":"300"},{"k":"i","l":"Energy in","t":"num","u":"J","d":"1000"}],
    out: [{"k":"e","l":"Efficiency","u":"%"},{"k":"w","l":"Energy wasted","u":"J"}],
    calc: ({ o, i }) => { const e = o/i*100; const w = i-o; return [e, w]; },
  },
  "power-to-weight-ratio-calculator": {
    solve: ["P","m"],
    in: [{"k":"P","l":"Power","t":"num","u":"kW","d":"150"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"1500"}],
    out: [{"k":"r","l":"Power to weight","u":"W/kg"},{"k":"h","l":"Horsepower per tonne","u":"hp/t"}],
    calc: ({ P, m }) => { const r = P*1000/m; const h = P*1.34102/m*1000; return [r, h]; },
  },
  "circular-motion-calculator": {
    solve: ["r","T"],
    in: [{"k":"r","l":"Radius","t":"num","u":"m","d":"2"},{"k":"T","l":"Time for one turn","t":"num","u":"s","d":"4"}],
    out: [{"k":"v","l":"Speed","u":"m/s"},{"k":"a","l":"Centripetal acceleration","u":"m/s²"},{"k":"f","l":"Turns per second","u":"Hz"},{"k":"w","l":"Angular velocity","u":"rad/s"}],
    calc: ({ r, T }) => { const v = 2*PI*r/T; const a = 4*PI**2*r/T**2; const f = 1/T; const w = 2*PI/T; return [v, a, f, w]; },
  },
  "centripetal-force-calculator": {
    solve: ["m","v","r"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"2"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"10"},{"k":"r","l":"Radius","t":"num","u":"m","d":"5"}],
    out: [{"k":"F","l":"Centripetal force","u":"N"},{"k":"a","l":"Centripetal acceleration","u":"m/s²"}],
    calc: ({ m, v, r }) => { const F = m*v**2/r; const a = v**2/r; return [F, a]; },
  },
  "centrifugal-force-calculator": {
    solve: ["m","r","n"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1"},{"k":"r","l":"Radius","t":"num","u":"m","d":"0.5"},{"k":"n","l":"Speed","t":"num","u":"rpm","d":"300"}],
    out: [{"k":"F","l":"Centrifugal force","u":"N"},{"k":"g","l":"In units of gravity","u":"× g"}],
    calc: ({ m, r, n }) => { const F = m*(n*2*PI/60)**2*r; const g = (n*2*PI/60)**2*r/g0; return [F, g]; },
  },
  "centrifuge-speed-calculator": {
    solve: ["n","r"],
    in: [{"k":"n","l":"Speed","t":"num","u":"rpm","d":"5000"},{"k":"r","l":"Rotor radius","t":"num","u":"cm","d":"10"}],
    out: [{"k":"G","l":"Relative centrifugal force","u":"× g"}],
    calc: ({ n, r }) => { const G = 1.11786e-5*r*n**2; return [G]; },
  },
  "bank-angle-calculator": {
    solve: ["v","r"],
    in: [{"k":"v","l":"Speed","t":"num","u":"m/s","d":"25"},{"k":"r","l":"Turn radius","t":"num","u":"m","d":"200"}],
    out: [{"k":"a","l":"Bank angle","u":"°"},{"k":"g","l":"Load factor","u":"× g"}],
    calc: ({ v, r }) => { const a = deg(atan(v**2/(r*g0))); const g = sqrt(1+(v**2/(r*g0))**2); return [a, g]; },
  },
  "angular-displacement-calculator": {
    solve: ["s","r"],
    in: [{"k":"s","l":"Arc distance","t":"num","u":"m","d":"5"},{"k":"r","l":"Radius","t":"num","u":"m","d":"2"}],
    out: [{"k":"a","l":"Angle","u":"rad"}],
    calc: ({ s, r }) => { const a = s/r; return [a]; },
  },
  "angular-velocity-calculator": {
    solve: ["v","r"],
    in: [{"k":"v","l":"Speed at the edge","t":"num","u":"m/s","d":"10"},{"k":"r","l":"Radius","t":"num","u":"m","d":"0.5"}],
    out: [{"k":"w","l":"Angular velocity","u":"rad/s"}],
    calc: ({ v, r }) => { const w = v/r; return [w]; },
  },
  "angular-frequency-calculator": {
    solve: ["f"],
    in: [{"k":"f","l":"Frequency","t":"num","u":"Hz","d":"50"}],
    out: [{"k":"w","l":"Angular frequency","u":"rad/s"},{"k":"T","l":"Period","u":"s"}],
    calc: ({ f }) => { const w = 2*PI*f; const T = 1/f; return [w, T]; },
  },
  "angular-acceleration-calculator": {
    solve: ["b","t"],
    in: [{"k":"a","l":"Starting speed","t":"num","u":"rpm","d":"0"},{"k":"b","l":"Final speed","t":"num","u":"rpm","d":"3000"},{"k":"t","l":"Time","t":"num","u":"s","d":"5"}],
    out: [{"k":"A","l":"Angular acceleration","u":"rad/s²"},{"k":"n","l":"Turns made","u":""}],
    calc: ({ a, b, t }) => { const A = (b-a)*2*PI/60/t; const n = (a+b)/2*t/60; return [A, n]; },
  },
  "angular-momentum-calculator": {
    solve: ["I","w"],
    in: [{"k":"I","l":"Moment of inertia","t":"num","u":"kg·m²","d":"0.5"},{"k":"w","l":"Angular velocity","t":"num","u":"rad/s","d":"20"}],
    out: [{"k":"L","l":"Angular momentum","u":"kg·m²/s"}],
    calc: ({ I, w }) => { const L = I*w; return [L]; },
  },
  "rotational-kinetic-energy-calculator": {
    solve: ["I","w"],
    in: [{"k":"I","l":"Moment of inertia","t":"num","u":"kg·m²","d":"0.5"},{"k":"w","l":"Angular velocity","t":"num","u":"rad/s","d":"100"}],
    out: [{"k":"E","l":"Rotational energy","u":"J"}],
    calc: ({ I, w }) => { const E = I*w**2/2; return [E]; },
  },
  "mass-moment-of-inertia-calculator": {
    solve: ["m","r"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Solid cylinder or disc",0.5],["Thin ring or hoop",1],["Solid sphere",0.4],["Hollow sphere",0.6666667],["Rod about its centre",0.0833333],["Rod about its end",0.3333333],["Point mass",1]]},{"k":"m","l":"Mass","t":"num","u":"kg","d":"5"},{"k":"r","l":"Radius (or rod length)","t":"num","u":"m","d":"0.2"}],
    out: [{"k":"I","l":"Moment of inertia","u":"kg·m²"}],
    calc: ({ s, m, r }) => { const I = s*m*r**2; return [I]; },
  },
  "torque-calculator": {
    solve: ["F","r","a"],
    in: [{"k":"F","l":"Force","t":"num","u":"N","d":"100"},{"k":"r","l":"Lever length","t":"num","u":"m","d":"0.3"},{"k":"a","l":"Angle between them","t":"num","u":"°","d":"90"}],
    out: [{"k":"T","l":"Torque","u":"N·m"}],
    calc: ({ F, r, a }) => { const T = F*r*sind(a); return [T]; },
  },
  "simple-harmonic-motion-calculator": {
    solve: ["A","f","t"],
    in: [{"k":"A","l":"Amplitude","t":"num","u":"m","d":"0.1"},{"k":"f","l":"Frequency","t":"num","u":"Hz","d":"2"},{"k":"t","l":"Time","t":"num","u":"s","d":"0.1"}],
    out: [{"k":"x","l":"Position","u":"m"},{"k":"v","l":"Speed","u":"m/s"},{"k":"a","l":"Acceleration","u":"m/s²"}],
    calc: ({ A, f, t }) => { const x = A*sin(2*PI*f*t); const v = 2*PI*f*A*cos(2*PI*f*t); const a = -((2*PI*f)**2)*A*sin(2*PI*f*t); return [x, v, a]; },
  },
  "simple-pendulum-calculator": {
    solve: ["L","g"],
    in: [{"k":"L","l":"Length","t":"num","u":"m","d":"1"},{"k":"g","l":"Gravity","t":"num","u":"m/s²","d":"9.80665"}],
    out: [{"k":"T","l":"Period","u":"s"},{"k":"f","l":"Frequency","u":"Hz"}],
    note: "For small swings, up to about 15°.",
    calc: ({ L, g }) => { const T = 2*PI*sqrt(L/g); const f = sqrt(g/L)/(2*PI); return [T, f]; },
  },
  "physical-pendulum-calculator": {
    solve: ["I","m","R"],
    in: [{"k":"I","l":"Moment of inertia about the pivot","t":"num","u":"kg·m²","d":"0.33"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"1"},{"k":"R","l":"Distance from pivot to centre of mass","t":"num","u":"m","d":"0.5"}],
    out: [{"k":"T","l":"Period","u":"s"}],
    calc: ({ I, m, R }) => { const T = 2*PI*sqrt(I/(m*g0*R)); return [T]; },
  },
  "pendulum-kinetic-energy-calculator": {
    solve: ["m","L","a"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1"},{"k":"L","l":"Length","t":"num","u":"m","d":"1"},{"k":"a","l":"Release angle","t":"num","u":"°","d":"30"},{"k":"b","l":"Angle now","t":"num","u":"°","d":"0"}],
    out: [{"k":"E","l":"Kinetic energy","u":"J"},{"k":"v","l":"Speed","u":"m/s"}],
    calc: ({ m, L, a, b }) => { const E = m*g0*L*(cosd(b)-cosd(a)); const v = sqrt(2*g0*L*(cosd(b)-cosd(a))); return [E, v]; },
  },
  "natural-frequency-calculator": {
    solve: ["k","m"],
    in: [{"k":"k","l":"Stiffness","t":"num","u":"N/m","d":"1000"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"}],
    out: [{"k":"f","l":"Natural frequency","u":"Hz"},{"k":"w","l":"Angular frequency","u":"rad/s"}],
    calc: ({ k, m }) => { const f = sqrt(k/m)/(2*PI); const w = sqrt(k/m); return [f, w]; },
  },
  "damping-ratio-calculator": {
    solve: ["c","m","k"],
    in: [{"k":"c","l":"Damping","t":"num","u":"N·s/m","d":"50"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"10"},{"k":"k","l":"Stiffness","t":"num","u":"N/m","d":"1000"}],
    out: [{"k":"z","l":"Damping ratio","u":""},{"k":"C","l":"Critical damping","u":"N·s/m"},{"k":"s","l":"Behaviour","u":""}],
    calc: ({ c, m, k }) => { const z = c/(2*sqrt(k*m)); const C = 2*sqrt(k*m); const s = band(c/(2*sqrt(k*m))-1,[-1e-9,"Underdamped: it swings before settling"],[1e-9,"Critically damped"],["Overdamped: it returns slowly"]); return [z, C, s]; },
  },
  "beat-frequency-calculator": {
    solve: ["b"],
    in: [{"k":"a","l":"Frequency 1","t":"num","u":"Hz","d":"440"},{"k":"b","l":"Frequency 2","t":"num","u":"Hz","d":"444"}],
    out: [{"k":"f","l":"Beat frequency","u":"Hz"},{"k":"T","l":"Time between beats","u":"s"}],
    calc: ({ a, b }) => { const f = abs(a-b); const T = 1/abs(a-b); return [f, T]; },
  },
  "lever-calculator": {
    solve: ["L","a","b"],
    in: [{"k":"L","l":"Load","t":"num","u":"N","d":"1000"},{"k":"a","l":"Distance from load to pivot","t":"num","u":"m","d":"0.5"},{"k":"b","l":"Distance from effort to pivot","t":"num","u":"m","d":"2"}],
    out: [{"k":"F","l":"Effort needed","u":"N"},{"k":"M","l":"Mechanical advantage","u":""}],
    calc: ({ L, a, b }) => { const F = L*a/b; const M = b/a; return [F, M]; },
  },
  "mechanical-advantage-calculator": {
    solve: ["a","b"],
    in: [{"k":"s","l":"Machine","t":"pick","o":[["Lever: effort arm ÷ load arm","Lever: effort arm ÷ load arm"],["Ramp: slope length ÷ height","Ramp: slope length ÷ height"],["Wheel and axle: wheel radius ÷ axle radius","Wheel and axle: wheel radius ÷ axle radius"]]},{"k":"a","l":"First length","t":"num","u":"m","d":"2"},{"k":"b","l":"Second length","t":"num","u":"m","d":"0.5"},{"k":"F","l":"Load","t":"num","u":"N","d":"400"}],
    out: [{"k":"M","l":"Mechanical advantage","u":""},{"k":"E","l":"Effort needed","u":"N"}],
    calc: ({ s, a, b, F }) => { const M = a/b; const E = F*b/a; return [M, E]; },
  },
  "pulley-system-calculator": {
    solve: ["m","n","e"],
    in: [{"k":"m","l":"Load","t":"num","u":"kg","d":"100"},{"k":"n","l":"Rope sections holding the load","t":"num","u":"","d":"4"},{"k":"e","l":"Efficiency","t":"num","u":"%","d":"90"}],
    out: [{"k":"F","l":"Pulling force","u":"N"},{"k":"r","l":"Rope to pull for each metre lifted","u":"m"}],
    calc: ({ m, n, e }) => { const F = m*g0/(n*e/100); const r = n; return [F, r]; },
  },
  "pulley-and-belt-speed-calculator": {
    solve: ["a","b","n"],
    in: [{"k":"a","l":"Driver pulley diameter","t":"num","u":"mm","d":"100"},{"k":"b","l":"Driven pulley diameter","t":"num","u":"mm","d":"250"},{"k":"n","l":"Driver speed","t":"num","u":"rpm","d":"1500"},{"k":"c","l":"Distance between centres","t":"num","u":"mm","d":"500"}],
    out: [{"k":"N","l":"Driven pulley speed","u":"rpm"},{"k":"L","l":"Belt length","u":"mm"},{"k":"v","l":"Belt speed","u":"m/s"}],
    calc: ({ a, b, n, c }) => { const N = n*a/b; const L = 2*c+PI*(a+b)/2+(b-a)**2/(4*c); const v = PI*a/1000*n/60; return [N, L, v]; },
  },
  "centre-of-mass-of-a-car-calculator": {
    solve: ["f","r","L"],
    in: [{"k":"f","l":"Weight on front wheels","t":"num","u":"kg","d":"850"},{"k":"r","l":"Weight on rear wheels","t":"num","u":"kg","d":"650"},{"k":"L","l":"Wheelbase","t":"num","u":"m","d":"2.7"}],
    out: [{"k":"d","l":"Distance from the front axle","u":"m"},{"k":"p","l":"Weight on the front","u":"%"}],
    calc: ({ f, r, L }) => { const d = r*L/(f+r); const p = f/(f+r)*100; return [d, p]; },
  },
  "gear-ratio-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Teeth on the driving gear","t":"num","u":"","d":"20"},{"k":"b","l":"Teeth on the driven gear","t":"num","u":"","d":"60"},{"k":"n","l":"Input speed","t":"num","u":"rpm","d":"1500"},{"k":"T","l":"Input torque","t":"num","u":"N·m","d":"10"}],
    out: [{"k":"r","l":"Gear ratio","u":""},{"k":"N","l":"Output speed","u":"rpm"},{"k":"M","l":"Output torque","u":"N·m"}],
    calc: ({ a, b, n, T }) => { const r = b/a; const N = n*a/b; const M = T*b/a; return [r, N, M]; },
  },
  "speed-in-gear": {
    solve: ["n","g","f","d"],
    in: [{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"3000"},{"k":"g","l":"Gear ratio","t":"num","u":"","d":"0.8"},{"k":"f","l":"Final drive ratio","t":"num","u":"","d":"3.7"},{"k":"d","l":"Tyre diameter","t":"num","u":"in","d":"25.5"}],
    out: [{"k":"v","l":"Speed","u":"km/h"}],
    calc: ({ n, g, f, d }) => { const v = n/(g*f)*PI*d*0.0254*60/1000; return [v]; },
  },
  "crawl-ratio-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"First gear ratio","t":"num","u":"","d":"4.7"},{"k":"b","l":"Low-range transfer ratio","t":"num","u":"","d":"2.72"},{"k":"c","l":"Axle ratio","t":"num","u":"","d":"4.1"},{"k":"n","l":"Engine speed","opt":1,"t":"num","u":"rpm","d":"1000"},{"k":"d","l":"Tyre diameter","opt":1,"t":"num","u":"in","d":"33"}],
    out: [{"k":"r","l":"Crawl ratio","u":""},{"k":"v","l":"Crawl speed","u":"km/h"}],
    calc: ({ a, b, c, n, d }) => { const r = a*b*c; const v = n/(a*b*c)*PI*d*0.0254*60/1000; return [r, v]; },
  },
  "engine-displacement-calculator": {
    solve: ["b","s","n"],
    in: [{"k":"b","l":"Bore","t":"num","u":"mm","d":"86"},{"k":"s","l":"Stroke","t":"num","u":"mm","d":"86"},{"k":"n","l":"Cylinders","t":"num","u":"","d":"4"}],
    out: [{"k":"V","l":"Displacement","u":"cm³"}],
    calc: ({ b, s, n }) => { const V = PI/4*b**2*s*n/1000; return [V]; },
  },
  "brake-mean-effective-pressure-calculator": {
    solve: ["T","V"],
    in: [{"k":"T","l":"Torque","t":"num","u":"N·m","d":"200"},{"k":"V","l":"Displacement","t":"num","u":"L","d":"2"},{"k":"s","l":"Engine type","t":"pick","o":[["Four-stroke",4],["Two-stroke",2]]}],
    out: [{"k":"B","l":"BMEP","u":"bar"}],
    calc: ({ T, V, s }) => { const B = s*PI*T/(V/1000)/1e5; return [B]; },
  },
  "piston-speed-calculator": {
    solve: ["s","n"],
    in: [{"k":"s","l":"Stroke","t":"num","u":"mm","d":"86"},{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"6500"}],
    out: [{"k":"v","l":"Mean piston speed","u":"m/s"}],
    calc: ({ s, n }) => { const v = 2*s/1000*n/60; return [v]; },
  },
  "carburettor-cfm-calculator": {
    solve: ["V","n","e"],
    in: [{"k":"V","l":"Engine size","t":"num","u":"cu in","d":"350"},{"k":"n","l":"Highest rpm","t":"num","u":"","d":"6000"},{"k":"e","l":"Volumetric efficiency","t":"num","u":"%","d":"85"}],
    out: [{"k":"q","l":"Airflow needed","u":"CFM"}],
    calc: ({ V, n, e }) => { const q = V*n*e/100/3456; return [q]; },
  },
  "exhaust-diameter-calculator": {
    solve: ["V","n","e"],
    in: [{"k":"V","l":"Engine size","t":"num","u":"cu in","d":"350"},{"k":"n","l":"Highest rpm","t":"num","u":"","d":"6000"},{"k":"e","l":"Volumetric efficiency","t":"num","u":"%","d":"85"},{"k":"p","l":"Number of pipes","t":"pick","o":[["Single",1],["Dual",2]]}],
    out: [{"k":"d","l":"Pipe inside diameter","u":"in"}],
    note: "A rule of thumb that allows about 115 CFM of intake air for each square inch of pipe.",
    calc: ({ V, n, e, p }) => { const a = V*n*e/100/3456*1.0/(115*p); const d = sqrt(4*a*1.3/PI); return [d]; },
  },
  "compression-ratio-of-an-engine": {
    solve: ["b","s","c"],
    in: [{"k":"b","l":"Bore","t":"num","u":"mm","d":"86"},{"k":"s","l":"Stroke","t":"num","u":"mm","d":"86"},{"k":"c","l":"Chamber volume","t":"num","u":"cm³","d":"45"},{"k":"g","l":"Head gasket volume","opt":1,"t":"num","u":"cm³","d":"8"},{"k":"k","l":"Piston dish volume (dome is negative)","opt":1,"t":"num","u":"cm³","d":"2"}],
    out: [{"k":"r","l":"Compression ratio","u":""},{"k":"V","l":"Swept volume of one cylinder","u":"cm³"}],
    calc: ({ b, s, c, g, k }) => { const r = (PI/4*b**2*s/1000+c+g+k)/(c+g+k); const V = PI/4*b**2*s/1000; return [r, V]; },
  },
  "ballistic-coefficient-calculator": {
    solve: ["m","d","i"],
    in: [{"k":"m","l":"Bullet weight","t":"num","u":"gr","d":"168"},{"k":"d","l":"Diameter","t":"num","u":"in","d":"0.308"},{"k":"i","l":"Form factor","t":"num","u":"","d":"0.55"}],
    out: [{"k":"B","l":"Ballistic coefficient","u":"lb/in²"},{"k":"s","l":"Sectional density","u":"lb/in²"}],
    calc: ({ m, d, i }) => { const B = m/7000/(d**2*i); const s = m/7000/d**2; return [B, s]; },
  },
  "muzzle-energy-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Weight","t":"num","u":"gr","d":"150"},{"k":"v","l":"Speed","t":"num","u":"ft/s","d":"2800"}],
    out: [{"k":"E","l":"Energy","u":"ft·lb"},{"k":"J","l":"Momentum","u":"lb·ft/s"}],
    calc: ({ m, v }) => { const E = m*v**2/450240; const J = m*v/7000; return [E, J]; },
  },
  "recoil-energy-calculator": {
    solve: ["b","v","c","w"],
    in: [{"k":"b","l":"Bullet weight","t":"num","u":"gr","d":"150"},{"k":"v","l":"Muzzle speed","t":"num","u":"ft/s","d":"2800"},{"k":"c","l":"Powder charge","t":"num","u":"gr","d":"50"},{"k":"w","l":"Gun weight","t":"num","u":"lb","d":"8"}],
    out: [{"k":"E","l":"Recoil energy","u":"ft·lb"},{"k":"r","l":"Recoil speed","u":"ft/s"}],
    calc: ({ b, v, c, w }) => { const V = (b*v+c*4000)/7000/w; const E = w*V**2/(2*32.174); const r = V; return [E, r]; },
  },
  "arrow-speed-calculator": {
    solve: ["i","L","W","a"],
    in: [{"k":"i","l":"IBO speed rating","t":"num","u":"fps","d":"330"},{"k":"L","l":"Draw length","t":"num","u":"in","d":"29"},{"k":"W","l":"Draw weight","t":"num","u":"lb","d":"65"},{"k":"a","l":"Arrow weight","t":"num","u":"gr","d":"400"},{"k":"s","l":"Weight on the string","opt":1,"t":"num","u":"gr","d":"15"}],
    out: [{"k":"v","l":"Arrow speed","u":"fps"},{"k":"E","l":"Arrow energy","u":"ft·lb"}],
    calc: ({ i, L, W, a, s }) => { const v = i+(L-30)*10-s/3+min(0,-(a-5*W)/3); const E = a*(i+(L-30)*10-s/3+min(0,-(a-5*W)/3))**2/450240; return [v, E]; },
  },
  "bullet-twist-rate-calculator": {
    solve: ["d","L","s"],
    in: [{"k":"d","l":"Bullet diameter","t":"num","u":"in","d":"0.308"},{"k":"L","l":"Bullet length","t":"num","u":"in","d":"1.2"},{"k":"v","l":"Muzzle speed","t":"num","u":"ft/s","d":"2700"},{"k":"s","l":"Specific gravity of the bullet","t":"num","u":"","d":"10.9"}],
    out: [{"k":"T","l":"Twist: one turn in","u":"in"}],
    calc: ({ d, L, v, s }) => { const T = (v>2800 ? 180 : 150)*d**2/L*sqrt(s/10.9); return [T]; },
  },
  "minute-of-angle-calculator": {
    solve: ["d","e"],
    in: [{"k":"d","l":"Distance to target","t":"num","u":"yd","d":"100"},{"k":"e","l":"Miss distance","t":"num","u":"in","d":"2"},{"k":"c","l":"Click value","t":"num","u":"MOA","d":"0.25"}],
    out: [{"k":"a","l":"Correction","u":"MOA"},{"k":"n","l":"Clicks to turn","u":""},{"k":"m","l":"One MOA at this distance","u":"in"}],
    calc: ({ d, e, c }) => { const a = deg(atan(e/(d*36)))*60; const n = deg(atan(e/(d*36)))*60/c; const m = d*36*tan(rad(1/60)); return [a, n, m]; },
  },
  "propeller-pitch-calculator": {
    solve: ["v","n","g","s"],
    in: [{"k":"v","l":"Boat speed","t":"num","u":"mph","d":"40"},{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"5500"},{"k":"g","l":"Gear ratio","t":"num","u":"","d":"1.85"},{"k":"s","l":"Slip","t":"num","u":"%","d":"12"}],
    out: [{"k":"p","l":"Propeller pitch","u":"in"}],
    calc: ({ v, n, g, s }) => { const p = v*1056*g/(n*(1-s/100)); return [p]; },
  },
  "propeller-slip-calculator": {
    solve: ["v","n","g","p"],
    in: [{"k":"v","l":"Real boat speed","t":"num","u":"mph","d":"40"},{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"5500"},{"k":"g","l":"Gear ratio","t":"num","u":"","d":"1.85"},{"k":"p","l":"Propeller pitch","t":"num","u":"in","d":"17"}],
    out: [{"k":"s","l":"Slip","u":"%"},{"k":"t","l":"Speed with no slip","u":"mph"}],
    calc: ({ v, n, g, p }) => { const s = (1-v/(n*p/(g*1056)))*100; const t = n*p/(g*1056); return [s, t]; },
  },
  "true-airspeed-calculator": {
    solve: ["i","h"],
    in: [{"k":"i","l":"Indicated airspeed","t":"num","u":"kn","d":"120"},{"k":"h","l":"Altitude","t":"num","u":"ft","d":"10000"},{"k":"T","l":"Difference from standard temperature","opt":1,"t":"num","u":"°C","d":"0"}],
    out: [{"k":"t","l":"True airspeed","u":"kn"}],
    calc: ({ i, h, T }) => { const r = (1-6.8756e-6*h)**5.2561/((288.15-0.0019812*h+T)/288.15); const t = i/sqrt(r); return [t]; },
  },
  "ground-speed-calculator": {
    solve: ["a","w","d"],
    in: [{"k":"a","l":"True airspeed","t":"num","u":"kn","d":"120"},{"k":"c","l":"Course","t":"num","u":"°","d":"90"},{"k":"w","l":"Wind speed","t":"num","u":"kn","d":"20"},{"k":"d","l":"Wind from","t":"num","u":"°","d":"45"}],
    out: [{"k":"g","l":"Ground speed","u":"kn"},{"k":"h","l":"Heading to fly","u":"°"},{"k":"x","l":"Wind correction angle","u":"°"}],
    calc: ({ a, c, w, d }) => { const k = asin(w*sind(d-c)/a); const g = a*cos(k)-w*cosd(d-c); const h = mod(c+deg(k),360); const x = deg(k); return [g, h, x]; },
  },
  "density-altitude-calculator": {
    solve: ["h","q","T"],
    in: [{"k":"h","l":"Field elevation","t":"num","u":"ft","d":"5000"},{"k":"q","l":"Altimeter setting","t":"num","u":"inHg","d":"29.92"},{"k":"T","l":"Air temperature","t":"num","u":"°C","d":"30"}],
    out: [{"k":"d","l":"Density altitude","u":"ft"},{"k":"P","l":"Pressure altitude","u":"ft"}],
    calc: ({ h, q, T }) => { const p = h+(29.92-q)*1000; const d = p+118.8*(T-(15-1.98*p/1000)); const P = p; return [d, P]; },
  },
  "lift-coefficient-calculator": {
    solve: ["L","r","v","A"],
    in: [{"k":"L","l":"Lift","t":"num","u":"N","d":"10000"},{"k":"r","l":"Air density","t":"num","u":"kg/m³","d":"1.225"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"60"},{"k":"A","l":"Wing area","t":"num","u":"m²","d":"16"}],
    out: [{"k":"C","l":"Lift coefficient","u":""}],
    calc: ({ L, r, v, A }) => { const C = 2*L/(r*v**2*A); return [C]; },
  },
  "wing-loading-calculator": {
    solve: ["m","A"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1100"},{"k":"A","l":"Wing area","t":"num","u":"m²","d":"16.2"},{"k":"C","l":"Highest lift coefficient","t":"num","u":"","d":"1.6"}],
    out: [{"k":"w","l":"Wing loading","u":"kg/m²"},{"k":"v","l":"Stall speed at sea level","u":"m/s"}],
    calc: ({ m, A, C }) => { const w = m/A; const v = sqrt(2*m*g0/(1.225*A*C)); return [w, v]; },
  },
  "toy-rocket-or-drone-hover-power": {
    solve: ["m","A","e"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"1.5"},{"k":"A","l":"Total rotor disc area","t":"num","u":"m²","d":"0.2"},{"k":"e","l":"Efficiency","t":"num","u":"%","d":"60"}],
    out: [{"k":"P","l":"Hover power","u":"W"}],
    calc: ({ m, A, e }) => { const P = (m*g0)**1.5/sqrt(2*1.225*A)/(e/100); return [P]; },
  },
};
like(ALL, "magnitude-of-acceleration-calculator", "acceleration-calculator", {"set":{"u":"5","v":"35","t":"4"},"solve":["u","v","t"]});
like(ALL, "acceleration-using-force-and-mass-calculator", "newtons-second-law-calculator", {"set":{"m":"5","a":"4"},"solve":["m","a"]});
like(ALL, "force-calculator", "newtons-second-law-calculator", {"set":{"m":"80","a":"2.5"},"solve":["m","a"]});
like(ALL, "foot-pounds-of-energy-calculator", "muzzle-energy-calculator", {"set":{"m":"180","v":"2700"},"solve":["m","v"]});
like(ALL, "muzzle-velocity-calculator", "muzzle-energy-calculator", {"set":{"m":"124","v":"1150"},"solve":["m","v"]});
like(ALL, "critical-damping-calculator", "damping-ratio-calculator", {"set":{"m":"300","k":"20000","c":"3000"},"order":[1,0,2],"solve":["m","k"]});
like(ALL, "free-fall-distance-calculator", "free-fall-calculator", {"set":{"t":"2"},"solve":["t","g"]});
like(ALL, "free-fall-velocity-calculator", "free-fall-calculator", {"set":{"t":"4"},"order":[1,0],"solve":["t","g"]});
like(ALL, "free-fall-height-calculator", "free-fall-time-calculator", {"set":{"h":"50"},"solve":["h","g"]});
like(ALL, "friction-force-calculator", "friction-calculator", {"set":{"u":"0.5","N":"250"},"solve":["u","N"]});
like(ALL, "fulcrum-calculator", "lever-calculator", {"set":{"L":"500","a":"0.3","b":"1.5"},"solve":["L","a","b"]});
like(ALL, "gear-ratio-rpm-calculator", "gear-ratio-calculator", {"set":{"n":"3000","a":"15","b":"45"},"order":[1,0,2],"solve":["a","b","n"]});
like(ALL, "gear-ratio-speed-calculator", "gear-ratio-calculator", {"set":{"a":"30","b":"12"},"order":[1,2,0],"solve":["a","b","n"]});
like(ALL, "transmission-calculator", "gear-ratio-calculator", {"set":{"n":"2500","T":"200","a":"13","b":"40"},"order":[2,1,0],"solve":["a","b","T"]});
like(ALL, "wind-correction-angle-calculator", "ground-speed-calculator", {"set":{"w":"30","d":"150"},"order":[2,1,0],"solve":["a","c","w","d"]});
like(ALL, "helical-coil-calculator", "spring-rate-calculator", {"set":{"d":"3","D":"25","n":"10"},"order":[1,0],"solve":["d","D"]});
like(ALL, "spring-calculator", "spring-rate-calculator", {"set":{"d":"1.5","D":"12","n":"12"},"solve":["d","D","n","G"]});
like(ALL, "toilet-paper-race-mass-moment-inertia-calculator", "mass-moment-of-inertia-calculator", {"set":{"s":"Thin ring or hoop","m":"0.15","r":"0.055"},"solve":["m","r"]});
like(ALL, "maximum-height-projectile-motion-calculator", "projectile-motion-calculator", {"set":{"v":"25","a":"60"},"order":[1,0,2,3],"solve":["v","a","g"]});
like(ALL, "projectile-motion-experiment-calculator", "projectile-motion-calculator", {"set":{"v":"5","a":"40","h":"1"},"solve":["v","a","g"]});
like(ALL, "range-projectile-motion-calculator", "projectile-motion-calculator", {"set":{"v":"30","a":"35"},"solve":["v","a","g"]});
like(ALL, "time-of-flight-projectile-motion-calculator", "projectile-motion-calculator", {"set":{"v":"18","a":"50"},"order":[2,0,1,3],"solve":["v","a","g"]});
like(ALL, "trajectory-projectile-motion-calculator", "projectile-motion-calculator", {"set":{"v":"40","a":"30","h":"2"},"order":[0,1,2,3],"solve":["v","a","g"]});
like(ALL, "pendulum-frequency-calculator", "simple-pendulum-calculator", {"set":{"L":"0.25"},"order":[1,0],"solve":["L","g"]});
like(ALL, "pendulum-period-calculator", "simple-pendulum-calculator", {"set":{"L":"2"},"solve":["L","g"]});
export default ALL;
