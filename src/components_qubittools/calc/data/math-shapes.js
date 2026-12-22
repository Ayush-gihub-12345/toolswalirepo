// Made from calculators/math-shapes.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { cosd, deg, det, frac, gcd, int, mean, mins, mod, need, num, pairs, rad, round, sind, sorted, sum, table, unfrac } from "../lib.js";
const { PI, abs, acos, asin, atan, atan2, cbrt, cos, cosh, floor, hypot, max, min, sign, sin, sinh, sqrt, tan } = Math;
const ALL = {
  "triangle-solver": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"7"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"8"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"9"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"A","l":"Angle A, across from a","u":"°"},{"k":"B","l":"Angle B","u":"°"},{"k":"C","l":"Angle C","u":"°"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b, c }) => { const ok = need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."); const g = (x,y,z)=>deg(acos((y*y+z*z-x*x)/(2*y*z))); const s = (a+b+c)/2; const S = sqrt(s*(s-a)*(s-b)*(s-c)); const A = g(a,b,c); const B = g(b,a,c); const C = g(c,a,b); const P = a+b+c; return [S, A, B, C, P]; },
  },
  "herons-formula-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"3"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"4"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"5"}],
    out: [{"k":"s","l":"Half the perimeter","u":"cm"},{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ a, b, c }) => { const s = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),(a+b+c)/2); const S = sqrt((a+b+c)/2*((a+b+c)/2-a)*((a+b+c)/2-b)*((a+b+c)/2-c)); return [s, S]; },
  },
  "sas-triangle-calculator": {
    solve: ["a","b","C"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"5"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"7"},{"k":"C","l":"Angle between them","t":"num","u":"°","d":"60"}],
    out: [{"k":"c","l":"Third side","u":"cm"},{"k":"S","l":"Area","u":"cm²"},{"k":"A","l":"Angle A","u":"°"},{"k":"B","l":"Angle B","u":"°"}],
    calc: ({ a, b, C }) => { const c = sqrt(a**2+b**2-2*a*b*cosd(C)); const S = a*b*sind(C)/2; const A = deg(acos((b**2+a**2+b**2-2*a*b*cosd(C)-a**2)/(2*b*sqrt(a**2+b**2-2*a*b*cosd(C))))); const B = 180-C-deg(acos((b**2+a**2+b**2-2*a*b*cosd(C)-a**2)/(2*b*sqrt(a**2+b**2-2*a*b*cosd(C))))); return [c, S, A, B]; },
  },
  "asa-triangle-calculator": {
    solve: ["A","B"],
    in: [{"k":"A","l":"First angle","t":"num","u":"°","d":"40"},{"k":"c","l":"Side between them","t":"num","u":"cm","d":"10"},{"k":"B","l":"Second angle","t":"num","u":"°","d":"70"}],
    out: [{"k":"C","l":"Third angle","u":"°"},{"k":"a","l":"Side across from the first angle","u":"cm"},{"k":"b","l":"Side across from the second angle","u":"cm"},{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ A, c, B }) => { const C = (need(A+B<180,"Two angles must add to less than 180°."),180-A-B); const a = c*sind(A)/sind(180-A-B); const b = c*sind(B)/sind(180-A-B); const S = c**2*sind(A)*sind(B)/(2*sind(180-A-B)); return [C, a, b, S]; },
  },
  "aas-triangle-calculator": {
    solve: ["A","B","a"],
    in: [{"k":"A","l":"Angle A","t":"num","u":"°","d":"40"},{"k":"B","l":"Angle B","t":"num","u":"°","d":"70"},{"k":"a","l":"Side across from A","t":"num","u":"cm","d":"10"}],
    out: [{"k":"b","l":"Side across from B","u":"cm"},{"k":"c","l":"Third side","u":"cm"},{"k":"C","l":"Third angle","u":"°"},{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ A, B, a }) => { const b = (need(A+B<180,"Two angles must add to less than 180°."),a*sind(B)/sind(A)); const c = a*sind(180-A-B)/sind(A); const C = 180-A-B; const S = a**2*sind(B)*sind(180-A-B)/(2*sind(A)); return [b, c, C, S]; },
  },
  "ssa-triangle-calculator": {
    in: [{"k":"a","l":"Side across from the angle","t":"num","u":"cm","d":"8"},{"k":"b","l":"Other side","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"40"}],
    out: [{"k":"r","l":"First triangle","u":""},{"k":"s","l":"Second triangle","u":""}],
    calc: ({ a, b, A }) => { const q = b*sind(A)/a; const B = deg(asin(q)); const f = x=>`other angles ${num(x,4)}° and ${num(180-A-x,4)}°, third side ${num(a*sind(180-A-x)/sind(A),4)}`; const r = (need(q<=1,"The side is too short to reach."),f(B)); const s = 180-B+A<180 ? f(180-B) : "There is only one"; return [r, s]; },
  },
  "aaa-triangle-calculator": {
    solve: ["A","B"],
    in: [{"k":"A","l":"Angle A","t":"num","u":"°","d":"50"},{"k":"B","l":"Angle B","t":"num","u":"°","d":"60"}],
    out: [{"k":"C","l":"Angle C","u":"°"},{"k":"b","l":"Side b for each 1 of side a","u":""},{"k":"c","l":"Side c for each 1 of side a","u":""}],
    note: "Angles give the shape, never the size.",
    calc: ({ A, B }) => { const C = 180-A-B; const b = sind(B)/sind(A); const c = sind(180-A-B)/sind(A); return [C, b, c]; },
  },
  "law-of-cosines-calculator": {
    solve: ["a","b","C"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"8"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"11"},{"k":"C","l":"Angle between them","t":"num","u":"°","d":"37"}],
    out: [{"k":"c","l":"Side c","u":"cm"}],
    calc: ({ a, b, C }) => { const c = sqrt(a**2+b**2-2*a*b*cosd(C)); return [c]; },
  },
  "law-of-sines-calculator": {
    solve: ["a","A","B"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle A","t":"num","u":"°","d":"30"},{"k":"B","l":"Angle B","t":"num","u":"°","d":"45"}],
    out: [{"k":"b","l":"Side b","u":"cm"},{"k":"d","l":"Diameter of the circle around it","u":"cm"}],
    calc: ({ a, A, B }) => { const b = a*sind(B)/sind(A); const d = a/sind(A); return [b, d]; },
  },
  "triangle-angle-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"3"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"4"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"5"}],
    out: [{"k":"C","l":"Angle across from c","u":"°"},{"k":"A","l":"Angle across from a","u":"°"},{"k":"B","l":"Angle across from b","u":"°"}],
    calc: ({ a, b, c }) => { const g = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),(x,y,z)=>deg(acos((y*y+z*z-x*x)/(2*y*z)))); const C = g(c,a,b); const A = g(a,b,c); const B = g(b,a,c); return [C, A, B]; },
  },
  "triangle-angle-sum-calculator": {
    solve: ["A","B"],
    in: [{"k":"A","l":"First angle","t":"num","u":"°","d":"50"},{"k":"B","l":"Second angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"C","l":"Third angle","u":"°"}],
    calc: ({ A, B }) => { const C = 180-A-B; return [C]; },
  },
  "exterior-angles-of-a-triangle-calculator": {
    solve: ["A","B"],
    in: [{"k":"A","l":"First inside angle","t":"num","u":"°","d":"50"},{"k":"B","l":"Second inside angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"x","l":"Outside angle at the third corner","u":"°"},{"k":"a","l":"Outside angle at the first","u":"°"},{"k":"b","l":"Outside angle at the second","u":"°"},{"k":"C","l":"Third inside angle","u":"°"}],
    calc: ({ A, B }) => { const x = A+B; const a = 180-A; const b = 180-B; const C = 180-A-B; return [x, a, b, C]; },
  },
  "triangle-height-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"7"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"8"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"9"}],
    out: [{"k":"h","l":"Height on a","u":"cm"},{"k":"i","l":"Height on b","u":"cm"},{"k":"j","l":"Height on c","u":"cm"}],
    calc: ({ a, b, c }) => { const S = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),sqrt((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c))/4); const h = 2*S/a; const i = 2*S/b; const j = 2*S/c; return [h, i, j]; },
  },
  "base-of-a-triangle-calculator": {
    solve: ["S","h"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"30"},{"k":"h","l":"Height","t":"num","u":"cm","d":"6"}],
    out: [{"k":"b","l":"Base","u":"cm"}],
    calc: ({ S, h }) => { const b = 2*S/h; return [b]; },
  },
  "triangle-side-calculator": {
    solve: ["P","a","b"],
    in: [{"k":"P","l":"Perimeter","t":"num","u":"cm","d":"24"},{"k":"a","l":"Side a","t":"num","u":"cm","d":"7"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"8"}],
    out: [{"k":"c","l":"Side c","u":"cm"},{"k":"r","l":"Possible?","u":""}],
    calc: ({ P, a, b }) => { const c = P-a-b; const r = P-a-b>0&&a+b>P-a-b&&abs(a-b)<P-a-b ? "Yes" : "No"; return [c, r]; },
  },
  "triangle-perimeter-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"7"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"8"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"9"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b, c }) => { const P = a+b+c; return [P]; },
  },
  "triangle-perimeter-with-fractions-calculator": {
    in: [{"k":"a","l":"Side a","t":"text","d":"2 1/2"},{"k":"b","l":"Side b","t":"text","d":"3 1/4"},{"k":"c","l":"Side c","t":"text","d":"4 1/8"}],
    out: [{"k":"P","l":"Perimeter","u":""},{"k":"d","l":"Decimal","u":""}],
    calc: ({ a, b, c }) => { const P = frac(unfrac(a)+unfrac(b)+unfrac(c),true); const d = unfrac(a)+unfrac(b)+unfrac(c); return [P, d]; },
  },
  "triangle-inequality-calculator": {
    in: [{"k":"a","l":"Side a","t":"num","u":"","d":"3"},{"k":"b","l":"Side b","t":"num","u":"","d":"4"},{"k":"c","l":"Side c","t":"num","u":"","d":"8"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"m","l":"Third side must be more than","u":""},{"k":"n","l":"and less than","u":""}],
    calc: ({ a, b, c }) => { const r = a+b>c&&b+c>a&&a+c>b ? "Yes, these make a triangle" : "No, one side is too long"; const m = abs(a-b); const n = a+b; return [r, m, n]; },
  },
  "classify-a-triangle-calculator": {
    in: [{"k":"a","l":"Side a","t":"num","u":"","d":"3"},{"k":"b","l":"Side b","t":"num","u":"","d":"4"},{"k":"c","l":"Side c","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Kind","u":""},{"k":"g","l":"Largest angle","u":"°"}],
    calc: ({ a, b, c }) => { const t = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),sorted([a,b,c])); const d = t[0]**2+t[1]**2-t[2]**2; const r = `${abs(d)<1e-9*t[2]**2 ? "Right" : d>0 ? "Acute" : "Obtuse"}, ${a===b&&b===c ? "equilateral" : a===b||b===c||a===c ? "isosceles" : "scalene"}`; const g = deg(acos(d/(2*t[0]*t[1]))); return [r, g]; },
  },
  "scalene-triangle-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"5"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"6"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"8"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"C","l":"Largest angle","u":"°"}],
    calc: ({ a, b, c }) => { const ok = need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."); const S = sqrt((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c))/4; const P = a+b+c; const C = (() => {const t=sorted([a,b,c]);return deg(acos((t[0]**2+t[1]**2-t[2]**2)/(2*t[0]*t[1])));})(); return [S, P, C]; },
  },
  "oblique-triangle-area-calculator": {
    solve: ["a","b","C"],
    in: [{"k":"a","l":"First side","t":"num","u":"cm","d":"9"},{"k":"b","l":"Second side","t":"num","u":"cm","d":"12"},{"k":"C","l":"Angle between them","t":"num","u":"°","d":"120"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ a, b, C }) => { const S = a*b*sind(C)/2; return [S]; },
  },
  "equilateral-triangle-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"h","l":"Height","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"r","l":"Radius of the circle inside","u":"cm"},{"k":"R","l":"Radius of the circle around","u":"cm"}],
    calc: ({ a }) => { const S = sqrt(3)/4*a**2; const h = sqrt(3)/2*a; const P = 3*a; const r = a*sqrt(3)/6; const R = a/sqrt(3); return [S, h, P, r, R]; },
  },
  "isosceles-triangle-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Leg","t":"num","u":"cm","d":"5"},{"k":"b","l":"Base","t":"num","u":"cm","d":"6"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"h","l":"Height","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"B","l":"Base angles","u":"°"},{"k":"A","l":"Top angle","u":"°"}],
    calc: ({ a, b }) => { const h0 = (need(2*a>b,"The legs are too short for this base."),sqrt(a**2-b**2/4)); const S = b*h0/2; const h = h0; const P = 2*a+b; const B = deg(acos(b/(2*a))); const A = 180-2*deg(acos(b/(2*a))); return [S, h, P, B, A]; },
  },
  "isosceles-triangle-angles-calculator": {
    solve: ["B"],
    in: [{"k":"B","l":"Base angle","t":"num","u":"°","d":"50"}],
    out: [{"k":"A","l":"Top angle","u":"°"}],
    calc: ({ B }) => { const A = 180-2*B; return [A]; },
  },
  "isosceles-triangle-side-calculator": {
    solve: ["h","b"],
    in: [{"k":"h","l":"Height","t":"num","u":"cm","d":"4"},{"k":"b","l":"Base","t":"num","u":"cm","d":"6"}],
    out: [{"k":"a","l":"Leg","u":"cm"}],
    calc: ({ h, b }) => { const a = sqrt(h**2+b**2/4); return [a]; },
  },
  "45-45-90-triangle-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Leg","t":"num","u":"cm","d":"5"}],
    out: [{"k":"c","l":"Longest side","u":"cm"},{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a }) => { const c = a*sqrt(2); const S = a**2/2; const P = a*(2+sqrt(2)); return [c, S, P]; },
  },
  "30-60-90-triangle-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Shortest side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"b","l":"Middle side","u":"cm"},{"k":"c","l":"Longest side","u":"cm"},{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ a }) => { const b = a*sqrt(3); const c = 2*a; const S = a**2*sqrt(3)/2; return [b, c, S]; },
  },
  "special-right-triangles-calculator": {
    solve: ["a"],
    in: [{"k":"k","l":"Triangle","t":"pick","o":[["30-60-90","30-60-90"],["45-45-90","45-45-90"]]},{"k":"a","l":"Shortest side","t":"num","u":"cm","d":"4"}],
    out: [{"k":"b","l":"Other short side","u":"cm"},{"k":"c","l":"Longest side","u":"cm"}],
    calc: ({ k, a }) => { const b = k==="45-45-90" ? a : a*sqrt(3); const c = k==="45-45-90" ? a*sqrt(2) : 2*a; return [b, c]; },
  },
  "right-triangle-area-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First leg","t":"num","u":"cm","d":"6"},{"k":"b","l":"Second leg","t":"num","u":"cm","d":"8"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"c","l":"Longest side","u":"cm"}],
    calc: ({ a, b }) => { const S = a*b/2; const c = hypot(a,b); return [S, c]; },
  },
  "right-triangle-perimeter-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First leg","t":"num","u":"cm","d":"6"},{"k":"b","l":"Second leg","t":"num","u":"cm","d":"8"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b }) => { const P = a+b+hypot(a,b); return [P]; },
  },
  "pythagorean-triples-calculator": {
    in: [{"k":"m","l":"Longest side up to","t":"num","u":"","d":"50"}],
    out: [{"k":"n","l":"Triples","u":""},{"k":"table","l":"List","u":""}],
    calc: ({ m }) => { const L = (() => {const o=[];const N=min(int(m),500);for(let a=1;a<N;a++)for(let b=a+1;b<N;b++){const c=sqrt(a*a+b*b);if(c>N)break;if(Number.isInteger(c))o.push([a,b,c,gcd(a,b)===1 ? "Yes" : "No"]);}return o;})(); const n = L.length; const _table = table(["a","b","c","No shared factor"],L.slice(0,200)); return [n, _table]; },
  },
  "similar-triangles-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side of the first","t":"num","u":"cm","d":"4"},{"k":"b","l":"Same side of the second","t":"num","u":"cm","d":"10"},{"k":"c","l":"Another side of the first","t":"num","u":"cm","d":"6"}],
    out: [{"k":"d","l":"That side of the second","u":"cm"},{"k":"k","l":"Scale factor","u":""},{"k":"r","l":"Area is times bigger","u":""}],
    calc: ({ a, b, c }) => { const d = c*b/a; const k = b/a; const r = (b/a)**2; return [d, k, r]; },
  },
  "triangle-similarity-calculator": {
    in: [{"k":"a","l":"Sides of the first","t":"list","d":"3,4,5"},{"k":"b","l":"Sides of the second","t":"list","d":"6,8,10"}],
    out: [{"k":"t","l":"Answer","u":""},{"k":"k","l":"Scale factor","u":""}],
    calc: ({ a, b }) => { const r = (need(a.length===3&&b.length===3,"Give three sides for each."),sorted(b).map((x,i)=>x/sorted(a)[i])); const t = max(...r)-min(...r)<1e-9*max(...r) ? "Similar" : "Not similar"; const k = mean(r); return [t, k]; },
  },
  "similar-right-triangles-calculator": {
    in: [{"k":"a","l":"First triangle, one leg","t":"num","u":"","d":"3"},{"k":"b","l":"Its other leg","t":"num","u":"","d":"4"},{"k":"c","l":"Second triangle, one leg","t":"num","u":"","d":"9"},{"k":"d","l":"Its other leg","t":"num","u":"","d":"12"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, b, c, d }) => { const r = abs(a*d-b*c)<1e-9*abs(a*d)||abs(a*c-b*d)<1e-9*abs(a*c) ? "Similar" : "Not similar"; return [r]; },
  },
  "triangle-congruence-calculator": {
    in: [{"k":"a","l":"Sides of the first","t":"list","d":"3,4,5"},{"k":"b","l":"Sides of the second","t":"list","d":"5,3,4"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, b }) => { const r = (need(a.length===3&&b.length===3,"Give three sides for each."),sorted(b).every((x,i)=>abs(x-sorted(a)[i])<1e-9*x)) ? "Congruent, by side-side-side" : "Not congruent"; return [r]; },
  },
  "triangle-proportionality-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Upper part of the first side","t":"num","u":"cm","d":"4"},{"k":"b","l":"Lower part of it","t":"num","u":"cm","d":"6"},{"k":"c","l":"Upper part of the second side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"d","l":"Lower part of the second side","u":"cm"}],
    calc: ({ a, b, c }) => { const d = b*c/a; return [d]; },
  },
  "triangle-midsegment-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"8"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"10"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"12"}],
    out: [{"k":"m","l":"Midsegment next to a","u":"cm"},{"k":"n","l":"Midsegment next to b","u":"cm"},{"k":"o","l":"Midsegment next to c","u":"cm"}],
    calc: ({ a, b, c }) => { const m = a/2; const n = b/2; const o = c/2; return [m, n, o]; },
  },
  "centroid-of-a-triangle-calculator": {
    solve: ["c","e"],
    in: [{"k":"a","l":"First corner x","t":"num","u":"","d":"0"},{"k":"b","l":"First corner y","t":"num","u":"","d":"0"},{"k":"c","l":"Second corner x","t":"num","u":"","d":"6"},{"k":"d","l":"Second corner y","t":"num","u":"","d":"0"},{"k":"e","l":"Third corner x","t":"num","u":"","d":"3"},{"k":"f","l":"Third corner y","t":"num","u":"","d":"9"}],
    out: [{"k":"x","l":"Centroid x","u":""},{"k":"y","l":"Centroid y","u":""}],
    calc: ({ a, b, c, d, e, f }) => { const x = (a+c+e)/3; const y = (b+d+f)/3; return [x, y]; },
  },
  "circumcenter-of-a-triangle-calculator": {
    solve: ["c"],
    in: [{"k":"a","l":"First corner x","t":"num","u":"","d":"0"},{"k":"b","l":"First corner y","t":"num","u":"","d":"0"},{"k":"c","l":"Second corner x","t":"num","u":"","d":"6"},{"k":"d","l":"Second corner y","t":"num","u":"","d":"0"},{"k":"e","l":"Third corner x","t":"num","u":"","d":"0"},{"k":"f","l":"Third corner y","t":"num","u":"","d":"8"}],
    out: [{"k":"x","l":"Centre x","u":""},{"k":"y","l":"Centre y","u":""},{"k":"R","l":"Radius","u":""}],
    calc: ({ a, b, c, d, e, f }) => { const D = 2*(a*(d-f)+c*(f-b)+e*(b-d)); const x = (need(D!==0,"The corners are on one line."),((a**2+b**2)*(d-f)+(c**2+d**2)*(f-b)+(e**2+f**2)*(b-d))/D); const y = ((a**2+b**2)*(e-c)+(c**2+d**2)*(a-e)+(e**2+f**2)*(c-a))/D; const R = hypot(a-((a**2+b**2)*(d-f)+(c**2+d**2)*(f-b)+(e**2+f**2)*(b-d))/D,b-((a**2+b**2)*(e-c)+(c**2+d**2)*(a-e)+(e**2+f**2)*(c-a))/D); return [x, y, R]; },
  },
  "orthocenter-calculator": {
    solve: ["e"],
    in: [{"k":"a","l":"First corner x","t":"num","u":"","d":"0"},{"k":"b","l":"First corner y","t":"num","u":"","d":"0"},{"k":"c","l":"Second corner x","t":"num","u":"","d":"6"},{"k":"d","l":"Second corner y","t":"num","u":"","d":"0"},{"k":"e","l":"Third corner x","t":"num","u":"","d":"2"},{"k":"f","l":"Third corner y","t":"num","u":"","d":"4"}],
    out: [{"k":"x","l":"Meeting point x","u":""},{"k":"y","l":"Meeting point y","u":""}],
    calc: ({ a, b, c, d, e, f }) => { const M = [[e-c,f-d,a*(e-c)+b*(f-d)],[e-a,f-b,c*(e-a)+d*(f-b)]]; const D = M[0][0]*M[1][1]-M[0][1]*M[1][0]; const x = (need(D!==0,"The corners are on one line."),(M[0][2]*M[1][1]-M[0][1]*M[1][2])/D); const y = (M[0][0]*M[1][2]-M[0][2]*M[1][0])/D; return [x, y]; },
  },
  "triangle-from-coordinates-calculator": {
    solve: ["c","f"],
    in: [{"k":"a","l":"First corner x","t":"num","u":"","d":"0"},{"k":"b","l":"First corner y","t":"num","u":"","d":"0"},{"k":"c","l":"Second corner x","t":"num","u":"","d":"4"},{"k":"d","l":"Second corner y","t":"num","u":"","d":"0"},{"k":"e","l":"Third corner x","t":"num","u":"","d":"0"},{"k":"f","l":"Third corner y","t":"num","u":"","d":"3"}],
    out: [{"k":"S","l":"Area","u":""},{"k":"P","l":"Perimeter","u":""}],
    calc: ({ a, b, c, d, e, f }) => { const S = abs(a*(d-f)+c*(f-b)+e*(b-d))/2; const P = hypot(c-a,d-b)+hypot(e-c,f-d)+hypot(a-e,b-f); return [S, P]; },
  },
  "triangle-slope-calculator": {
    solve: ["c","d"],
    in: [{"k":"a","l":"First corner x","t":"num","u":"","d":"0"},{"k":"b","l":"First corner y","t":"num","u":"","d":"0"},{"k":"c","l":"Second corner x","t":"num","u":"","d":"4"},{"k":"d","l":"Second corner y","t":"num","u":"","d":"2"},{"k":"e","l":"Third corner x","t":"num","u":"","d":"1"},{"k":"f","l":"Third corner y","t":"num","u":"","d":"5"}],
    out: [{"k":"m","l":"First to second","u":""},{"k":"n","l":"Second to third","u":""},{"k":"o","l":"Third to first","u":""}],
    calc: ({ a, b, c, d, e, f }) => { const m = c===a ? "Straight up" : (d-b)/(c-a); const n = e===c ? "Straight up" : (f-d)/(e-c); const o = a===e ? "Straight up" : (b-f)/(a-e); return [m, n, o]; },
  },
  "circumscribed-circle-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Side a","t":"num","u":"cm","d":"3"},{"k":"b","l":"Side b","t":"num","u":"cm","d":"4"},{"k":"c","l":"Side c","t":"num","u":"cm","d":"5"}],
    out: [{"k":"R","l":"Radius","u":"cm"},{"k":"r","l":"Radius of the circle inside","u":"cm"}],
    calc: ({ a, b, c }) => { const R = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),a*b*c/sqrt((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c))); const r = sqrt((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c))/(2*(a+b+c)); return [R, r]; },
  },
  "complementary-angles-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"35"}],
    out: [{"k":"B","l":"Other angle","u":"°"}],
    calc: ({ A }) => { const B = 90-A; return [B]; },
  },
  "supplementary-angles-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"35"}],
    out: [{"k":"B","l":"Other angle","u":"°"}],
    calc: ({ A }) => { const B = 180-A; return [B]; },
  },
  "clock-angle-calculator": {
    in: [{"k":"t","l":"Time","t":"time","d":"15:30"}],
    out: [{"k":"A","l":"Smaller angle","u":"°"},{"k":"B","l":"Larger angle","u":"°"}],
    calc: ({ t }) => { const m = mins(t)%720; const A = min(abs(m*0.5-m%60*6),360-abs(m*0.5-m%60*6)); const B = 360-min(abs(m*0.5-m%60*6),360-abs(m*0.5-m%60*6)); return [A, B]; },
  },
  "coterminal-angle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"420"}],
    out: [{"k":"B","l":"Between 0 and 360","u":"°"},{"k":"m","l":"More of them","u":""}],
    calc: ({ A }) => { const B = mod(A,360); const m = [-2,-1,1,2].map(k=>num(mod(A,360)+360*k)+"°").join(", "); return [B, m]; },
  },
  "reference-angle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"210"}],
    out: [{"k":"R","l":"Reference angle","u":"°"},{"k":"q","l":"Quarter","u":""}],
    calc: ({ A }) => { const R = (() => {const x=mod(A,360);return x<=90 ? x : x<=180 ? 180-x : x<=270 ? x-180 : 360-x;})(); const q = (() => {const x=mod(A,360);return x%90===0 ? "On an axis" : ["First","Second","Third","Fourth"][floor(x/90)];})(); return [R, q]; },
  },
  "degrees-minutes-seconds-calculator": {
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30.2636"}],
    out: [{"k":"r","l":"Written out","u":""}],
    calc: ({ A }) => { const r = (() => {const s=round(abs(A)*3600,2);return `${A<0 ? "−" : ""}${floor(s/3600)}° ${floor(s%3600/60)}′ ${num(round(s%60,2))}″`;})(); return [r]; },
  },
  "minutes-seconds-to-decimal-degrees-calculator": {
    solve: ["d","m","s"],
    in: [{"k":"d","l":"Degrees","t":"num","u":"","d":"30"},{"k":"m","l":"Minutes","t":"num","u":"","d":"15"},{"k":"s","l":"Seconds","t":"num","u":"","d":"50"}],
    out: [{"k":"A","l":"Angle","u":"°"}],
    calc: ({ d, m, s }) => { const A = sign(d||1)*(abs(d)+m/60+s/3600); return [A]; },
  },
  "polygon-angle-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Sides","t":"num","u":"","d":"6"}],
    out: [{"k":"A","l":"Inside angle","u":"°"},{"k":"E","l":"Outside angle","u":"°"},{"k":"S","l":"All inside angles together","u":"°"}],
    calc: ({ n }) => { const A = (n-2)*180/n; const E = 360/n; const S = (n-2)*180; return [A, E, S]; },
  },
  "inscribed-angle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle at the centre","t":"num","u":"°","d":"80"}],
    out: [{"k":"B","l":"Angle at the edge","u":"°"}],
    calc: ({ A }) => { const B = A/2; return [B]; },
  },
  "central-angle-calculator": {
    solve: ["L","r"],
    in: [{"k":"L","l":"Arc length","t":"num","u":"cm","d":"10"},{"k":"r","l":"Radius","t":"num","u":"cm","d":"8"}],
    out: [{"k":"A","l":"Angle","u":"°"},{"k":"R","l":"In radians","u":""}],
    calc: ({ L, r }) => { const A = deg(L/r); const R = L/r; return [A, R]; },
  },
  "tangent-angle-calculator": {
    solve: ["r","d"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"},{"k":"d","l":"Distance from the centre","t":"num","u":"cm","d":"13"}],
    out: [{"k":"A","l":"Angle between the tangents","u":"°"},{"k":"L","l":"Length of each tangent","u":"cm"}],
    calc: ({ r, d }) => { const A = 2*deg(asin(r/d)); const L = sqrt(d**2-r**2); return [A, L]; },
  },
  "pyramid-angle-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"230"},{"k":"h","l":"Height","t":"num","u":"cm","d":"147"}],
    out: [{"k":"F","l":"Slope of a face","u":"°"},{"k":"E","l":"Slope of an edge","u":"°"}],
    calc: ({ a, h }) => { const F = deg(atan(h/(a/2))); const E = deg(atan(h/(a/sqrt(2)))); return [F, E]; },
  },
  "area-of-a-circle-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"A","l":"Area","u":"cm²"}],
    calc: ({ r }) => { const A = PI*r**2; return [A]; },
  },
  "radius-of-a-circle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Area","t":"num","u":"cm²","d":"78.54"}],
    out: [{"k":"r","l":"Radius","u":"cm"},{"k":"C","l":"Around","u":"cm"}],
    calc: ({ A }) => { const r = sqrt(A/PI); const C = 2*sqrt(PI*A); return [r, C]; },
  },
  "circle-diameter-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Area","t":"num","u":"cm²","d":"78.54"}],
    out: [{"k":"d","l":"Diameter","u":"cm"}],
    calc: ({ A }) => { const d = 2*sqrt(A/PI); return [d]; },
  },
  "circumference-to-diameter-calculator": {
    solve: ["C"],
    in: [{"k":"C","l":"Around","t":"num","u":"cm","d":"31.4159"}],
    out: [{"k":"d","l":"Diameter","u":"cm"}],
    calc: ({ C }) => { const d = C/PI; return [d]; },
  },
  "circumference-to-radius-calculator": {
    solve: ["C"],
    in: [{"k":"C","l":"Around","t":"num","u":"cm","d":"31.4159"}],
    out: [{"k":"r","l":"Radius","u":"cm"}],
    calc: ({ C }) => { const r = C/(2*PI); return [r]; },
  },
  "diameter-to-radius-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"cm","d":"12"}],
    out: [{"k":"r","l":"Radius","u":"cm"}],
    calc: ({ d }) => { const r = d/2; return [r]; },
  },
  "arc-length-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"L","l":"Arc length","u":"cm"},{"k":"c","l":"Straight across","u":"cm"},{"k":"S","l":"Slice area","u":"cm²"}],
    calc: ({ r, A }) => { const L = rad(A)*r; const c = 2*r*sind(A/2); const S = rad(A)*r**2/2; return [L, c, S]; },
  },
  "chord-length-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"c","l":"Chord","u":"cm"},{"k":"h","l":"Depth of the piece","u":"cm"}],
    calc: ({ r, A }) => { const c = 2*r*sind(A/2); const h = r*(1-cosd(A/2)); return [c, h]; },
  },
  "sector-area-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ r, A }) => { const S = PI*r**2*A/360; return [S]; },
  },
  "perimeter-of-a-sector-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ r, A }) => { const P = 2*r+rad(A)*r; return [P]; },
  },
  "segment-area-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ r, A }) => { const S = r**2/2*(rad(A)-sind(A)); return [S]; },
  },
  "semicircle-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ r }) => { const S = PI*r**2/2; const P = PI*r+2*r; return [S, P]; },
  },
  "quarter-circle-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"10"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ r }) => { const S = PI*r**2/4; const P = PI*r/2+2*r; return [S, P]; },
  },
  "circle-theorems-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle at the centre","t":"num","u":"°","d":"110"}],
    out: [{"k":"B","l":"Angle at the edge on the same arc","u":"°"},{"k":"C","l":"Opposite angle in a four-sided shape","u":"°"},{"k":"T","l":"Angle between tangent and chord","u":"°"}],
    calc: ({ A }) => { const B = A/2; const C = 180-A/2; const T = A/2; return [B, C, T]; },
  },
  "square-in-a-circle-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Circle radius","t":"num","u":"cm","d":"10"}],
    out: [{"k":"a","l":"Square side","u":"cm"},{"k":"S","l":"Square area","u":"cm²"},{"k":"p","l":"Share of the circle","u":"%"}],
    calc: ({ r }) => { const a = r*sqrt(2); const S = 2*r**2; const p = 200/PI; return [a, S, p]; },
  },
  "tangent-of-a-circle-calculator": {
    solve: ["r","d"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"},{"k":"d","l":"Distance from the centre","t":"num","u":"cm","d":"13"}],
    out: [{"k":"L","l":"Tangent length","u":"cm"}],
    calc: ({ r, d }) => { const L = sqrt(d**2-r**2); return [L]; },
  },
  "crescent-calculator": {
    solve: ["a","b","d"],
    in: [{"k":"a","l":"Radius of the big circle","t":"num","u":"cm","d":"10"},{"k":"b","l":"Radius of the circle cut out","t":"num","u":"cm","d":"8"},{"k":"d","l":"Distance between centres","t":"num","u":"cm","d":"4"}],
    out: [{"k":"S","l":"Crescent area","u":"cm²"},{"k":"o","l":"Overlap","u":"cm²"}],
    calc: ({ a, b, d }) => { const lens = d>=a+b ? 0 : d<=abs(a-b) ? PI*min(a,b)**2 : a**2*acos((d**2+a**2-b**2)/(2*d*a))+b**2*acos((d**2+b**2-a**2)/(2*d*b))-0.5*sqrt((-d+a+b)*(d+a-b)*(d-a+b)*(d+a+b)); const S = PI*a**2-lens; const o = lens; return [S, o]; },
  },
  "string-girdling-earth-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Extra string","t":"num","u":"m","d":"1"}],
    out: [{"k":"g","l":"Gap all the way round","u":"cm"}],
    note: "The size of the ball does not matter: a football and the Earth get the same gap.",
    calc: ({ x }) => { const g = x/(2*PI)*100; return [g]; },
  },
  "coin-rotation-paradox-calculator": {
    solve: ["R","r"],
    in: [{"k":"R","l":"Radius of the still coin","t":"num","u":"mm","d":"10"},{"k":"r","l":"Radius of the rolling coin","t":"num","u":"mm","d":"10"}],
    out: [{"k":"n","l":"Turns","u":""},{"k":"i","l":"Turns when rolling inside","u":""}],
    calc: ({ R, r }) => { const n = R/r+1; const i = abs(R/r-1); return [n, i]; },
  },
  "pi-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Sides of the polygon","t":"num","u":"","d":"96"}],
    out: [{"k":"l","l":"From inside","u":""},{"k":"u","l":"From outside","u":""},{"k":"p","l":"Pi","u":""}],
    calc: ({ n }) => { const l = n*sin(PI/n); const u = n*tan(PI/n); const p = PI; return [l, u, p]; },
  },
  "ellipse-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Half the long width","t":"num","u":"cm","d":"10"},{"k":"b","l":"Half the short width","t":"num","u":"cm","d":"6"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter, about","u":"cm"},{"k":"e","l":"Eccentricity","u":""},{"k":"c","l":"Focus to centre","u":"cm"}],
    calc: ({ a, b }) => { const h = ((a-b)/(a+b))**2; const S = PI*a*b; const P = PI*(a+b)*(1+3*h/(10+sqrt(4-3*h))); const e = sqrt(1-(min(a,b)/max(a,b))**2); const c = sqrt(abs(a**2-b**2)); return [S, P, e, c]; },
  },
  "square-area-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ a }) => { const S = a**2; return [S]; },
  },
  "square-perimeter-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a }) => { const P = 4*a; return [P]; },
  },
  "square-diagonal-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"d","l":"Diagonal","u":"cm"}],
    calc: ({ a }) => { const d = a*sqrt(2); return [d]; },
  },
  "rectangle-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"cm","d":"8"},{"k":"b","l":"Width","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"d","l":"Diagonal","u":"cm"}],
    calc: ({ a, b }) => { const S = a*b; const P = 2*(a+b); const d = hypot(a,b); return [S, P, d]; },
  },
  "rectangle-perimeter-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"cm","d":"8"},{"k":"b","l":"Width","t":"num","u":"cm","d":"5"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b }) => { const P = 2*(a+b); return [P]; },
  },
  "rectangle-diagonal-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"cm","d":"8"},{"k":"b","l":"Width","t":"num","u":"cm","d":"6"}],
    out: [{"k":"d","l":"Diagonal","u":"cm"}],
    calc: ({ a, b }) => { const d = hypot(a,b); return [d]; },
  },
  "rectangle-diagonal-angle-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Length","t":"num","u":"cm","d":"8"},{"k":"b","l":"Width","t":"num","u":"cm","d":"6"}],
    out: [{"k":"A","l":"Angle with the length","u":"°"},{"k":"B","l":"Angle with the width","u":"°"},{"k":"C","l":"Angle where diagonals cross","u":"°"}],
    calc: ({ a, b }) => { const A = deg(atan(b/a)); const B = deg(atan(a/b)); const C = 2*deg(atan(min(a,b)/max(a,b))); return [A, B, C]; },
  },
  "rectangle-length-calculator": {
    solve: ["S","b"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"40"},{"k":"b","l":"Known side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"a","l":"Other side","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ S, b }) => { const a = S/b; const P = 2*(S/b+b); return [a, P]; },
  },
  "rectangle-sides-calculator": {
    solve: ["S","P"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"40"},{"k":"P","l":"Perimeter","t":"num","u":"cm","d":"26"}],
    out: [{"k":"a","l":"Length","u":"cm"},{"k":"b","l":"Width","u":"cm"}],
    calc: ({ S, P }) => { const D = (P/2)**2-4*S; const a = (need(D>=0,"No rectangle fits these numbers."),(P/2+sqrt(D))/2); const b = (P/2-sqrt(D))/2; return [a, b]; },
  },
  "rectangle-perimeter-from-area-calculator": {
    solve: ["S","b"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"40"},{"k":"b","l":"Known side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ S, b }) => { const P = 2*(S/b+b); return [P]; },
  },
  "rectangle-scale-factor-calculator": {
    solve: ["a","k"],
    in: [{"k":"a","l":"Length","t":"num","u":"cm","d":"8"},{"k":"b","l":"Width","t":"num","u":"cm","d":"5"},{"k":"k","l":"Scale factor","t":"num","u":"","d":"1.5"}],
    out: [{"k":"c","l":"New length","u":"cm"},{"k":"d","l":"New width","u":"cm"},{"k":"S","l":"New area","u":"cm²"}],
    calc: ({ a, b, k }) => { const c = a*k; const d = b*k; const S = a*b*k**2; return [c, d, S]; },
  },
  "parallelogram-area-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Base","t":"num","u":"cm","d":"8"},{"k":"h","l":"Height","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ a, h }) => { const S = a*h; return [S]; },
  },
  "parallelogram-perimeter-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First side","t":"num","u":"cm","d":"8"},{"k":"b","l":"Second side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b }) => { const P = 2*(a+b); return [P]; },
  },
  "rhombus-calculator": {
    solve: ["d","e"],
    in: [{"k":"d","l":"First diagonal","t":"num","u":"cm","d":"6"},{"k":"e","l":"Second diagonal","t":"num","u":"cm","d":"8"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"a","l":"Side","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ d, e }) => { const S = d*e/2; const a = hypot(d,e)/2; const P = 2*hypot(d,e); return [S, a, P]; },
  },
  "kite-calculator": {
    solve: ["d","e"],
    in: [{"k":"d","l":"First diagonal","t":"num","u":"cm","d":"6"},{"k":"e","l":"Second diagonal","t":"num","u":"cm","d":"10"}],
    out: [{"k":"S","l":"Area","u":"cm²"}],
    calc: ({ d, e }) => { const S = d*e/2; return [S]; },
  },
  "trapezoid-calculator": {
    solve: ["a","b","h"],
    in: [{"k":"a","l":"First parallel side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Second parallel side","t":"num","u":"cm","d":"6"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"m","l":"Middle line","u":"cm"}],
    calc: ({ a, b, h }) => { const S = (a+b)/2*h; const m = (a+b)/2; return [S, m]; },
  },
  "trapezoid-angles-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Lower left angle","t":"num","u":"°","d":"70"},{"k":"B","l":"Lower right angle","t":"num","u":"°","d":"55"}],
    out: [{"k":"D","l":"Upper left angle","u":"°"},{"k":"C","l":"Upper right angle","u":"°"}],
    calc: ({ A, B }) => { const D = 180-A; const C = 180-B; return [D, C]; },
  },
  "trapezoid-height-calculator": {
    solve: ["S","a","b"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"32"},{"k":"a","l":"First parallel side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Second parallel side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"h","l":"Height","u":"cm"}],
    calc: ({ S, a, b }) => { const h = 2*S/(a+b); return [h]; },
  },
  "trapezoid-midsegment-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First parallel side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Second parallel side","t":"num","u":"cm","d":"6"}],
    out: [{"k":"m","l":"Middle line","u":"cm"}],
    calc: ({ a, b }) => { const m = (a+b)/2; return [m]; },
  },
  "trapezoid-perimeter-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"First side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Second side","t":"num","u":"cm","d":"5"},{"k":"c","l":"Third side","t":"num","u":"cm","d":"6"},{"k":"d","l":"Fourth side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b, c, d }) => { const P = a+b+c+d; return [P]; },
  },
  "trapezoid-side-calculator": {
    solve: ["S","a","h"],
    in: [{"k":"S","l":"Area","t":"num","u":"cm²","d":"32"},{"k":"a","l":"Known parallel side","t":"num","u":"cm","d":"10"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"b","l":"Other parallel side","u":"cm"}],
    calc: ({ S, a, h }) => { const b = 2*S/h-a; return [b]; },
  },
  "isosceles-trapezoid-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Long side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Short side","t":"num","u":"cm","d":"6"},{"k":"c","l":"Leg","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"h","l":"Height","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"d","l":"Diagonal","u":"cm"}],
    calc: ({ a, b, c }) => { const H = (need(c>abs(a-b)/2,"The legs are too short."),sqrt(c**2-(a-b)**2/4)); const S = (a+b)/2*H; const h = H; const P = a+b+2*c; const d = sqrt(a*b+c**2); return [S, h, P, d]; },
  },
  "right-trapezoid-calculator": {
    solve: ["a","b","h"],
    in: [{"k":"a","l":"Long side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Short side","t":"num","u":"cm","d":"6"},{"k":"h","l":"Height","t":"num","u":"cm","d":"3"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"c","l":"Slanted side","u":"cm"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b, h }) => { const S = (a+b)/2*h; const c = hypot(a-b,h); const P = a+b+h+hypot(a-b,h); return [S, c, P]; },
  },
  "irregular-trapezoid-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"Long parallel side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Short parallel side","t":"num","u":"cm","d":"6"},{"k":"c","l":"First leg","t":"num","u":"cm","d":"5"},{"k":"d","l":"Second leg","t":"num","u":"cm","d":"4"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"h","l":"Height","u":"cm"}],
    calc: ({ a, b, c, d }) => { const k = (need(a!==b,"The parallel sides must differ."),abs(a-b)); const H = (() => {const x=(k*k+c*c-d*d)/(2*k);need(c>abs(x),"These sides can not close.");return sqrt(c*c-x*x);})(); const S = (a+b)/2*H; const h = H; return [S, h]; },
  },
  "quadrilateral-calculator": {
    solve: ["a","b","c","d","T"],
    in: [{"k":"a","l":"First side","t":"num","u":"cm","d":"5"},{"k":"b","l":"Second side","t":"num","u":"cm","d":"6"},{"k":"c","l":"Third side","t":"num","u":"cm","d":"7"},{"k":"d","l":"Fourth side","t":"num","u":"cm","d":"8"},{"k":"T","l":"Two opposite angles added","t":"num","u":"°","d":"180"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"}],
    calc: ({ a, b, c, d, T }) => { const s = (a+b+c+d)/2; const S = sqrt((s-a)*(s-b)*(s-c)*(s-d)-a*b*c*d*cosd(T/2)**2); const P = a+b+c+d; return [S, P]; },
  },
  "regular-polygon-calculator": {
    solve: ["n","a"],
    in: [{"k":"n","l":"Sides","t":"num","u":"","d":"6"},{"k":"a","l":"Side length","t":"num","u":"cm","d":"4"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"A","l":"Inside angle","u":"°"},{"k":"r","l":"Radius of the circle inside","u":"cm"},{"k":"R","l":"Radius of the circle around","u":"cm"},{"k":"d","l":"Lines between corners","u":""}],
    calc: ({ n, a }) => { const S = n*a**2/(4*tan(PI/n)); const P = n*a; const A = (n-2)*180/n; const r = a/(2*tan(PI/n)); const R = a/(2*sin(PI/n)); const d = n*(n-3)/2; return [S, P, A, r, R, d]; },
  },
  "perimeter-calculator": {
    in: [{"k":"s","l":"Sides","t":"list","d":"5,6,7,8"}],
    out: [{"k":"P","l":"Perimeter","u":""}],
    calc: ({ s }) => { const P = sum(s); return [P]; },
  },
  "pentagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"d","l":"Diagonal","u":"cm"},{"k":"h","l":"Height","u":"cm"}],
    calc: ({ a }) => { const S = 5*a**2/(4*tan(PI/5)); const P = 5*a; const d = a*(1+sqrt(5))/2; const h = a*sqrt(5+2*sqrt(5))/2; return [S, P, d, h]; },
  },
  "hexagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"D","l":"Corner to corner","u":"cm"},{"k":"d","l":"Flat to flat","u":"cm"}],
    calc: ({ a }) => { const S = 3*sqrt(3)/2*a**2; const P = 6*a; const D = 2*a; const d = sqrt(3)*a; return [S, P, D, d]; },
  },
  "heptagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"h","l":"Height","u":"cm"}],
    calc: ({ a }) => { const S = 7*a**2/(4*tan(PI/7)); const P = 7*a; const h = a/(2*tan(PI/14)); return [S, P, h]; },
  },
  "octagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"d","l":"Flat to flat","u":"cm"},{"k":"D","l":"Corner to corner","u":"cm"}],
    calc: ({ a }) => { const S = 2*(1+sqrt(2))*a**2; const P = 8*a; const d = a*(1+sqrt(2)); const D = a/sin(PI/8); return [S, P, d, D]; },
  },
  "decagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"D","l":"Corner to corner","u":"cm"}],
    calc: ({ a }) => { const S = 10*a**2/(4*tan(PI/10)); const P = 10*a; const D = a/sin(PI/10); return [S, P, D]; },
  },
  "dodecagon-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Perimeter","u":"cm"},{"k":"D","l":"Corner to corner","u":"cm"}],
    calc: ({ a }) => { const S = 3*(2+sqrt(3))*a**2; const P = 12*a; const D = a/sin(PI/12); return [S, P, D]; },
  },
  "irregular-polygon-area-calculator": {
    in: [{"k":"x","l":"x of the corners in order","t":"list","d":"0,4,5,1"},{"k":"y","l":"y of the corners in order","t":"list","d":"0,0,3,4"}],
    out: [{"k":"S","l":"Area","u":""},{"k":"P","l":"Perimeter","u":""}],
    calc: ({ x, y }) => { const S = (pairs(x,y),abs(sum(x.map((v,i)=>v*y[(i+1)%y.length]-x[(i+1)%x.length]*y[i])))/2); const P = sum(x.map((v,i)=>hypot(x[(i+1)%x.length]-v,y[(i+1)%y.length]-y[i]))); return [S, P]; },
  },
  "centroid-of-a-shape-calculator": {
    in: [{"k":"x","l":"x of the corners in order","t":"list","d":"0,4,4,0"},{"k":"y","l":"y of the corners in order","t":"list","d":"0,0,2,2"}],
    out: [{"k":"X","l":"Centroid x","u":""},{"k":"Y","l":"Centroid y","u":""}],
    calc: ({ x, y }) => { const c = (pairs(x,y),x.map((v,i)=>v*y[(i+1)%y.length]-x[(i+1)%x.length]*y[i])); const X = sum(x.map((v,i)=>(v+x[(i+1)%x.length])*c[i]))/(3*sum(c)); const Y = sum(y.map((v,i)=>(v+y[(i+1)%y.length])*c[i]))/(3*sum(c)); return [X, Y]; },
  },
  "star-shape-calculator": {
    solve: ["n","R","r"],
    in: [{"k":"n","l":"Points","t":"num","u":"","d":"5"},{"k":"R","l":"Centre to a tip","t":"num","u":"cm","d":"10"},{"k":"r","l":"Centre to an inner corner","t":"num","u":"cm","d":"4"}],
    out: [{"k":"S","l":"Area","u":"cm²"},{"k":"P","l":"Around the edge","u":"cm"}],
    calc: ({ n, R, r }) => { const S = n*R*r*sin(PI/n); const P = 2*n*sqrt(R**2+r**2-2*R*r*cos(PI/n)); return [S, P]; },
  },
  "eulers-formula-for-solids-calculator": {
    solve: ["V","F"],
    in: [{"k":"V","l":"Corners","t":"num","u":"","d":"8"},{"k":"F","l":"Faces","t":"num","u":"","d":"6"}],
    out: [{"k":"E","l":"Edges","u":""}],
    calc: ({ V, F }) => { const E = V+F-2; return [E]; },
  },
  "moment-of-inertia-of-an-area-calculator": {
    solve: ["b"],
    in: [{"k":"k","l":"Shape","t":"pick","o":[["Rectangle","Rectangle"],["Circle","Circle"],["Triangle","Triangle"]]},{"k":"b","l":"Width or diameter","t":"num","u":"cm","d":"10"},{"k":"h","l":"Height","opt":1,"t":"num","u":"cm","d":"20"}],
    out: [{"k":"I","l":"Second moment of area","u":"cm⁴"}],
    calc: ({ k, b, h }) => { const i = k==="Rectangle" ? b*h**3/12 : k==="Circle" ? PI*b**4/64 : b*h**3/36; const I = i; return [I]; },
  },
  "cube-volume-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"A","l":"Surface","u":"cm²"},{"k":"d","l":"Corner to corner","u":"cm"}],
    calc: ({ a }) => { const V = a**3; const A = 6*a**2; const d = a*sqrt(3); return [V, A, d]; },
  },
  "cube-surface-area-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Side","t":"num","u":"cm","d":"5"}],
    out: [{"k":"A","l":"Surface","u":"cm²"}],
    calc: ({ a }) => { const A = 6*a**2; return [A]; },
  },
  "cuboid-calculator": {
    solve: ["l","w","h"],
    in: [{"k":"l","l":"Length","t":"num","u":"cm","d":"6"},{"k":"w","l":"Width","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"3"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"V","l":"Volume","u":"cm³"},{"k":"d","l":"Corner to corner","u":"cm"}],
    calc: ({ l, w, h }) => { const A = 2*(l*w+l*h+w*h); const V = l*w*h; const d = sqrt(l**2+w**2+h**2); return [A, V, d]; },
  },
  "rectangular-prism-volume-calculator": {
    solve: ["l","w","h"],
    in: [{"k":"l","l":"Length","t":"num","u":"cm","d":"6"},{"k":"w","l":"Width","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"3"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"L","l":"In litres","u":"L"}],
    calc: ({ l, w, h }) => { const V = l*w*h; const L = l*w*h/1000; return [V, L]; },
  },
  "triangular-prism-calculator": {
    solve: ["b","h","l"],
    in: [{"k":"b","l":"Triangle base","t":"num","u":"cm","d":"6"},{"k":"h","l":"Triangle height","t":"num","u":"cm","d":"4"},{"k":"l","l":"Length","t":"num","u":"cm","d":"10"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ b, h, l }) => { const V = b*h/2*l; return [V]; },
  },
  "triangular-prism-surface-area-calculator": {
    solve: ["a","b","c","l"],
    in: [{"k":"a","l":"Triangle side a","t":"num","u":"cm","d":"3"},{"k":"b","l":"Triangle side b","t":"num","u":"cm","d":"4"},{"k":"c","l":"Triangle side c","t":"num","u":"cm","d":"5"},{"k":"l","l":"Length","t":"num","u":"cm","d":"10"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Sides only","u":"cm²"}],
    calc: ({ a, b, c, l }) => { const t = (need(a+b>c&&b+c>a&&a+c>b,"These sides can not close into a triangle."),sqrt((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c))/4); const A = 2*t+(a+b+c)*l; const L = (a+b+c)*l; return [A, L]; },
  },
  "trapezoidal-prism-volume-calculator": {
    solve: ["a","b","h","l"],
    in: [{"k":"a","l":"Long side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Short side","t":"num","u":"cm","d":"6"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"},{"k":"l","l":"Length","t":"num","u":"cm","d":"20"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ a, b, h, l }) => { const V = (a+b)/2*h*l; return [V]; },
  },
  "trapezoidal-prism-lateral-area-calculator": {
    solve: ["a","b","c","d","l"],
    in: [{"k":"a","l":"First side","t":"num","u":"cm","d":"10"},{"k":"b","l":"Second side","t":"num","u":"cm","d":"5"},{"k":"c","l":"Third side","t":"num","u":"cm","d":"6"},{"k":"d","l":"Fourth side","t":"num","u":"cm","d":"5"},{"k":"l","l":"Length","t":"num","u":"cm","d":"20"}],
    out: [{"k":"L","l":"Sides","u":"cm²"}],
    calc: ({ a, b, c, d, l }) => { const L = (a+b+c+d)*l; return [L]; },
  },
  "cylinder-volume-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"},{"k":"h","l":"Height","t":"num","u":"cm","d":"10"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"A","l":"Surface","u":"cm²"}],
    calc: ({ r, h }) => { const V = PI*r**2*h; const A = 2*PI*r*(r+h); return [V, A]; },
  },
  "cylinder-volume-in-gallons-calculator": {
    solve: ["d","h"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"in","d":"24"},{"k":"h","l":"Height","t":"num","u":"in","d":"36"}],
    out: [{"k":"g","l":"US gallons","u":""},{"k":"u","l":"UK gallons","u":""}],
    calc: ({ d, h }) => { const g = PI*d**2/4*h/231; const u = PI*d**2/4*h/277.4194; return [g, u]; },
  },
  "cylinder-volume-in-litres-calculator": {
    solve: ["d","h"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"cm","d":"60"},{"k":"h","l":"Height","t":"num","u":"cm","d":"90"}],
    out: [{"k":"L","l":"Volume","u":"L"}],
    calc: ({ d, h }) => { const L = PI*d**2/4*h/1000; return [L]; },
  },
  "cylinder-in-cubic-feet-calculator": {
    solve: ["d","h"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"ft","d":"4"},{"k":"h","l":"Height","t":"num","u":"ft","d":"6"}],
    out: [{"k":"V","l":"Volume","u":"ft³"}],
    calc: ({ d, h }) => { const V = PI*d**2/4*h; return [V]; },
  },
  "cylinder-in-cubic-yards-calculator": {
    solve: ["d","h"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"ft","d":"4"},{"k":"h","l":"Height","t":"num","u":"ft","d":"6"}],
    out: [{"k":"V","l":"Volume","u":"yd³"}],
    calc: ({ d, h }) => { const V = PI*d**2/4*h/27; return [V]; },
  },
  "cylinder-surface-area-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"},{"k":"h","l":"Height","t":"num","u":"cm","d":"10"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Side only","u":"cm²"}],
    calc: ({ r, h }) => { const A = 2*PI*r*(r+h); const L = 2*PI*r*h; return [A, L]; },
  },
  "cylinder-height-calculator": {
    solve: ["V","r"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"785.4"},{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"h","l":"Height","u":"cm"}],
    calc: ({ V, r }) => { const h = V/(PI*r**2); return [h]; },
  },
  "cylinder-radius-calculator": {
    solve: ["V","h"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"785.4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"10"}],
    out: [{"k":"r","l":"Radius","u":"cm"},{"k":"d","l":"Diameter","u":"cm"},{"k":"C","l":"Around","u":"cm"}],
    calc: ({ V, h }) => { const r = sqrt(V/(PI*h)); const d = 2*sqrt(V/(PI*h)); const C = 2*PI*sqrt(V/(PI*h)); return [r, d, C]; },
  },
  "hollow-cylinder-calculator": {
    solve: ["R","r","h"],
    in: [{"k":"R","l":"Outside radius","t":"num","u":"cm","d":"6"},{"k":"r","l":"Inside radius","t":"num","u":"cm","d":"5"},{"k":"h","l":"Height","t":"num","u":"cm","d":"10"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ R, r, h }) => { const V = PI*(R**2-r**2)*h; return [V]; },
  },
  "cone-volume-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"3"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"s","l":"Slant height","u":"cm"},{"k":"A","l":"Surface","u":"cm²"}],
    calc: ({ r, h }) => { const V = PI*r**2*h/3; const s = hypot(r,h); const A = PI*r*(r+hypot(r,h)); return [V, s, A]; },
  },
  "cone-surface-area-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"3"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Side only","u":"cm²"}],
    calc: ({ r, h }) => { const A = PI*r*(r+hypot(r,h)); const L = PI*r*hypot(r,h); return [A, L]; },
  },
  "cone-height-calculator": {
    solve: ["V","r"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"37.7"},{"k":"r","l":"Radius","t":"num","u":"cm","d":"3"}],
    out: [{"k":"h","l":"Height","u":"cm"}],
    calc: ({ V, r }) => { const h = 3*V/(PI*r**2); return [h]; },
  },
  "cone-radius-calculator": {
    solve: ["V","h"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"37.7"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"r","l":"Radius","u":"cm"},{"k":"d","l":"Diameter","u":"cm"}],
    calc: ({ V, h }) => { const r = sqrt(3*V/(PI*h)); const d = 2*sqrt(3*V/(PI*h)); return [r, d]; },
  },
  "cone-slant-height-calculator": {
    solve: ["r","h"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"3"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"s","l":"Slant height","u":"cm"}],
    calc: ({ r, h }) => { const s = hypot(r,h); return [s]; },
  },
  "truncated-cone-calculator": {
    solve: ["R","r","h"],
    in: [{"k":"R","l":"Big radius","t":"num","u":"cm","d":"6"},{"k":"r","l":"Small radius","t":"num","u":"cm","d":"3"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"s","l":"Slant height","u":"cm"},{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Side only","u":"cm²"}],
    calc: ({ R, r, h }) => { const V = PI*h/3*(R**2+R*r+r**2); const s = hypot(R-r,h); const A = PI*(R+r)*hypot(R-r,h)+PI*(R**2+r**2); const L = PI*(R+r)*hypot(R-r,h); return [V, s, A, L]; },
  },
  "sphere-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"A","l":"Surface","u":"cm²"},{"k":"C","l":"Around","u":"cm"}],
    calc: ({ r }) => { const V = 4/3*PI*r**3; const A = 4*PI*r**2; const C = 2*PI*r; return [V, A, C]; },
  },
  "sphere-volume-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Diameter","t":"num","u":"cm","d":"10"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ d }) => { const V = PI*d**3/6; return [V]; },
  },
  "sphere-surface-area-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"A","l":"Surface","u":"cm²"}],
    calc: ({ r }) => { const A = 4*PI*r**2; return [A]; },
  },
  "sphere-radius-calculator": {
    solve: ["V"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"523.6"}],
    out: [{"k":"r","l":"Radius","u":"cm"}],
    calc: ({ V }) => { const r = cbrt(3*V/(4*PI)); return [r]; },
  },
  "hemisphere-volume-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ r }) => { const V = 2/3*PI*r**3; return [V]; },
  },
  "hemisphere-area-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Radius","t":"num","u":"cm","d":"5"}],
    out: [{"k":"A","l":"Surface with the flat side","u":"cm²"},{"k":"C","l":"Curved part","u":"cm²"}],
    calc: ({ r }) => { const A = 3*PI*r**2; const C = 2*PI*r**2; return [A, C]; },
  },
  "ellipsoid-volume-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"First half width","t":"num","u":"cm","d":"5"},{"k":"b","l":"Second half width","t":"num","u":"cm","d":"4"},{"k":"c","l":"Third half width","t":"num","u":"cm","d":"3"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"A","l":"Surface, about","u":"cm²"}],
    calc: ({ a, b, c }) => { const V = 4/3*PI*a*b*c; const A = 4*PI*(((a*b)**1.6075+(a*c)**1.6075+(b*c)**1.6075)/3)**(1/1.6075); return [V, A]; },
  },
  "torus-volume-calculator": {
    solve: ["R","r"],
    in: [{"k":"R","l":"Centre to the middle of the tube","t":"num","u":"cm","d":"10"},{"k":"r","l":"Tube radius","t":"num","u":"cm","d":"3"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ R, r }) => { const V = 2*PI**2*R*r**2; return [V]; },
  },
  "torus-surface-area-calculator": {
    solve: ["R","r"],
    in: [{"k":"R","l":"Centre to the middle of the tube","t":"num","u":"cm","d":"10"},{"k":"r","l":"Tube radius","t":"num","u":"cm","d":"3"}],
    out: [{"k":"A","l":"Surface","u":"cm²"}],
    calc: ({ R, r }) => { const A = 4*PI**2*R*r; return [A]; },
  },
  "pyramid-volume-calculator": {
    solve: ["B","h"],
    in: [{"k":"B","l":"Base area","t":"num","u":"cm²","d":"36"},{"k":"h","l":"Height","t":"num","u":"cm","d":"8"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ B, h }) => { const V = B*h/3; return [V]; },
  },
  "square-pyramid-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"6"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"V","l":"Volume","u":"cm³"},{"k":"s","l":"Slant height","u":"cm"}],
    calc: ({ a, h }) => { const A = a**2+2*a*hypot(a/2,h); const V = a**2*h/3; const s = hypot(a/2,h); return [A, V, s]; },
  },
  "square-pyramid-volume-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"6"},{"k":"h","l":"Height","t":"num","u":"cm","d":"4"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ a, h }) => { const V = a**2*h/3; return [V]; },
  },
  "square-pyramid-height-calculator": {
    solve: ["V","a"],
    in: [{"k":"V","l":"Volume","t":"num","u":"cm³","d":"48"},{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"6"}],
    out: [{"k":"h","l":"Height","u":"cm"}],
    calc: ({ V, a }) => { const h = 3*V/a**2; return [h]; },
  },
  "rectangular-pyramid-volume-calculator": {
    solve: ["l","w","h"],
    in: [{"k":"l","l":"Base length","t":"num","u":"cm","d":"6"},{"k":"w","l":"Base width","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"5"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ l, w, h }) => { const V = l*w*h/3; return [V]; },
  },
  "rectangular-pyramid-surface-area-calculator": {
    solve: ["l","w","h"],
    in: [{"k":"l","l":"Base length","t":"num","u":"cm","d":"6"},{"k":"w","l":"Base width","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"5"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Sides only","u":"cm²"}],
    calc: ({ l, w, h }) => { const A = l*w+l*hypot(w/2,h)+w*hypot(l/2,h); const L = l*hypot(w/2,h)+w*hypot(l/2,h); return [A, L]; },
  },
  "triangular-pyramid-volume-calculator": {
    solve: ["b","t","h"],
    in: [{"k":"b","l":"Triangle base","t":"num","u":"cm","d":"6"},{"k":"t","l":"Triangle height","t":"num","u":"cm","d":"4"},{"k":"h","l":"Pyramid height","t":"num","u":"cm","d":"5"}],
    out: [{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ b, t, h }) => { const V = b*t/2*h/3; return [V]; },
  },
  "tetrahedron-volume-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Edge","t":"num","u":"cm","d":"6"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"A","l":"Surface","u":"cm²"},{"k":"h","l":"Height","u":"cm"}],
    calc: ({ a }) => { const V = a**3/(6*sqrt(2)); const A = sqrt(3)*a**2; const h = a*sqrt(2/3); return [V, A, h]; },
  },
  "hexagonal-pyramid-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"9"}],
    out: [{"k":"V","l":"Volume","u":"cm³"},{"k":"B","l":"Base area","u":"cm²"}],
    calc: ({ a, h }) => { const V = sqrt(3)/2*a**2*h; const B = 3*sqrt(3)/2*a**2; return [V, B]; },
  },
  "hexagonal-pyramid-surface-area-calculator": {
    solve: ["a","h"],
    in: [{"k":"a","l":"Side of the base","t":"num","u":"cm","d":"4"},{"k":"h","l":"Height","t":"num","u":"cm","d":"9"}],
    out: [{"k":"A","l":"Surface","u":"cm²"},{"k":"L","l":"Sides only","u":"cm²"}],
    calc: ({ a, h }) => { const A = 3*sqrt(3)/2*a**2+3*a*sqrt(h**2+3*a**2/4); const L = 3*a*sqrt(h**2+3*a**2/4); return [A, L]; },
  },
  "parallelepiped-volume-calculator": {
    in: [{"k":"a","l":"First edge","t":"text","d":"2, 0, 0"},{"k":"b","l":"Second edge","t":"text","d":"0, 3, 0"},{"k":"c","l":"Third edge","t":"text","d":"1, 1, 4"}],
    out: [{"k":"V","l":"Volume","u":""}],
    calc: ({ a, b, c }) => { const V = (() => {const m=[a,b,c].map(t=>t.split(/[\s,]+/).filter(Boolean).map(unfrac));need(m.every(r=>r.length===3),"Give three numbers for each edge.");return abs(det(m));})(); return [V]; },
  },
  "cross-sectional-area-calculator": {
    solve: ["a"],
    in: [{"k":"k","l":"Shape","t":"pick","o":[["Round pipe","Round pipe"],["Solid round","Solid round"],["Solid box","Solid box"],["Box tube","Box tube"]]},{"k":"a","l":"Width or diameter","t":"num","u":"cm","d":"10"},{"k":"b","l":"Height","opt":1,"t":"num","u":"cm","d":"10"},{"k":"t","l":"Wall thickness","opt":1,"t":"num","u":"cm","d":"1"}],
    out: [{"k":"A","l":"Area","u":"cm²"}],
    calc: ({ k, a, b, t }) => { const A = k==="Round pipe" ? PI/4*(a**2-(a-2*t)**2) : k==="Solid round" ? PI/4*a**2 : k==="Solid box" ? a*b : a*b-(a-2*t)*(b-2*t); return [A]; },
  },
  "surface-area-to-volume-ratio-calculator": {
    solve: ["a"],
    in: [{"k":"k","l":"Shape","t":"pick","o":[["Cube","Cube"],["Sphere","Sphere"]]},{"k":"a","l":"Side or diameter","t":"num","u":"cm","d":"5"}],
    out: [{"k":"r","l":"Ratio","u":"1/cm"},{"k":"A","l":"Surface","u":"cm²"},{"k":"V","l":"Volume","u":"cm³"}],
    calc: ({ k, a }) => { const r = 6/a; const A = k==="Cube" ? 6*a**2 : PI*a**2; const V = k==="Cube" ? a**3 : PI/6*a**3; return [r, A, V]; },
  },
  "spiral-length-calculator": {
    solve: ["D","d","t"],
    in: [{"k":"D","l":"Outside diameter","t":"num","u":"cm","d":"10"},{"k":"d","l":"Inside diameter","t":"num","u":"cm","d":"4"},{"k":"t","l":"Thickness of a layer","t":"num","u":"mm","d":"0.5"}],
    out: [{"k":"L","l":"Length","u":"m"},{"k":"n","l":"Turns","u":""}],
    calc: ({ D, d, t }) => { const L = PI*(D**2-d**2)/4/(t/10)/100; const n = (D-d)/2/(t/10); return [L, n]; },
  },
  "mobius-strip-calculator": {
    solve: ["L","w"],
    in: [{"k":"L","l":"Strip length","t":"num","u":"cm","d":"30"},{"k":"w","l":"Strip width","t":"num","u":"cm","d":"3"}],
    out: [{"k":"A","l":"Area you can paint without lifting the brush","u":"cm²"},{"k":"E","l":"Length of its single edge","u":"cm"},{"k":"r","l":"Is it long enough to twist?","u":""}],
    calc: ({ L, w }) => { const A = 2*L*w; const E = 2*L; const r = L/w>sqrt(3) ? "Yes" : "No, it must be more than 1.73 times as long as wide"; return [A, E, r]; },
  },
  "cycloid-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Wheel radius","t":"num","u":"cm","d":"10"}],
    out: [{"k":"L","l":"Length of one arch","u":"cm"},{"k":"S","l":"Area under one arch","u":"cm²"},{"k":"w","l":"Width of an arch","u":"cm"}],
    calc: ({ r }) => { const L = 8*r; const S = 3*PI*r**2; const w = 2*PI*r; return [L, S, w]; },
  },
  "catenary-calculator": {
    solve: ["a","x"],
    in: [{"k":"a","l":"Shape number a","t":"num","u":"m","d":"10"},{"k":"x","l":"Distance from the lowest point","t":"num","u":"m","d":"5"}],
    out: [{"k":"y","l":"Height","u":"m"},{"k":"s","l":"Rise above the lowest point","u":"m"},{"k":"L","l":"Chain length to here","u":"m"}],
    calc: ({ a, x }) => { const y = a*cosh(x/a); const s = a*cosh(x/a)-a; const L = a*sinh(x/a); return [y, s, L]; },
  },
  "great-circle-distance-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"First latitude","t":"num","u":"°","d":"28.61"},{"k":"b","l":"First longitude","t":"num","u":"°","d":"77.21"},{"k":"c","l":"Second latitude","t":"num","u":"°","d":"51.51"},{"k":"d","l":"Second longitude","t":"num","u":"°","d":"-0.13"}],
    out: [{"k":"D","l":"Distance","u":"km"},{"k":"B","l":"Direction to start in","u":"°"}],
    calc: ({ a, b, c, d }) => { const h = sind((c-a)/2)**2+cosd(a)*cosd(c)*sind((d-b)/2)**2; const D = 2*6371*asin(sqrt(h)); const B = mod(deg(atan2(sind(d-b)*cosd(c),cosd(a)*sind(c)-sind(a)*cosd(c)*cosd(d-b))),360); return [D, B]; },
  },
};
like(ALL, "abc-triangle-calculator", "triangle-solver", {"set":{"a":"5","b":"6","c":"7"},"order":[1,2,3,0,4],"solve":["a","b","c"]});
like(ALL, "sss-triangle-calculator", "triangle-solver", {"set":{"a":"9","b":"10","c":"11"},"solve":["a","b","c"]});
like(ALL, "triangle-length-calculator", "triangle-solver", {"set":{"a":"6","b":"6","c":"8"},"order":[4,0,1,2,3],"solve":["a","b","c"]});
like(ALL, "triangulation-calculator", "triangle-solver", {"set":{"a":"120","b":"150","c":"100"},"order":[1,2,3,0,4],"solve":["a","b","c"]});
like(ALL, "classifying-triangles-calculator", "classify-a-triangle-calculator", {"set":{"a":"5","b":"5","c":"8"}});
like(ALL, "is-it-a-right-triangle-calculator", "classify-a-triangle-calculator", {"set":{"a":"8","b":"15","c":"17"},"order":[1,0],"solve":["a","b","c"]});
like(ALL, "obtuse-triangle-calculator", "classify-a-triangle-calculator", {"set":{"a":"4","b":"6","c":"9"},"order":[1,0],"solve":["a","b","c"]});
like(ALL, "area-obtuse-triangle-calculator", "oblique-triangle-area-calculator", {"set":{"a":"6","b":"8","C":"130"},"solve":["a","b","C"]});
like(ALL, "oblique-triangle-calculator", "oblique-triangle-area-calculator", {"set":{"a":"10","b":"7","C":"50"},"solve":["a","b","C"]});
like(ALL, "square-footage-circle-calculator", "area-of-a-circle-calculator", {"set":{"r":"6"},"units":{"r":"ft","A":"ft²"},"solve":["r"]});
like(ALL, "square-inches-of-a-circle-calculator", "area-of-a-circle-calculator", {"set":{"r":"7"},"units":{"r":"in","A":"in²"},"solve":["r"]});
like(ALL, "area-of-a-trapezoid-calculator", "trapezoid-calculator", {"set":{"a":"12","b":"7","h":"5"},"solve":["a","b","h"]});
like(ALL, "area-quadrilateral-calculator", "quadrilateral-calculator", {"set":{"a":"8","b":"5","c":"9","d":"6"},"solve":["a","b","c","d","T"]});
like(ALL, "perimeter-quadrilateral-calculator", "quadrilateral-calculator", {"set":{"a":"4","b":"7","c":"6","d":"9"},"order":[1,0],"solve":["a","b","c","d"]});
like(ALL, "perimeter-of-a-triangle-with-vertices-calculator", "triangle-from-coordinates-calculator", {"set":{"c":"5","e":"2","f":"6"},"order":[1,0],"solve":["c","e","f"]});
like(ALL, "area-triangle-sas-calculator", "sas-triangle-calculator", {"set":{"a":"6","b":"9","C":"40"},"order":[1,0,2,3],"solve":["a","b","C"]});
like(ALL, "triangle-side-angle-calculator", "sas-triangle-calculator", {"set":{"a":"10","b":"12","C":"75"},"order":[0,2,3,1],"solve":["a","b","C"]});
like(ALL, "check-similarity-in-right-triangles-calculator", "similar-right-triangles-calculator", {"set":{"a":"5","b":"12","c":"10","d":"24"}});
like(ALL, "triangle-vertices-calculator", "circumcenter-of-a-triangle-calculator", {"set":{"c":"4","e":"1","f":"5"},"solve":["c"]});
like(ALL, "lateral-area-of-cone-calculator", "cone-surface-area-calculator", {"set":{"r":"5","h":"12"},"order":[1,0],"solve":["r","h"]});
like(ALL, "right-circular-cone-calculator", "cone-volume-calculator", {"set":{"r":"5","h":"12"},"solve":["r","h"]});
like(ALL, "cosine-triangle-calculator", "law-of-cosines-calculator", {"set":{"a":"5","b":"6","C":"60"},"solve":["a","b","C"]});
like(ALL, "cube-v-a-d-calculator", "cube-volume-calculator", {"set":{"a":"4"},"order":[0,1,2],"solve":["a"]});
like(ALL, "cubic-in-cylinder-calculator", "cylinder-volume-calculator", {"set":{"r":"3","h":"8"},"units":{"r":"in","h":"in","V":"in³"},"solve":["r","h"]});
like(ALL, "right-cylinder-calculator", "cylinder-volume-calculator", {"set":{"r":"4","h":"7"},"solve":["r","h"]});
like(ALL, "cuboid-surface-area-calculator", "cuboid-calculator", {"set":{"l":"10","w":"5","h":"2"},"solve":["l","w","h"]});
like(ALL, "cuboid-volume-calculator", "cuboid-calculator", {"set":{"l":"30","w":"20","h":"15"},"order":[1,0,2],"solve":["l","w","h"]});
like(ALL, "rectangular-prism-calculator", "cuboid-calculator", {"set":{"l":"7","w":"5","h":"4"},"order":[1,0,2],"solve":["l","w","h"]});
like(ALL, "surface-area-rectangular-prism-calculator", "cuboid-calculator", {"set":{"l":"9","w":"6","h":"5"},"solve":["l","w","h"]});
like(ALL, "cylinder-diameter-calculator", "cylinder-radius-calculator", {"set":{"V":"1000","h":"12"},"order":[1,0,2],"solve":["V","h"]});
like(ALL, "radius-of-cylinder-calculator", "cylinder-radius-calculator", {"set":{"V":"500","h":"8"},"solve":["V","h"]});
like(ALL, "decagon-area-calculator", "decagon-calculator", {"set":{"a":"8"},"solve":["a"]});
like(ALL, "radius-of-cone-calculator", "cone-radius-calculator", {"set":{"V":"100","h":"6"},"solve":["V","h"]});
like(ALL, "length-and-width-of-rectangle-given-perimeter-calculator", "rectangle-sides-calculator", {"set":{"S":"60","P":"32"},"solve":["S","P"]});
like(ALL, "dodecagon-area-calculator", "dodecagon-calculator", {"set":{"a":"4"},"solve":["a"]});
like(ALL, "ellipse-area-calculator", "ellipse-calculator", {"set":{"a":"8","b":"5"},"solve":["a","b"]});
like(ALL, "ellipse-circumference-calculator", "ellipse-calculator", {"set":{"a":"7","b":"4"},"order":[1,0,2,3],"solve":["a","b"]});
like(ALL, "ellipse-perimeter-calculator", "ellipse-calculator", {"set":{"a":"12","b":"9"},"order":[1,0,2,3],"solve":["a","b"]});
like(ALL, "equilateral-triangle-area-calculator", "equilateral-triangle-calculator", {"set":{"a":"10"},"solve":["a"]});
like(ALL, "interior-and-exterior-triangle-angles-calculator", "exterior-angles-of-a-triangle-calculator", {"set":{"A":"45","B":"75"},"order":[3,1,2,0],"solve":["A","B"]});
like(ALL, "frustum-cone-area-calculator", "truncated-cone-calculator", {"set":{"R":"8","r":"5","h":"6"},"order":[2,3,0,1],"solve":["R","r","h"]});
like(ALL, "truncated-cone-volume-calculator", "truncated-cone-calculator", {"set":{"R":"15","r":"10","h":"30"},"solve":["R","r","h"]});
like(ALL, "heptagon-area-calculator", "heptagon-calculator", {"set":{"a":"6"},"solve":["a"]});
like(ALL, "volume-hexagonal-pyramid-calculator", "hexagonal-pyramid-calculator", {"set":{"a":"5","h":"12"},"solve":["a","h"]});
like(ALL, "isosceles-right-triangle-hypotenuse-calculator", "45-45-90-triangle-calculator", {"set":{"a":"7"},"solve":["a"]});
like(ALL, "triangle-45-45-90-calculator", "45-45-90-triangle-calculator", {"set":{"a":"10"},"order":[1,2,0],"solve":["a"]});
like(ALL, "isosceles-trapezoid-area-calculator", "isosceles-trapezoid-calculator", {"set":{"a":"14","b":"8","c":"5"},"solve":["a","b","c"]});
like(ALL, "isosceles-triangle-a-calculator", "isosceles-triangle-calculator", {"set":{"a":"7","b":"4"},"order":[4,3,0,1,2],"solve":["a","b"]});
like(ALL, "isosceles-triangle-area-calculator", "isosceles-triangle-calculator", {"set":{"a":"10","b":"12"},"solve":["a","b"]});
like(ALL, "isosceles-triangle-height-calculator", "isosceles-triangle-calculator", {"set":{"a":"13","b":"10"},"order":[1,0,2,3,4],"solve":["a","b"]});
like(ALL, "surface-area-of-cylinder-calculator", "cylinder-surface-area-calculator", {"set":{"r":"4","h":"11"},"solve":["r","h"]});
like(ALL, "sin-triangle-calculator", "law-of-sines-calculator", {"set":{"a":"8","A":"40","B":"65"},"solve":["a","A","B"]});
like(ALL, "width-of-a-rectangle-calculator", "rectangle-length-calculator", {"set":{"S":"96","b":"12"},"solve":["S","b"]});
like(ALL, "length-width-area-rectangle-calculator", "rectangle-calculator", {"set":{"a":"12","b":"9"},"solve":["a","b"]});
like(ALL, "square-feet-of-rectangle-calculator", "rectangle-calculator", {"set":{"a":"14","b":"11"},"units":{"a":"ft","b":"ft","S":"ft²"},"solve":["a","b"]});
like(ALL, "surface-area-of-a-rectangle-calculator", "rectangle-calculator", {"set":{"a":"25","b":"16"},"solve":["a","b"]});
like(ALL, "quarter-circle-area-calculator", "quarter-circle-calculator", {"set":{"r":"6"},"solve":["r"]});
like(ALL, "quarter-circle-perimeter-calculator", "quarter-circle-calculator", {"set":{"r":"8"},"order":[1,0],"solve":["r"]});
like(ALL, "regular-polygon-area-calculator", "regular-polygon-calculator", {"set":{"n":"8","a":"5"},"solve":["n","a"]});
like(ALL, "regular-polygon-perimeter-calculator", "regular-polygon-calculator", {"set":{"n":"5","a":"7"},"order":[1,0,2,3,4,5],"solve":["n","a"]});
like(ALL, "surface-area-of-a-rectangular-pyramid-calculator", "rectangular-pyramid-surface-area-calculator", {"set":{"l":"8","w":"5","h":"6"},"solve":["l","w","h"]});
like(ALL, "right-square-pyramid-calculator", "square-pyramid-calculator", {"set":{"a":"10","h":"12"},"order":[1,0,2],"solve":["a","h"]});
like(ALL, "surface-area-of-square-pyramid-calculator", "square-pyramid-calculator", {"set":{"a":"8","h":"3"},"solve":["a","h"]});
like(ALL, "right-trapezoid-area-calculator", "right-trapezoid-calculator", {"set":{"a":"12","b":"8","h":"5"},"solve":["a","b","h"]});
like(ALL, "scalene-triangle-area-calculator", "scalene-triangle-calculator", {"set":{"a":"7","b":"9","c":"12"},"solve":["a","b","c"]});
like(ALL, "solve-similar-triangles-calculator", "similar-triangles-calculator", {"set":{"a":"3","b":"7.5","c":"5"},"solve":["a","b","c"]});
like(ALL, "triangle-scale-factor-calculator", "similar-triangles-calculator", {"set":{"a":"5","b":"8","c":"7"},"order":[1,0,2],"solve":["a","b"]});
like(ALL, "slant-height-of-cone-calculator", "cone-slant-height-calculator", {"set":{"r":"6","h":"8"},"solve":["r","h"]});
like(ALL, "triangle-sum-theorem-calculator", "triangle-angle-sum-calculator", {"set":{"A":"35","B":"85"},"solve":["A","B"]});
like(ALL, "volume-of-a-triangular-prism-calculator", "triangular-prism-calculator", {"set":{"b":"8","h":"5","l":"12"},"solve":["b","h","l"]});
export default ALL;
