// Made from calculators/construction.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { clamp, cosd, deg, num, round } from "../lib.js";
const { PI, abs, acos, atan, ceil, cos, floor, hypot, max, min, sqrt } = Math;
const ALL = {
  "concrete-slab-calculator": {
    solve: ["l","w","t"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"6"},{"k":"w","l":"Width","t":"num","u":"m","d":"4"},{"k":"t","l":"Thickness","t":"num","u":"cm","d":"10"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"},{"k":"b","l":"Bag size","t":"pick","o":[["25 kg","25 kg"],["20 kg","20 kg"],["40 kg","40 kg"],["80 lb","80 lb"]]},{"k":"p","l":"Price of concrete per m³","opt":1,"t":"num","u":"$","d":"120"}],
    out: [{"k":"V_","l":"Concrete needed","u":"m³"},{"k":"n","l":"Bags of ready mix","u":""},{"k":"W","l":"Weight when wet","u":"t"},{"k":"C","l":"Cost of ready-mixed concrete","u":"$"}],
    calc: ({ l, w, t, e, b, p }) => { const V = l*w*t/100*(1+e/100); const V_ = V; const n = ceil(V*2200/({"25 kg":25,"20 kg":20,"40 kg":40,"80 lb":36.287}[b])); const W = V*2.4; const C = V*p; return [V_, n, W, C]; },
  },
  "concrete-driveway-cost-calculator": {
    solve: ["l","w","t","p","a"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"10"},{"k":"w","l":"Width","t":"num","u":"m","d":"3"},{"k":"t","l":"Thickness","t":"num","u":"cm","d":"12"},{"k":"p","l":"Price of concrete per m³","t":"num","u":"$","d":"120"},{"k":"a","l":"Labour per m²","t":"num","u":"$","d":"40"},{"k":"o","l":"Other costs","opt":1,"t":"num","u":"$","d":"300"}],
    out: [{"k":"C","l":"Total cost","u":"$"},{"k":"V","l":"Concrete","u":"m³"},{"k":"s","l":"Cost for each m²","u":"$"}],
    calc: ({ l, w, t, p, a, o }) => { const C = l*w*t/100*p+l*w*a+o; const V = l*w*t/100; const s = (l*w*t/100*p+l*w*a+o)/(l*w); return [C, V, s]; },
  },
  "concrete-block-calculator": {
    solve: ["l","h"],
    in: [{"k":"l","l":"Wall length","t":"num","u":"m","d":"10"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"m²","d":"2"},{"k":"s","l":"Block size","t":"pick","o":[["390 × 190 mm (standard)",12.5],["440 × 215 mm (UK)",9.88]]},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"}],
    out: [{"k":"n","l":"Blocks","u":""},{"k":"m","l":"Mortar, about","u":"m³"},{"k":"A","l":"Wall area","u":"m²"}],
    calc: ({ l, h, o, s, e }) => { const n = ceil((l*h-o)*s*(1+e/100)); const m = (l*h-o)*0.012; const A = l*h-o; return [n, m, A]; },
  },
  "concrete-block-fill-calculator": {
    solve: ["n","v"],
    in: [{"k":"n","l":"Number of blocks","t":"num","u":"","d":"200"},{"k":"v","l":"Hole space in each block","t":"num","u":"L","d":"7.5"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"}],
    out: [{"k":"V","l":"Grout needed","u":"m³"}],
    calc: ({ n, v, e }) => { const V = n*v*(1+e/100)/1000; return [V]; },
  },
  "concrete-column-calculator": {
    solve: ["d","h","n"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Round","Round"],["Square","Square"]]},{"k":"d","l":"Width or diameter","t":"num","u":"cm","d":"30"},{"k":"h","l":"Height","t":"num","u":"m","d":"3"},{"k":"n","l":"Number of columns","t":"num","u":"","d":"4"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"}],
    out: [{"k":"V","l":"Concrete needed","u":"m³"},{"k":"b","l":"Bags of 25 kg mix","u":""}],
    calc: ({ s, d, h, n, e }) => { const V = (s==="Round" ? PI/4 : 1)*(d/100)**2*h*n*(1+e/100); const b = ceil((s==="Round" ? PI/4 : 1)*(d/100)**2*h*n*(1+e/100)*88); return [V, b]; },
  },
  "concrete-tube-calculator": {
    solve: ["D","d","h","n"],
    in: [{"k":"D","l":"Outside diameter","t":"num","u":"cm","d":"100"},{"k":"d","l":"Inside diameter","t":"num","u":"cm","d":"80"},{"k":"h","l":"Length","t":"num","u":"m","d":"1"},{"k":"n","l":"Number","t":"num","u":"","d":"1"}],
    out: [{"k":"V","l":"Concrete needed","u":"m³"},{"k":"W","l":"Weight","u":"kg"}],
    calc: ({ D, d, h, n }) => { const V = PI/4*((D/100)**2-(d/100)**2)*h*n; const W = PI/4*((D/100)**2-(d/100)**2)*h*n*2400; return [V, W]; },
  },
  "concrete-stairs-calculator": {
    solve: ["n","r","g","w","t"],
    in: [{"k":"n","l":"Steps","t":"num","u":"","d":"5"},{"k":"r","l":"Rise of each step","t":"num","u":"cm","d":"17"},{"k":"g","l":"Depth of each step","t":"num","u":"cm","d":"28"},{"k":"w","l":"Width","t":"num","u":"m","d":"1.2"},{"k":"t","l":"Slab thickness under the steps","t":"num","u":"cm","d":"12"}],
    out: [{"k":"V","l":"Concrete needed","u":"m³"}],
    calc: ({ n, r, g, w, t }) => { const s = n*r*g/2/1e4; const q = hypot(n*r,n*g)*t/1e4; const V = (s+q)*w; return [V]; },
  },
  "concrete-weight-calculator": {
    solve: ["V"],
    in: [{"k":"V","l":"Volume","t":"num","u":"m³","d":"1"},{"k":"d","l":"Type","t":"pick","o":[["Normal",2400],["With steel bars",2500],["Light",1750],["Aerated",600]]}],
    out: [{"k":"W","l":"Weight","u":"kg"}],
    calc: ({ V, d }) => { const W = V*d; return [W]; },
  },
  "post-hole-concrete-calculator": {
    solve: ["n","D","h","p"],
    in: [{"k":"n","l":"Posts","t":"num","u":"","d":"10"},{"k":"D","l":"Hole diameter","t":"num","u":"cm","d":"30"},{"k":"h","l":"Hole depth","t":"num","u":"cm","d":"60"},{"k":"p","l":"Post width","t":"num","u":"cm","d":"10"},{"k":"s","l":"Post","t":"pick","o":[["Square","Square"],["Round","Round"]]}],
    out: [{"k":"V_","l":"Concrete needed","u":"m³"},{"k":"b","l":"Bags of 25 kg mix","u":""}],
    calc: ({ n, D, h, p, s }) => { const V = n*(PI/4*D**2-(s==="Square" ? p**2 : PI/4*p**2))*h/1e6; const V_ = V; const b = ceil(V*88); return [V_, b]; },
  },
  "rebar-calculator": {
    solve: ["l","w","s","c"],
    in: [{"k":"l","l":"Slab length","t":"num","u":"m","d":"6"},{"k":"w","l":"Slab width","t":"num","u":"m","d":"4"},{"k":"s","l":"Space between bars","t":"num","u":"cm","d":"30"},{"k":"c","l":"Gap to the edge","t":"num","u":"cm","d":"7.5"},{"k":"d","l":"Bar size","t":"pick","o":[["10 mm","10 mm"],["8 mm","8 mm"],["12 mm","12 mm"],["16 mm","16 mm"]]},{"k":"b","l":"Length of each bar bought","opt":1,"t":"num","u":"m","d":"6"}],
    out: [{"k":"L","l":"Total bar length","u":"m"},{"k":"n","l":"Bars across and along","u":""},{"k":"B","l":"Bars to buy","u":""},{"k":"W","l":"Weight","u":"kg"}],
    calc: ({ l, w, s, c, d, b }) => { const a = floor((l*100-2*c)/s+1e-9)+1; const q = floor((w*100-2*c)/s+1e-9)+1; const T = a*(w-2*c/100)+q*(l-2*c/100); const L = T; const n = `${a} and ${q}`; const B = ceil(T/b); const W = T*parseFloat(d)**2/162.2; return [L, n, B, W]; },
  },
  "mortar-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Wall area","t":"num","u":"m²","d":"20"},{"k":"t","l":"Wall","t":"pick","o":[["Half-brick (10 cm)",0.03],["Full brick (20 cm)",0.06],["Concrete block",0.012]]},{"k":"r","l":"Mix (parts of sand to 1 of cement)","t":"num","u":"","d":"4"}],
    out: [{"k":"V_","l":"Mortar needed","u":"m³"},{"k":"c","l":"Cement","u":"kg"},{"k":"s","l":"Sand","u":"kg"}],
    calc: ({ A, t, r }) => { const V = A*t; const V_ = V; const c = V*1.33/(1+r)*1440; const s = V*1.33*r/(1+r)*1600; return [V_, c, s]; },
  },
  "grout-calculator": {
    solve: ["A","l","w","t","g"],
    in: [{"k":"A","l":"Area","t":"num","u":"m²","d":"10"},{"k":"l","l":"Tile length","t":"num","u":"mm","d":"300"},{"k":"w","l":"Tile width","t":"num","u":"mm","d":"300"},{"k":"t","l":"Tile thickness","t":"num","u":"mm","d":"8"},{"k":"g","l":"Gap","t":"num","u":"mm","d":"3"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"W","l":"Grout needed","u":"kg"}],
    calc: ({ A, l, w, t, g, e }) => { const W = A*(l+w)/(l*w)*t*g*1.6*(1+e/100); return [W]; },
  },
  "thinset-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Area","t":"num","u":"m²","d":"10"},{"k":"t","l":"Notch of the trowel","t":"pick","o":[["6 mm",2.7],["8 mm",3.6],["10 mm",4.5],["12 mm",5.4]]},{"k":"b","l":"Bag size","t":"num","u":"kg","d":"20"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"W","l":"Adhesive needed","u":"kg"},{"k":"n","l":"Bags","u":""}],
    calc: ({ A, t, b, e }) => { const W = A*t*(1+e/100); const n = ceil(A*t*(1+e/100)/b); return [W, n]; },
  },
  "brick-calculator": {
    solve: ["l","h","a","b","g"],
    in: [{"k":"l","l":"Wall length","t":"num","u":"m","d":"5"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"m²","d":"0"},{"k":"a","l":"Brick length","t":"num","u":"mm","d":"215"},{"k":"b","l":"Brick height","t":"num","u":"mm","d":"65"},{"k":"g","l":"Mortar gap","t":"num","u":"mm","d":"10"},{"k":"k","l":"Wall","t":"pick","o":[["One layer",1],["Two layers",2]]},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"}],
    out: [{"k":"n","l":"Bricks","u":""},{"k":"A","l":"Wall area","u":"m²"}],
    calc: ({ l, h, o, a, b, g, k, e }) => { const n = ceil((l*h-o)/((a+g)*(b+g)/1e6)*k*(1+e/100)); const A = l*h-o; return [n, A]; },
  },
  "retaining-wall-calculator": {
    solve: ["l","h","a","b"],
    in: [{"k":"l","l":"Wall length","t":"num","u":"m","d":"6"},{"k":"h","l":"Wall height","t":"num","u":"cm","d":"90"},{"k":"a","l":"Block length","t":"num","u":"cm","d":"40"},{"k":"b","l":"Block height","t":"num","u":"cm","d":"15"},{"k":"c","l":"Cap length","opt":1,"t":"num","u":"cm","d":"40"},{"k":"g","l":"Gravel depth behind","opt":1,"t":"num","u":"cm","d":"30"}],
    out: [{"k":"n","l":"Blocks","u":""},{"k":"k","l":"Cap blocks","u":""},{"k":"G","l":"Gravel behind","u":"m³"},{"k":"w","l":"Rows","u":""}],
    calc: ({ l, h, a, b, c, g }) => { const r = ceil(h/b); const n = r*ceil(l*100/a); const k = ceil(l*100/c); const G = l*h/100*g/100; const w = r; return [n, k, G, w]; },
  },
  "gravel-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"10"},{"k":"w","l":"Width","t":"num","u":"m","d":"3"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"5"},{"k":"r","l":"Material","t":"pick","o":[["Gravel",1680],["Pea gravel",1500],["Crushed stone",1600],["River rock",1520]]},{"k":"p","l":"Price per tonne","opt":1,"t":"num","u":"$","d":"45"}],
    out: [{"k":"W","l":"Weight","u":"t"},{"k":"V","l":"Volume","u":"m³"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, w, d, r, p }) => { const W = l*w*d/100*r/1000; const V = l*w*d/100; const C = l*w*d/100*r/1000*p; return [W, V, C]; },
  },
  "gravel-driveway-calculator": {
    solve: ["l","w","a","b","c"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"20"},{"k":"w","l":"Width","t":"num","u":"m","d":"3"},{"k":"a","l":"Base layer","t":"num","u":"cm","d":"10"},{"k":"b","l":"Middle layer","t":"num","u":"cm","d":"8"},{"k":"c","l":"Top layer","t":"num","u":"cm","d":"5"}],
    out: [{"k":"T","l":"Total stone","u":"t"},{"k":"x","l":"Base stone","u":"t"},{"k":"y","l":"Middle stone","u":"t"},{"k":"z","l":"Top gravel","u":"t"}],
    calc: ({ l, w, a, b, c }) => { const T = l*w*(a+b+c)/100*1.6; const x = l*w*a/100*1.6; const y = l*w*b/100*1.6; const z = l*w*c/100*1.6; return [T, x, y, z]; },
  },
  "sand-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"5"},{"k":"w","l":"Width","t":"num","u":"m","d":"4"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"3"},{"k":"r","l":"Sand","t":"pick","o":[["Dry",1600],["Wet",1920],["Packed",1750]]}],
    out: [{"k":"W","l":"Weight","u":"t"},{"k":"V","l":"Volume","u":"m³"},{"k":"b","l":"Bags of 25 kg","u":""}],
    calc: ({ l, w, d, r }) => { const W = l*w*d/100*r/1000; const V = l*w*d/100; const b = ceil(l*w*d/100*r/25); return [W, V, b]; },
  },
  "landscape-rock-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"5"},{"k":"w","l":"Width","t":"num","u":"m","d":"2"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"8"},{"k":"r","l":"Rock","t":"pick","o":[["River rock",1520],["Lava rock",800],["Limestone",1550],["Granite",1650],["Large rip-rap",1700]]}],
    out: [{"k":"W","l":"Weight","u":"t"},{"k":"V","l":"Volume","u":"m³"}],
    calc: ({ l, w, d, r }) => { const W = l*w*d/100*r/1000; const V = l*w*d/100; return [W, V]; },
  },
  "limestone-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"10"},{"k":"w","l":"Width","t":"num","u":"m","d":"3"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"10"}],
    out: [{"k":"W","l":"Weight","u":"t"},{"k":"V","l":"Volume","u":"m³"}],
    calc: ({ l, w, d }) => { const W = l*w*d/100*1.55; const V = l*w*d/100; return [W, V]; },
  },
  "asphalt-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"20"},{"k":"w","l":"Width","t":"num","u":"m","d":"4"},{"k":"d","l":"Thickness","t":"num","u":"cm","d":"5"},{"k":"p","l":"Price per tonne","opt":1,"t":"num","u":"$","d":"100"}],
    out: [{"k":"W","l":"Asphalt needed","u":"t"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, w, d, p }) => { const W = l*w*d/100*2.322; const C = l*w*d/100*2.322*p; return [W, C]; },
  },
  "tonnage-calculator": {
    solve: ["l","w","d","r"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"10"},{"k":"w","l":"Width","t":"num","u":"m","d":"5"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"10"},{"k":"r","l":"Density","t":"num","u":"kg/m³","d":"1600"}],
    out: [{"k":"W","l":"Weight","u":"t"}],
    calc: ({ l, w, d, r }) => { const W = l*w*d/100*r/1000; return [W]; },
  },
  "paver-calculator": {
    solve: ["l","w","a","b"],
    in: [{"k":"l","l":"Patio length","t":"num","u":"m","d":"5"},{"k":"w","l":"Patio width","t":"num","u":"m","d":"4"},{"k":"a","l":"Paver length","t":"num","u":"cm","d":"20"},{"k":"b","l":"Paver width","t":"num","u":"cm","d":"10"},{"k":"g","l":"Gap","opt":1,"t":"num","u":"mm","d":"3"},{"k":"e","l":"Extra for cuts","opt":1,"t":"num","u":"%","d":"5"},{"k":"p","l":"Price of each paver","opt":1,"t":"num","u":"$","d":"1"}],
    out: [{"k":"N","l":"Pavers","u":""},{"k":"S","l":"Sand bed, 3 cm deep","u":"t"},{"k":"C","l":"Cost of pavers","u":"$"}],
    calc: ({ l, w, a, b, g, e, p }) => { const n = ceil(l*w/((a/100+g/1000)*(b/100+g/1000))*(1+e/100)); const N = n; const S = l*w*0.03*1.6; const C = n*p; return [N, S, C]; },
  },
  "french-drain-calculator": {
    solve: ["l","w","d","p"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"10"},{"k":"w","l":"Trench width","t":"num","u":"cm","d":"30"},{"k":"d","l":"Trench depth","t":"num","u":"cm","d":"50"},{"k":"p","l":"Pipe diameter","t":"num","u":"cm","d":"10"},{"k":"s","l":"Fall for each metre","opt":1,"t":"num","u":"cm","d":"1"}],
    out: [{"k":"V","l":"Gravel","u":"m³"},{"k":"W","l":"Gravel weight","u":"t"},{"k":"f","l":"Total fall","u":"cm"}],
    calc: ({ l, w, d, p, s }) => { const V = l*(w*d-PI/4*p**2)/1e4; const W = l*(w*d-PI/4*p**2)/1e4*1.68; const f = l*s; return [V, W, f]; },
  },
  "cubic-yards-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"ft","d":"20"},{"k":"w","l":"Width","t":"num","u":"ft","d":"10"},{"k":"d","l":"Depth","t":"num","u":"in","d":"4"}],
    out: [{"k":"V","l":"Volume","u":"yd³"},{"k":"f","l":"In cubic feet","u":"ft³"}],
    calc: ({ l, w, d }) => { const V = l*w*d/12/27; const f = l*w*d/12; return [V, f]; },
  },
  "square-feet-to-cubic-yards": {
    solve: ["A","d"],
    in: [{"k":"A","l":"Area","t":"num","u":"ft²","d":"200"},{"k":"d","l":"Depth","t":"num","u":"in","d":"3"}],
    out: [{"k":"V","l":"Volume","u":"yd³"}],
    calc: ({ A, d }) => { const V = A*d/324; return [V]; },
  },
  "square-footage-calculator": {
    solve: ["a"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Rectangle","Rectangle"],["Circle","Circle"],["Triangle","Triangle"]]},{"k":"a","l":"Length, diameter or base","t":"num","u":"ft","d":"12"},{"k":"b","l":"Width or height","opt":1,"t":"num","u":"ft","d":"10"},{"k":"n","l":"How many","opt":1,"t":"num","u":"","d":"1"},{"k":"p","l":"Price per square foot","opt":1,"t":"num","u":"$","d":"3"}],
    out: [{"k":"A","l":"Area","u":"ft²"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ s, a, b, n, p }) => { const A = n*(s==="Circle" ? PI/4*a**2 : s==="Triangle" ? a*b/2 : a*b); const C = p*n*(s==="Circle" ? PI/4*a**2 : s==="Triangle" ? a*b/2 : a*b); return [A, C]; },
  },
  "square-metres-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"m","d":"5"},{"k":"b","l":"Width","t":"num","u":"m","d":"4"},{"k":"n","l":"How many","opt":1,"t":"num","u":"","d":"1"},{"k":"p","l":"Price per square metre","opt":1,"t":"num","u":"$","d":"25"}],
    out: [{"k":"A","l":"Area","u":"m²"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ a, b, n, p }) => { const A = a*b*n; const C = a*b*n*p; return [A, C]; },
  },
  "square-yards-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"ft","d":"15"},{"k":"b","l":"Width","t":"num","u":"ft","d":"12"},{"k":"p","l":"Price per square yard","opt":1,"t":"num","u":"$","d":"20"}],
    out: [{"k":"A","l":"Area","u":"yd²"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ a, b, p }) => { const A = a*b/9; const C = a*b/9*p; return [A, C]; },
  },
  "wall-square-footage-calculator": {
    solve: ["p","h"],
    in: [{"k":"p","l":"Total length of the walls","t":"num","u":"ft","d":"48"},{"k":"h","l":"Wall height","t":"num","u":"ft","d":"8"},{"k":"d","l":"Doors (21 ft² each)","opt":1,"t":"num","u":"","d":"1"},{"k":"w","l":"Windows (12 ft² each)","opt":1,"t":"num","u":"","d":"2"}],
    out: [{"k":"A","l":"Wall area","u":"ft²"}],
    calc: ({ p, h, d, w }) => { const A = p*h-d*21-w*12; return [A]; },
  },
  "hole-volume-calculator": {
    solve: ["a","d"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Round","Round"],["Rectangular","Rectangular"]]},{"k":"a","l":"Diameter or length","t":"num","u":"m","d":"1"},{"k":"b","l":"Width","opt":1,"t":"num","u":"m","d":"1"},{"k":"d","l":"Depth","t":"num","u":"m","d":"1"},{"k":"n","l":"Holes","opt":1,"t":"num","u":"","d":"1"},{"k":"k","l":"How much loose soil swells","opt":1,"t":"num","u":"%","d":"25"}],
    out: [{"k":"V","l":"Hole volume","u":"m³"},{"k":"L","l":"Loose soil to move","u":"m³"}],
    calc: ({ s, a, b, d, n, k }) => { const V = n*d*(s==="Round" ? PI/4*a**2 : a*b); const L = n*d*(s==="Round" ? PI/4*a**2 : a*b)*(1+k/100); return [V, L]; },
  },
  "elevation-grade-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Rise","t":"num","u":"m","d":"5"},{"k":"h","l":"Horizontal distance","t":"num","u":"m","d":"100"}],
    out: [{"k":"g","l":"Grade","u":"%"},{"k":"a","l":"Angle","u":"°"},{"k":"q","l":"Ratio","u":""},{"k":"L","l":"Length along the slope","u":"m"}],
    calc: ({ r, h }) => { const g = r/h*100; const a = deg(atan(r/h)); const q = `1 : ${num(h/r,4)}`; const L = hypot(r,h); return [g, a, q, L]; },
  },
  "ramp-slope-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Height to climb","t":"num","u":"cm","d":"40"},{"k":"s","l":"Slope","t":"pick","o":[["1 in 12 (wheelchair)",12],["1 in 20 (gentle)",20],["1 in 8 (short portable)",8]]}],
    out: [{"k":"L","l":"Ramp length","u":"m"},{"k":"f","l":"Floor space needed","u":"m"},{"k":"a","l":"Angle","u":"°"}],
    note: "Local access rules may ask for landings and handrails.",
    calc: ({ h, s }) => { const L = hypot(h,h*s)/100; const f = h*s/100; const a = deg(atan(1/s)); return [L, f, a]; },
  },
  "vertical-curve-calculator": {
    solve: ["a","b","L","e","x"],
    in: [{"k":"a","l":"Slope in","t":"num","u":"%","d":"3"},{"k":"b","l":"Slope out","t":"num","u":"%","d":"-2"},{"k":"L","l":"Curve length","t":"num","u":"m","d":"200"},{"k":"e","l":"Height at the start","t":"num","u":"m","d":"100"},{"k":"x","l":"Distance along the curve","t":"num","u":"m","d":"100"}],
    out: [{"k":"y","l":"Height there","u":"m"},{"k":"h","l":"Highest or lowest point at","u":"m"},{"k":"K","l":"K value","u":"m"}],
    calc: ({ a, b, L, e, x }) => { const y = e+a/100*x+(b-a)/100/(2*L)*x**2; const h = a*b<0 ? -a*L/(b-a) : "No high or low point on the curve"; const K = L/abs(b-a); return [y, h, K]; },
  },
  "pool-volume-calculator": {
    solve: ["l","w","a","b"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Rectangle",1],["Round or oval",0.785398]]},{"k":"l","l":"Length or diameter","t":"num","u":"m","d":"8"},{"k":"w","l":"Width","t":"num","u":"m","d":"4"},{"k":"a","l":"Shallow end depth","t":"num","u":"m","d":"1"},{"k":"b","l":"Deep end depth","t":"num","u":"m","d":"2"}],
    out: [{"k":"V","l":"Pool volume","u":"m³"},{"k":"L","l":"Litres","u":"L"}],
    calc: ({ s, l, w, a, b }) => { const V = s*l*w*(a+b)/2; const L = s*l*w*(a+b)/2*1000; return [V, L]; },
  },
  "pond-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"4"},{"k":"w","l":"Width","t":"num","u":"m","d":"3"},{"k":"d","l":"Depth","t":"num","u":"m","d":"1"},{"k":"k","l":"Shape","t":"pick","o":[["Rectangle",1],["Oval",0.785398]]},{"k":"o","l":"Liner over the edge","opt":1,"t":"num","u":"cm","d":"30"}],
    out: [{"k":"V","l":"Water","u":"L"},{"k":"L","l":"Liner size","u":""}],
    calc: ({ l, w, d, k, o }) => { const V = l*w*d*k*1000; const L = `${num(l+2*d+2*o/100)} × ${num(w+2*d+2*o/100)} m`; return [V, L]; },
  },
  "tank-volume-calculator": {
    solve: ["d","l"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Upright cylinder","Upright cylinder"],["Cylinder on its side","Cylinder on its side"],["Rectangular","Rectangular"],["Sphere","Sphere"]]},{"k":"d","l":"Diameter or width","t":"num","u":"m","d":"1"},{"k":"l","l":"Length or height","t":"num","u":"m","d":"2"},{"k":"h","l":"Depth (rectangular)","opt":1,"t":"num","u":"m","d":"1"},{"k":"f","l":"Fill height","opt":1,"t":"num","u":"m","d":"0.5"}],
    out: [{"k":"V","l":"Tank volume","u":"L"},{"k":"F","l":"Filled volume","u":"L"}],
    calc: ({ s, d, l, h, f }) => { const c = (r,x)=>r**2*acos(clamp((r-x)/r,-1,1))-(r-x)*sqrt(max(0,2*r*x-x**2)); const V = 1000*(s==="Sphere" ? PI/6*d**3 : s==="Rectangular" ? d*l*h : PI/4*d**2*l); const F = 1000*(s==="Upright cylinder" ? PI/4*d**2*min(f,l) : s==="Cylinder on its side" ? c(d/2,min(f,d))*l : s==="Rectangular" ? d*l*min(f,h) : PI*min(f,d)**2*(3*d/2-min(f,d))/3); return [V, F]; },
  },
  "gallons-per-square-foot-calculator": {
    solve: ["A","d"],
    in: [{"k":"A","l":"Area","t":"num","u":"ft²","d":"1000"},{"k":"d","l":"Depth","t":"num","u":"in","d":"1"}],
    out: [{"k":"V","l":"Water","u":"US gal"},{"k":"g","l":"For each square foot","u":"US gal"}],
    calc: ({ A, d }) => { const V = A*d/12*7.48051948; const g = d/12*7.48051948; return [V, g]; },
  },
  "round-pen-calculator": {
    solve: ["D","p"],
    in: [{"k":"D","l":"Pen diameter","t":"num","u":"m","d":"18"},{"k":"p","l":"Panel length","t":"num","u":"m","d":"3.6"},{"k":"g","l":"Gate width","opt":1,"t":"num","u":"m","d":"1.2"}],
    out: [{"k":"n","l":"Panels","u":""},{"k":"A","l":"Space inside","u":"m²"}],
    calc: ({ D, p, g }) => { const n = ceil((PI*D-g)/p); const A = PI/4*D**2; return [n, A]; },
  },
  "roof-pitch-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Rise","t":"num","u":"m","d":"1.5"},{"k":"h","l":"Run (half the width)","t":"num","u":"m","d":"3"}],
    out: [{"k":"a","l":"Roof angle","u":"°"},{"k":"p","l":"Pitch","u":""},{"k":"g","l":"Slope","u":"%"},{"k":"L","l":"Rafter length","u":"m"}],
    calc: ({ r, h }) => { const a = deg(atan(r/h)); const p = `${num(r/h*12,4)} : 12`; const g = r/h*100; const L = hypot(r,h); return [a, p, g, L]; },
  },
  "roofing-calculator": {
    solve: ["l","w","p"],
    in: [{"k":"l","l":"House length","t":"num","u":"m","d":"12"},{"k":"w","l":"House width","t":"num","u":"m","d":"8"},{"k":"p","l":"Pitch (rise for each 12)","t":"num","u":"","d":"6"},{"k":"o","l":"Overhang","opt":1,"t":"num","u":"cm","d":"40"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"R","l":"Roof area","u":"m²"},{"k":"s","l":"Roofing squares","u":""},{"k":"b","l":"Bundles of shingles","u":""}],
    calc: ({ l, w, p, o, e }) => { const A = (l+o/50)*(w+o/50)*sqrt(1+(p/12)**2); const R = A; const s = A/9.290304*(1+e/100); const b = ceil(A/9.290304*(1+e/100)*3); return [R, s, b]; },
  },
  "metal-roof-cost-calculator": {
    solve: ["A","p","a"],
    in: [{"k":"A","l":"Roof area","t":"num","u":"m²","d":"120"},{"k":"p","l":"Panel price per m²","t":"num","u":"$","d":"30"},{"k":"a","l":"Labour per m²","t":"num","u":"$","d":"40"},{"k":"o","l":"Trim and extras","opt":1,"t":"num","u":"$","d":"500"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"C","l":"Total cost","u":"$"},{"k":"s","l":"Cost for each m²","u":"$"}],
    calc: ({ A, p, a, o, e }) => { const C = A*p*(1+e/100)+A*a+o; const s = (A*p*(1+e/100)+A*a+o)/A; return [C, s]; },
  },
  "rafter-length-calculator": {
    solve: ["w","p"],
    in: [{"k":"w","l":"Building width","t":"num","u":"m","d":"8"},{"k":"p","l":"Pitch (rise for each 12)","t":"num","u":"","d":"6"},{"k":"o","l":"Overhang","opt":1,"t":"num","u":"cm","d":"40"},{"k":"r","l":"Ridge board thickness","opt":1,"t":"num","u":"cm","d":"4"}],
    out: [{"k":"L","l":"Rafter length","u":"m"},{"k":"H","l":"Roof height","u":"m"},{"k":"a","l":"Angle","u":"°"}],
    calc: ({ w, p, o, r }) => { const h = w/2-r/200; const L = (h+o/100)*sqrt(1+(p/12)**2); const H = w/2*p/12; const a = deg(atan(p/12)); return [L, H, a]; },
  },
  "roof-truss-calculator": {
    solve: ["s","p"],
    in: [{"k":"s","l":"Span","t":"num","u":"m","d":"8"},{"k":"p","l":"Pitch (rise for each 12)","t":"num","u":"","d":"6"},{"k":"l","l":"Building length","t":"num","u":"m","d":"12"},{"k":"g","l":"Space between trusses","t":"num","u":"cm","d":"60"}],
    out: [{"k":"r","l":"Rafter length","u":"m"},{"k":"h","l":"Height","u":"m"},{"k":"n","l":"Trusses needed","u":""}],
    calc: ({ s, p, l, g }) => { const r = s/2*sqrt(1+(p/12)**2); const h = s/2*p/12; const n = ceil(l*100/g)+1; return [r, h, n]; },
  },
  "gambrel-roof-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Building width","t":"num","u":"m","d":"6"}],
    out: [{"k":"r","l":"Length of all four rafters","u":"m"},{"k":"h","l":"Roof height","u":"m"},{"k":"a","l":"Angles","u":""}],
    note: "For the classic shape that fits inside a half circle.",
    calc: ({ w }) => { const r = w/2*sqrt(2-sqrt(2)); const h = w/2; const a = "Lower 67.5°, upper 22.5°"; return [r, h, a]; },
  },
  "birdsmouth-cut-calculator": {
    solve: ["w","p"],
    in: [{"k":"w","l":"Wall plate width","t":"num","u":"cm","d":"9"},{"k":"p","l":"Pitch (rise for each 12)","t":"num","u":"","d":"6"},{"k":"d","l":"Rafter depth","t":"num","u":"cm","d":"18"}],
    out: [{"k":"h","l":"Heel cut height","u":"cm"},{"k":"m","l":"Wood left above the notch","u":"cm"},{"k":"r","l":"Check","u":""}],
    calc: ({ w, p, d }) => { const h = w*p/12; const m = d-w*p/12*cos(atan(p/12)); const r = w*p/12*cos(atan(p/12))>d/3 ? "Too deep: keep the notch under a third of the rafter" : "Fine: under a third of the rafter"; return [h, m, r]; },
  },
  "snow-load-calculator": {
    solve: ["d","A"],
    in: [{"k":"d","l":"Snow depth","t":"num","u":"cm","d":"30"},{"k":"s","l":"Snow","t":"pick","o":[["Fresh",100],["Settled",250],["Wet",400],["Ice",900]]},{"k":"A","l":"Roof area","t":"num","u":"m²","d":"100"},{"k":"a","l":"Roof angle","opt":1,"t":"num","u":"°","d":"25"}],
    out: [{"k":"W","l":"Weight on the roof","u":"kg"},{"k":"p","l":"Load","u":"kg/m²"}],
    calc: ({ d, s, A, a }) => { const W = d/100*s*A*cosd(a); const p = d/100*s*cosd(a); return [W, p]; },
  },
  "hoop-house-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Width","t":"num","u":"m","d":"4"},{"k":"l","l":"Length","t":"num","u":"m","d":"8"},{"k":"h","l":"Side wall height","opt":1,"t":"num","u":"m","d":"0"}],
    out: [{"k":"b","l":"Bent pipe length","u":"m"},{"k":"H","l":"Height in the middle","u":"m"},{"k":"F","l":"Floor area","u":"m²"},{"k":"P","l":"Plastic for the roof","u":"m²"}],
    calc: ({ w, l, h }) => { const b = PI*w/2+2*h; const H = w/2+h; const F = w*l; const P = (PI*w/2+2*h)*l; return [b, H, F, P]; },
  },
  "drywall-calculator": {
    solve: ["p","h"],
    in: [{"k":"p","l":"Total length of the walls","t":"num","u":"m","d":"16"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"c","l":"Ceiling area","opt":1,"t":"num","u":"m²","d":"15"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"m²","d":"4"},{"k":"s","l":"Sheet","t":"pick","o":[["1.2 × 2.4 m",2.88],["1.2 × 3 m",3.6],["4 × 8 ft",2.973]]},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"n","l":"Sheets","u":""},{"k":"B","l":"Area","u":"m²"},{"k":"k","l":"Screws, about","u":""},{"k":"t","l":"Joint filler, about","u":"kg"}],
    calc: ({ p, h, c, o, s, e }) => { const A = p*h+c-o; const n = ceil(A*(1+e/100)/s); const B = A; const k = ceil(A*11); const t = A*0.5; return [n, B, k, t]; },
  },
  "paint-calculator": {
    solve: ["p","h","c","v"],
    in: [{"k":"p","l":"Total length of the walls","t":"num","u":"m","d":"16"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"m²","d":"4"},{"k":"c","l":"Coats","t":"num","u":"","d":"2"},{"k":"v","l":"Paint covers for each litre","t":"num","u":"m²","d":"11"}],
    out: [{"k":"L","l":"Paint needed","u":"L"},{"k":"A","l":"Area to paint","u":"m²"}],
    calc: ({ p, h, o, c, v }) => { const L = (p*h-o)*c/v; const A = p*h-o; return [L, A]; },
  },
  "wallpaper-calculator": {
    solve: ["p","h","w","l"],
    in: [{"k":"p","l":"Total length of the walls","t":"num","u":"m","d":"16"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"w","l":"Roll width","t":"num","u":"cm","d":"53"},{"k":"l","l":"Roll length","t":"num","u":"m","d":"10.05"},{"k":"r","l":"Pattern repeat","opt":1,"t":"num","u":"cm","d":"0"}],
    out: [{"k":"n","l":"Rolls","u":""},{"k":"t","l":"Strips","u":""},{"k":"k","l":"Strips from each roll","u":""}],
    calc: ({ p, h, w, l, r }) => { const d = r>0 ? ceil(h*100/r)*r/100 : h; const s = floor(l/d); const n = ceil(ceil(p*100/w)/s); const t = ceil(p*100/w); const k = s; return [n, t, k]; },
  },
  "insulation-calculator": {
    solve: ["R"],
    in: [{"k":"A","l":"Area","t":"num","u":"m²","d":"50"},{"k":"k","l":"Material","t":"pick","o":[["Mineral wool",0.037],["Polystyrene (EPS)",0.036],["Polyurethane foam",0.024],["Cellulose",0.04]]},{"k":"R","l":"R-value wanted","t":"num","u":"m²·K/W","d":"4"},{"k":"c","l":"One pack covers","opt":1,"t":"num","u":"m²","d":"5"}],
    out: [{"k":"t","l":"Thickness","u":"cm"},{"k":"n","l":"Packs","u":""},{"k":"r","l":"In US R-value","u":""}],
    calc: ({ A, k, R, c }) => { const t = R*k*100; const n = ceil(A/c); const r = R*5.678263; return [t, n, r]; },
  },
  "siding-calculator": {
    solve: ["p","h"],
    in: [{"k":"p","l":"Total length of the walls","t":"num","u":"m","d":"40"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"3"},{"k":"g","l":"Gable width","opt":1,"t":"num","u":"m","d":"8"},{"k":"q","l":"Gable height","opt":1,"t":"num","u":"m","d":"2"},{"k":"k","l":"Number of gables","opt":1,"t":"num","u":"","d":"2"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"m²","d":"15"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"C","l":"Area to cover","u":"m²"},{"k":"B","l":"Siding to buy","u":"m²"},{"k":"s","l":"Siding squares","u":""}],
    calc: ({ p, h, g, q, k, o, e }) => { const A = p*h+k*g*q/2-o; const C = A; const B = A*(1+e/100); const s = A*(1+e/100)/9.290304; return [C, B, s]; },
  },
  "shiplap-calculator": {
    solve: ["w","h","b","l"],
    in: [{"k":"w","l":"Wall width","t":"num","u":"m","d":"4"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"b","l":"Visible width of a board","t":"num","u":"cm","d":"13"},{"k":"l","l":"Board length","t":"num","u":"m","d":"2.4"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"n","l":"Boards","u":""},{"k":"r","l":"Rows","u":""}],
    calc: ({ w, h, b, l, e }) => { const n = ceil(ceil(h*100/b)*w/l*(1+e/100)); const r = ceil(h*100/b); return [n, r]; },
  },
  "board-and-batten-calculator": {
    solve: ["w","b","n"],
    in: [{"k":"w","l":"Wall width","t":"num","u":"cm","d":"400"},{"k":"b","l":"Batten width","t":"num","u":"cm","d":"6"},{"k":"n","l":"Number of battens","t":"num","u":"","d":"9"}],
    out: [{"k":"s","l":"Gap between battens","u":"cm"},{"k":"c","l":"Middle to middle","u":"cm"}],
    calc: ({ w, b, n }) => { const s = (w-n*b)/(n-1); const c = (w-n*b)/(n-1)+b; return [s, c]; },
  },
  "wainscoting-calculator": {
    solve: ["w","n","s"],
    in: [{"k":"w","l":"Wall width","t":"num","u":"cm","d":"400"},{"k":"n","l":"Panels","t":"num","u":"","d":"5"},{"k":"s","l":"Upright width","t":"num","u":"cm","d":"9"}],
    out: [{"k":"p","l":"Panel width","u":"cm"}],
    calc: ({ w, n, s }) => { const p = (w-(n+1)*s)/n; return [p]; },
  },
  "framing-calculator": {
    solve: ["l","s"],
    in: [{"k":"l","l":"Wall length","t":"num","u":"m","d":"5"},{"k":"s","l":"Stud spacing","t":"num","u":"cm","d":"40"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.4"},{"k":"c","l":"Corners","opt":1,"t":"num","u":"","d":"2"},{"k":"o","l":"Doors and windows","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"n","l":"Studs","u":""},{"k":"p","l":"Plates (two on top, one below)","u":"m"},{"k":"T","l":"Total timber","u":"m"}],
    calc: ({ l, s, h, c, o }) => { const n = ceil(l*100/s)+1+c*2+o*4; const p = 3*l; const T = (ceil(l*100/s)+1+c*2+o*4)*h+3*l; return [n, p, T]; },
  },
  "door-header-size-calculator": {
    in: [{"k":"o","l":"Opening width","t":"num","u":"ft","d":"3"},{"k":"f","l":"Floors above","t":"pick","o":[["Roof only","Roof only"],["One floor","One floor"],["Two floors","Two floors"]]}],
    out: [{"k":"h","l":"Header","u":""},{"k":"L","l":"Header length","u":"in"}],
    note: "A rule of thumb for bearing walls. Local building rules and the real load decide the size.",
    calc: ({ o, f }) => { const t = {"Roof only":[[4,"2 × 2×4"],[6,"2 × 2×6"],[8,"2 × 2×8"],[10,"2 × 2×10"],[12,"2 × 2×12"]],"One floor":[[3,"2 × 2×4"],[5,"2 × 2×6"],[7,"2 × 2×8"],[8,"2 × 2×10"],[9,"2 × 2×12"]],"Two floors":[[2.5,"2 × 2×4"],[4,"2 × 2×6"],[6,"2 × 2×8"],[7,"2 × 2×10"],[8,"2 × 2×12"]]}[f]; const h = (t.find(x=>o<=x[0])||[0,"Ask an engineer"])[1]; const L = o*12+3; return [h, L]; },
  },
  "sealant-calculator": {
    solve: ["t"],
    in: [{"k":"l","l":"Joint length","t":"num","u":"m","d":"20"},{"k":"w","l":"Joint width","t":"num","u":"mm","d":"6"},{"k":"d","l":"Joint depth","t":"num","u":"mm","d":"6"},{"k":"t","l":"Tube size","t":"num","u":"mL","d":"300"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"n","l":"Tubes","u":""},{"k":"V","l":"Sealant","u":"mL"}],
    calc: ({ l, w, d, t, e }) => { const n = ceil(l*w*d*(1+e/100)/t); const V = l*w*d; return [n, V]; },
  },
  "epoxy-calculator": {
    solve: ["l","w","d"],
    in: [{"k":"l","l":"Length","t":"num","u":"cm","d":"100"},{"k":"w","l":"Width","t":"num","u":"cm","d":"60"},{"k":"d","l":"Depth","t":"num","u":"mm","d":"3"},{"k":"r","l":"Resin to hardener","t":"pick","o":[["2 to 1",2],["1 to 1",1],["3 to 1",3],["4 to 1",4]]},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"T","l":"Total mix","u":"L"},{"k":"a","l":"Resin","u":"L"},{"k":"b","l":"Hardener","u":"L"}],
    calc: ({ l, w, d, r, e }) => { const V = l*w*d/10*(1+e/100)/1000; const T = V; const a = V*r/(1+r); const b = V/(1+r); return [T, a, b]; },
  },
  "fire-glass-calculator": {
    solve: ["a","d"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Round","Round"],["Rectangular","Rectangular"]]},{"k":"a","l":"Diameter or length","t":"num","u":"cm","d":"60"},{"k":"b","l":"Width","opt":1,"t":"num","u":"cm","d":"40"},{"k":"d","l":"Depth","t":"num","u":"cm","d":"8"}],
    out: [{"k":"W","l":"Fire glass","u":"kg"}],
    calc: ({ s, a, b, d }) => { const W = (s==="Round" ? PI/4*a**2 : a*b)*d*1.5/1000; return [W]; },
  },
  "glass-weight-calculator": {
    solve: ["l","w","t"],
    in: [{"k":"l","l":"Length","t":"num","u":"cm","d":"100"},{"k":"w","l":"Width","t":"num","u":"cm","d":"100"},{"k":"t","l":"Thickness","t":"num","u":"mm","d":"6"},{"k":"n","l":"Panes","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"W","l":"Weight","u":"kg"}],
    calc: ({ l, w, t, n }) => { const W = l*w/1e4*t*2.5*n; return [W]; },
  },
  "flooring-calculator": {
    solve: ["l","w","b"],
    in: [{"k":"l","l":"Room length","t":"num","u":"m","d":"5"},{"k":"w","l":"Room width","t":"num","u":"m","d":"4"},{"k":"b","l":"One box covers","t":"num","u":"m²","d":"2.2"},{"k":"e","l":"Extra for cuts","opt":1,"t":"num","u":"%","d":"10"},{"k":"p","l":"Price per box","opt":1,"t":"num","u":"$","d":"45"}],
    out: [{"k":"n","l":"Boxes","u":""},{"k":"A","l":"Floor area","u":"m²"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, w, b, e, p }) => { const n = ceil(l*w*(1+e/100)/b-1e-9); const A = l*w; const C = ceil(l*w*(1+e/100)/b-1e-9)*p; return [n, A, C]; },
  },
  "tile-calculator": {
    solve: ["A","l","w"],
    in: [{"k":"A","l":"Area","t":"num","u":"m²","d":"12"},{"k":"l","l":"Tile length","t":"num","u":"cm","d":"30"},{"k":"w","l":"Tile width","t":"num","u":"cm","d":"30"},{"k":"g","l":"Gap","opt":1,"t":"num","u":"mm","d":"3"},{"k":"e","l":"Extra for cuts","opt":1,"t":"num","u":"%","d":"10"},{"k":"b","l":"Tiles in a box","opt":1,"t":"num","u":"","d":"11"}],
    out: [{"k":"N","l":"Tiles","u":""},{"k":"B","l":"Boxes","u":""}],
    calc: ({ A, l, w, g, e, b }) => { const n = ceil(A/((l/100+g/1000)*(w/100+g/1000))*(1+e/100)); const N = n; const B = ceil(n/b); return [N, B]; },
  },
  "carpet-calculator": {
    solve: ["l"],
    in: [{"k":"l","l":"Room length","t":"num","u":"m","d":"5"},{"k":"w","l":"Room width","t":"num","u":"m","d":"3.6"},{"k":"r","l":"Roll width","t":"num","u":"m","d":"4"},{"k":"p","l":"Price per m²","opt":1,"t":"num","u":"$","d":"20"}],
    out: [{"k":"A","l":"Carpet to buy","u":"m²"},{"k":"f","l":"Floor area","u":"m²"},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, w, r, p }) => { const k = ceil(min(l,w)/r); const A = k*r*max(l,w); const f = l*w; const C = k*r*max(l,w)*p; return [A, f, C]; },
  },
  "stair-carpet-calculator": {
    solve: ["n","r","g"],
    in: [{"k":"n","l":"Steps","t":"num","u":"","d":"13"},{"k":"r","l":"Rise","t":"num","u":"cm","d":"18"},{"k":"g","l":"Tread depth","t":"num","u":"cm","d":"28"},{"k":"w","l":"Runner width","t":"num","u":"cm","d":"70"},{"k":"e","l":"Extra for tucking","opt":1,"t":"num","u":"cm","d":"3"}],
    out: [{"k":"L","l":"Runner length","u":"m"},{"k":"A","l":"Carpet area","u":"m²"}],
    calc: ({ n, r, g, w, e }) => { const L = n*(r+g+e)/100; const A = n*(r+g+e)/100*w/100; return [L, A]; },
  },
  "decking-calculator": {
    solve: ["l","w","b"],
    in: [{"k":"l","l":"Deck length","t":"num","u":"m","d":"5"},{"k":"w","l":"Deck width","t":"num","u":"m","d":"4"},{"k":"b","l":"Board width","t":"num","u":"mm","d":"140"},{"k":"g","l":"Gap between boards","t":"num","u":"mm","d":"5"},{"k":"s","l":"Joist spacing","t":"num","u":"cm","d":"40"},{"k":"L","l":"Board length bought","opt":1,"t":"num","u":"m","d":"5"},{"k":"e","l":"Extra for cuts","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"n","l":"Boards","u":""},{"k":"j","l":"Joists","u":""},{"k":"k","l":"Screws, about","u":""}],
    calc: ({ l, w, b, g, s, L, e }) => { const r = ceil(w*1000/(b+g)); const n = ceil(r*l/L*(1+e/100)); const j = ceil(l*100/s)+1; const k = r*(ceil(l*100/s)+1)*2; return [n, j, k]; },
  },
  "deck-stain-calculator": {
    solve: ["l","w","c","v"],
    in: [{"k":"l","l":"Deck length","t":"num","u":"m","d":"5"},{"k":"w","l":"Deck width","t":"num","u":"m","d":"4"},{"k":"r","l":"Railing length","opt":1,"t":"num","u":"m","d":"10"},{"k":"h","l":"Railing height","opt":1,"t":"num","u":"m","d":"1"},{"k":"c","l":"Coats","t":"num","u":"","d":"2"},{"k":"v","l":"One litre covers","t":"num","u":"m²","d":"7"}],
    out: [{"k":"L","l":"Stain needed","u":"L"},{"k":"A","l":"Area to stain","u":"m²"}],
    calc: ({ l, w, r, h, c, v }) => { const L = (l*w+r*h*2)*c/v; const A = l*w+r*h*2; return [L, A]; },
  },
  "plywood-calculator": {
    solve: ["l","w"],
    in: [{"k":"l","l":"Length","t":"num","u":"m","d":"6"},{"k":"w","l":"Width","t":"num","u":"m","d":"5"},{"k":"s","l":"Sheet","t":"pick","o":[["1.22 × 2.44 m",2.9768],["1.25 × 2.5 m",3.125],["1.5 × 3 m",4.5]]},{"k":"e","l":"Extra for cuts","opt":1,"t":"num","u":"%","d":"10"},{"k":"p","l":"Price per sheet","opt":1,"t":"num","u":"$","d":"40"}],
    out: [{"k":"n","l":"Sheets","u":""},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, w, s, e, p }) => { const n = ceil(l*w*(1+e/100)/s); const C = ceil(l*w*(1+e/100)/s)*p; return [n, C]; },
  },
  "floor-joists-calculator": {
    solve: ["l","s"],
    in: [{"k":"l","l":"Floor length","t":"num","u":"m","d":"6"},{"k":"w","l":"Joist length (span)","t":"num","u":"m","d":"4"},{"k":"s","l":"Spacing","t":"num","u":"cm","d":"40"}],
    out: [{"k":"n","l":"Joists","u":""},{"k":"r","l":"Rim boards","u":"m"},{"k":"T","l":"Total timber","u":"m"}],
    calc: ({ l, w, s }) => { const n = ceil(l*100/s)+1; const r = 2*l; const T = (ceil(l*100/s)+1)*w+2*l; return [n, r, T]; },
  },
  "stairs-calculator": {
    solve: ["h","r"],
    in: [{"k":"h","l":"Floor to floor height","t":"num","u":"cm","d":"280"},{"k":"r","l":"Wanted rise","t":"num","u":"cm","d":"18"},{"k":"g","l":"Tread depth","t":"num","u":"cm","d":"28"}],
    out: [{"k":"N","l":"Steps","u":""},{"k":"R","l":"Real rise of each step","u":"cm"},{"k":"L","l":"Total run","u":"m"},{"k":"s","l":"Stringer length","u":"m"},{"k":"a","l":"Stair angle","u":"°"},{"k":"c","l":"Comfort check (2 × rise + tread)","u":"cm"}],
    note: "A sum of 60 to 65 cm feels comfortable to most people.",
    calc: ({ h, r, g }) => { const n = max(1,round(h/r)); const N = n; const R = h/n; const L = (n-1)*g/100; const s = hypot(h,(n-1)*g)/100; const a = deg(atan(h/n/g)); const c = 2*h/n+g; return [N, R, L, s, a, c]; },
  },
  "spiral-staircase-calculator": {
    solve: ["h","n"],
    in: [{"k":"h","l":"Floor to floor height","t":"num","u":"cm","d":"280"},{"k":"D","l":"Staircase diameter","t":"num","u":"cm","d":"160"},{"k":"n","l":"Steps","t":"num","u":"","d":"14"},{"k":"a","l":"Total turn","t":"num","u":"°","d":"360"}],
    out: [{"k":"r","l":"Rise of each step","u":"cm"},{"k":"t","l":"Turn of each step","u":"°"},{"k":"w","l":"Tread at the outer edge","u":"cm"},{"k":"L","l":"Handrail length","u":"m"}],
    calc: ({ h, D, n, a }) => { const r = h/n; const t = a/n; const w = PI*D*a/360/n; const L = hypot(PI*D*a/360,h)/100; return [r, t, w, L]; },
  },
  "baluster-calculator": {
    solve: ["l","g"],
    in: [{"k":"l","l":"Space between posts","t":"num","u":"cm","d":"180"},{"k":"b","l":"Spindle width","t":"num","u":"cm","d":"4"},{"k":"g","l":"Largest gap allowed","t":"num","u":"cm","d":"10"}],
    out: [{"k":"N","l":"Spindles","u":""},{"k":"s","l":"Gap between them","u":"cm"}],
    note: "Most building rules keep the gap under 10 cm so a child cannot fit through.",
    calc: ({ l, b, g }) => { const n = ceil((l-g)/(b+g)); const N = n; const s = (l-n*b)/(n+1); return [N, s]; },
  },
  "fence-calculator": {
    solve: ["l","s"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"s","l":"Post spacing","t":"num","u":"m","d":"2.4"},{"k":"r","l":"Rails in each section","t":"num","u":"","d":"2"},{"k":"w","l":"Picket width","t":"num","u":"cm","d":"9"},{"k":"g","l":"Gap between pickets","opt":1,"t":"num","u":"cm","d":"5"}],
    out: [{"k":"p","l":"Posts","u":""},{"k":"R","l":"Rails","u":""},{"k":"k","l":"Pickets","u":""}],
    calc: ({ l, s, r, w, g }) => { const p = ceil(l/s)+1; const R = ceil(l/s)*r; const k = ceil(l*100/(w+g)); return [p, R, k]; },
  },
  "privacy-fence-calculator": {
    solve: ["l","w"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"w","l":"Board width","t":"num","u":"cm","d":"14"},{"k":"s","l":"Post spacing","t":"num","u":"m","d":"2.4"},{"k":"r","l":"Rails in each section","t":"num","u":"","d":"3"},{"k":"e","l":"Extra for waste","opt":1,"t":"num","u":"%","d":"5"}],
    out: [{"k":"b","l":"Boards","u":""},{"k":"p","l":"Posts","u":""},{"k":"R","l":"Rails","u":""}],
    calc: ({ l, w, s, r, e }) => { const b = ceil(l*100/w*(1+e/100)-1e-9); const p = ceil(l/s)+1; const R = ceil(l/s)*r; return [b, p, R]; },
  },
  "board-on-board-fence-calculator": {
    solve: ["l","w","o"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"w","l":"Board width","t":"num","u":"cm","d":"14"},{"k":"o","l":"Overlap on each side","t":"num","u":"cm","d":"2.5"}],
    out: [{"k":"b","l":"Boards","u":""},{"k":"g","l":"Gap between back boards","u":"cm"}],
    calc: ({ l, w, o }) => { const b = ceil((l*100-o)/(w-o)); const g = w-2*o; return [b, g]; },
  },
  "fence-pickets-calculator": {
    solve: ["l","w","g"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"20"},{"k":"w","l":"Picket width","t":"num","u":"cm","d":"9"},{"k":"g","l":"Gap","t":"num","u":"cm","d":"5"}],
    out: [{"k":"n","l":"Pickets","u":""},{"k":"G","l":"Real gap","u":"cm"}],
    calc: ({ l, w, g }) => { const n = ceil(l*100/(w+g)); const G = (l*100-ceil(l*100/(w+g))*w)/(ceil(l*100/(w+g))-1); return [n, G]; },
  },
  "fence-cost-calculator": {
    solve: ["l","m","a"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"m","l":"Material per metre","t":"num","u":"$","d":"40"},{"k":"a","l":"Labour per metre","t":"num","u":"$","d":"30"},{"k":"g","l":"Gates","opt":1,"t":"num","u":"","d":"1"},{"k":"p","l":"Price of each gate","opt":1,"t":"num","u":"$","d":"200"}],
    out: [{"k":"C","l":"Total cost","u":"$"},{"k":"s","l":"Cost per metre","u":"$"}],
    calc: ({ l, m, a, g, p }) => { const C = l*(m+a)+g*p; const s = (l*(m+a)+g*p)/l; return [C, s]; },
  },
  "vinyl-fence-calculator": {
    solve: ["l"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"w","l":"Panel width","t":"num","u":"m","d":"1.8"},{"k":"g","l":"Gates","opt":1,"t":"num","u":"","d":"1"},{"k":"q","l":"Gate width","opt":1,"t":"num","u":"m","d":"1.2"}],
    out: [{"k":"n","l":"Panels","u":""},{"k":"p","l":"Posts and caps","u":""}],
    calc: ({ l, w, g, q }) => { const n = ceil((l-g*q)/w); const p = ceil((l-g*q)/w)+1+g; return [n, p]; },
  },
  "fence-post-depth-calculator": {
    in: [{"k":"h","l":"Fence height above ground","t":"num","u":"m","d":"1.8"},{"k":"f","l":"Frost depth","opt":1,"t":"num","u":"cm","d":"60"},{"k":"w","l":"Post width","opt":1,"t":"num","u":"cm","d":"10"}],
    out: [{"k":"d","l":"Hole depth","u":"cm"},{"k":"L","l":"Post length to buy","u":"m"},{"k":"D","l":"Hole diameter","u":"cm"}],
    calc: ({ h, f, w }) => { const d = max(h*100/3,f+15); const L = h+max(h*100/3,f+15)/100; const D = 3*w; return [d, L, D]; },
  },
  "fence-perimeter-calculator": {
    solve: ["l","w"],
    in: [{"k":"l","l":"Yard length","t":"num","u":"m","d":"20"},{"k":"w","l":"Yard width","t":"num","u":"m","d":"15"},{"k":"g","l":"Gate width","opt":1,"t":"num","u":"m","d":"1.2"},{"k":"h","l":"Side against the house","opt":1,"t":"num","u":"m","d":"0"}],
    out: [{"k":"P","l":"Fence length","u":"m"},{"k":"A","l":"Area inside","u":"m²"}],
    calc: ({ l, w, g, h }) => { const P = 2*(l+w)-g-h; const A = l*w; return [P, A]; },
  },
  "fence-stain-calculator": {
    solve: ["l","h","c","v"],
    in: [{"k":"l","l":"Fence length","t":"num","u":"m","d":"30"},{"k":"h","l":"Fence height","t":"num","u":"m","d":"1.8"},{"k":"s","l":"Sides","t":"pick","o":[["Both",2],["One",1]]},{"k":"c","l":"Coats","t":"num","u":"","d":"2"},{"k":"v","l":"One litre covers","t":"num","u":"m²","d":"6"}],
    out: [{"k":"L","l":"Stain needed","u":"L"},{"k":"A","l":"Area to stain","u":"m²"}],
    calc: ({ l, h, s, c, v }) => { const L = l*h*s*c/v; const A = l*h*s; return [L, A]; },
  },
  "diy-shed-cost-calculator": {
    solve: ["l","w","h","f","s","r"],
    in: [{"k":"l","l":"Shed length","t":"num","u":"m","d":"3"},{"k":"w","l":"Shed width","t":"num","u":"m","d":"2.4"},{"k":"h","l":"Wall height","t":"num","u":"m","d":"2.1"},{"k":"f","l":"Floor price per m²","t":"num","u":"$","d":"25"},{"k":"s","l":"Wall price per m²","t":"num","u":"$","d":"30"},{"k":"r","l":"Roof price per m²","t":"num","u":"$","d":"35"},{"k":"o","l":"Door, paint and screws","opt":1,"t":"num","u":"$","d":"200"}],
    out: [{"k":"C","l":"Total cost","u":"$"},{"k":"A","l":"Floor area","u":"m²"}],
    calc: ({ l, w, h, f, s, r, o }) => { const C = l*w*f+2*(l+w)*h*s+l*w*1.15*r+o; const A = l*w; return [C, A]; },
  },
  "chicken-coop-size-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Hens","t":"num","u":"","d":"6"},{"k":"b","l":"Breed","t":"pick","o":[["Medium",0.37],["Large",0.46],["Small (bantam)",0.2]]},{"k":"r","l":"Outside space for each hen","t":"num","u":"m²","d":"0.9"}],
    out: [{"k":"C","l":"Coop floor","u":"m²"},{"k":"R","l":"Run","u":"m²"},{"k":"N","l":"Nest boxes","u":""},{"k":"P","l":"Perch length","u":"cm"}],
    calc: ({ n, b, r }) => { const C = n*b; const R = n*r; const N = ceil(n/4); const P = n*25; return [C, R, N, P]; },
  },
};
like(ALL, "spindle-spacing-calculator", "baluster-calculator", {"set":{"l":"240","b":"3.2"},"order":[1,0],"solve":["l","b","g"]});
like(ALL, "cement-calculator", "concrete-slab-calculator", {"set":{"l":"4","w":"3","b":"20 kg"},"order":[1,0,2,3],"solve":["l","w","t"]});
like(ALL, "concrete-cylinder-calculator", "concrete-column-calculator", {"set":{"d":"40","n":"1"},"solve":["d","h","n"]});
like(ALL, "sonotube-calculator", "concrete-column-calculator", {"set":{"d":"25","h":"1.2","n":"6"},"order":[1,0],"solve":["d","h","n"]});
like(ALL, "crushed-stone-calculator", "gravel-calculator", {"set":{"r":"Crushed stone","l":"12","w":"4","d":"8"},"solve":["l","w","d"]});
like(ALL, "pea-gravel-calculator", "gravel-calculator", {"set":{"r":"Pea gravel","l":"5","w":"4"},"solve":["l","w","d"]});
like(ALL, "fence-estimate-calculator", "fence-calculator", {"set":{"l":"50"},"solve":["l","s"]});
like(ALL, "fence-material-calculator", "fence-calculator", {"set":{"l":"20","s":"2","r":"3"},"order":[2,1,0],"solve":["l","w"]});
like(ALL, "wood-fence-calculator", "fence-calculator", {"set":{"l":"40","w":"14","g":"1"},"solve":["l","s"]});
like(ALL, "vinyl-fence-cost-calculator", "fence-cost-calculator", {"set":{"m":"75","a":"40"},"solve":["l","m","a"]});
like(ALL, "road-base-calculator", "gravel-driveway-calculator", {"set":{"l":"50","w":"4","a":"15"},"order":[1,0,2,3],"solve":["l","w","a"]});
like(ALL, "rip-rap-calculator", "landscape-rock-calculator", {"set":{"r":"Large rip-rap","l":"20","w":"3","d":"45"},"solve":["l","w","d"]});
like(ALL, "river-rock-calculator", "landscape-rock-calculator", {"set":{"r":"River rock","l":"6","w":"1.5"},"solve":["l","w","d"]});
like(ALL, "rock-calculator", "landscape-rock-calculator", {"set":{"r":"Granite"},"solve":["l","w","d"]});
like(ALL, "stone-calculator", "landscape-rock-calculator", {"set":{"r":"Limestone","l":"8","w":"1","d":"15"},"solve":["l","w","d"]});
like(ALL, "paver-sand-calculator", "sand-calculator", {"set":{"r":"Packed","l":"6","w":"3","d":"2.5"},"solve":["l","w","d"]});
like(ALL, "round-pool-volume-calculator", "pool-volume-calculator", {"set":{"s":"Round or oval","l":"5","w":"5","a":"1.2","b":"1.2"},"order":[1,0],"solve":["l","w","a","b"]});
like(ALL, "roof-shingle-calculator", "roofing-calculator", {"set":{"l":"15","w":"10"},"order":[2,1,0],"solve":["l","w","p"]});
like(ALL, "vinyl-siding-calculator", "siding-calculator", {"set":{"p":"48","h":"2.7"},"order":[2,1,0],"solve":["p","h"]});
like(ALL, "square-yard-calculator", "square-yards-calculator", {"set":{"a":"20","b":"14"},"solve":["a","b"]});
export default ALL;
