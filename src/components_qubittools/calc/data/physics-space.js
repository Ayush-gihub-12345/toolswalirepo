// Made from calculators/physics-space.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { Grav, Mearth, Msun, cLight, clock, cosd, day, deg, eps0, g0, hPlanck, hm, int, kB, me, mod, mp, mu0, qe, sind, tand } from "../lib.js";
const { PI, abs, acos, acosh, asin, asinh, atan2, cbrt, cos, log, log10, max, min, sin, sqrt, tan } = Math;
const ALL = {
  "gravitational-force-calculator": {
    solve: ["a","b","r"],
    in: [{"k":"a","l":"Mass 1","t":"num","u":"kg","d":"5.972e24"},{"k":"b","l":"Mass 2","t":"num","u":"kg","d":"70"},{"k":"r","l":"Distance between centres","t":"num","u":"km","d":"6371"}],
    out: [{"k":"F","l":"Force","u":"N"}],
    calc: ({ a, b, r }) => { const F = Grav*a*b/(r*1000)**2; return [F]; },
  },
  "acceleration-due-to-gravity-calculator": {
    solve: ["M","r"],
    in: [{"k":"M","l":"Mass","t":"num","u":"kg","d":"5.972e24"},{"k":"r","l":"Distance from the centre","t":"num","u":"km","d":"6371"}],
    out: [{"k":"g","l":"Gravity","u":"m/s²"}],
    calc: ({ M, r }) => { const g = Grav*M/(r*1000)**2; return [g]; },
  },
  "weight-on-other-planets-calculator": {
    solve: ["m"],
    in: [{"k":"m","l":"Weight on Earth","t":"num","u":"kg","d":"70"},{"k":"p","l":"Planet","t":"pick","o":[["Mars",0.379],["Moon",0.1654],["Mercury",0.378],["Venus",0.907],["Jupiter",2.528],["Saturn",1.065],["Uranus",0.886],["Neptune",1.137],["Pluto",0.063],["Sun",27.9]]}],
    out: [{"k":"W","l":"Weight there","u":"kg"},{"k":"g","l":"Gravity there","u":"m/s²"}],
    calc: ({ m, p }) => { const W = m*p; const g = p*g0; return [W, g]; },
  },
  "escape-velocity-calculator": {
    solve: ["M","R"],
    in: [{"k":"M","l":"Planet mass (Earth = 1)","t":"num","u":"","d":"1"},{"k":"R","l":"Planet radius (Earth = 1)","t":"num","u":"","d":"1"}],
    out: [{"k":"v","l":"Escape velocity","u":"km/s"},{"k":"o","l":"First cosmic velocity","u":"km/s"}],
    calc: ({ M, R }) => { const v = sqrt(2*Grav*M*Mearth/(R*6.371e6))/1000; const o = sqrt(Grav*M*Mearth/(R*6.371e6))/1000; return [v, o]; },
  },
  "orbital-velocity-calculator": {
    solve: ["h","M","R"],
    in: [{"k":"h","l":"Height above the ground","t":"num","u":"km","d":"400"},{"k":"M","l":"Planet mass (Earth = 1)","t":"num","u":"","d":"1"},{"k":"R","l":"Planet radius","t":"num","u":"km","d":"6371"}],
    out: [{"k":"v","l":"Orbital speed","u":"km/s"},{"k":"T","l":"Time for one orbit","u":"min"}],
    calc: ({ h, M, R }) => { const a = (R+h)*1000; const u = Grav*M*Mearth; const v = sqrt(u/a)/1000; const T = 2*PI*sqrt(a**3/u)/60; return [v, T]; },
  },
  "orbital-period-calculator": {
    solve: ["a","M"],
    in: [{"k":"a","l":"Average distance","t":"num","u":"km","d":"384400"},{"k":"M","l":"Mass of the central body (Earth = 1)","t":"num","u":"","d":"1"}],
    out: [{"k":"T","l":"Orbital period","u":"days"}],
    calc: ({ a, M }) => { const T = 2*PI*sqrt((a*1000)**3/(Grav*M*Mearth))/86400; return [T]; },
  },
  "keplers-third-law-calculator": {
    solve: ["a","M"],
    in: [{"k":"a","l":"Average distance","t":"num","u":"AU","d":"1.524"},{"k":"M","l":"Star mass (Sun = 1)","t":"num","u":"","d":"1"}],
    out: [{"k":"T","l":"Year length","u":"years"}],
    calc: ({ a, M }) => { const T = sqrt(a**3/M); return [T]; },
  },
  "synodic-period-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Year of planet 1","t":"num","u":"days","d":"365.256"},{"k":"b","l":"Year of planet 2","t":"num","u":"days","d":"686.98"}],
    out: [{"k":"S","l":"Synodic period","u":"days"}],
    calc: ({ a, b }) => { const S = 1/abs(1/a-1/b); return [S]; },
  },
  "delta-v-calculator": {
    solve: ["v","a","b"],
    in: [{"k":"v","l":"Exhaust velocity","t":"num","u":"m/s","d":"3000"},{"k":"a","l":"Mass with fuel","t":"num","u":"kg","d":"10000"},{"k":"b","l":"Mass without fuel","t":"num","u":"kg","d":"2000"}],
    out: [{"k":"d","l":"Delta-v","u":"m/s"},{"k":"r","l":"Mass ratio","u":""}],
    calc: ({ v, a, b }) => { const d = v*log(a/b); const r = a/b; return [d, r]; },
  },
  "specific-impulse-calculator": {
    solve: ["F","m"],
    in: [{"k":"F","l":"Thrust","t":"num","u":"N","d":"845000"},{"k":"m","l":"Fuel used each second","t":"num","u":"kg/s","d":"305"}],
    out: [{"k":"I","l":"Specific impulse","u":"s"},{"k":"v","l":"Exhaust velocity","u":"m/s"}],
    calc: ({ F, m }) => { const I = F/(m*g0); const v = F/m; return [I, v]; },
  },
  "rocket-thrust-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Fuel used each second","t":"num","u":"kg/s","d":"300"},{"k":"v","l":"Exhaust velocity","t":"num","u":"m/s","d":"2800"},{"k":"p","l":"Pressure at the nozzle","opt":1,"t":"num","u":"kPa","d":"70"},{"k":"a","l":"Outside pressure","opt":1,"t":"num","u":"kPa","d":"101"},{"k":"A","l":"Nozzle area","opt":1,"t":"num","u":"m²","d":"0.7"}],
    out: [{"k":"F","l":"Thrust","u":"kN"}],
    calc: ({ m, v, p, a, A }) => { const F = (m*v+(p-a)*1000*A)/1000; return [F]; },
  },
  "hohmann-transfer-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Starting orbit height","t":"num","u":"km","d":"400"},{"k":"b","l":"Final orbit height","t":"num","u":"km","d":"35786"}],
    out: [{"k":"D","l":"Total delta-v","u":"km/s"},{"k":"c","l":"First burn","u":"km/s"},{"k":"d","l":"Second burn","u":"km/s"},{"k":"t","l":"Travel time","u":"h"}],
    calc: ({ a, b }) => { const u = Grav*Mearth; const p = (6371+a)*1000; const q = (6371+b)*1000; const x = sqrt(u/p)*(sqrt(2*q/(p+q))-1); const y = sqrt(u/q)*(1-sqrt(2*p/(p+q))); const D = (abs(x)+abs(y))/1000; const c = x/1000; const d = y/1000; const t = PI*sqrt(((p+q)/2)**3/u)/3600; return [D, c, d, t]; },
  },
  "black-hole-size-calculator": {
    solve: ["M"],
    in: [{"k":"M","l":"Mass (Sun = 1)","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Schwarzschild radius","u":"km"},{"k":"g","l":"Gravity at the edge","u":"m/s²"}],
    calc: ({ M }) => { const r = 2*Grav*M*Msun/cLight**2/1000; const g = cLight**4/(4*Grav*M*Msun); return [r, g]; },
  },
  "black-hole-temperature-calculator": {
    solve: ["M"],
    in: [{"k":"M","l":"Mass (Sun = 1)","t":"num","u":"","d":"1"}],
    out: [{"k":"T","l":"Temperature","u":"K"},{"k":"t","l":"Lifetime","u":"years"}],
    calc: ({ M }) => { const T = 1.054571817e-34*cLight**3/(8*PI*Grav*M*Msun*kB); const t = 5120*PI*Grav**2*(M*Msun)**3/(1.054571817e-34*cLight**4)/31557600; return [T, t]; },
  },
  "gravitational-time-dilation-calculator": {
    solve: ["M","r","t"],
    in: [{"k":"M","l":"Mass (Earth = 1)","t":"num","u":"","d":"1"},{"k":"r","l":"Distance from the centre","t":"num","u":"km","d":"6371"},{"k":"t","l":"Time far away","t":"num","u":"years","d":"1"}],
    out: [{"k":"d","l":"Time lost","u":"ms"}],
    calc: ({ M, r, t }) => { const d = t*31557600*(1-sqrt(1-2*Grav*M*Mearth/(r*1000*cLight**2)))*1000; return [d]; },
  },
  "time-dilation-calculator": {
    solve: ["v","t"],
    in: [{"k":"v","l":"Speed (share of light speed)","t":"num","u":"%","d":"90"},{"k":"t","l":"Time on the moving ship","t":"num","u":"years","d":"1"}],
    out: [{"k":"T","l":"Time on Earth","u":"years"},{"k":"g","l":"Lorentz factor","u":""}],
    calc: ({ v, t }) => { const T = t/sqrt(1-(v/100)**2); const g = 1/sqrt(1-(v/100)**2); return [T, g]; },
  },
  "length-contraction-calculator": {
    solve: ["L","v"],
    in: [{"k":"L","l":"Length at rest","t":"num","u":"m","d":"100"},{"k":"v","l":"Speed (share of light speed)","t":"num","u":"%","d":"90"}],
    out: [{"k":"l","l":"Length seen","u":"m"}],
    calc: ({ L, v }) => { const l = L*sqrt(1-(v/100)**2); return [l]; },
  },
  "velocity-addition-calculator": {
    solve: ["u","v"],
    in: [{"k":"u","l":"Speed 1 (share of light speed)","t":"num","u":"%","d":"50"},{"k":"v","l":"Speed 2 (share of light speed)","t":"num","u":"%","d":"50"}],
    out: [{"k":"w","l":"Combined speed (share of light speed)","u":"%"}],
    calc: ({ u, v }) => { const w = (u+v)/(1+u*v/10000); return [w]; },
  },
  "e-mc-calculator": {
    solve: ["m"],
    in: [{"k":"m","l":"Mass","t":"num","u":"g","d":"1"}],
    out: [{"k":"E","l":"Energy","u":"TJ"},{"k":"t","l":"As TNT","u":"kilotons"}],
    calc: ({ m }) => { const E = m/1000*cLight**2/1e12; const t = m/1000*cLight**2/4.184e12; return [E, t]; },
  },
  "relativistic-kinetic-energy-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Mass at rest","t":"num","u":"kg","d":"1"},{"k":"v","l":"Speed (share of light speed)","t":"num","u":"%","d":"90"}],
    out: [{"k":"E","l":"Kinetic energy","u":"J"},{"k":"c","l":"Everyday formula gives","u":"J"}],
    calc: ({ m, v }) => { const E = m*cLight**2*(1/sqrt(1-(v/100)**2)-1); const c = m*(v/100*cLight)**2/2; return [E, c]; },
  },
  "redshift-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Wavelength seen","t":"num","u":"nm","d":"700"},{"k":"b","l":"Wavelength sent","t":"num","u":"nm","d":"656.28"}],
    out: [{"k":"z","l":"Redshift","u":""},{"k":"v","l":"Speed away (share of light speed)","u":"%"}],
    calc: ({ a, b }) => { const z = (a-b)/b; const v = ((a/b)**2-1)/((a/b)**2+1)*100; return [z, v]; },
  },
  "hubbles-law-calculator": {
    solve: ["v","H"],
    in: [{"k":"v","l":"Speed away","t":"num","u":"km/s","d":"7000"},{"k":"H","l":"Hubble constant","t":"num","u":"km/s/Mpc","d":"70"}],
    out: [{"k":"d","l":"Distance","u":"Mpc"},{"k":"l","l":"In light years","u":"million ly"}],
    calc: ({ v, H }) => { const d = v/H; const l = v/H*3.26156; return [d, l]; },
  },
  "universe-expansion-calculator": {
    solve: ["H","m"],
    in: [{"k":"H","l":"Hubble constant","t":"num","u":"km/s/Mpc","d":"67.7"},{"k":"m","l":"Matter share","t":"num","u":"","d":"0.31"}],
    out: [{"k":"t","l":"Age of the universe","u":"billion years"},{"k":"h","l":"Hubble time","u":"billion years"}],
    calc: ({ H, m }) => { const L = 1-m; const t = 977.79/H*2/(3*sqrt(L))*asinh(sqrt(L/m)); const h = 977.79/H; return [t, h]; },
  },
  "luminosity-calculator": {
    solve: ["R","T"],
    in: [{"k":"R","l":"Radius (Sun = 1)","t":"num","u":"","d":"1.711"},{"k":"T","l":"Surface temperature","t":"num","u":"K","d":"9940"}],
    out: [{"k":"L","l":"Luminosity (Sun = 1)","u":""},{"k":"M","l":"Absolute magnitude","u":""}],
    calc: ({ R, T }) => { const L = R**2*(T/5772)**4; const M = 4.74-2.5*log10(R**2*(T/5772)**4); return [L, M]; },
  },
  "star-distance-from-parallax": {
    solve: ["p"],
    in: [{"k":"p","l":"Parallax","t":"num","u":"arcsec","d":"0.768"}],
    out: [{"k":"d","l":"Distance","u":"pc"}],
    calc: ({ p }) => { const d = 1/p; return [d]; },
  },
  "light-year-calculator": {
    solve: ["t"],
    in: [{"k":"t","l":"Time travelling","t":"num","u":"years","d":"1"}],
    out: [{"k":"d","l":"Distance","u":"trillion km"},{"k":"m","l":"In miles","u":"trillion mi"}],
    calc: ({ t }) => { const d = t*9.4607304725808; const m = t*9.4607304725808/1.609344; return [d, m]; },
  },
  "drake-equation-calculator": {
    solve: ["R","p","n","l","i","c","L"],
    in: [{"k":"R","l":"New stars each year","t":"num","u":"","d":"1.5"},{"k":"p","l":"Share with planets","t":"num","u":"","d":"1"},{"k":"n","l":"Livable planets for each","t":"num","u":"","d":"0.4"},{"k":"l","l":"Share where life starts","t":"num","u":"","d":"0.5"},{"k":"i","l":"Share with intelligent life","t":"num","u":"","d":"0.1"},{"k":"c","l":"Share sending signals","t":"num","u":"","d":"0.1"},{"k":"L","l":"Years they send signals","t":"num","u":"","d":"10000"}],
    out: [{"k":"N","l":"Civilisations","u":""}],
    note: "Most of these numbers are guesses, so treat the answer as a thought experiment.",
    calc: ({ R, p, n, l, i, c, L }) => { const N = R*p*n*l*i*c*L; return [N]; },
  },
  "olbers-paradox-calculator": {
    solve: ["n","L","r"],
    in: [{"k":"n","l":"Stars per cubic light year","t":"num","u":"","d":"1e-9"},{"k":"L","l":"Average brightness (Sun = 1)","t":"num","u":"","d":"1"},{"k":"r","l":"Distance you can see","t":"num","u":"billion ly","d":"13.8"}],
    out: [{"k":"B","l":"Light reaching us","u":"W/m²"},{"k":"s","l":"Share of full sunlight","u":"%"}],
    calc: ({ n, L, r }) => { const B = n*L*3.828e26/(9.4607304725808e15)**3*r*1e9*9.4607304725808e15; const s = n*L*3.828e26/(9.4607304725808e15)**3*r*1e9*9.4607304725808e15/1361*100; return [B, s]; },
  },
  "space-travel-calculator": {
    solve: ["d","a"],
    in: [{"k":"d","l":"Distance","t":"num","u":"ly","d":"4.25"},{"k":"a","l":"Acceleration (Earth gravity = 1)","t":"num","u":"","d":"1"},{"k":"s","l":"At the end","t":"pick","o":[["Stop there",2],["Fly past",1]]}],
    out: [{"k":"t","l":"Time on the ship","u":"years"},{"k":"T","l":"Time on Earth","u":"years"},{"k":"v","l":"Highest speed (share of light speed)","u":"%"}],
    calc: ({ d, a, s }) => { const A = a*g0; const D = d*9.4607304725808e15/s; const p = cLight/A*acosh(A*D/cLight**2+1)*s; const e = sqrt((D/cLight)**2+2*D/A)*s; const t = p/31557600; const T = e/31557600; const v = A*e/s/sqrt(cLight**2+(A*e/s)**2)*100; return [t, T, v]; },
  },
  "exoplanet-calculator": {
    solve: ["f","R"],
    in: [{"k":"f","l":"Dip in starlight","t":"num","u":"%","d":"1"},{"k":"R","l":"Star radius (Sun = 1)","t":"num","u":"","d":"1"},{"k":"P","l":"Orbital period","t":"num","u":"days","d":"10"},{"k":"M","l":"Star mass (Sun = 1)","t":"num","u":"","d":"1"},{"k":"T","l":"Star temperature","t":"num","u":"K","d":"5772"}],
    out: [{"k":"r","l":"Planet radius (Earth = 1)","u":""},{"k":"a","l":"Distance from the star","u":"AU"},{"k":"t","l":"Temperature with no air","u":"K"}],
    calc: ({ f, R, P, M, T }) => { const r = sqrt(f/100)*R*109.2; const a = cbrt(M*(P/365.256)**2); const t = T*sqrt(R*0.00465047/(2*cbrt(M*(P/365.256)**2))); return [r, a, t]; },
  },
  "exoplanet-travel-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Distance","t":"num","u":"ly","d":"40.7"},{"k":"v","l":"Speed","t":"pick","o":[["Voyager 1 (17 km/s)",17],["Parker Solar Probe (192 km/s)",192],["1% of light speed",2997.92458],["10% of light speed",29979.2458]]}],
    out: [{"k":"t","l":"Travel time","u":"years"}],
    calc: ({ d, v }) => { const t = d*299792.458/v; return [t]; },
  },
  "warp-speed-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Warp factor","t":"num","u":"","d":"5"},{"k":"s","l":"Scale","t":"pick","o":[["Original series",3],["Next Generation (up to warp 9)",3.33333333]]},{"k":"d","l":"Distance","opt":1,"t":"num","u":"ly","d":"4.25"}],
    out: [{"k":"v","l":"Speed (× light speed)","u":""},{"k":"t","l":"Travel time","u":"days"}],
    calc: ({ w, s, d }) => { const v = w**s; const t = d/w**s*365.25; return [v, t]; },
  },
  "earth-curvature-calculator": {
    solve: ["d","h"],
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"30"},{"k":"h","l":"Your eye height","t":"num","u":"m","d":"2"}],
    out: [{"k":"H","l":"Hidden height","u":"m"},{"k":"z","l":"Distance to your horizon","u":"km"}],
    note: "Light bends a little in air, so you can usually see slightly further than this.",
    calc: ({ d, h }) => { const a = sqrt(2*6371000*h+h**2)/1000; const H = d<=a ? 0 : (sqrt((d-a)**2+6371**2)-6371)*1000; const z = a; return [H, z]; },
  },
  "distance-to-the-horizon-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Eye height","t":"num","u":"m","d":"1.7"}],
    out: [{"k":"d","l":"Distance to the horizon","u":"km"}],
    calc: ({ h }) => { const d = sqrt(2*6371000*h+h**2)/1000; return [d]; },
  },
  "radar-horizon-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Antenna height","t":"num","u":"m","d":"30"},{"k":"t","l":"Target height","opt":1,"t":"num","u":"m","d":"0"}],
    out: [{"k":"d","l":"Radar horizon","u":"km"}],
    calc: ({ h, t }) => { const d = 4.12*(sqrt(h)+sqrt(t)); return [d]; },
  },
  "sunrise-and-sunset-calculator": {
    in: [{"k":"a","l":"Latitude (south is negative)","t":"num","u":"°","d":"51.5"},{"k":"b","l":"Longitude (west is negative)","t":"num","u":"°","d":"-0.13"},{"k":"d","l":"Date","t":"date","d":"2026-06-21"},{"k":"z","l":"Hours ahead of UTC","t":"num","u":"","d":"1"}],
    out: [{"k":"r","l":"Sunrise","u":""},{"k":"t","l":"Sunset","u":""},{"k":"l","l":"Day length","u":""},{"k":"m","l":"Solar noon","u":""}],
    calc: ({ a, b, d, z }) => { const N = day(d)-day(`${d.slice(0,4)}-01-01`)+1; const g = 2*PI/365*(N-1); const q = 229.18*(0.000075+0.001868*cos(g)-0.032077*sin(g)-0.014615*cos(2*g)-0.040849*sin(2*g)); const s = 0.006918-0.399912*cos(g)+0.070257*sin(g)-0.006758*cos(2*g)+0.000907*sin(2*g)-0.002697*cos(3*g)+0.00148*sin(3*g); const c = cosd(90.833)/(cosd(a)*cos(s))-tand(a)*tan(s); const h = c<-1 ? 180 : c>1 ? 0 : deg(acos(c)); const n = 720-4*b-q+z*60; const r = c<-1 ? "The sun does not set" : c>1 ? "The sun does not rise" : clock(n-4*h); const t = c<-1 ? "The sun does not set" : c>1 ? "The sun does not rise" : clock(n+4*h); const l = hm(8*h); const m = clock(n); return [r, t, l, m]; },
  },
  "sun-angle-calculator": {
    in: [{"k":"a","l":"Latitude (south is negative)","t":"num","u":"°","d":"40"},{"k":"d","l":"Date","t":"date","d":"2026-06-21"},{"k":"t","l":"Solar time (12 is noon)","t":"num","u":"h","d":"12"}],
    out: [{"k":"H","l":"Sun height","u":"°"},{"k":"A","l":"Direction from north","u":"°"},{"k":"L","l":"Shadow of a 1 m stick","u":"m"}],
    calc: ({ a, d, t }) => { const N = day(d)-day(`${d.slice(0,4)}-01-01`)+1; const s = 23.45*sind(360/365*(284+N)); const h = (t-12)*15; const e = asin(sind(a)*sind(s)+cosd(a)*cosd(s)*cosd(h)); const H = deg(e); const A = mod(deg(atan2(-cosd(s)*sind(h),cosd(a)*sind(s)-sind(a)*cosd(s)*cosd(h))),360); const L = e>0 ? 1/tan(e) : "The sun is down"; return [H, A, L]; },
  },
  "magnetic-declination-calculator": {
    solve: ["b"],
    in: [{"k":"b","l":"Compass bearing","t":"num","u":"°","d":"90"},{"k":"d","l":"Declination (east is positive)","t":"num","u":"°","d":"-5"}],
    out: [{"k":"t","l":"True bearing","u":"°"}],
    calc: ({ b, d }) => { const t = mod(b+d,360); return [t]; },
  },
  "radiation-pressure-calculator": {
    solve: ["L","r"],
    in: [{"k":"L","l":"Star brightness (Sun = 1)","t":"num","u":"","d":"1"},{"k":"r","l":"Distance","t":"num","u":"AU","d":"1"},{"k":"s","l":"Surface","t":"pick","o":[["Mirror",2],["Black",1]]},{"k":"A","l":"Sail area","opt":1,"t":"num","u":"m²","d":"100"}],
    out: [{"k":"P","l":"Pressure","u":"µPa"},{"k":"F","l":"Force on the sail","u":"mN"}],
    calc: ({ L, r, s, A }) => { const P = s*L*3.828e26/(4*PI*(r*1.495978707e11)**2*cLight)*1e6; const F = s*L*3.828e26/(4*PI*(r*1.495978707e11)**2*cLight)*A*1000; return [P, F]; },
  },
  "alfv-n-velocity-calculator": {
    solve: ["B","n","m"],
    in: [{"k":"B","l":"Magnetic field","t":"num","u":"T","d":"1e-8"},{"k":"n","l":"Ions per cubic metre","t":"num","u":"","d":"5e6"},{"k":"m","l":"Ion mass (hydrogen = 1)","t":"num","u":"","d":"1"}],
    out: [{"k":"v","l":"Alfvén velocity","u":"km/s"}],
    calc: ({ B, n, m }) => { const v = B/sqrt(mu0*n*m*mp)/1000; return [v]; },
  },
  "debye-length-calculator": {
    solve: ["n","T"],
    in: [{"k":"n","l":"Electrons per cubic metre","t":"num","u":"","d":"1e19"},{"k":"T","l":"Electron temperature","t":"num","u":"eV","d":"1000"}],
    out: [{"k":"d","l":"Debye length","u":"µm"}],
    calc: ({ n, T }) => { const d = sqrt(eps0*T*qe/(n*qe**2))*1e6; return [d]; },
  },
  "photon-energy-calculator": {
    solve: ["L"],
    in: [{"k":"L","l":"Wavelength","t":"num","u":"nm","d":"550"}],
    out: [{"k":"E","l":"Energy","u":"eV"},{"k":"J","l":"In joules","u":"J"},{"k":"f","l":"Frequency","u":"THz"}],
    calc: ({ L }) => { const E = hPlanck*cLight/(L*1e-9)/qe; const J = hPlanck*cLight/(L*1e-9); const f = cLight/(L*1e-9)/1e12; return [E, J, f]; },
  },
  "energy-to-wavelength-calculator": {
    solve: ["E"],
    in: [{"k":"E","l":"Photon energy","t":"num","u":"eV","d":"2.5"}],
    out: [{"k":"L","l":"Wavelength","u":"nm"}],
    calc: ({ E }) => { const L = hPlanck*cLight/(E*qe)*1e9; return [L]; },
  },
  "photoelectric-effect-calculator": {
    solve: ["L","W"],
    in: [{"k":"L","l":"Light wavelength","t":"num","u":"nm","d":"400"},{"k":"W","l":"Work function","t":"num","u":"eV","d":"2.28"}],
    out: [{"k":"K","l":"Electron energy","u":"eV"},{"k":"v","l":"Electron speed","u":"km/s"},{"k":"t","l":"Longest wavelength that works","u":"nm"}],
    calc: ({ L, W }) => { const K = max(0,hPlanck*cLight/(L*1e-9)/qe-W); const v = sqrt(2*max(0,hPlanck*cLight/(L*1e-9)/qe-W)*qe/me)/1000; const t = hPlanck*cLight/(W*qe)*1e9; return [K, v, t]; },
  },
  "de-broglie-wavelength-calculator": {
    solve: ["m","v"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"9.1093837e-31"},{"k":"v","l":"Speed","t":"num","u":"m/s","d":"1000000"}],
    out: [{"k":"L","l":"Wavelength","u":"nm"},{"k":"p","l":"Momentum","u":"kg·m/s"}],
    calc: ({ m, v }) => { const L = hPlanck/(m*v)*1e9; const p = m*v; return [L, p]; },
  },
  "compton-scattering-calculator": {
    solve: ["a"],
    in: [{"k":"L","l":"Wavelength before","t":"num","u":"pm","d":"71"},{"k":"a","l":"Scattering angle","t":"num","u":"°","d":"90"}],
    out: [{"k":"D","l":"Change in wavelength","u":"pm"},{"k":"l","l":"Wavelength after","u":"pm"}],
    calc: ({ L, a }) => { const D = 2.42631023867*(1-cosd(a)); const l = L+2.42631023867*(1-cosd(a)); return [D, l]; },
  },
  "compton-wavelength-calculator": {
    solve: ["m"],
    in: [{"k":"m","l":"Mass","t":"num","u":"kg","d":"9.1093837e-31"}],
    out: [{"k":"L","l":"Compton wavelength","u":"pm"}],
    calc: ({ m }) => { const L = hPlanck/(m*cLight)*1e12; return [L]; },
  },
  "heisenberg-uncertainty-calculator": {
    solve: ["x","m"],
    in: [{"k":"x","l":"Uncertainty in position","t":"num","u":"nm","d":"0.1"},{"k":"m","l":"Mass","t":"num","u":"kg","d":"9.1093837e-31"}],
    out: [{"k":"v","l":"Least uncertainty in speed","u":"km/s"},{"k":"p","l":"Least uncertainty in momentum","u":"kg·m/s"}],
    calc: ({ x, m }) => { const v = 1.054571817e-34/(2*m*x*1e-9)/1000; const p = 1.054571817e-34/(2*x*1e-9); return [v, p]; },
  },
  "bohr-model-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Higher level","t":"num","u":"","d":"3"},{"k":"b","l":"Lower level","t":"num","u":"","d":"2"}],
    out: [{"k":"E","l":"Photon energy","u":"eV"},{"k":"L","l":"Wavelength","u":"nm"}],
    calc: ({ a, b }) => { const E = 13.605693123*(1/b**2-1/a**2); const L = hPlanck*cLight/(13.605693123*(1/b**2-1/a**2)*qe)*1e9; return [E, L]; },
  },
  "rydberg-equation-calculator": {
    solve: ["Z","a","b"],
    in: [{"k":"Z","l":"Atomic number","t":"num","u":"","d":"1"},{"k":"a","l":"Lower level","t":"num","u":"","d":"2"},{"k":"b","l":"Higher level","t":"num","u":"","d":"3"}],
    out: [{"k":"L","l":"Wavelength","u":"nm"},{"k":"E","l":"Energy","u":"eV"}],
    calc: ({ Z, a, b }) => { const L = 1/(10973731.568*Z**2*(1/a**2-1/b**2))*1e9; const E = 13.605693123*Z**2*(1/a**2-1/b**2); return [L, E]; },
  },
  "hydrogen-like-atom-calculator": {
    solve: ["Z","n"],
    in: [{"k":"Z","l":"Atomic number","t":"num","u":"","d":"1"},{"k":"n","l":"Level","t":"num","u":"","d":"1"}],
    out: [{"k":"E","l":"Energy","u":"eV"},{"k":"r","l":"Average radius","u":"pm"}],
    calc: ({ Z, n }) => { const E = -13.605693123*Z**2/n**2; const r = 52.917721*n**2/Z; return [E, r]; },
  },
  "quantum-numbers-calculator": {
    in: [{"k":"n","l":"Principal quantum number","t":"num","u":"","d":"3"}],
    out: [{"k":"e","l":"Electrons it can hold","u":""},{"k":"o","l":"Orbitals","u":""},{"k":"t","l":"Subshells","u":""}],
    calc: ({ n }) => { const e = 2*int(n)**2; const o = n**2; const t = Array.from({length:min(n,7)},(_,l)=>`${n}${"spdfghi"[l]} (l = ${l}, m = ${l ? `−${l} to ${l}` : 0})`).join("\n"); return [e, o, t]; },
  },
  "electron-speed-calculator": {
    solve: ["V"],
    in: [{"k":"V","l":"Voltage","t":"num","u":"V","d":"1000"}],
    out: [{"k":"v","l":"Speed","u":"km/s"},{"k":"s","l":"Share of light speed","u":"%"}],
    calc: ({ V }) => { const v = cLight*sqrt(1-1/(1+V*qe/(me*cLight**2))**2)/1000; const s = 100*sqrt(1-1/(1+V*qe/(me*cLight**2))**2); return [v, s]; },
  },
  "quantum-dot-calculator": {
    solve: ["r","g","e","h","k"],
    in: [{"k":"r","l":"Dot radius","t":"num","u":"nm","d":"2.5"},{"k":"g","l":"Band gap of the bulk material","t":"num","u":"eV","d":"1.74"},{"k":"e","l":"Electron mass share","t":"num","u":"","d":"0.13"},{"k":"h","l":"Hole mass share","t":"num","u":"","d":"0.45"},{"k":"k","l":"Relative permittivity","t":"num","u":"","d":"10.6"}],
    out: [{"k":"E","l":"Energy","u":"eV"},{"k":"L","l":"Glow wavelength","u":"nm"}],
    calc: ({ r, g, e, h, k }) => { const E = g+hPlanck**2/(8*(r*1e-9)**2)*(1/e+1/h)/me/qe-1.786*qe/(4*PI*eps0*k*r*1e-9); const L = 1239.84198/(g+hPlanck**2/(8*(r*1e-9)**2)*(1/e+1/h)/me/qe-1.786*qe/(4*PI*eps0*k*r*1e-9)); return [E, L]; },
  },
  "tnt-equivalent-calculator": {
    solve: ["E"],
    in: [{"k":"E","l":"Energy","t":"num","u":"MJ","d":"100"}],
    out: [{"k":"t","l":"As TNT","u":"kg"}],
    calc: ({ E }) => { const t = E/4.184; return [t]; },
  },
  "blast-radius-calculator": {
    solve: ["m"],
    in: [{"k":"m","l":"Explosive mass, TNT equivalent","t":"num","u":"kg","d":"100"}],
    out: [{"k":"d","l":"Distance for 1 psi overpressure","u":"m"}],
    note: "A general safety distance for planning, close to the K45 rule. Follow the official distances that apply to you.",
    calc: ({ m }) => { const d = 17.85*cbrt(m); return [d]; },
  },
};
like(ALL, "alien-civilization-calculator", "drake-equation-calculator", {"set":{"L":"5000","i":"0.2"},"solve":["R","p","n","l","i","c","L"]});
like(ALL, "barn-pole-paradox-calculator", "length-contraction-calculator", {"set":{"L":"20","v":"80"},"solve":["L","v"]});
like(ALL, "bug-rivet-paradox-calculator", "length-contraction-calculator", {"set":{"L":"0.01","v":"95"},"solve":["L","v"]});
like(ALL, "schwarzschild-radius-calculator", "black-hole-size-calculator", {"set":{"M":"1"},"solve":["M"]});
like(ALL, "sunrise-calculator", "sunrise-and-sunset-calculator", {"set":{"a":"28.61","b":"77.21","z":"5.5","d":"2026-12-22"}});
like(ALL, "sunrise-sunset-calculator", "sunrise-and-sunset-calculator", {"set":{"a":"40.71","b":"-74.01","z":"-5","d":"2026-12-22"},"order":[2,0,1,3]});
like(ALL, "sunset-calculator", "sunrise-and-sunset-calculator", {"set":{"a":"34.05","b":"-118.24","z":"-8","d":"2026-12-22"},"order":[1,0,2,3]});
like(ALL, "ideal-rocket-equation-calculator", "delta-v-calculator", {"set":{"v":"4400","a":"50000","b":"12000"},"solve":["v","a","b"]});
like(ALL, "flat-vs-round-earth-calculator", "earth-curvature-calculator", {"set":{"d":"50","h":"1.7"},"solve":["d","h"]});
like(ALL, "earth-orbit-calculator", "orbital-velocity-calculator", {"set":{"h":"550"},"order":[1,0],"solve":["h","M","R"]});
like(ALL, "wavelength-to-energy-calculator", "photon-energy-calculator", {"set":{"L":"400"},"solve":["L"]});
like(ALL, "ufo-travel-calculator", "space-travel-calculator", {"set":{"d":"39","a":"2"},"solve":["d","a"]});
export default ALL;
