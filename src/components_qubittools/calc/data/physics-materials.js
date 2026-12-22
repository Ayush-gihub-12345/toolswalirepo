// Made from calculators/physics-materials.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { clamp, cosd, deg, g0, lerp, mtext, rad, sind } from "../lib.js";
const { PI, atan, atan2, cbrt, hypot, log, sqrt, tan } = Math;
const ALL = {
  "stress-calculator": {
    solve: ["F","A"],
    in: [{"k":"F","l":"Force","t":"num","u":"N","d":"10000"},{"k":"A","l":"Area","t":"num","u":"mm²","d":"100"},{"k":"L","l":"Length","opt":1,"t":"num","u":"mm","d":"1000"},{"k":"E","l":"Young's modulus","opt":1,"t":"num","u":"GPa","d":"200"}],
    out: [{"k":"s","l":"Stress","u":"MPa"},{"k":"e","l":"Strain","u":""},{"k":"d","l":"Stretch","u":"mm"}],
    calc: ({ F, A, L, E }) => { const s = F/A; const e = F/A/(E*1000); const d = F/A/(E*1000)*L; return [s, e, d]; },
  },
  "youngs-modulus-calculator": {
    solve: ["F","A","L","d"],
    in: [{"k":"F","l":"Force","t":"num","u":"N","d":"10000"},{"k":"A","l":"Area","t":"num","u":"mm²","d":"100"},{"k":"L","l":"Starting length","t":"num","u":"mm","d":"1000"},{"k":"d","l":"Stretch","t":"num","u":"mm","d":"0.5"}],
    out: [{"k":"E","l":"Young's modulus","u":"GPa"}],
    calc: ({ F, A, L, d }) => { const E = F/A/(d/L)/1000; return [E]; },
  },
  "true-strain-calculator": {
    solve: ["s","e"],
    in: [{"k":"s","l":"Engineering stress","t":"num","u":"MPa","d":"400"},{"k":"e","l":"Engineering strain","t":"num","u":"%","d":"10"}],
    out: [{"k":"S","l":"True stress","u":"MPa"},{"k":"t","l":"True strain","u":"%"}],
    calc: ({ s, e }) => { const S = s*(1+e/100); const t = log(1+e/100)*100; return [S, t]; },
  },
  "poissons-ratio-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Sideways strain","t":"num","u":"%","d":"-0.03"},{"k":"b","l":"Lengthways strain","t":"num","u":"%","d":"0.1"}],
    out: [{"k":"v","l":"Poisson's ratio","u":""}],
    calc: ({ a, b }) => { const v = -a/b; return [v]; },
  },
  "elastic-constants-calculator": {
    solve: ["E","v"],
    in: [{"k":"E","l":"Young's modulus","t":"num","u":"GPa","d":"200"},{"k":"v","l":"Poisson's ratio","t":"num","u":"","d":"0.3"}],
    out: [{"k":"G","l":"Shear modulus","u":"GPa"},{"k":"K","l":"Bulk modulus","u":"GPa"},{"k":"L","l":"Lamé's first constant","u":"GPa"}],
    calc: ({ E, v }) => { const G = E/(2*(1+v)); const K = E/(3*(1-2*v)); const L = E*v/((1+v)*(1-2*v)); return [G, K, L]; },
  },
  "bulk-modulus-calculator": {
    solve: ["P","V","d"],
    in: [{"k":"P","l":"Pressure change","t":"num","u":"MPa","d":"100"},{"k":"V","l":"Starting volume","t":"num","u":"cm³","d":"1000"},{"k":"d","l":"Change in volume","t":"num","u":"cm³","d":"-0.6"}],
    out: [{"k":"K","l":"Bulk modulus","u":"GPa"}],
    calc: ({ P, V, d }) => { const K = -P*V/d/1000; return [K]; },
  },
  "shear-modulus-calculator": {
    solve: ["F","A","x","h"],
    in: [{"k":"F","l":"Shear force","t":"num","u":"N","d":"5000"},{"k":"A","l":"Area","t":"num","u":"mm²","d":"200"},{"k":"x","l":"Sideways shift","t":"num","u":"mm","d":"0.01"},{"k":"h","l":"Height","t":"num","u":"mm","d":"30"}],
    out: [{"k":"G","l":"Shear modulus","u":"GPa"}],
    calc: ({ F, A, x, h }) => { const G = F/A/(x/h)/1000; return [G]; },
  },
  "shear-stress-calculator": {
    solve: ["V","b","h"],
    in: [{"k":"V","l":"Shear force","t":"num","u":"N","d":"10000"},{"k":"b","l":"Beam width","t":"num","u":"mm","d":"50"},{"k":"h","l":"Beam height","t":"num","u":"mm","d":"100"}],
    out: [{"k":"t","l":"Highest shear stress","u":"MPa"},{"k":"a","l":"Average shear stress","u":"MPa"}],
    calc: ({ V, b, h }) => { const t = 1.5*V/(b*h); const a = V/(b*h); return [t, a]; },
  },
  "shear-strain-calculator": {
    solve: ["T","r","G"],
    in: [{"k":"T","l":"Torque","t":"num","u":"N·m","d":"100"},{"k":"r","l":"Radius","t":"num","u":"mm","d":"10"},{"k":"G","l":"Shear modulus","t":"num","u":"GPa","d":"79.3"}],
    out: [{"k":"g","l":"Shear strain","u":"%"},{"k":"s","l":"Shear stress","u":"MPa"}],
    calc: ({ T, r, G }) => { const t = 2*T*1000/(PI*r**3); const g = t/(G*1000)*100; const s = t; return [g, s]; },
  },
  "angle-of-twist-calculator": {
    solve: ["T","L","d","G"],
    in: [{"k":"T","l":"Torque","t":"num","u":"N·m","d":"100"},{"k":"L","l":"Length","t":"num","u":"m","d":"1"},{"k":"d","l":"Diameter","t":"num","u":"mm","d":"20"},{"k":"G","l":"Shear modulus","t":"num","u":"GPa","d":"79.3"}],
    out: [{"k":"a","l":"Angle of twist","u":"°"},{"k":"s","l":"Shear stress","u":"MPa"}],
    calc: ({ T, L, d, G }) => { const a = deg(T*L/(PI/32*(d/1000)**4*G*1e9)); const s = 16*T/(PI*(d/1000)**3)/1e6; return [a, s]; },
  },
  "shaft-size-calculator": {
    solve: ["T","s"],
    in: [{"k":"T","l":"Torque","t":"num","u":"N·m","d":"500"},{"k":"s","l":"Allowed shear stress","t":"num","u":"MPa","d":"40"},{"k":"k","l":"Safety factor","opt":1,"t":"num","u":"","d":"1.5"}],
    out: [{"k":"d","l":"Diameter","u":"mm"}],
    calc: ({ T, s, k }) => { const d = cbrt(16*T*k*1000/(PI*s)); return [d]; },
  },
  "polar-moment-of-inertia-calculator": {
    solve: ["D"],
    in: [{"k":"D","l":"Outside diameter","t":"num","u":"mm","d":"50"},{"k":"d","l":"Inside diameter","opt":1,"t":"num","u":"mm","d":"0"}],
    out: [{"k":"J","l":"Polar moment","u":"cm⁴"}],
    calc: ({ D, d }) => { const J = PI/32*(D**4-d**4)/1e4; return [J]; },
  },
  "torsional-constant-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Long side","t":"num","u":"mm","d":"40"},{"k":"b","l":"Short side","t":"num","u":"mm","d":"20"}],
    out: [{"k":"J","l":"Torsional constant","u":"cm⁴"}],
    calc: ({ a, b }) => { const J = a*b**3*(1/3-0.21*b/a*(1-b**4/(12*a**4)))/1e4; return [J]; },
  },
  "torsional-stiffness-calculator": {
    solve: ["D","L","G"],
    in: [{"k":"D","l":"Diameter","t":"num","u":"mm","d":"20"},{"k":"L","l":"Length","t":"num","u":"m","d":"1"},{"k":"G","l":"Shear modulus","t":"num","u":"GPa","d":"79.3"}],
    out: [{"k":"k","l":"Torsional stiffness","u":"N·m/rad"},{"k":"d","l":"For one degree","u":"N·m"}],
    calc: ({ D, L, G }) => { const k = PI/32*(D/1000)**4*G*1e9/L; const d = PI/32*(D/1000)**4*G*1e9/L*PI/180; return [k, d]; },
  },
  "section-modulus-calculator": {
    solve: ["b","h"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Rectangle","Rectangle"],["Round bar","Round bar"],["Round tube","Round tube"],["I-beam","I-beam"]]},{"k":"b","l":"Width or outside diameter","t":"num","u":"mm","d":"100"},{"k":"h","l":"Height","t":"num","u":"mm","d":"200"},{"k":"t","l":"Wall or web thickness","opt":1,"t":"num","u":"mm","d":"8"},{"k":"f","l":"Flange thickness","opt":1,"t":"num","u":"mm","d":"12"}],
    out: [{"k":"S","l":"Section modulus","u":"cm³"},{"k":"M","l":"Moment of inertia","u":"cm⁴"}],
    calc: ({ s, b, h, t, f }) => { const I = s==="Rectangle" ? b*h**3/12 : s==="Round bar" ? PI*b**4/64 : s==="Round tube" ? PI*(b**4-(b-2*t)**4)/64 : (b*h**3-(b-t)*(h-2*f)**3)/12; const y = s==="Rectangle"||s==="I-beam" ? h/2 : b/2; const S = I/y/1000; const M = I/1e4; return [S, M]; },
  },
  "slenderness-ratio-calculator": {
    solve: ["L","I","A"],
    in: [{"k":"L","l":"Column length","t":"num","u":"m","d":"3"},{"k":"k","l":"Ends","t":"pick","o":[["Pinned at both ends",1],["Fixed at both ends",0.65],["Fixed and pinned",0.8],["Fixed and free",2.1]]},{"k":"I","l":"Smallest moment of inertia","t":"num","u":"cm⁴","d":"100"},{"k":"A","l":"Area","t":"num","u":"cm²","d":"20"}],
    out: [{"k":"r","l":"Slenderness ratio","u":""},{"k":"g","l":"Radius of gyration","u":"cm"}],
    calc: ({ L, k, I, A }) => { const r = k*L*100/sqrt(I/A); const g = sqrt(I/A); return [r, g]; },
  },
  "buckling-calculator": {
    solve: ["E","I","L"],
    in: [{"k":"E","l":"Young's modulus","t":"num","u":"GPa","d":"200"},{"k":"I","l":"Smallest moment of inertia","t":"num","u":"cm⁴","d":"100"},{"k":"L","l":"Column length","t":"num","u":"m","d":"3"},{"k":"k","l":"Ends","t":"pick","o":[["Pinned at both ends",1],["Fixed at both ends",0.5],["Fixed and pinned",0.7],["Fixed and free",2]]}],
    out: [{"k":"F","l":"Critical load","u":"kN"}],
    calc: ({ E, I, L, k }) => { const F = PI**2*E*1e9*I*1e-8/(k*L)**2/1000; return [F]; },
  },
  "factor-of-safety-calculator": {
    solve: ["s","w"],
    in: [{"k":"s","l":"Strength of the material","t":"num","u":"MPa","d":"250"},{"k":"w","l":"Stress in use","t":"num","u":"MPa","d":"100"}],
    out: [{"k":"n","l":"Factor of safety","u":""},{"k":"m","l":"Margin of safety","u":""}],
    calc: ({ s, w }) => { const n = s/w; const m = s/w-1; return [n, m]; },
  },
  "stress-concentration-factor-calculator": {
    solve: ["W","d"],
    in: [{"k":"W","l":"Plate width","t":"num","u":"mm","d":"100"},{"k":"d","l":"Hole diameter","t":"num","u":"mm","d":"20"},{"k":"t","l":"Thickness","t":"num","u":"mm","d":"5"},{"k":"F","l":"Pulling force","t":"num","u":"N","d":"10000"}],
    out: [{"k":"k","l":"Stress concentration factor","u":""},{"k":"s","l":"Peak stress","u":"MPa"}],
    calc: ({ W, d, t, F }) => { const r = d/W; const K = 3-3.14*r+3.667*r**2-1.527*r**3; const k = K; const s = K*F/((W-d)*t); return [k, s]; },
  },
  "von-mises-stress-calculator": {
    solve: ["x","y","t"],
    in: [{"k":"x","l":"Stress in x","t":"num","u":"MPa","d":"100"},{"k":"y","l":"Stress in y","t":"num","u":"MPa","d":"50"},{"k":"t","l":"Shear stress","t":"num","u":"MPa","d":"30"},{"k":"z","l":"Stress in z","opt":1,"t":"num","u":"MPa","d":"0"},{"k":"Y","l":"Yield strength","opt":1,"t":"num","u":"MPa","d":"250"}],
    out: [{"k":"s","l":"Von Mises stress","u":"MPa"},{"k":"n","l":"Safety factor","u":""}],
    calc: ({ x, y, t, z, Y }) => { const s = sqrt(((x-y)**2+(y-z)**2+(z-x)**2)/2+3*t**2); const n = Y/sqrt(((x-y)**2+(y-z)**2+(z-x)**2)/2+3*t**2); return [s, n]; },
  },
  "principal-stress-calculator": {
    solve: ["x","y","t"],
    in: [{"k":"x","l":"Stress in x","t":"num","u":"MPa","d":"100"},{"k":"y","l":"Stress in y","t":"num","u":"MPa","d":"50"},{"k":"t","l":"Shear stress","t":"num","u":"MPa","d":"30"}],
    out: [{"k":"a","l":"Largest principal stress","u":"MPa"},{"k":"b","l":"Smallest principal stress","u":"MPa"},{"k":"m","l":"Highest shear stress","u":"MPa"},{"k":"d","l":"Direction","u":"°"},{"k":"o","l":"Centre of Mohr's circle","u":"MPa"}],
    calc: ({ x, y, t }) => { const c = (x+y)/2; const r = hypot((x-y)/2,t); const a = c+r; const b = c-r; const m = r; const d = deg(atan2(2*t,x-y))/2; const o = c; return [a, b, m, d, o]; },
  },
  "hoop-stress-calculator": {
    solve: ["P","D","t"],
    in: [{"k":"P","l":"Pressure inside","t":"num","u":"MPa","d":"2"},{"k":"D","l":"Inside diameter","t":"num","u":"mm","d":"500"},{"k":"t","l":"Wall thickness","t":"num","u":"mm","d":"10"}],
    out: [{"k":"h","l":"Hoop stress","u":"MPa"},{"k":"l","l":"Lengthways stress","u":"MPa"}],
    calc: ({ P, D, t }) => { const h = P*D/(2*t); const l = P*D/(4*t); return [h, l]; },
  },
  "stiffness-matrix-calculator": {
    in: [{"k":"E","l":"Young's modulus","t":"num","u":"GPa","d":"200"},{"k":"I","l":"Moment of inertia","t":"num","u":"cm⁴","d":"1000"},{"k":"L","l":"Length","t":"num","u":"m","d":"2"}],
    out: [{"k":"M","l":"Stiffness matrix (kN, m)","u":""},{"k":"b","l":"Bending stiffness EI","u":"kN·m²"}],
    calc: ({ E, I, L }) => { const k = E*1e6*I*1e-8/L**3; const M = mtext([[12*k,6*k*L,-12*k,6*k*L],[6*k*L,4*k*L**2,-6*k*L,2*k*L**2],[-12*k,-6*k*L,12*k,-6*k*L],[6*k*L,2*k*L**2,-6*k*L,4*k*L**2]]); const b = E*1e6*I*1e-8; return [M, b]; },
  },
  "impact-test-calculator": {
    solve: ["m","L","a","b"],
    in: [{"k":"m","l":"Hammer mass","t":"num","u":"kg","d":"20"},{"k":"L","l":"Arm length","t":"num","u":"m","d":"0.8"},{"k":"a","l":"Release angle","t":"num","u":"°","d":"140"},{"k":"b","l":"Angle after the hit","t":"num","u":"°","d":"100"}],
    out: [{"k":"E","l":"Energy absorbed","u":"J"}],
    calc: ({ m, L, a, b }) => { const E = m*g0*L*(cosd(b)-cosd(a)); return [E]; },
  },
  "brinell-hardness-calculator": {
    solve: ["F","D","d"],
    in: [{"k":"F","l":"Load","t":"num","u":"kgf","d":"3000"},{"k":"D","l":"Ball diameter","t":"num","u":"mm","d":"10"},{"k":"d","l":"Dent diameter","t":"num","u":"mm","d":"4"}],
    out: [{"k":"H","l":"Brinell hardness","u":"HB"},{"k":"T","l":"Tensile strength of steel, about","u":"MPa"}],
    calc: ({ F, D, d }) => { const H = 2*F/(PI*D*(D-sqrt(D**2-d**2))); const T = 3.45*2*F/(PI*D*(D-sqrt(D**2-d**2))); return [H, T]; },
  },
  "vickers-hardness-calculator": {
    solve: ["F","d"],
    in: [{"k":"F","l":"Load","t":"num","u":"kgf","d":"10"},{"k":"d","l":"Average diagonal","t":"num","u":"mm","d":"0.3"}],
    out: [{"k":"H","l":"Vickers hardness","u":"HV"}],
    calc: ({ F, d }) => { const H = 1.8544*F/d**2; return [H]; },
  },
  "rockwell-hardness-conversion-calculator": {
    solve: ["C"],
    in: [{"k":"C","l":"Rockwell C hardness","t":"num","u":"","d":"45"}],
    out: [{"k":"V","l":"Vickers hardness","u":"HV"},{"k":"B","l":"Brinell hardness","u":"HB"},{"k":"S","l":"Tensile strength, about","u":"MPa"}],
    note: "For ordinary steels between 20 and 60 HRC.",
    calc: ({ C }) => { const t = [[20,238,226,771],[25,266,253,834],[30,302,286,951],[35,345,327,1082],[40,392,371,1247],[45,446,421,1450],[50,513,481,1758],[55,595,560,2075],[60,697,654,2400]]; const V = lerp(clamp(C,20,60),t.map(r=>[r[0],r[1]])); const B = lerp(clamp(C,20,60),t.map(r=>[r[0],r[2]])); const S = lerp(clamp(C,20,60),t.map(r=>[r[0],r[3]])); return [V, B, S]; },
  },
  "angle-of-repose-calculator": {
    solve: ["h","r"],
    in: [{"k":"h","l":"Pile height","t":"num","u":"m","d":"2"},{"k":"r","l":"Pile radius","t":"num","u":"m","d":"3"}],
    out: [{"k":"a","l":"Angle of repose","u":"°"},{"k":"u","l":"Friction coefficient","u":""}],
    calc: ({ h, r }) => { const a = deg(atan(h/r)); const u = h/r; return [a, u]; },
  },
  "speeds-and-feeds-calculator": {
    solve: ["v","D"],
    in: [{"k":"v","l":"Cutting speed","t":"num","u":"m/min","d":"100"},{"k":"D","l":"Cutter diameter","t":"num","u":"mm","d":"12"},{"k":"f","l":"Feed for each tooth","t":"num","u":"mm","d":"0.05"},{"k":"z","l":"Teeth","t":"num","u":"","d":"4"}],
    out: [{"k":"n","l":"Spindle speed","u":"rpm"},{"k":"F","l":"Feed rate","u":"mm/min"}],
    calc: ({ v, D, f, z }) => { const n = v*1000/(PI*D); const F = v*1000/(PI*D)*f*z; return [n, F]; },
  },
  "diametral-pitch-calculator": {
    solve: ["P","N"],
    in: [{"k":"P","l":"Diametral pitch","t":"num","u":"1/in","d":"10"},{"k":"N","l":"Teeth","t":"num","u":"","d":"40"}],
    out: [{"k":"D","l":"Pitch diameter","u":"in"},{"k":"O","l":"Outside diameter","u":"in"},{"k":"m","l":"Module","u":"mm"}],
    calc: ({ P, N }) => { const D = N/P; const O = (N+2)/P; const m = 25.4/P; return [D, O, m]; },
  },
  "linear-actuator-force-calculator": {
    solve: ["m","a","u"],
    in: [{"k":"m","l":"Load","t":"num","u":"kg","d":"50"},{"k":"a","l":"Slope","t":"num","u":"°","d":"30"},{"k":"u","l":"Friction coefficient","t":"num","u":"","d":"0.2"},{"k":"c","l":"Acceleration","opt":1,"t":"num","u":"m/s²","d":"0.5"}],
    out: [{"k":"F","l":"Force needed","u":"N"}],
    calc: ({ m, a, u, c }) => { const F = m*(g0*(sind(a)+u*cosd(a))+c); return [F]; },
  },
  "spring-rate-converter": {
    solve: ["k"],
    in: [{"k":"k","l":"Spring rate","t":"num","u":"N/mm","d":"10"}],
    out: [{"k":"p","l":"In pounds per inch","u":"lb/in"},{"k":"f","l":"In pounds per foot","u":"lb/ft"},{"k":"g","l":"In kilograms per millimetre","u":"kgf/mm"}],
    calc: ({ k }) => { const p = k*5.71014715; const f = k*68.5217659; const g = k/g0; return [p, f, g]; },
  },
  "wind-force-calculator": {
    solve: ["v","A"],
    in: [{"k":"v","l":"Wind speed","t":"num","u":"km/h","d":"120"},{"k":"A","l":"Area facing the wind","t":"num","u":"m²","d":"10"},{"k":"C","l":"Shape","t":"pick","o":[["Flat wall or sign",1.2],["Tent",0.5],["Round post",0.7]]}],
    out: [{"k":"F","l":"Wind force","u":"N"},{"k":"P","l":"Wind pressure","u":"Pa"}],
    calc: ({ v, A, C }) => { const F = 0.6125*(v/3.6)**2*A*C; const P = 0.6125*(v/3.6)**2; return [F, P]; },
  },
  "air-conditioner-tons-to-kw": {
    solve: ["t"],
    in: [{"k":"t","l":"Cooling","t":"num","u":"tons","d":"1"}],
    out: [{"k":"k","l":"In kilowatts","u":"kW"},{"k":"b","l":"In BTU per hour","u":"BTU/h"}],
    calc: ({ t }) => { const k = t*3.51685284; const b = t*12000; return [k, b]; },
  },
  "kg-to-newtons": {
    solve: ["m"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"70"}],
    out: [{"k":"F","l":"Weight","u":"N"}],
    calc: ({ m }) => { const F = m*g0; return [F]; },
  },
  "bend-allowance-calculator": {
    solve: ["a","r","t","k"],
    in: [{"k":"a","l":"Bend angle","t":"num","u":"°","d":"90"},{"k":"r","l":"Inside radius","t":"num","u":"mm","d":"3"},{"k":"t","l":"Thickness","t":"num","u":"mm","d":"2"},{"k":"k","l":"K factor","t":"num","u":"","d":"0.42"}],
    out: [{"k":"B","l":"Bend allowance","u":"mm"},{"k":"D","l":"Bend deduction","u":"mm"}],
    calc: ({ a, r, t, k }) => { const B = rad(a)*(r+k*t); const D = 2*(r+t)*tan(rad(a/2))-rad(a)*(r+k*t); return [B, D]; },
  },
  "cubic-centimetres-to-grams": {
    solve: ["V"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"100"},{"k":"d","l":"Material","t":"pick","o":[["Water",1],["Milk",1.03],["Oil",0.92],["Honey",1.42],["Aluminium",2.7],["Steel",7.85],["Gold",19.32]]}],
    out: [{"k":"m","l":"Mass","u":"g"}],
    calc: ({ V, d }) => { const m = V*d; return [m]; },
  },
  "watt-converter": {
    solve: ["P"],
    in: [{"k":"P","l":"Power","t":"num","u":"W","d":"1000"}],
    out: [{"k":"k","l":"In kilowatts","u":"kW"},{"k":"h","l":"In horsepower","u":"hp"},{"k":"b","l":"In BTU per hour","u":"BTU/h"}],
    calc: ({ P }) => { const k = P/1000; const h = P/745.699872; const b = P*3.412142; return [k, h, b]; },
  },
};
like(ALL, "ton-to-kw-converter", "air-conditioner-tons-to-kw", {"set":{"t":"2"},"solve":["t"]});
like(ALL, "elongation-calculator", "stress-calculator", {"set":{"F":"20000","A":"200","L":"2000"},"order":[2,1,0],"solve":["F","A"]});
like(ALL, "mohr-circle-calculator", "principal-stress-calculator", {"set":{"x":"80","y":"-40","t":"25"},"order":[4,2,0,1,3],"solve":["x","y"]});
like(ALL, "rotational-stiffness-calculator", "torsional-stiffness-calculator", {"set":{"D":"30","L":"0.5"},"solve":["D","L","G"]});
export default ALL;
