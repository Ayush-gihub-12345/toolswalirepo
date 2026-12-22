// Made from calculators/physics-waves.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, cLight, cosd, deg, num, rad, round, sind, sum } from "../lib.js";
const { PI, asin, atan, ceil, cos, log10, sin, sqrt, tan } = Math;
const ALL = {
  "wavelength-calculator": {
    solve: ["v","f"],
    in: [{"k":"v","l":"Wave speed","t":"num","u":"m/s","d":"343"},{"k":"f","l":"Frequency","t":"num","u":"Hz","d":"440"}],
    out: [{"k":"L","l":"Wavelength","u":"m"},{"k":"T","l":"Period","u":"s"}],
    calc: ({ v, f }) => { const L = v/f; const T = 1/f; return [L, T]; },
  },
  "frequency-calculator": {
    solve: ["v","L"],
    in: [{"k":"v","l":"Wave speed","t":"num","u":"m/s","d":"343"},{"k":"L","l":"Wavelength","t":"num","u":"m","d":"0.78"}],
    out: [{"k":"f","l":"Frequency","u":"Hz"},{"k":"T","l":"Time for one wave","u":"ms"}],
    calc: ({ v, L }) => { const f = v/L; const T = L/v*1000; return [f, T]; },
  },
  "wavelength-to-frequency-calculator": {
    solve: ["L"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"550"}],
    out: [{"k":"f","l":"Frequency","u":"THz"},{"k":"c","l":"Colour","u":""}],
    calc: ({ L }) => { const f = cLight/(L*1e-9)/1e12; const c = band(L,[10,"X-ray"],[380,"Ultraviolet"],[450,"Violet"],[495,"Blue"],[570,"Green"],[590,"Yellow"],[620,"Orange"],[750,"Red"],["Infrared"]); return [f, c]; },
  },
  "wave-speed-calculator": {
    solve: ["f","L"],
    in: [{"k":"f","l":"Frequency","t":"num","u":"Hz","d":"440"},{"k":"L","l":"Wavelength","t":"num","u":"m","d":"0.78"}],
    out: [{"k":"v","l":"Wave speed","u":"m/s"}],
    calc: ({ f, L }) => { const v = f*L; return [v]; },
  },
  "wavenumber-calculator": {
    solve: ["L"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"m","d":"0.5"}],
    out: [{"k":"k","l":"Wavenumber","u":"rad/m"},{"k":"s","l":"Waves in each metre","u":""}],
    calc: ({ L }) => { const k = 2*PI/L; const s = 1/L; return [k, s]; },
  },
  "harmonic-wave-equation-calculator": {
    solve: ["A","L","v","x","t"],
    in: [{"k":"A","l":"Amplitude","t":"num","u":"m","d":"1"},{"k":"L","l":"Wavelength","t":"num","u":"m","d":"2"},{"k":"v","l":"Wave speed","t":"num","u":"m/s","d":"3"},{"k":"x","l":"Position","t":"num","u":"m","d":"0.5"},{"k":"t","l":"Time","t":"num","u":"s","d":"0.1"}],
    out: [{"k":"y","l":"Height","u":"m"},{"k":"f","l":"Frequency","u":"Hz"}],
    calc: ({ A, L, v, x, t }) => { const y = A*sin(2*PI/L*(x-v*t)); const f = v/L; return [y, f]; },
  },
  "speed-of-sound-calculator": {
    solve: ["T"],
    in: [{"k":"T","l":"Air temperature","t":"num","u":"°C","d":"20"}],
    out: [{"k":"v","l":"Speed of sound","u":"m/s"},{"k":"k","l":"In km/h","u":"km/h"}],
    calc: ({ T }) => { const v = 331.3*sqrt(1+T/273.15); const k = 331.3*sqrt(1+T/273.15)*3.6; return [v, k]; },
  },
  "speed-of-sound-in-solids-calculator": {
    solve: ["E","r"],
    in: [{"k":"E","l":"Young's modulus","t":"num","u":"GPa","d":"200"},{"k":"r","l":"Density","t":"num","u":"kg/m³","d":"7850"},{"k":"p","l":"Poisson's ratio","opt":1,"t":"num","u":"","d":"0.29"}],
    out: [{"k":"v","l":"Speed along a thin rod","u":"m/s"},{"k":"w","l":"Speed through a thick block","u":"m/s"}],
    calc: ({ E, r, p }) => { const v = sqrt(E*1e9/r); const w = sqrt(E*1e9*(1-p)/(r*(1+p)*(1-2*p))); return [v, w]; },
  },
  "mach-number-calculator": {
    solve: ["v","T"],
    in: [{"k":"v","l":"Speed","t":"num","u":"m/s","d":"680"},{"k":"T","l":"Air temperature","t":"num","u":"°C","d":"20"}],
    out: [{"k":"M","l":"Mach number","u":""},{"k":"r","l":"Range","u":""}],
    calc: ({ v, T }) => { const M = v/(331.3*sqrt(1+T/273.15)); const r = band(v/(331.3*sqrt(1+T/273.15)),[0.8,"Slower than sound"],[1.2,"Around the speed of sound"],[5,"Supersonic"],["Hypersonic"]); return [M, r]; },
  },
  "sound-wavelength-calculator": {
    solve: ["f","T"],
    in: [{"k":"f","l":"Frequency","t":"num","u":"Hz","d":"440"},{"k":"T","l":"Air temperature","t":"num","u":"°C","d":"20"}],
    out: [{"k":"L","l":"Wavelength","u":"m"}],
    calc: ({ f, T }) => { const L = 331.3*sqrt(1+T/273.15)/f; return [L]; },
  },
  "lightning-distance-calculator": {
    solve: ["t","T"],
    in: [{"k":"t","l":"Seconds between flash and thunder","t":"num","u":"s","d":"9"},{"k":"T","l":"Air temperature","t":"num","u":"°C","d":"20"}],
    out: [{"k":"d","l":"Distance","u":"km"}],
    note: "If the time is under 30 seconds the storm is close enough to be dangerous. Go indoors.",
    calc: ({ t, T }) => { const d = t*331.3*sqrt(1+T/273.15)/1000; return [d]; },
  },
  "doppler-effect-calculator": {
    solve: ["f","s"],
    in: [{"k":"f","l":"Frequency sent out","t":"num","u":"Hz","d":"1000"},{"k":"s","l":"Source speed toward you","t":"num","u":"m/s","d":"30"},{"k":"o","l":"Your speed toward the source","opt":1,"t":"num","u":"m/s","d":"0"},{"k":"v","l":"Speed of sound","opt":1,"t":"num","u":"m/s","d":"343"}],
    out: [{"k":"F","l":"Frequency heard","u":"Hz"},{"k":"c","l":"Change","u":"Hz"}],
    calc: ({ f, s, o, v }) => { const F = f*(v+o)/(v-s); const c = f*(v+o)/(v-s)-f; return [F, c]; },
  },
  "decibels-calculator": {
    in: [{"k":"l","l":"Sound levels in dB","t":"list","d":"80, 83, 75"}],
    out: [{"k":"T","l":"Total level","u":"dB"}],
    calc: ({ l }) => { const T = 10*log10(sum(l.map(x=>10**(x/10)))); return [T]; },
  },
  "distance-attenuation-calculator": {
    solve: ["L","a","b"],
    in: [{"k":"L","l":"Level measured","t":"num","u":"dB","d":"90"},{"k":"a","l":"Distance measured at","t":"num","u":"m","d":"1"},{"k":"b","l":"New distance","t":"num","u":"m","d":"10"}],
    out: [{"k":"N","l":"Level there","u":"dB"}],
    calc: ({ L, a, b }) => { const N = L-20*log10(b/a); return [N]; },
  },
  "acoustic-impedance-calculator": {
    solve: ["r","v"],
    in: [{"k":"r","l":"Density","t":"num","u":"kg/m³","d":"1000"},{"k":"v","l":"Speed of sound","t":"num","u":"m/s","d":"1480"},{"k":"s","l":"Density of the second material","opt":1,"t":"num","u":"kg/m³","d":"1.2"},{"k":"w","l":"Speed of sound there","opt":1,"t":"num","u":"m/s","d":"343"}],
    out: [{"k":"Z","l":"Acoustic impedance","u":"MRayl"},{"k":"R","l":"Sound reflected at the join","u":"%"}],
    calc: ({ r, v, s, w }) => { const Z = r*v/1e6; const R = ((s*w-r*v)/(s*w+r*v))**2*100; return [Z, R]; },
  },
  "reverberation-time-calculator": {
    solve: ["V","A"],
    in: [{"k":"V","l":"Room volume","t":"num","u":"m³","d":"200"},{"k":"A","l":"Total absorption","t":"num","u":"m² Sabine","d":"32"}],
    out: [{"k":"T","l":"Reverberation time (RT60)","u":"s"}],
    calc: ({ V, A }) => { const T = 0.161*V/A; return [T]; },
  },
  "sound-absorption-calculator": {
    solve: ["a","p","b","q","c","r"],
    in: [{"k":"a","l":"Floor area","t":"num","u":"m²","d":"40"},{"k":"p","l":"Floor absorption (0 to 1)","t":"num","u":"","d":"0.3"},{"k":"b","l":"Ceiling area","t":"num","u":"m²","d":"40"},{"k":"q","l":"Ceiling absorption (0 to 1)","t":"num","u":"","d":"0.6"},{"k":"c","l":"Wall area","t":"num","u":"m²","d":"80"},{"k":"r","l":"Wall absorption (0 to 1)","t":"num","u":"","d":"0.05"}],
    out: [{"k":"A","l":"Total absorption","u":"m² Sabine"},{"k":"m","l":"Average coefficient","u":""}],
    calc: ({ a, p, b, q, c, r }) => { const A = a*p+b*q+c*r; const m = (a*p+b*q+c*r)/(a+b+c); return [A, m]; },
  },
  "helmholtz-resonator-calculator": {
    solve: ["A","V","L"],
    in: [{"k":"A","l":"Neck area","t":"num","u":"cm²","d":"3"},{"k":"V","l":"Bottle volume","t":"num","u":"mL","d":"750"},{"k":"L","l":"Neck length","t":"num","u":"cm","d":"5"},{"k":"c","l":"Speed of sound","opt":1,"t":"num","u":"m/s","d":"343"}],
    out: [{"k":"f","l":"Resonant frequency","u":"Hz"}],
    calc: ({ A, V, L, c }) => { const f = c/(2*PI)*sqrt(A/1e4/(V/1e6*(L/100+1.7*sqrt(A/1e4/PI)))); return [f]; },
  },
  "shear-wave-velocity-calculator": {
    solve: ["G","r"],
    in: [{"k":"G","l":"Shear modulus","t":"num","u":"GPa","d":"26"},{"k":"r","l":"Density","t":"num","u":"kg/m³","d":"2700"}],
    out: [{"k":"v","l":"Shear wave velocity","u":"m/s"}],
    calc: ({ G, r }) => { const v = sqrt(G*1e9/r); return [v]; },
  },
  "frequency-bandwidth-calculator": {
    solve: ["l","d"],
    in: [{"k":"l","l":"Centre wavelength","t":"num","u":"nm","d":"1550"},{"k":"d","l":"Wavelength spread","t":"num","u":"nm","d":"0.1"}],
    out: [{"k":"B","l":"Bandwidth","u":"GHz"},{"k":"L","l":"Coherence length","u":"mm"}],
    calc: ({ l, d }) => { const B = cLight*d*1e-9/(l*1e-9)**2/1e9; const L = l**2/d*1e-6; return [B, L]; },
  },
  "snells-law-calculator": {
    solve: ["n","a","m"],
    in: [{"k":"n","l":"First refractive index","t":"num","u":"","d":"1"},{"k":"a","l":"Angle of incidence","t":"num","u":"°","d":"45"},{"k":"m","l":"Second refractive index","t":"num","u":"","d":"1.5"}],
    out: [{"k":"r","l":"Angle of refraction","u":"°"},{"k":"c","l":"Critical angle","u":""}],
    calc: ({ n, a, m }) => { const r = n*sind(a)/m>1 ? "All the light is reflected" : deg(asin(n*sind(a)/m)); const c = n>m ? `${num(deg(asin(m/n)),4)}°` : "None in this direction"; return [r, c]; },
  },
  "angle-of-incidence-calculator": {
    solve: ["m","r","n"],
    in: [{"k":"m","l":"Second refractive index","t":"num","u":"","d":"1.5"},{"k":"r","l":"Angle of refraction","t":"num","u":"°","d":"28.13"},{"k":"n","l":"First refractive index","t":"num","u":"","d":"1"}],
    out: [{"k":"a","l":"Angle of incidence","u":"°"}],
    calc: ({ m, r, n }) => { const a = deg(asin(m*sind(r)/n)); return [a]; },
  },
  "index-of-refraction-calculator": {
    solve: ["v"],
    in: [{"k":"v","l":"Speed of light in the material","t":"num","u":"km/s","d":"200000"}],
    out: [{"k":"n","l":"Refractive index","u":""}],
    calc: ({ v }) => { const n = 299792.458/v; return [n]; },
  },
  "speed-of-light-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"149597870.7"}],
    out: [{"k":"t","l":"Time","u":"s"},{"k":"m","l":"In minutes","u":"min"}],
    calc: ({ d }) => { const t = d/299792.458; const m = d/299792.458/60; return [t, m]; },
  },
  "brewsters-angle-calculator": {
    solve: ["n","m"],
    in: [{"k":"n","l":"First refractive index","t":"num","u":"","d":"1"},{"k":"m","l":"Second refractive index","t":"num","u":"","d":"1.5"}],
    out: [{"k":"b","l":"Brewster's angle","u":"°"}],
    calc: ({ n, m }) => { const b = deg(atan(m/n)); return [b]; },
  },
  "maluss-law-calculator": {
    solve: ["I","a"],
    in: [{"k":"I","l":"Light coming in","t":"num","u":"W/m²","d":"100"},{"k":"a","l":"Angle between filters","t":"num","u":"°","d":"30"}],
    out: [{"k":"T","l":"Light getting through","u":"W/m²"}],
    calc: ({ I, a }) => { const T = I*cosd(a)**2; return [T]; },
  },
  "thin-lens-equation-calculator": {
    solve: ["f","d"],
    in: [{"k":"f","l":"Focal length","t":"num","u":"cm","d":"10"},{"k":"d","l":"Object distance","t":"num","u":"cm","d":"30"}],
    out: [{"k":"i","l":"Image distance","u":"cm"},{"k":"m","l":"Magnification","u":""},{"k":"t","l":"Image","u":""}],
    calc: ({ f, d }) => { const i = 1/(1/f-1/d); const m = -(1/(1/f-1/d))/d; const t = 1/(1/f-1/d)>0 ? "Real and upside down" : "Virtual and upright"; return [i, m, t]; },
  },
  "lens-makers-equation-calculator": {
    solve: ["n","a","b"],
    in: [{"k":"n","l":"Refractive index","t":"num","u":"","d":"1.5"},{"k":"a","l":"Radius of side 1","t":"num","u":"cm","d":"20"},{"k":"b","l":"Radius of side 2 (negative if it bulges out)","t":"num","u":"cm","d":"-20"},{"k":"d","l":"Thickness","opt":1,"t":"num","u":"cm","d":"0"}],
    out: [{"k":"f","l":"Focal length","u":"cm"},{"k":"P","l":"Power","u":"dioptres"}],
    calc: ({ n, a, b, d }) => { const f = 1/((n-1)*(1/a-1/b+(n-1)*d/(n*a*b))); const P = 100*(n-1)*(1/a-1/b+(n-1)*d/(n*a*b)); return [f, P]; },
  },
  "dioptre-calculator": {
    solve: ["f"],
    in: [{"k":"f","l":"Focal length","t":"num","u":"m","d":"0.5"}],
    out: [{"k":"D","l":"Power","u":"dioptres"}],
    calc: ({ f }) => { const D = 1/f; return [D]; },
  },
  "contact-lens-vertex-calculator": {
    solve: ["F"],
    in: [{"k":"F","l":"Glasses power","t":"num","u":"D","d":"-6"},{"k":"d","l":"Distance from eye to glasses","opt":1,"t":"num","u":"mm","d":"12"}],
    out: [{"k":"C","l":"Contact lens power","u":"D"},{"k":"r","l":"Rounded to the nearest 0.25","u":"D"}],
    note: "For learning. Your eye doctor sets the real prescription.",
    calc: ({ F, d }) => { const C = F/(1-d/1000*F); const r = round(F/(1-d/1000*F)*4)/4; return [C, r]; },
  },
  "mirror-equation-calculator": {
    solve: ["f","d"],
    in: [{"k":"f","l":"Focal length (negative for a bulging mirror)","t":"num","u":"cm","d":"10"},{"k":"d","l":"Object distance","t":"num","u":"cm","d":"30"}],
    out: [{"k":"i","l":"Image distance","u":"cm"},{"k":"m","l":"Magnification","u":""}],
    calc: ({ f, d }) => { const i = 1/(1/f-1/d); const m = -(1/(1/f-1/d))/d; return [i, m]; },
  },
  "diffraction-grating-calculator": {
    solve: ["n","L","m"],
    in: [{"k":"n","l":"Lines per millimetre","t":"num","u":"","d":"600"},{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"550"},{"k":"m","l":"Order","t":"num","u":"","d":"1"}],
    out: [{"k":"a","l":"Angle","u":"°"}],
    calc: ({ n, L, m }) => { const a = m*L*1e-6*n>1 ? "This order does not exist" : deg(asin(m*L*1e-6*n)); return [a]; },
  },
  "hair-diffraction-calculator": {
    solve: ["L","D","x"],
    in: [{"k":"L","l":"Laser wavelength","t":"num","u":"nm","d":"650"},{"k":"D","l":"Distance to the wall","t":"num","u":"m","d":"2"},{"k":"x","l":"Middle spot to first dark band","t":"num","u":"mm","d":"18"}],
    out: [{"k":"w","l":"Hair width","u":"µm"}],
    calc: ({ L, D, x }) => { const w = L*1e-9*D/(x/1000)*1e6; return [w]; },
  },
  "braggs-law-calculator": {
    solve: ["L","d","n"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"0.154"},{"k":"d","l":"Spacing of layers","t":"num","u":"nm","d":"0.2"},{"k":"n","l":"Order","t":"num","u":"","d":"1"}],
    out: [{"k":"a","l":"Bragg angle","u":"°"}],
    calc: ({ L, d, n }) => { const a = deg(asin(n*L/(2*d))); return [a]; },
  },
  "angular-resolution-calculator": {
    solve: ["L","D"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"550"},{"k":"D","l":"Opening diameter","t":"num","u":"mm","d":"100"}],
    out: [{"k":"a","l":"Resolution","u":"arcsec"}],
    calc: ({ L, D }) => { const a = 1.21967*L*1e-9/(D/1000)*206264.806; return [a]; },
  },
  "thin-film-optics-calculator": {
    solve: ["n","m"],
    in: [{"k":"n","l":"First refractive index","t":"num","u":"","d":"1"},{"k":"m","l":"Second refractive index","t":"num","u":"","d":"1.5"},{"k":"a","l":"Angle","t":"num","u":"°","d":"0"}],
    out: [{"k":"R","l":"Reflected (ordinary light)","u":"%"},{"k":"S","l":"Reflected, s-polarised","u":"%"},{"k":"P","l":"Reflected, p-polarised","u":"%"}],
    calc: ({ n, m, a }) => { const t = asin(n*sind(a)/m); const s = ((n*cosd(a)-m*cos(t))/(n*cosd(a)+m*cos(t)))**2; const p = ((n*cos(t)-m*cosd(a))/(n*cos(t)+m*cosd(a)))**2; const R = (s+p)/2*100; const S = s*100; const P = p*100; return [R, S, P]; },
  },
  "optical-density-calculator": {
    solve: ["I","T"],
    in: [{"k":"I","l":"Light in","t":"num","u":"","d":"100"},{"k":"T","l":"Light out","t":"num","u":"","d":"1"}],
    out: [{"k":"D","l":"Optical density","u":""},{"k":"p","l":"Light getting through","u":"%"}],
    calc: ({ I, T }) => { const D = log10(I/T); const p = T/I*100; return [D, p]; },
  },
  "inverse-square-law-calculator": {
    solve: ["I","a","b"],
    in: [{"k":"I","l":"Intensity measured","t":"num","u":"","d":"100"},{"k":"a","l":"Distance measured at","t":"num","u":"m","d":"1"},{"k":"b","l":"New distance","t":"num","u":"m","d":"2"}],
    out: [{"k":"J","l":"Intensity there","u":""}],
    calc: ({ I, a, b }) => { const J = I*(a/b)**2; return [J]; },
  },
  "lux-to-foot-candles": {
    solve: ["l"],
    in: [{"k":"l","l":"Illuminance","t":"num","u":"lux","d":"500"}],
    out: [{"k":"f","l":"Foot-candles","u":"fc"}],
    calc: ({ l }) => { const f = l/10.7639104; return [f]; },
  },
  "lumens-needed-for-a-room": {
    solve: ["A"],
    in: [{"k":"A","l":"Room area","t":"num","u":"m²","d":"20"},{"k":"r","l":"Room","t":"pick","o":[["Living room (150 lux)",150],["Kitchen (300 lux)",300],["Office (500 lux)",500],["Bedroom (100 lux)",100],["Hallway (100 lux)",100],["Workshop (750 lux)",750]]},{"k":"b","l":"Lumens from each bulb","t":"num","u":"lm","d":"800"}],
    out: [{"k":"L","l":"Lumens needed","u":"lm"},{"k":"n","l":"Bulbs needed","u":""}],
    calc: ({ A, r, b }) => { const L = A*r; const n = ceil(A*r/b); return [L, n]; },
  },
  "watts-to-lux-calculator": {
    solve: ["P","A"],
    in: [{"k":"P","l":"Lamp power","t":"num","u":"W","d":"10"},{"k":"e","l":"Lumens per watt","t":"pick","o":[["LED",90],["Fluorescent",60],["Halogen",20],["Old bulb",14]]},{"k":"A","l":"Lit area","t":"num","u":"m²","d":"10"}],
    out: [{"k":"E","l":"Illuminance","u":"lux"},{"k":"F","l":"Light output","u":"lm"}],
    calc: ({ P, e, A }) => { const E = P*e/A; const F = P*e; return [E, F]; },
  },
  "laser-beam-divergence-calculator": {
    solve: ["a","b","L"],
    in: [{"k":"a","l":"Beam diameter near","t":"num","u":"mm","d":"1"},{"k":"b","l":"Beam diameter far","t":"num","u":"mm","d":"11"},{"k":"L","l":"Distance between","t":"num","u":"m","d":"10"}],
    out: [{"k":"D","l":"Divergence","u":"mrad"}],
    calc: ({ a, b, L }) => { const D = 2*atan((b-a)/(2*L*1000))*1000; return [D]; },
  },
  "laser-spot-size-calculator": {
    solve: ["L","f","D"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"1064"},{"k":"f","l":"Lens focal length","t":"num","u":"mm","d":"100"},{"k":"D","l":"Beam diameter at the lens","t":"num","u":"mm","d":"5"},{"k":"M","l":"Beam quality M²","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"s","l":"Spot diameter","u":"µm"},{"k":"R","l":"Depth of focus","u":"mm"}],
    calc: ({ L, f, D, M }) => { const s = 4*M*L*1e-9*f/(PI*D)*1e6; const R = 2*PI*(2*M*L*1e-9*f/(PI*D))**2/(M*L*1e-9)*1000; return [s, R]; },
  },
  "laser-beam-expander-calculator": {
    solve: ["f","g","d"],
    in: [{"k":"f","l":"First lens","t":"num","u":"mm","d":"25"},{"k":"g","l":"Second lens","t":"num","u":"mm","d":"100"},{"k":"d","l":"Beam diameter in","t":"num","u":"mm","d":"2"},{"k":"t","l":"Divergence in","opt":1,"t":"num","u":"mrad","d":"1"}],
    out: [{"k":"D","l":"Beam diameter out","u":"mm"},{"k":"M","l":"Expansion","u":""},{"k":"u","l":"Divergence out","u":"mrad"}],
    calc: ({ f, g, d, t }) => { const D = d*g/f; const M = g/f; const u = t*f/g; return [D, M, u]; },
  },
  "laser-brightness-calculator": {
    solve: ["P","L","M"],
    in: [{"k":"P","l":"Power","t":"num","u":"W","d":"1"},{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"1064"},{"k":"M","l":"Beam quality M²","t":"num","u":"","d":"1.2"}],
    out: [{"k":"B","l":"Brightness","u":"W/(m²·sr)"}],
    calc: ({ P, L, M }) => { const B = P/(M**2*(L*1e-9)**2); return [B]; },
  },
  "smartphone-projector-calculator": {
    solve: ["f","d"],
    in: [{"k":"f","l":"Lens focal length","t":"num","u":"cm","d":"16"},{"k":"d","l":"Lens to wall","t":"num","u":"m","d":"2"},{"k":"w","l":"Phone screen width","t":"num","u":"cm","d":"7"}],
    out: [{"k":"p","l":"Phone to lens","u":"cm"},{"k":"W","l":"Picture width","u":"cm"}],
    calc: ({ f, d, w }) => { const p = 1/(1/f-1/(d*100)); const W = w*d*100/(1/(1/f-1/(d*100))); return [p, W]; },
  },
  "binoculars-calculator": {
    solve: ["M","D"],
    in: [{"k":"M","l":"Magnification","t":"num","u":"","d":"10"},{"k":"D","l":"Front lens","t":"num","u":"mm","d":"42"},{"k":"r","l":"Resolution of your eye","opt":1,"t":"num","u":"arcmin","d":"1"},{"k":"s","l":"Smallest detail to see","opt":1,"t":"num","u":"cm","d":"10"}],
    out: [{"k":"e","l":"Exit pupil","u":"mm"},{"k":"t","l":"Twilight factor","u":""},{"k":"R","l":"Range to see that detail","u":"m"}],
    calc: ({ M, D, r, s }) => { const e = D/M; const t = sqrt(D*M); const R = s/100/tan(rad(r/60/M)); return [e, t, R]; },
  },
  "telescope-magnification-calculator": {
    solve: ["F","e"],
    in: [{"k":"F","l":"Telescope focal length","t":"num","u":"mm","d":"1000"},{"k":"e","l":"Eyepiece focal length","t":"num","u":"mm","d":"10"},{"k":"D","l":"Opening","t":"num","u":"mm","d":"150"}],
    out: [{"k":"M","l":"Magnification","u":""},{"k":"m","l":"Highest useful magnification","u":""},{"k":"x","l":"Exit pupil","u":"mm"}],
    calc: ({ F, e, D }) => { const M = F/e; const m = 2*D; const x = D*e/F; return [M, m, x]; },
  },
  "telescope-field-of-view-calculator": {
    solve: ["F","e","a"],
    in: [{"k":"F","l":"Telescope focal length","t":"num","u":"mm","d":"1000"},{"k":"e","l":"Eyepiece focal length","t":"num","u":"mm","d":"25"},{"k":"a","l":"Eyepiece view","t":"num","u":"°","d":"52"}],
    out: [{"k":"v","l":"Field of view","u":"°"},{"k":"m","l":"Full moons across","u":""}],
    calc: ({ F, e, a }) => { const v = a*e/F; const m = a*e/F/0.52; return [v, m]; },
  },
  "aperture-area-calculator": {
    solve: ["f","N"],
    in: [{"k":"f","l":"Focal length","t":"num","u":"mm","d":"50"},{"k":"N","l":"f-number","t":"num","u":"","d":"1.8"}],
    out: [{"k":"A","l":"Aperture area","u":"mm²"},{"k":"d","l":"Opening diameter","u":"mm"}],
    calc: ({ f, N }) => { const A = PI/4*(f/N)**2; const d = f/N; return [A, d]; },
  },
};
like(ALL, "angle-of-refraction-calculator", "snells-law-calculator", {"set":{"a":"30","m":"1.33"},"solve":["n","a","m"]});
like(ALL, "laser-linewidth-calculator", "frequency-bandwidth-calculator", {"set":{"l":"1064","d":"0.05"},"solve":["l","d"]});
like(ALL, "frequency-of-light-calculator", "wavelength-to-frequency-calculator", {"set":{"L":"650"},"solve":["L"]});
like(ALL, "frequency-to-wavelength-calculator", "wavelength-calculator", {"set":{"f":"1000"},"solve":["v","f"]});
like(ALL, "wave-velocity-calculator", "wave-speed-calculator", {"set":{"f":"50","L":"6.8"},"solve":["f","L"]});
export default ALL;
