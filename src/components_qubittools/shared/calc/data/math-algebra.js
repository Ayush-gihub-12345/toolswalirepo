// Made from calculators/math-algebra.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { charpoly, clamp, cofactors, cosd, cx, deg, det, divisors, frac, gcd, int, matrix, minv, mmul, mod, mtext, need, nullspace, num, pairs, poly, polyval, rad, roots, round, rref, sind, sorted, square, sum, table, tand, transpose } from "../lib.js";
import { cross, dot, eigenpairs, linear, lu, norm, qr, svd, vtext } from "../vectors.js";
const { PI, abs, acos, asin, atan, atan2, cos, cosh, floor, hypot, max, min, sign, sin, sinh, sqrt, tanh } = Math;
const ALL = {
  "midpoint-calculator": {
    solve: ["a","c"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"2"},{"k":"b","l":"First y","t":"num","u":"","d":"3"},{"k":"c","l":"Second x","t":"num","u":"","d":"8"},{"k":"d","l":"Second y","t":"num","u":"","d":"7"}],
    out: [{"k":"x","l":"Middle x","u":""},{"k":"y","l":"Middle y","u":""}],
    how: [["x","(a+c)/2"],["y","(b+d)/2"]],
    calc: ({ a, b, c, d }, see) => { const x = (a+c)/2; const y = (b+d)/2; see?.({ x, y }); return [x, y]; },
  },
  "endpoint-calculator": {
    solve: ["a","c"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"2"},{"k":"b","l":"First y","t":"num","u":"","d":"3"},{"k":"c","l":"Middle x","t":"num","u":"","d":"5"},{"k":"d","l":"Middle y","t":"num","u":"","d":"5"}],
    out: [{"k":"x","l":"Other end x","u":""},{"k":"y","l":"Other end y","u":""}],
    how: [["x","2*c-a"],["y","2*d-b"]],
    calc: ({ a, b, c, d }, see) => { const x = 2*c-a; const y = 2*d-b; see?.({ x, y }); return [x, y]; },
  },
  "coordinate-grid-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"1"},{"k":"b","l":"First y","t":"num","u":"","d":"2"},{"k":"c","l":"Second x","t":"num","u":"","d":"4"},{"k":"d","l":"Second y","t":"num","u":"","d":"6"}],
    out: [{"k":"D","l":"Distance","u":""},{"k":"m","l":"Slope","u":""},{"k":"M","l":"Middle","u":""}],
    how: [["D","hypot(c-a,d-b)"],["m","c===a ? \"Straight up\" : (d-b)/(c-a)"],["M","`(${num((a+c)/2)}, ${num((b+d)/2)})`"]],
    calc: ({ a, b, c, d }, see) => { const D = hypot(c-a,d-b); const m = c===a ? "Straight up" : (d-b)/(c-a); const M = `(${num((a+c)/2)}, ${num((b+d)/2)})`; see?.({ D, m, M }); return [D, m, M]; },
  },
  "gradient-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"1"},{"k":"b","l":"First y","t":"num","u":"","d":"2"},{"k":"c","l":"Second x","t":"num","u":"","d":"4"},{"k":"d","l":"Second y","t":"num","u":"","d":"8"}],
    out: [{"k":"m","l":"Gradient","u":""},{"k":"A","l":"Angle","u":"°"}],
    how: [["m","(d-b)/(c-a)"],["A","deg(atan((d-b)/(c-a)))"]],
    calc: ({ a, b, c, d }, see) => { const m = (d-b)/(c-a); const A = deg(atan((d-b)/(c-a))); see?.({ m, A }); return [m, A]; },
  },
  "y-intercept-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"1"},{"k":"b","l":"First y","t":"num","u":"","d":"5"},{"k":"c","l":"Second x","t":"num","u":"","d":"3"},{"k":"d","l":"Second y","t":"num","u":"","d":"9"}],
    out: [{"k":"k","l":"Crosses the y axis at","u":""},{"k":"x","l":"Crosses the x axis at","u":""}],
    how: [["k","b-(d-b)/(c-a)*a"],["x","a-b*(c-a)/(d-b)"]],
    calc: ({ a, b, c, d }, see) => { const k = b-(d-b)/(c-a)*a; const x = a-b*(c-a)/(d-b); see?.({ k, x }); return [k, x]; },
  },
  "slope-intercept-form-calculator": {
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"1"},{"k":"b","l":"First y","t":"num","u":"","d":"5"},{"k":"c","l":"Second x","t":"num","u":"","d":"3"},{"k":"d","l":"Second y","t":"num","u":"","d":"9"}],
    out: [{"k":"r","l":"Line","u":""},{"k":"m","l":"Slope","u":""},{"k":"k","l":"Crosses the y axis at","u":""}],
    how: [["r","(need(a!==c,\"This line goes straight up.\"),`y = ${poly([(d-b)/(c-a),b-(d-b)/(c-a)*a])}`)"],["m","(d-b)/(c-a)"],["k","b-(d-b)/(c-a)*a"]],
    calc: ({ a, b, c, d }, see) => { const r = (need(a!==c,"This line goes straight up."),`y = ${poly([(d-b)/(c-a),b-(d-b)/(c-a)*a])}`); const m = (d-b)/(c-a); const k = b-(d-b)/(c-a)*a; see?.({ r, m, k }); return [r, m, k]; },
  },
  "point-slope-form-calculator": {
    in: [{"k":"a","l":"Point x","t":"num","u":"","d":"2"},{"k":"b","l":"Point y","t":"num","u":"","d":"5"},{"k":"m","l":"Slope","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Point-slope form","u":""},{"k":"s","l":"Slope-intercept form","u":""}],
    how: [["r","`y ${b<0 ? \"+\" : \"−\"} ${num(abs(b))} = ${num(m)}(x ${a<0 ? \"+\" : \"−\"} ${num(abs(a))})`"],["s","`y = ${poly([m,b-m*a])}`"]],
    calc: ({ a, b, m }, see) => { const r = `y ${b<0 ? "+" : "−"} ${num(abs(b))} = ${num(m)}(x ${a<0 ? "+" : "−"} ${num(abs(a))})`; const s = `y = ${poly([m,b-m*a])}`; see?.({ r, s }); return [r, s]; },
  },
  "standard-form-to-slope-intercept-form-calculator": {
    in: [{"k":"A","l":"A","t":"num","u":"","d":"2"},{"k":"B","l":"B","t":"num","u":"","d":"3"},{"k":"C","l":"C","t":"num","u":"","d":"-6"}],
    out: [{"k":"r","l":"Line","u":""},{"k":"m","l":"Slope","u":""},{"k":"k","l":"Crosses the y axis at","u":""}],
    how: [["r","(need(B!==0,\"This line goes straight up.\"),`y = ${poly([-A/B,-C/B])}`)"],["m","-A/B"],["k","-C/B"]],
    calc: ({ A, B, C }, see) => { const r = (need(B!==0,"This line goes straight up."),`y = ${poly([-A/B,-C/B])}`); const m = -A/B; const k = -C/B; see?.({ r, m, k }); return [r, m, k]; },
  },
  "parallel-line-calculator": {
    in: [{"k":"m","l":"Slope of the line","t":"num","u":"","d":"2"},{"k":"k","l":"It crosses the y axis at","t":"num","u":"","d":"1"},{"k":"a","l":"Point x","t":"num","u":"","d":"3"},{"k":"b","l":"Point y","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Parallel line","u":""},{"k":"d","l":"Distance between the lines","u":""}],
    how: [["r","`y = ${poly([m,b-m*a])}`"],["d","abs(b-m*a-k)/sqrt(m^2+1)"]],
    calc: ({ m, k, a, b }, see) => { const r = `y = ${poly([m,b-m*a])}`; const d = abs(b-m*a-k)/sqrt(m**2+1); see?.({ r, d }); return [r, d]; },
  },
  "perpendicular-line-calculator": {
    in: [{"k":"m","l":"Slope of the line","t":"num","u":"","d":"2"},{"k":"k","l":"It crosses the y axis at","t":"num","u":"","d":"1"},{"k":"a","l":"Point x","t":"num","u":"","d":"4"},{"k":"b","l":"Point y","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Perpendicular line","u":""},{"k":"x","l":"Lines meet at x","u":""},{"k":"y","l":"Lines meet at y","u":""}],
    how: [["r","m===0 ? `x = ${num(a)}` : `y = ${poly([-1/m,b+a/m])}`"],["x","(b*m+a-m*k)/(m^2+1)"],["y","m*(b*m+a-m*k)/(m^2+1)+k"]],
    calc: ({ m, k, a, b }, see) => { const r = m===0 ? `x = ${num(a)}` : `y = ${poly([-1/m,b+a/m])}`; const x = (b*m+a-m*k)/(m**2+1); const y = m*(b*m+a-m*k)/(m**2+1)+k; see?.({ r, x, y }); return [r, x, y]; },
  },
  "intersection-of-two-lines-calculator": {
    solve: ["a","b","d"],
    in: [{"k":"a","l":"First slope","t":"num","u":"","d":"2"},{"k":"b","l":"First crosses y at","t":"num","u":"","d":"1"},{"k":"c","l":"Second slope","t":"num","u":"","d":"-1"},{"k":"d","l":"Second crosses y at","t":"num","u":"","d":"7"}],
    out: [{"k":"x","l":"Cross at x","u":""},{"k":"y","l":"Cross at y","u":""},{"k":"A","l":"Angle between them","u":"°"}],
    how: [["x","(need(a!==c,\"These lines are parallel.\"),(d-b)/(a-c))"],["y","a*(d-b)/(a-c)+b"],["A","a*c===-1 ? 90 : deg(atan(abs((a-c)/(1+a*c))))"]],
    calc: ({ a, b, c, d }, see) => { const x = (need(a!==c,"These lines are parallel."),(d-b)/(a-c)); const y = a*(d-b)/(a-c)+b; const A = a*c===-1 ? 90 : deg(atan(abs((a-c)/(1+a*c)))); see?.({ x, y, A }); return [x, y, A]; },
  },
  "directed-line-segment-calculator": {
    solve: ["a","c","m","n"],
    in: [{"k":"a","l":"Start x","t":"num","u":"","d":"1"},{"k":"b","l":"Start y","t":"num","u":"","d":"2"},{"k":"c","l":"End x","t":"num","u":"","d":"7"},{"k":"d","l":"End y","t":"num","u":"","d":"11"},{"k":"m","l":"First part","t":"num","u":"","d":"1"},{"k":"n","l":"Second part","t":"num","u":"","d":"2"}],
    out: [{"k":"x","l":"Point x","u":""},{"k":"y","l":"Point y","u":""}],
    how: [["x","a+(c-a)*m/(m+n)"],["y","b+(d-b)*m/(m+n)"]],
    calc: ({ a, b, c, d, m, n }, see) => { const x = a+(c-a)*m/(m+n); const y = b+(d-b)*m/(m+n); see?.({ x, y }); return [x, y]; },
  },
  "segment-addition-calculator": {
    solve: ["a","c"],
    in: [{"k":"a","l":"First part AB","t":"num","u":"","d":"5"},{"k":"c","l":"Whole line AC","t":"num","u":"","d":"12"}],
    out: [{"k":"b","l":"Second part BC","u":""}],
    how: [["b","c-a"]],
    f: ["AB + BC = AC"],
    calc: ({ a, c }, see) => { const b = c-a; see?.({ b }); return [b]; },
  },
  "manhattan-distance-calculator": {
    in: [{"k":"a","l":"First point","t":"list","d":"1,2,3"},{"k":"b","l":"Second point","t":"list","d":"4,0,8"}],
    out: [{"k":"D","l":"Distance","u":""},{"k":"s","l":"Straight distance","u":""}],
    how: [["D","(need(a.length===b.length,\"Both points need the same number of values.\"),sum(a.map((x,i)=>abs(x-b[i]))))"],["s","sqrt(sum(a.map((x,i)=>(x-b[i])^2)))"]],
    calc: ({ a, b }, see) => { const D = (need(a.length===b.length,"Both points need the same number of values."),sum(a.map((x,i)=>abs(x-b[i])))); const s = sqrt(sum(a.map((x,i)=>(x-b[i])**2))); see?.({ D, s }); return [D, s]; },
  },
  "rotation-calculator": {
    solve: ["y","A"],
    in: [{"k":"x","l":"Point x","t":"num","u":"","d":"3"},{"k":"y","l":"Point y","t":"num","u":"","d":"4"},{"k":"A","l":"Turn to the left","t":"num","u":"°","d":"90"},{"k":"a","l":"Around x","opt":1,"t":"num","u":"","d":"0"},{"k":"b","l":"Around y","opt":1,"t":"num","u":"","d":"0"}],
    out: [{"k":"u","l":"New x","u":""},{"k":"v","l":"New y","u":""}],
    how: [["u","a+(x-a)*cosd(A)-(y-b)*sind(A)"],["v","b+(x-a)*sind(A)+(y-b)*cosd(A)"]],
    calc: ({ x, y, A, a, b }, see) => { const u = a+(x-a)*cosd(A)-(y-b)*sind(A); const v = b+(x-a)*sind(A)+(y-b)*cosd(A); see?.({ u, v }); return [u, v]; },
  },
  "centre-of-mass-calculator": {
    in: [{"k":"m","l":"Masses","t":"list","d":"2,3,5"},{"k":"x","l":"x of each","t":"list","d":"0,4,2"},{"k":"y","l":"y of each","opt":1,"t":"list","d":"0,0,6"}],
    out: [{"k":"X","l":"Centre x","u":""},{"k":"Y","l":"Centre y","u":""}],
    how: [["X","(pairs(m,x),sum(m.map((v,i)=>v*x[i]))/sum(m))"],["Y","y&&y.length===m.length ? sum(m.map((v,i)=>v*y[i]))/sum(m) : 0"]],
    calc: ({ m, x, y }, see) => { const X = (pairs(m,x),sum(m.map((v,i)=>v*x[i]))/sum(m)); const Y = y&&y.length===m.length ? sum(m.map((v,i)=>v*y[i]))/sum(m) : 0; see?.({ X, Y }); return [X, Y]; },
  },
  "corner-points-calculator": {
    in: [{"k":"a","l":"First line, x number","t":"num","u":"","d":"1"},{"k":"b","l":"First line, y number","t":"num","u":"","d":"1"},{"k":"c","l":"First line, at most","t":"num","u":"","d":"10"},{"k":"d","l":"Second line, x number","t":"num","u":"","d":"2"},{"k":"e","l":"Second line, y number","t":"num","u":"","d":"1"},{"k":"f","l":"Second line, at most","t":"num","u":"","d":"16"},{"k":"p","l":"Worth of each x","opt":1,"t":"num","u":"","d":"3"},{"k":"q","l":"Worth of each y","opt":1,"t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Corners","u":""},{"k":"m","l":"Best worth","u":""},{"k":"w","l":"Best corner","u":""}],
    how: [["P","{const L=[[a,b,c],[d,e,f],[1,0,0],[0,1,0]],o=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const D=L[i][0]*L[j][1]-L[i][1]*L[j][0];if(!D)continue;const x=(L[i][2]*L[j][1]-L[i][1]*L[j][2])/D,y=(L[i][0]*L[j][2]-L[i][2]*L[j][0])/D;if(x>=-1e-9&&y>=-1e-9&&a*x+b*y<=c+1e-9&&d*x+e*y<=f+1e-9)o.push([abs(x)<1e-12 ? 0 : x,abs(y)<1e-12 ? 0 : y]);}return o;}"],["r","P.map(k=>`(${num(k[0])}, ${num(k[1])})`).join(\", \")"],["m","max(...P.map(k=>p*k[0]+q*k[1]))"],["w","{const k=P.reduce((s,t)=>p*t[0]+q*t[1]>p*s[0]+q*s[1] ? t : s);return `(${num(k[0])}, ${num(k[1])})`;}"]],
    calc: ({ a, b, c, d, e, f, p, q }, see) => { const P = (() => {const L=[[a,b,c],[d,e,f],[1,0,0],[0,1,0]],o=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const D=L[i][0]*L[j][1]-L[i][1]*L[j][0];if(!D)continue;const x=(L[i][2]*L[j][1]-L[i][1]*L[j][2])/D,y=(L[i][0]*L[j][2]-L[i][2]*L[j][0])/D;if(x>=-1e-9&&y>=-1e-9&&a*x+b*y<=c+1e-9&&d*x+e*y<=f+1e-9)o.push([abs(x)<1e-12 ? 0 : x,abs(y)<1e-12 ? 0 : y]);}return o;})(); const r = P.map(k=>`(${num(k[0])}, ${num(k[1])})`).join(", "); const m = max(...P.map(k=>p*k[0]+q*k[1])); const w = (() => {const k=P.reduce((s,t)=>p*t[0]+q*t[1]>p*s[0]+q*s[1] ? t : s);return `(${num(k[0])}, ${num(k[1])})`;})(); see?.({ P, r, m, w }); return [r, m, w]; },
  },
  "polar-form-of-a-point-calculator": {
    solve: ["x","y"],
    in: [{"k":"x","l":"x","t":"num","u":"","d":"3"},{"k":"y","l":"y","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Distance r","u":""},{"k":"A","l":"Angle","u":"°"}],
    how: [["r","hypot(x,y)"],["A","deg(atan2(y,x))"]],
    calc: ({ x, y }, see) => { const r = hypot(x,y); const A = deg(atan2(y,x)); see?.({ r, A }); return [r, A]; },
  },
  "polar-to-cartesian-calculator": {
    solve: ["r","A"],
    in: [{"k":"r","l":"Distance r","t":"num","u":"","d":"5"},{"k":"A","l":"Angle","t":"num","u":"°","d":"53.13"}],
    out: [{"k":"x","l":"x","u":""},{"k":"y","l":"y","u":""}],
    how: [["x","r*cosd(A)"],["y","r*sind(A)"]],
    calc: ({ r, A }, see) => { const x = r*cosd(A); const y = r*sind(A); see?.({ x, y }); return [x, y]; },
  },
  "cylindrical-coordinates-calculator": {
    solve: ["x","y"],
    in: [{"k":"x","l":"x","t":"num","u":"","d":"3"},{"k":"y","l":"y","t":"num","u":"","d":"4"},{"k":"z","l":"z","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Distance r","u":""},{"k":"A","l":"Angle","u":"°"},{"k":"h","l":"Height z","u":""}],
    how: [["r","hypot(x,y)"],["A","deg(atan2(y,x))"],["h","z"]],
    calc: ({ x, y, z }, see) => { const r = hypot(x,y); const A = deg(atan2(y,x)); const h = z; see?.({ r, A, h }); return [r, A, h]; },
  },
  "spherical-coordinates-calculator": {
    solve: ["x","y","z"],
    in: [{"k":"x","l":"x","t":"num","u":"","d":"1"},{"k":"y","l":"y","t":"num","u":"","d":"2"},{"k":"z","l":"z","t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Distance r","u":""},{"k":"A","l":"Angle around","u":"°"},{"k":"B","l":"Angle from the top","u":"°"}],
    how: [["r","hypot(x,y,z)"],["A","deg(atan2(y,x))"],["B","deg(acos(z/hypot(x,y,z)))"]],
    calc: ({ x, y, z }, see) => { const r = hypot(x,y,z); const A = deg(atan2(y,x)); const B = deg(acos(z/hypot(x,y,z))); see?.({ r, A, B }); return [r, A, B]; },
  },
  "plane-through-three-points-calculator": {
    in: [{"k":"a","l":"First point","t":"list","d":"1,0,0"},{"k":"b","l":"Second point","t":"list","d":"0,1,0"},{"k":"c","l":"Third point","t":"list","d":"0,0,1"}],
    out: [{"k":"r","l":"Plane","u":""},{"k":"N","l":"Straight out of the plane","u":""}],
    how: [["n","cross(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i]))"],["r","(need(norm(n)>0,\"The points are on one line.\"),`${linear(n,[\"x\",\"y\",\"z\"])} = ${num(dot(n,a))}`)"],["N","vtext(n)"]],
    calc: ({ a, b, c }, see) => { const n = cross(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i])); const r = (need(norm(n)>0,"The points are on one line."),`${linear(n,["x","y","z"])} = ${num(dot(n,a))}`); const N = vtext(n); see?.({ n, r, N }); return [r, N]; },
  },
  "line-where-two-planes-meet-calculator": {
    in: [{"k":"a","l":"First plane, x y z numbers","t":"list","d":"1,1,1"},{"k":"c","l":"First plane equals","t":"num","u":"","d":"6"},{"k":"b","l":"Second plane, x y z numbers","t":"list","d":"1,-1,2"},{"k":"d","l":"Second plane equals","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Direction","u":""},{"k":"p","l":"A point on the line","u":""},{"k":"A","l":"Angle between the planes","u":"°"}],
    how: [["n","cross(a,b)"],["S","(need(norm(n)>0,\"These planes are parallel.\"),mmul(minv([a,b,n]),[[c],[d],[0]]).map(r=>r[0]))"],["r","vtext(n)"],["p","vtext(S)"],["A","deg(acos(abs(dot(a,b))/(norm(a)*norm(b))))"]],
    calc: ({ a, c, b, d }, see) => { const n = cross(a,b); const S = (need(norm(n)>0,"These planes are parallel."),mmul(minv([a,b,n]),[[c],[d],[0]]).map(r=>r[0])); const r = vtext(n); const p = vtext(S); const A = deg(acos(abs(dot(a,b))/(norm(a)*norm(b)))); see?.({ n, S, r, p, A }); return [r, p, A]; },
  },
  "distance-from-a-point-to-a-plane-calculator": {
    solve: ["A","B","C","D","x","y","z"],
    in: [{"k":"A","l":"Plane A","t":"num","u":"","d":"2"},{"k":"B","l":"Plane B","t":"num","u":"","d":"-2"},{"k":"C","l":"Plane C","t":"num","u":"","d":"1"},{"k":"D","l":"Plane D","t":"num","u":"","d":"5"},{"k":"x","l":"Point x","t":"num","u":"","d":"1"},{"k":"y","l":"Point y","t":"num","u":"","d":"4"},{"k":"z","l":"Point z","t":"num","u":"","d":"3"}],
    out: [{"k":"d","l":"Distance","u":""}],
    how: [["d","abs(A*x+B*y+C*z+D)/hypot(A,B,C)"]],
    f: ["Plane: Ax + By + Cz + D = 0"],
    calc: ({ A, B, C, D, x, y, z }, see) => { const d = abs(A*x+B*y+C*z+D)/hypot(A,B,C); see?.({ d }); return [d]; },
  },
  "sine-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"sin","u":""},{"k":"r","l":"Angle in radians","u":""}],
    how: [["y","sind(A)"],["r","rad(A)"]],
    calc: ({ A }, see) => { const y = sind(A); const r = rad(A); see?.({ y, r }); return [y, r]; },
  },
  "cosine-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"cos","u":""},{"k":"r","l":"Angle in radians","u":""}],
    how: [["y","cosd(A)"],["r","rad(A)"]],
    calc: ({ A }, see) => { const y = cosd(A); const r = rad(A); see?.({ y, r }); return [y, r]; },
  },
  "tangent-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"tan","u":""},{"k":"r","l":"Angle in radians","u":""}],
    how: [["y","tand(A)"],["r","rad(A)"]],
    calc: ({ A }, see) => { const y = tand(A); const r = rad(A); see?.({ y, r }); return [y, r]; },
  },
  "cosecant-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"csc","u":""}],
    how: [["y","1/sind(A)"]],
    calc: ({ A }, see) => { const y = 1/sind(A); see?.({ y }); return [y]; },
  },
  "secant-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"sec","u":""}],
    how: [["y","1/cosd(A)"]],
    calc: ({ A }, see) => { const y = 1/cosd(A); see?.({ y }); return [y]; },
  },
  "cotangent-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"y","l":"cot","u":""}],
    how: [["y","1/tand(A)"]],
    calc: ({ A }, see) => { const y = 1/tand(A); see?.({ y }); return [y]; },
  },
  "arcsin-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Value","t":"num","u":"","d":"0.5"}],
    out: [{"k":"A","l":"Angle","u":"°"},{"k":"r","l":"In radians","u":""}],
    how: [["A","deg(asin(x))"],["r","asin(x)"]],
    calc: ({ x }, see) => { const A = deg(asin(x)); const r = asin(x); see?.({ A, r }); return [A, r]; },
  },
  "arccos-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Value","t":"num","u":"","d":"0.5"}],
    out: [{"k":"A","l":"Angle","u":"°"},{"k":"r","l":"In radians","u":""}],
    how: [["A","deg(acos(x))"],["r","acos(x)"]],
    calc: ({ x }, see) => { const A = deg(acos(x)); const r = acos(x); see?.({ A, r }); return [A, r]; },
  },
  "arctan-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Value","t":"num","u":"","d":"1"}],
    out: [{"k":"A","l":"Angle","u":"°"},{"k":"r","l":"In radians","u":""}],
    how: [["A","deg(atan(x))"],["r","atan(x)"]],
    calc: ({ x }, see) => { const A = deg(atan(x)); const r = atan(x); see?.({ A, r }); return [A, r]; },
  },
  "hyperbolic-sine-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"1"}],
    out: [{"k":"y","l":"sinh","u":""}],
    how: [["y","sinh(x)"]],
    calc: ({ x }, see) => { const y = sinh(x); see?.({ y }); return [y]; },
  },
  "hyperbolic-cosine-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"1"}],
    out: [{"k":"y","l":"cosh","u":""}],
    how: [["y","cosh(x)"]],
    calc: ({ x }, see) => { const y = cosh(x); see?.({ y }); return [y]; },
  },
  "hyperbolic-tangent-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"1"}],
    out: [{"k":"y","l":"tanh","u":""}],
    how: [["y","tanh(x)"]],
    calc: ({ x }, see) => { const y = tanh(x); see?.({ y }); return [y]; },
  },
  "hyperbolic-functions-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"1"}],
    out: [{"k":"a","l":"sinh","u":""},{"k":"b","l":"cosh","u":""},{"k":"c","l":"tanh","u":""},{"k":"d","l":"csch","u":""},{"k":"e","l":"sech","u":""},{"k":"f","l":"coth","u":""}],
    how: [["a","sinh(x)"],["b","cosh(x)"],["c","tanh(x)"],["d","1/sinh(x)"],["e","1/cosh(x)"],["f","1/tanh(x)"]],
    calc: ({ x }, see) => { const a = sinh(x); const b = cosh(x); const c = tanh(x); const d = 1/sinh(x); const e = 1/cosh(x); const f = 1/tanh(x); see?.({ a, b, c, d, e, f }); return [a, b, c, d, e, f]; },
  },
  "trigonometric-functions-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"40"}],
    out: [{"k":"a","l":"sin","u":""},{"k":"b","l":"cos","u":""},{"k":"c","l":"tan","u":""},{"k":"d","l":"csc","u":""},{"k":"e","l":"sec","u":""},{"k":"f","l":"cot","u":""}],
    how: [["a","sind(A)"],["b","cosd(A)"],["c","tand(A)"],["d","1/sind(A)"],["e","1/cosd(A)"],["f","cosd(A)/sind(A)"]],
    calc: ({ A }, see) => { const a = sind(A); const b = cosd(A); const c = tand(A); const d = 1/sind(A); const e = 1/cosd(A); const f = cosd(A)/sind(A); see?.({ a, b, c, d, e, f }); return [a, b, c, d, e, f]; },
  },
  "inverse-trigonometric-functions-calculator": {
    solve: ["x"],
    in: [{"k":"k","l":"Function","t":"pick","o":[["sin","sin"],["cos","cos"],["tan","tan"],["cot","cot"],["sec","sec"],["csc","csc"]]},{"k":"x","l":"Value","t":"num","u":"","d":"0.5"}],
    out: [{"k":"A","l":"Angle","u":"°"}],
    how: [["A","deg(k===\"sin\" ? asin(x) : k===\"cos\" ? acos(x) : k===\"tan\" ? atan(x) : k===\"cot\" ? PI/2-atan(x) : k===\"sec\" ? acos(1/x) : asin(1/x))"]],
    calc: ({ k, x }, see) => { const A = deg(k==="sin" ? asin(x) : k==="cos" ? acos(x) : k==="tan" ? atan(x) : k==="cot" ? PI/2-atan(x) : k==="sec" ? acos(1/x) : asin(1/x)); see?.({ A }); return [A]; },
  },
  "exact-trig-values-calculator": {
    in: [{"k":"A","l":"Angle, a multiple of 15 or 18","t":"num","u":"°","d":"60"}],
    out: [{"k":"s","l":"sin","u":""},{"k":"c","l":"cos","u":""},{"k":"t","l":"tan","u":""}],
    how: [["E","{\"0\":\"0\",\"0.5\":\"1/2\",\"0.70711\":\"√2/2\",\"0.86603\":\"√3/2\",\"1\":\"1\",\"0.25882\":\"(√6 − √2)/4\",\"0.96593\":\"(√6 + √2)/4\",\"0.57735\":\"√3/3\",\"1.73205\":\"√3\",\"0.26795\":\"2 − √3\",\"3.73205\":\"2 + √3\",\"0.30902\":\"(√5 − 1)/4\",\"0.80902\":\"(√5 + 1)/4\"}"],["e","v=>{if(!Number.isFinite(v))return \"Not defined\";const t=E[String(round(abs(v),5))];return t ? (v<-1e-9 ? (/[+−]/.test(t)&&!t.startsWith(\"(\") ? `−(${t})` : \"−\"+t) : t) : num(v);}"],["s","e(sind(A))"],["c","e(cosd(A))"],["t","e(tand(A))"]],
    calc: ({ A }, see) => { const E = {"0":"0","0.5":"1/2","0.70711":"√2/2","0.86603":"√3/2","1":"1","0.25882":"(√6 − √2)/4","0.96593":"(√6 + √2)/4","0.57735":"√3/3","1.73205":"√3","0.26795":"2 − √3","3.73205":"2 + √3","0.30902":"(√5 − 1)/4","0.80902":"(√5 + 1)/4"}; const e = v=>{if(!Number.isFinite(v))return "Not defined";const t=E[String(round(abs(v),5))];return t ? (v<-1e-9 ? (/[+−]/.test(t)&&!t.startsWith("(") ? `−(${t})` : "−"+t) : t) : num(v);}; const s = e(sind(A)); const c = e(cosd(A)); const t = e(tand(A)); see?.({ E, e, s, c, t }); return [s, c, t]; },
  },
  "unit-circle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"x","l":"x, the cosine","u":""},{"k":"y","l":"y, the sine","u":""},{"k":"t","l":"Tangent","u":""}],
    how: [["x","cosd(A)"],["y","sind(A)"],["t","tand(A)"]],
    calc: ({ A }, see) => { const x = cosd(A); const y = sind(A); const t = tand(A); see?.({ x, y, t }); return [x, y, t]; },
  },
  "double-angle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle θ","t":"num","u":"°","d":"30"}],
    out: [{"k":"a","l":"sin 2θ","u":""},{"k":"b","l":"cos 2θ","u":""},{"k":"c","l":"tan 2θ","u":""}],
    how: [["a","2*sind(A)*cosd(A)"],["b","cosd(A)^2-sind(A)^2"],["c","tand(2*A)"]],
    f: ["sin 2θ = 2 sin θ cos θ, cos 2θ = cos²θ − sin²θ"],
    calc: ({ A }, see) => { const a = 2*sind(A)*cosd(A); const b = cosd(A)**2-sind(A)**2; const c = tand(2*A); see?.({ a, b, c }); return [a, b, c]; },
  },
  "half-angle-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle θ","t":"num","u":"°","d":"60"}],
    out: [{"k":"a","l":"sin of half","u":""},{"k":"b","l":"cos of half","u":""},{"k":"c","l":"tan of half","u":""}],
    how: [["a","sind(A/2)"],["b","cosd(A/2)"],["c","tand(A/2)"]],
    f: ["sin(θ/2) = ±√((1 − cos θ)/2), cos(θ/2) = ±√((1 + cos θ)/2)"],
    calc: ({ A }, see) => { const a = sind(A/2); const b = cosd(A/2); const c = tand(A/2); see?.({ a, b, c }); return [a, b, c]; },
  },
  "sum-and-difference-identities-calculator": {
    solve: ["A","B"],
    in: [{"k":"A","l":"First angle","t":"num","u":"°","d":"45"},{"k":"B","l":"Second angle","t":"num","u":"°","d":"30"}],
    out: [{"k":"a","l":"sin(A + B)","u":""},{"k":"b","l":"sin(A − B)","u":""},{"k":"c","l":"cos(A + B)","u":""},{"k":"d","l":"cos(A − B)","u":""},{"k":"e","l":"tan(A + B)","u":""}],
    how: [["a","sind(A)*cosd(B)+cosd(A)*sind(B)"],["b","sind(A)*cosd(B)-cosd(A)*sind(B)"],["c","cosd(A)*cosd(B)-sind(A)*sind(B)"],["d","cosd(A)*cosd(B)+sind(A)*sind(B)"],["e","tand(A+B)"]],
    calc: ({ A, B }, see) => { const a = sind(A)*cosd(B)+cosd(A)*sind(B); const b = sind(A)*cosd(B)-cosd(A)*sind(B); const c = cosd(A)*cosd(B)-sind(A)*sind(B); const d = cosd(A)*cosd(B)+sind(A)*sind(B); const e = tand(A+B); see?.({ a, b, c, d, e }); return [a, b, c, d, e]; },
  },
  "power-reducing-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle θ","t":"num","u":"°","d":"30"}],
    out: [{"k":"a","l":"sin²θ","u":""},{"k":"b","l":"cos²θ","u":""},{"k":"c","l":"tan²θ","u":""}],
    how: [["a","(1-cosd(2*A))/2"],["b","(1+cosd(2*A))/2"],["c","(1-cosd(2*A))/(1+cosd(2*A))"]],
    f: ["sin²θ = (1 − cos 2θ) ÷ 2"],
    calc: ({ A }, see) => { const a = (1-cosd(2*A))/2; const b = (1+cosd(2*A))/2; const c = (1-cosd(2*A))/(1+cosd(2*A)); see?.({ a, b, c }); return [a, b, c]; },
  },
  "cofunctions-calculator": {
    solve: ["A"],
    in: [{"k":"A","l":"Angle","t":"num","u":"°","d":"35"}],
    out: [{"k":"r","l":"sin equals the cosine of","u":"°"},{"k":"s","l":"Both are","u":""},{"k":"t","l":"tan equals the cotangent of that angle, both are","u":""}],
    how: [["r","90-A"],["s","sind(A)"],["t","tand(A)"]],
    calc: ({ A }, see) => { const r = 90-A; const s = sind(A); const t = tand(A); see?.({ r, s, t }); return [r, s, t]; },
  },
  "trig-identities-calculator": {
    in: [{"k":"A","l":"Angle θ","t":"num","u":"°","d":"40"}],
    out: [{"k":"a","l":"sin²θ + cos²θ","u":""},{"k":"b","l":"1 + tan²θ","u":""},{"k":"c","l":"sec²θ","u":""},{"k":"d","l":"1 + cot²θ","u":""},{"k":"e","l":"csc²θ","u":""}],
    how: [["a","sind(A)^2+cosd(A)^2"],["b","1+tand(A)^2"],["c","1/cosd(A)^2"],["d","1+1/tand(A)^2"],["e","1/sind(A)^2"]],
    calc: ({ A }, see) => { const a = sind(A)**2+cosd(A)**2; const b = 1+tand(A)**2; const c = 1/cosd(A)**2; const d = 1+1/tand(A)**2; const e = 1/sind(A)**2; see?.({ a, b, c, d, e }); return [a, b, c, d, e]; },
  },
  "phase-shift-calculator": {
    solve: ["B","C"],
    in: [{"k":"A","l":"Number in front","t":"num","u":"","d":"2"},{"k":"B","l":"Number before x","t":"num","u":"","d":"3"},{"k":"C","l":"Shift inside the bracket","t":"num","u":"","d":"1.5"},{"k":"D","l":"Number added at the end","opt":1,"t":"num","u":"","d":"1"},{"k":"k","l":"Function","opt":1,"t":"pick","o":[["sin or cos","sin or cos"],["tan","tan"]]}],
    out: [{"k":"s","l":"Phase shift","u":""},{"k":"p","l":"Period","u":""},{"k":"a","l":"Height from the middle","u":""},{"k":"v","l":"Moved up","u":""}],
    how: [["s","C/B"],["p","(k===\"tan\" ? PI : 2*PI)/abs(B)"],["a","abs(A)"],["v","D"]],
    f: ["y = A × sin(Bx − C) + D"],
    calc: ({ A, B, C, D, k }, see) => { const s = C/B; const p = (k==="tan" ? PI : 2*PI)/abs(B); const a = abs(A); const v = D; see?.({ s, p, a, v }); return [s, p, a, v]; },
  },
  "theta-calculator": {
    solve: ["a","b"],
    in: [{"k":"k","l":"You know","t":"pick","o":[["Across and longest","Across and longest"],["Next to and longest","Next to and longest"],["Across and next to","Across and next to"]]},{"k":"a","l":"First side","t":"num","u":"","d":"3"},{"k":"b","l":"Second side","t":"num","u":"","d":"5"}],
    out: [{"k":"A","l":"Angle θ","u":"°"}],
    how: [["A","deg(k[0]===\"N\" ? acos(a/b) : k.endsWith(\"longest\") ? asin(a/b) : atan(a/b))"]],
    calc: ({ k, a, b }, see) => { const A = deg(k[0]==="N" ? acos(a/b) : k.endsWith("longest") ? asin(a/b) : atan(a/b)); see?.({ A }); return [A]; },
  },
  "tangent-ratio-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Side across from the angle","t":"num","u":"","d":"3"},{"k":"b","l":"Side next to it","t":"num","u":"","d":"4"}],
    out: [{"k":"t","l":"Tangent","u":""},{"k":"A","l":"Angle","u":"°"}],
    how: [["t","a/b"],["A","deg(atan(a/b))"]],
    calc: ({ a, b }, see) => { const t = a/b; const A = deg(atan(a/b)); see?.({ t, A }); return [t, A]; },
  },
  "linear-equation-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"a","t":"num","u":"","d":"3"},{"k":"b","l":"b","t":"num","u":"","d":"5"},{"k":"c","l":"c","t":"num","u":"","d":"20"}],
    out: [{"k":"x","l":"x","u":""}],
    how: [["x","(c-b)/a"]],
    calc: ({ a, b, c }, see) => { const x = (c-b)/a; see?.({ x }); return [x]; },
  },
  "systems-of-equations-calculator": {
    in: [{"k":"m","l":"One equation on each line: the numbers, then the answer","t":"long","d":"2 1 5\n1 -3 -1"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"Determinant","u":""}],
    how: [["M","matrix(m)"],["n","(need(M[0].length===M.length+1,\"Each line needs one number for each unknown, then the answer.\"),M.length)"],["A","M.map(r=>r.slice(0,n))"],["D","det(A)"],["r","abs(D)<1e-12 ? \"No single answer: the lines are parallel or the same\" : A.map((_,j)=>`${n<4 ? \"xyz\"[j] : \"x\"+(j+1)} = ${num(det(A.map((q,i)=>q.map((v,k)=>k===j ? M[i][n] : v)))/D)}`).join(\", \")"],["d","D"]],
    calc: ({ m }, see) => { const M = matrix(m); const n = (need(M[0].length===M.length+1,"Each line needs one number for each unknown, then the answer."),M.length); const A = M.map(r=>r.slice(0,n)); const D = det(A); const r = abs(D)<1e-12 ? "No single answer: the lines are parallel or the same" : A.map((_,j)=>`${n<4 ? "xyz"[j] : "x"+(j+1)} = ${num(det(A.map((q,i)=>q.map((v,k)=>k===j ? M[i][n] : v)))/D)}`).join(", "); const d = D; see?.({ M, n, A, D, r, d }); return [r, d]; },
  },
  "gauss-jordan-elimination-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1 5\n1 -3 -1"}],
    out: [{"k":"r","l":"Reduced form","u":""},{"k":"s","l":"Echelon form","u":""},{"k":"k","l":"Rank","u":""}],
    how: [["r","mtext(rref(matrix(m)).m)"],["s","mtext(rref(matrix(m),false).m)"],["k","rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length"]],
    calc: ({ m }, see) => { const r = mtext(rref(matrix(m)).m); const s = mtext(rref(matrix(m),false).m); const k = rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length; see?.({ r, s, k }); return [r, s, k]; },
  },
  "discriminant-calculator": {
    solve: ["a","c"],
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"-3"},{"k":"c","l":"c","t":"num","u":"","d":"2"}],
    out: [{"k":"D","l":"Discriminant","u":""},{"k":"r","l":"Roots","u":""}],
    how: [["D","b^2-4*a*c"],["r","b^2-4*a*c>0 ? \"Two real roots\" : b^2-4*a*c===0 ? \"One real root\" : \"Two complex roots\""]],
    calc: ({ a, b, c }, see) => { const D = b**2-4*a*c; const r = b**2-4*a*c>0 ? "Two real roots" : b**2-4*a*c===0 ? "One real root" : "Two complex roots"; see?.({ D, r }); return [D, r]; },
  },
  "completing-the-square-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"6"},{"k":"c","l":"c","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Square form","u":""},{"k":"s","l":"Roots","u":""}],
    how: [["h","b/(2*a)"],["k","c-b^2/(4*a)"],["r","`${a===1 ? \"\" : a===-1 ? \"−\" : num(a)}(x ${h<0 ? \"−\" : \"+\"} ${num(abs(h))})² ${k<0 ? \"−\" : \"+\"} ${num(abs(k))} = 0`"],["s","roots([a,b,c]).map(z=>cx(...z)).join(\" and \")"]],
    calc: ({ a, b, c }, see) => { const h = b/(2*a); const k = c-b**2/(4*a); const r = `${a===1 ? "" : a===-1 ? "−" : num(a)}(x ${h<0 ? "−" : "+"} ${num(abs(h))})² ${k<0 ? "−" : "+"} ${num(abs(k))} = 0`; const s = roots([a,b,c]).map(z=>cx(...z)).join(" and "); see?.({ h, k, r, s }); return [r, s]; },
  },
  "integrate-by-completing-the-square-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"4"},{"k":"c","l":"c","t":"num","u":"","d":"13"}],
    out: [{"k":"r","l":"Integral","u":""}],
    how: [["D","4*a*c-b^2"],["r","D>0 ? `${num(2/sqrt(D))} × arctan((${poly([2*a,b])}) ÷ ${num(sqrt(D))}) + C` : D===0 ? `−2 ÷ (${poly([2*a,b])}) + C` : `${num(1/sqrt(-D))} × ln|(${poly([2*a,b-sqrt(-D)])}) ÷ (${poly([2*a,b+sqrt(-D)])})| + C`"]],
    f: ["∫ 1 ÷ (ax² + bx + c) dx"],
    calc: ({ a, b, c }, see) => { const D = 4*a*c-b**2; const r = D>0 ? `${num(2/sqrt(D))} × arctan((${poly([2*a,b])}) ÷ ${num(sqrt(D))}) + C` : D===0 ? `−2 ÷ (${poly([2*a,b])}) + C` : `${num(1/sqrt(-D))} × ln|(${poly([2*a,b-sqrt(-D)])}) ÷ (${poly([2*a,b+sqrt(-D)])})| + C`; see?.({ D, r }); return [r]; },
  },
  "vertex-form-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"2"},{"k":"b","l":"b","t":"num","u":"","d":"-8"},{"k":"c","l":"c","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Vertex form","u":""},{"k":"v","l":"Turning point","u":""}],
    how: [["h","-b/(2*a)"],["k","c-b^2/(4*a)"],["r","`y = ${a===1 ? \"\" : a===-1 ? \"−\" : num(a)}(x ${h>=0 ? \"−\" : \"+\"} ${num(abs(h))})² ${k<0 ? \"−\" : \"+\"} ${num(abs(k))}`"],["v","`(${num(h)}, ${num(k)})`"]],
    calc: ({ a, b, c }, see) => { const h = -b/(2*a); const k = c-b**2/(4*a); const r = `y = ${a===1 ? "" : a===-1 ? "−" : num(a)}(x ${h>=0 ? "−" : "+"} ${num(abs(h))})² ${k<0 ? "−" : "+"} ${num(abs(k))}`; const v = `(${num(h)}, ${num(k)})`; see?.({ h, k, r, v }); return [r, v]; },
  },
  "parabola-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"-4"},{"k":"c","l":"c","t":"num","u":"","d":"3"}],
    out: [{"k":"v","l":"Vertex","u":""},{"k":"f","l":"Focus","u":""},{"k":"d","l":"Directrix","u":""},{"k":"s","l":"Line down the middle","u":""}],
    how: [["h","-b/(2*a)"],["k","c-b^2/(4*a)"],["v","`(${num(h)}, ${num(k)})`"],["f","`(${num(h)}, ${num(k+1/(4*a))})`"],["d","`y = ${num(k-1/(4*a))}`"],["s","`x = ${num(h)}`"]],
    calc: ({ a, b, c }, see) => { const h = -b/(2*a); const k = c-b**2/(4*a); const v = `(${num(h)}, ${num(k)})`; const f = `(${num(h)}, ${num(k+1/(4*a))})`; const d = `y = ${num(k-1/(4*a))}`; const s = `x = ${num(h)}`; see?.({ h, k, v, f, d, s }); return [v, f, d, s]; },
  },
  "quadratic-inequalities-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"-1"},{"k":"c","l":"c","t":"num","u":"","d":"-6"},{"k":"s","l":"Sign","t":"pick","o":[["> 0","> 0"],["≥ 0","≥ 0"],["< 0","< 0"],["≤ 0","≤ 0"]]}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["D","b^2-4*a*c"],["q","D>=0 ? sorted([(-b-sqrt(D))/(2*a),(-b+sqrt(D))/(2*a)]) : []"],["out","(a>0)===(s[0]===\">\"||s[0]===\"≥\")"],["e","s[0]===\"≥\"||s[0]===\"≤\""],["r","D<0 ? (out ? \"Every number\" : \"No number\") : out ? `x ${e ? \"≤\" : \"<\"} ${num(q[0])} or x ${e ? \"≥\" : \">\"} ${num(q[1])}` : `${num(q[0])} ${e ? \"≤\" : \"<\"} x ${e ? \"≤\" : \"<\"} ${num(q[1])}`"]],
    calc: ({ a, b, c, s }, see) => { const D = b**2-4*a*c; const q = D>=0 ? sorted([(-b-sqrt(D))/(2*a),(-b+sqrt(D))/(2*a)]) : []; const out = (a>0)===(s[0]===">"||s[0]==="≥"); const e = s[0]==="≥"||s[0]==="≤"; const r = D<0 ? (out ? "Every number" : "No number") : out ? `x ${e ? "≤" : "<"} ${num(q[0])} or x ${e ? "≥" : ">"} ${num(q[1])}` : `${num(q[0])} ${e ? "≤" : "<"} x ${e ? "≤" : "<"} ${num(q[1])}`; see?.({ D, q, out, e, r }); return [r]; },
  },
  "cubic-equation-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"1"},{"k":"b","l":"b","t":"num","u":"","d":"-6"},{"k":"c","l":"c","t":"num","u":"","d":"11"},{"k":"d","l":"d","t":"num","u":"","d":"-6"}],
    out: [{"k":"r","l":"Roots","u":""},{"k":"D","l":"Discriminant","u":""}],
    how: [["z","(need(a!==0,\"a can not be 0.\"),roots([a,b,c,d]).map(w=>[round(w[0],9),round(w[1],9)]).sort((p,q)=>p[0]-q[0]))"],["r","z.map(w=>cx(...w)).join(\", \")"],["D","18*a*b*c*d-4*b^3*d+b^2*c^2-4*a*c^3-27*a^2*d^2"]],
    calc: ({ a, b, c, d }, see) => { const z = (need(a!==0,"a can not be 0."),roots([a,b,c,d]).map(w=>[round(w[0],9),round(w[1],9)]).sort((p,q)=>p[0]-q[0])); const r = z.map(w=>cx(...w)).join(", "); const D = 18*a*b*c*d-4*b**3*d+b**2*c**2-4*a*c**3-27*a**2*d**2; see?.({ z, r, D }); return [r, D]; },
  },
  "absolute-value-equation-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"2"},{"k":"b","l":"b","t":"num","u":"","d":"-3"},{"k":"c","l":"c","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","c<0 ? \"No answer\" : c===0 ? `x = ${num(-b/a)}` : `x = ${num(max((c-b)/a,(-c-b)/a))} or x = ${num(min((c-b)/a,(-c-b)/a))}`"]],
    calc: ({ a, b, c }, see) => { const r = c<0 ? "No answer" : c===0 ? `x = ${num(-b/a)}` : `x = ${num(max((c-b)/a,(-c-b)/a))} or x = ${num(min((c-b)/a,(-c-b)/a))}`; see?.({ r }); return [r]; },
  },
  "absolute-value-inequality-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"2"},{"k":"b","l":"b","t":"num","u":"","d":"-3"},{"k":"s","l":"Sign","t":"pick","o":[["<","<"],["≤","≤"],[">",">"],["≥","≥"]]},{"k":"c","l":"c","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["q","sorted([(c-b)/a,(-c-b)/a])"],["r","s===\"<\"||s===\"≤\" ? (c<0 ? \"No number\" : `${num(q[0])} ${s} x ${s} ${num(q[1])}`) : c<0 ? \"Every number\" : `x ${s===\">\" ? \"<\" : \"≤\"} ${num(q[0])} or x ${s} ${num(q[1])}`"]],
    f: ["The absolute value of ax + b, compared with c"],
    calc: ({ a, b, s, c }, see) => { const q = sorted([(c-b)/a,(-c-b)/a]); const r = s==="<"||s==="≤" ? (c<0 ? "No number" : `${num(q[0])} ${s} x ${s} ${num(q[1])}`) : c<0 ? "Every number" : `x ${s===">" ? "<" : "≤"} ${num(q[0])} or x ${s} ${num(q[1])}`; see?.({ q, r }); return [r]; },
  },
  "power-function-calculator": {
    solve: ["k","x","n"],
    in: [{"k":"k","l":"k","t":"num","u":"","d":"2"},{"k":"x","l":"x","t":"num","u":"","d":"3"},{"k":"n","l":"n","t":"num","u":"","d":"2.5"}],
    out: [{"k":"y","l":"y","u":""}],
    how: [["y","k*x^n"]],
    calc: ({ k, x, n }, see) => { const y = k*x**n; see?.({ y }); return [y]; },
  },
  "polynomial-roots-and-graph-calculator": {
    in: [{"k":"c","l":"Numbers, highest power first","t":"list","d":"1,-2,-5,6"},{"k":"x","l":"Find y at x","opt":1,"t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Roots","u":""},{"k":"p","l":"Polynomial","u":""},{"k":"y","l":"Value there","u":""},{"k":"k","l":"Crosses the y axis at","u":""},{"k":"t","l":"Turning points at x","u":""}],
    how: [["z","roots(c).map(w=>[round(w[0],8),round(w[1],8)]).sort((p,q)=>p[0]-q[0])"],["r","z.map(w=>cx(...w)).join(\", \")"],["p","poly(c)"],["y","polyval(c,x)"],["k","c.at(-1)"],["t","roots(c.slice(0,-1).map((v,i)=>v*(c.length-1-i))).filter(w=>abs(w[1])<1e-7).map(w=>w[0]).sort((p,q)=>p-q).map(w=>num(w,5)).join(\", \")||\"None\""]],
    calc: ({ c, x }, see) => { const z = roots(c).map(w=>[round(w[0],8),round(w[1],8)]).sort((p,q)=>p[0]-q[0]); const r = z.map(w=>cx(...w)).join(", "); const p = poly(c); const y = polyval(c,x); const k = c.at(-1); const t = roots(c.slice(0,-1).map((v,i)=>v*(c.length-1-i))).filter(w=>abs(w[1])<1e-7).map(w=>w[0]).sort((p,q)=>p-q).map(w=>num(w,5)).join(", ")||"None"; see?.({ z, r, p, y, k, t }); return [r, p, y, k, t]; },
  },
  "add-and-subtract-polynomials-calculator": {
    in: [{"k":"a","l":"First, highest power first","t":"list","d":"1,2,3"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"]]},{"k":"b","l":"Second, highest power first","t":"list","d":"4,-5"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","{const n=max(a.length,b.length),p=x=>[...Array(n-x.length).fill(0),...x],q=p(b);return poly(p(a).map((x,i)=>o===\"+\" ? x+q[i] : x-q[i]));}"]],
    calc: ({ a, o, b }, see) => { const r = (() => {const n=max(a.length,b.length),p=x=>[...Array(n-x.length).fill(0),...x],q=p(b);return poly(p(a).map((x,i)=>o==="+" ? x+q[i] : x-q[i]));})(); see?.({ r }); return [r]; },
  },
  "multiply-polynomials-calculator": {
    in: [{"k":"a","l":"First, highest power first","t":"list","d":"1,2,3"},{"k":"b","l":"Second, highest power first","t":"list","d":"4,-5"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"table","l":"Box","u":""}],
    how: [["r","{const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{o[i+j]+=x*y;}));return poly(o);}"]],
    calc: ({ a, b }, see) => { const r = (() => {const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{o[i+j]+=x*y;}));return poly(o);})(); const _table = table(["",...b.map((y,j)=>poly([y,...Array(b.length-1-j).fill(0)]))],a.map((x,i)=>[poly([x,...Array(a.length-1-i).fill(0)]),...b.map((y,j)=>poly([x*y,...Array(a.length+b.length-2-i-j).fill(0)]))])); see?.({ r }); return [r, _table]; },
  },
  "foil-calculator": {
    in: [{"k":"a","l":"First bracket, x number","t":"num","u":"","d":"2"},{"k":"b","l":"First bracket, plain number","t":"num","u":"","d":"3"},{"k":"c","l":"Second bracket, x number","t":"num","u":"","d":"1"},{"k":"d","l":"Second bracket, plain number","t":"num","u":"","d":"-4"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"f","l":"First, outer, inner, last","u":""}],
    how: [["r","poly([a*c,a*d+b*c,b*d])"],["f","`${poly([a*c,0,0])}, ${poly([a*d,0])}, ${poly([b*c,0])}, ${num(b*d)}`"]],
    calc: ({ a, b, c, d }, see) => { const r = poly([a*c,a*d+b*c,b*d]); const f = `${poly([a*c,0,0])}, ${poly([a*d,0])}, ${poly([b*c,0])}, ${num(b*d)}`; see?.({ r, f }); return [r, f]; },
  },
  "divide-polynomials-calculator": {
    in: [{"k":"a","l":"Divide, highest power first","t":"list","d":"1,-6,11,-6"},{"k":"b","l":"By","t":"list","d":"1,-1"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"s","l":"Remainder","u":""}],
    how: [["R","{const p=[...a],q=[];need(b[0]!==0,\"The first number can not be 0.\");while(p.length>=b.length){const k=p[0]/b[0];q.push(k);b.forEach((v,i)=>{p[i]-=k*v;});p.shift();}return [q,p];}"],["r","poly(R[0])"],["s","poly(R[1].map(x=>round(x,10)))"]],
    calc: ({ a, b }, see) => { const R = (() => {const p=[...a],q=[];need(b[0]!==0,"The first number can not be 0.");while(p.length>=b.length){const k=p[0]/b[0];q.push(k);b.forEach((v,i)=>{p[i]-=k*v;});p.shift();}return [q,p];})(); const r = poly(R[0]); const s = poly(R[1].map(x=>round(x,10))); see?.({ R, r, s }); return [r, s]; },
  },
  "synthetic-division-calculator": {
    in: [{"k":"a","l":"Numbers, highest power first","t":"list","d":"2,-3,0,5"},{"k":"r","l":"r","t":"num","u":"","d":"2"}],
    out: [{"k":"q","l":"Answer","u":""},{"k":"s","l":"Remainder","u":""},{"k":"w","l":"Bottom row","u":""}],
    how: [["b","a.reduce((o,x)=>[...o,x+(o.length ? o.at(-1)*r : 0)],[])"],["q","poly(b.slice(0,-1))"],["s","b.at(-1)"],["w","b.map(x=>num(x)).join(\"  \")"]],
    calc: ({ a, r }, see) => { const b = a.reduce((o,x)=>[...o,x+(o.length ? o.at(-1)*r : 0)],[]); const q = poly(b.slice(0,-1)); const s = b.at(-1); const w = b.map(x=>num(x)).join("  "); see?.({ b, q, s, w }); return [q, s, w]; },
  },
  "factor-trinomials-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"2"},{"k":"b","l":"b","t":"num","u":"","d":"-5"},{"k":"c","l":"c","t":"num","u":"","d":"-12"}],
    out: [{"k":"r","l":"Factors","u":""}],
    how: [["g","gcd(gcd(int(a),int(b)),int(c))*(a<0 ? -1 : 1)"],["s","sqrt((b/g)^2-4*(a/g)*(c/g))"],["br","(n,d)=>{const h=gcd(n,d)||1;return `(${poly([d/h,-n/h])})`;}"],["r","Number.isInteger(s) ? `${g===1 ? \"\" : g===-1 ? \"−\" : g}${br(-b/g+s,2*a/g)}${br(-b/g-s,2*a/g)}` : \"It does not split with whole numbers\""]],
    calc: ({ a, b, c }, see) => { const g = gcd(gcd(int(a),int(b)),int(c))*(a<0 ? -1 : 1); const s = sqrt((b/g)**2-4*(a/g)*(c/g)); const br = (n,d)=>{const h=gcd(n,d)||1;return `(${poly([d/h,-n/h])})`;}; const r = Number.isInteger(s) ? `${g===1 ? "" : g===-1 ? "−" : g}${br(-b/g+s,2*a/g)}${br(-b/g-s,2*a/g)}` : "It does not split with whole numbers"; see?.({ g, s, br, r }); return [r]; },
  },
  "square-of-a-binomial-calculator": {
    in: [{"k":"a","l":"x number","t":"num","u":"","d":"3"},{"k":"b","l":"Plain number","t":"num","u":"","d":"-5"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","poly([a^2,2*a*b,b^2])"]],
    calc: ({ a, b }, see) => { const r = poly([a**2,2*a*b,b**2]); see?.({ r }); return [r]; },
  },
  "perfect-square-trinomial-calculator": {
    in: [{"k":"a","l":"a","t":"num","u":"","d":"4"},{"k":"b","l":"b","t":"num","u":"","d":"12"},{"k":"c","l":"c","t":"num","u":"","d":"9"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"n","l":"Middle number that would make it one","u":""}],
    how: [["r","a>0&&c>=0&&abs(b^2-4*a*c)<1e-9 ? `Yes: (${poly([sqrt(a),sign(b)*sqrt(c)])})²` : \"No\""],["n","2*sqrt(a*c)"]],
    calc: ({ a, b, c }, see) => { const r = a>0&&c>=0&&abs(b**2-4*a*c)<1e-9 ? `Yes: (${poly([sqrt(a),sign(b)*sqrt(c)])})²` : "No"; const n = 2*sqrt(a*c); see?.({ r, n }); return [r, n]; },
  },
  "rational-zeros-calculator": {
    in: [{"k":"c","l":"Whole numbers, highest power first","t":"list","d":"2,-3,-11,6"}],
    out: [{"k":"z","l":"Real zeros among them","u":""},{"k":"p","l":"All candidates","u":""}],
    how: [["P","{const p=divisors(int(c.at(-1))),q=divisors(int(c[0]));need(c.at(-1)!==0&&c[0]!==0,\"The first and last numbers can not be 0.\");return sorted([...new Set(p.flatMap(x=>q.flatMap(y=>[x/y,-x/y])))]);}"],["z","P.filter(x=>abs(polyval(c,x))<1e-9).map(x=>frac(x)).join(\", \")||\"None\""],["p","P.map(x=>frac(x)).join(\", \")"]],
    calc: ({ c }, see) => { const P = (() => {const p=divisors(int(c.at(-1))),q=divisors(int(c[0]));need(c.at(-1)!==0&&c[0]!==0,"The first and last numbers can not be 0.");return sorted([...new Set(p.flatMap(x=>q.flatMap(y=>[x/y,-x/y])))]);})(); const z = P.filter(x=>abs(polyval(c,x))<1e-9).map(x=>frac(x)).join(", ")||"None"; const p = P.map(x=>frac(x)).join(", "); see?.({ P, z, p }); return [z, p]; },
  },
  "descartes-rule-of-signs-calculator": {
    in: [{"k":"c","l":"Numbers, highest power first","t":"list","d":"1,-3,-4,12"}],
    out: [{"k":"p","l":"Positive roots","u":""},{"k":"n","l":"Negative roots","u":""}],
    how: [["k","a=>a.filter(x=>x).reduce((n,x,i,A)=>n+(i&&x*A[i-1]<0 ? 1 : 0),0)"],["w","n=>[...Array(floor(n/2)+1).keys()].map(i=>n-2*i).join(\" or \")"],["p","w(k(c))"],["n","w(k(c.map((x,i)=>(c.length-1-i)%2 ? -x : x)))"]],
    calc: ({ c }, see) => { const k = a=>a.filter(x=>x).reduce((n,x,i,A)=>n+(i&&x*A[i-1]<0 ? 1 : 0),0); const w = n=>[...Array(floor(n/2)+1).keys()].map(i=>n-2*i).join(" or "); const p = w(k(c)); const n = w(k(c.map((x,i)=>(c.length-1-i)%2 ? -x : x))); see?.({ k, w, p, n }); return [p, n]; },
  },
  "partial-fractions-calculator": {
    in: [{"k":"p","l":"Top, x number","t":"num","u":"","d":"5"},{"k":"q","l":"Top, plain number","t":"num","u":"","d":"1"},{"k":"a","l":"First root below","t":"num","u":"","d":"1"},{"k":"b","l":"Second root below","t":"num","u":"","d":"-2"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["A","(need(a!==b,\"The two roots must differ.\"),(p*a+q)/(a-b))"],["B","(p*b+q)/(b-a)"],["r","`${frac(A)} ÷ (${poly([1,-a])}) ${B<0 ? \"−\" : \"+\"} ${frac(abs(B))} ÷ (${poly([1,-b])})`"]],
    f: ["(px + q) ÷ ((x − a)(x − b))"],
    calc: ({ p, q, a, b }, see) => { const A = (need(a!==b,"The two roots must differ."),(p*a+q)/(a-b)); const B = (p*b+q)/(b-a); const r = `${frac(A)} ÷ (${poly([1,-a])}) ${B<0 ? "−" : "+"} ${frac(abs(B))} ÷ (${poly([1,-b])})`; see?.({ A, B, r }); return [r]; },
  },
  "circle-equation-calculator": {
    in: [{"k":"a","l":"Centre x","t":"num","u":"","d":"2"},{"k":"b","l":"Centre y","t":"num","u":"","d":"-3"},{"k":"r","l":"Radius","t":"num","u":"","d":"5"}],
    out: [{"k":"s","l":"Standard form","u":""},{"k":"g","l":"General form","u":""},{"k":"A","l":"Area","u":""}],
    how: [["t","(v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? \"+\" : \"−\"} ${num(abs(v))})²`"],["s","`${t(a,\"x\")} + ${t(b,\"y\")} = ${num(r^2)}`"],["g","`${linear([1,1,-2*a,-2*b,a^2+b^2-r^2],[\"x²\",\"y²\",\"x\",\"y\",\"\"])} = 0`"],["A","PI*r^2"]],
    calc: ({ a, b, r }, see) => { const t = (v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? "+" : "−"} ${num(abs(v))})²`; const s = `${t(a,"x")} + ${t(b,"y")} = ${num(r**2)}`; const g = `${linear([1,1,-2*a,-2*b,a**2+b**2-r**2],["x²","y²","x","y",""])} = 0`; const A = PI*r**2; see?.({ t, s, g, A }); return [s, g, A]; },
  },
  "centre-of-a-circle-calculator": {
    in: [{"k":"D","l":"Number before x","t":"num","u":"","d":"-4"},{"k":"E","l":"Number before y","t":"num","u":"","d":"6"},{"k":"F","l":"Plain number","t":"num","u":"","d":"-12"}],
    out: [{"k":"c","l":"Centre","u":""},{"k":"r","l":"Radius","u":""}],
    how: [["q","D^2/4+E^2/4-F"],["c","`(${num(-D/2)}, ${num(-E/2)})`"],["r","(need(q>0,\"These numbers do not make a circle.\"),sqrt(q))"]],
    f: ["x² + y² + Dx + Ey + F = 0"],
    calc: ({ D, E, F }, see) => { const q = D**2/4+E**2/4-F; const c = `(${num(-D/2)}, ${num(-E/2)})`; const r = (need(q>0,"These numbers do not make a circle."),sqrt(q)); see?.({ q, c, r }); return [c, r]; },
  },
  "circle-from-a-diameter-calculator": {
    in: [{"k":"a","l":"First end x","t":"num","u":"","d":"1"},{"k":"b","l":"First end y","t":"num","u":"","d":"2"},{"k":"c","l":"Second end x","t":"num","u":"","d":"7"},{"k":"d","l":"Second end y","t":"num","u":"","d":"10"}],
    out: [{"k":"s","l":"Equation","u":""},{"k":"r","l":"Radius","u":""}],
    how: [["t","(v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? \"+\" : \"−\"} ${num(abs(v))})²`"],["s","`${t((a+c)/2,\"x\")} + ${t((b+d)/2,\"y\")} = ${num(((c-a)^2+(d-b)^2)/4)}`"],["r","hypot(c-a,d-b)/2"]],
    calc: ({ a, b, c, d }, see) => { const t = (v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? "+" : "−"} ${num(abs(v))})²`; const s = `${t((a+c)/2,"x")} + ${t((b+d)/2,"y")} = ${num(((c-a)**2+(d-b)**2)/4)}`; const r = hypot(c-a,d-b)/2; see?.({ t, s, r }); return [s, r]; },
  },
  "sphere-equation-calculator": {
    in: [{"k":"a","l":"Centre x","t":"num","u":"","d":"1"},{"k":"b","l":"Centre y","t":"num","u":"","d":"0"},{"k":"c","l":"Centre z","t":"num","u":"","d":"-2"},{"k":"r","l":"Radius","t":"num","u":"","d":"3"}],
    out: [{"k":"s","l":"Equation","u":""}],
    how: [["t","(v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? \"+\" : \"−\"} ${num(abs(v))})²`"],["s","`${t(a,\"x\")} + ${t(b,\"y\")} + ${t(c,\"z\")} = ${num(r^2)}`"]],
    calc: ({ a, b, c, r }, see) => { const t = (v,x)=>v===0 ? `${x}²` : `(${x} ${v<0 ? "+" : "−"} ${num(abs(v))})²`; const s = `${t(a,"x")} + ${t(b,"y")} + ${t(c,"z")} = ${num(r**2)}`; see?.({ t, s }); return [s]; },
  },
  "ellipse-standard-form-calculator": {
    in: [{"k":"h","l":"Centre x","t":"num","u":"","d":"1"},{"k":"k","l":"Centre y","t":"num","u":"","d":"2"},{"k":"a","l":"Half width along x","t":"num","u":"","d":"5"},{"k":"b","l":"Half width along y","t":"num","u":"","d":"3"}],
    out: [{"k":"f","l":"Foci","u":""},{"k":"v","l":"Far corners","u":""},{"k":"e","l":"Eccentricity","u":""},{"k":"C","l":"Centre","u":""}],
    how: [["c","sqrt(abs(a^2-b^2))"],["f","a>=b ? `(${num(h-c)}, ${num(k)}) and (${num(h+c)}, ${num(k)})` : `(${num(h)}, ${num(k-c)}) and (${num(h)}, ${num(k+c)})`"],["v","a>=b ? `(${num(h-a)}, ${num(k)}) and (${num(h+a)}, ${num(k)})` : `(${num(h)}, ${num(k-b)}) and (${num(h)}, ${num(k+b)})`"],["e","c/max(a,b)"],["C","`(${num(h)}, ${num(k)})`"]],
    f: ["(x − h)² ÷ a² + (y − k)² ÷ b² = 1"],
    calc: ({ h, k, a, b }, see) => { const c = sqrt(abs(a**2-b**2)); const f = a>=b ? `(${num(h-c)}, ${num(k)}) and (${num(h+c)}, ${num(k)})` : `(${num(h)}, ${num(k-c)}) and (${num(h)}, ${num(k+c)})`; const v = a>=b ? `(${num(h-a)}, ${num(k)}) and (${num(h+a)}, ${num(k)})` : `(${num(h)}, ${num(k-b)}) and (${num(h)}, ${num(k+b)})`; const e = c/max(a,b); const C = `(${num(h)}, ${num(k)})`; see?.({ c, f, v, e, C }); return [f, v, e, C]; },
  },
  "conic-sections-calculator": {
    in: [{"k":"A","l":"Number before x²","t":"num","u":"","d":"1"},{"k":"B","l":"Number before xy","t":"num","u":"","d":"0"},{"k":"C","l":"Number before y²","t":"num","u":"","d":"4"},{"k":"D","l":"Number before x","t":"num","u":"","d":"-2"},{"k":"E","l":"Number before y","t":"num","u":"","d":"0"},{"k":"F","l":"Plain number","t":"num","u":"","d":"-3"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"d","l":"B² − 4AC","u":""}],
    how: [["q","B^2-4*A*C"],["Q","det([[A,B/2,D/2],[B/2,C,E/2],[D/2,E/2,F]])"],["r","abs(Q)<1e-12 ? \"Not a full curve: lines or a point\" : q<0 ? (A===C&&B===0 ? \"Circle\" : \"Ellipse\") : q===0 ? \"Parabola\" : \"Hyperbola\""],["d","q"]],
    calc: ({ A, B, C, D, E, F }, see) => { const q = B**2-4*A*C; const Q = det([[A,B/2,D/2],[B/2,C,E/2],[D/2,E/2,F]]); const r = abs(Q)<1e-12 ? "Not a full curve: lines or a point" : q<0 ? (A===C&&B===0 ? "Circle" : "Ellipse") : q===0 ? "Parabola" : "Hyperbola"; const d = q; see?.({ q, Q, r, d }); return [r, d]; },
  },
  "latus-rectum-calculator": {
    solve: ["a"],
    in: [{"k":"k","l":"Curve","t":"pick","o":[["Parabola","Parabola"],["Ellipse or hyperbola","Ellipse or hyperbola"]]},{"k":"a","l":"a, or distance from vertex to focus","t":"num","u":"","d":"2"},{"k":"b","l":"b","opt":1,"t":"num","u":"","d":"3"}],
    out: [{"k":"L","l":"Latus rectum","u":""}],
    how: [["L","k===\"Parabola\" ? 4*a : 2*b^2/a"]],
    calc: ({ k, a, b }, see) => { const L = k==="Parabola" ? 4*a : 2*b**2/a; see?.({ L }); return [L]; },
  },
  "complex-numbers-calculator": {
    in: [{"k":"a","l":"First, real part","t":"num","u":"","d":"3"},{"k":"b","l":"First, imaginary part","t":"num","u":"","d":"2"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"],["×","×"],["÷","÷"]]},{"k":"c","l":"Second, real part","t":"num","u":"","d":"1"},{"k":"d","l":"Second, imaginary part","t":"num","u":"","d":"-4"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"m","l":"Size","u":""},{"k":"A","l":"Angle","u":"°"}],
    how: [["z","o===\"+\" ? [a+c,b+d] : o===\"−\" ? [a-c,b-d] : o===\"×\" ? [a*c-b*d,a*d+b*c] : [(a*c+b*d)/(c^2+d^2),(b*c-a*d)/(c^2+d^2)]"],["r","cx(...z)"],["m","hypot(...z)"],["A","deg(atan2(z[1],z[0]))"]],
    calc: ({ a, b, o, c, d }, see) => { const z = o==="+" ? [a+c,b+d] : o==="−" ? [a-c,b-d] : o==="×" ? [a*c-b*d,a*d+b*c] : [(a*c+b*d)/(c**2+d**2),(b*c-a*d)/(c**2+d**2)]; const r = cx(...z); const m = hypot(...z); const A = deg(atan2(z[1],z[0])); see?.({ z, r, m, A }); return [r, m, A]; },
  },
  "multiply-complex-numbers-calculator": {
    in: [{"k":"a","l":"First, real part","t":"num","u":"","d":"3"},{"k":"b","l":"First, imaginary part","t":"num","u":"","d":"2"},{"k":"c","l":"Second, real part","t":"num","u":"","d":"1"},{"k":"d","l":"Second, imaginary part","t":"num","u":"","d":"-4"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","cx(a*c-b*d,a*d+b*c)"]],
    calc: ({ a, b, c, d }, see) => { const r = cx(a*c-b*d,a*d+b*c); see?.({ r }); return [r]; },
  },
  "divide-complex-numbers-calculator": {
    in: [{"k":"a","l":"First, real part","t":"num","u":"","d":"3"},{"k":"b","l":"First, imaginary part","t":"num","u":"","d":"2"},{"k":"c","l":"Second, real part","t":"num","u":"","d":"1"},{"k":"d","l":"Second, imaginary part","t":"num","u":"","d":"-1"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","cx((a*c+b*d)/(c^2+d^2),(b*c-a*d)/(c^2+d^2))"]],
    calc: ({ a, b, c, d }, see) => { const r = cx((a*c+b*d)/(c**2+d**2),(b*c-a*d)/(c**2+d**2)); see?.({ r }); return [r]; },
  },
  "complex-conjugate-calculator": {
    in: [{"k":"a","l":"Real part","t":"num","u":"","d":"3"},{"k":"b","l":"Imaginary part","t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Conjugate","u":""},{"k":"p","l":"Number times its conjugate","u":""}],
    how: [["r","cx(a,-b)"],["p","a^2+b^2"]],
    calc: ({ a, b }, see) => { const r = cx(a,-b); const p = a**2+b**2; see?.({ r, p }); return [r, p]; },
  },
  "powers-of-i-calculator": {
    in: [{"k":"n","l":"Power","t":"num","u":"","d":"27"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","[\"1\",\"i\",\"−1\",\"−i\"][mod(int(n),4)]"]],
    calc: ({ n }, see) => { const r = ["1","i","−1","−i"][mod(int(n),4)]; see?.({ r }); return [r]; },
  },
  "roots-of-a-complex-number-calculator": {
    in: [{"k":"a","l":"Real part","t":"num","u":"","d":"8"},{"k":"b","l":"Imaginary part","t":"num","u":"","d":"0"},{"k":"n","l":"Which root","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Roots","u":""}],
    how: [["R","hypot(a,b)^(1/n)"],["t","atan2(b,a)"],["r","[...Array(int(n)).keys()].map(k=>cx(round(R*cos((t+2*PI*k)/n),12),round(R*sin((t+2*PI*k)/n),12))).join(\", \")"]],
    calc: ({ a, b, n }, see) => { const R = hypot(a,b)**(1/n); const t = atan2(b,a); const r = [...Array(int(n)).keys()].map(k=>cx(round(R*cos((t+2*PI*k)/n),12),round(R*sin((t+2*PI*k)/n),12))).join(", "); see?.({ R, t, r }); return [r]; },
  },
  "complex-number-to-polar-form-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Real part","t":"num","u":"","d":"3"},{"k":"b","l":"Imaginary part","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Size","u":""},{"k":"A","l":"Angle","u":"°"},{"k":"t","l":"Trigonometric form","u":""},{"k":"e","l":"Exponential form","u":""}],
    how: [["r","hypot(a,b)"],["A","deg(atan2(b,a))"],["t","`${num(hypot(a,b))} (cos ${num(deg(atan2(b,a)))}° + i sin ${num(deg(atan2(b,a)))}°)`"],["e","`${num(hypot(a,b))} e^(${num(atan2(b,a))}i)`"]],
    calc: ({ a, b }, see) => { const r = hypot(a,b); const A = deg(atan2(b,a)); const t = `${num(hypot(a,b))} (cos ${num(deg(atan2(b,a)))}° + i sin ${num(deg(atan2(b,a)))}°)`; const e = `${num(hypot(a,b))} e^(${num(atan2(b,a))}i)`; see?.({ r, A, t, e }); return [r, A, t, e]; },
  },
  "polar-form-to-complex-number-calculator": {
    in: [{"k":"r","l":"Size","t":"num","u":"","d":"2"},{"k":"A","l":"Angle","t":"num","u":"°","d":"60"}],
    out: [{"k":"z","l":"Number","u":""}],
    how: [["z","cx(round(r*cosd(A),12),round(r*sind(A),12))"]],
    calc: ({ r, A }, see) => { const z = cx(round(r*cosd(A),12),round(r*sind(A),12)); see?.({ z }); return [z]; },
  },
  "quaternions-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"1,2,3,4"},{"k":"b","l":"Second","t":"list","d":"2,0,1,0"}],
    out: [{"k":"r","l":"Product","u":""},{"k":"m","l":"Size of the first","u":""},{"k":"i","l":"First turned over","u":""}],
    how: [["q","(need(a.length===4&&b.length===4,\"Give four numbers for each.\"),[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]])"],["r","vtext(q)"],["m","norm(a)"],["i","vtext(a.map((x,k)=>(k ? -x : x)/dot(a,a)),4)"]],
    calc: ({ a, b }, see) => { const q = (need(a.length===4&&b.length===4,"Give four numbers for each."),[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]]); const r = vtext(q); const m = norm(a); const i = vtext(a.map((x,k)=>(k ? -x : x)/dot(a,a)),4); see?.({ q, r, m, i }); return [r, m, i]; },
  },
  "vector-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"2,3,1"},{"k":"b","l":"Second","t":"list","d":"1,-1,4"}],
    out: [{"k":"s","l":"Added","u":""},{"k":"t","l":"Subtracted","u":""},{"k":"d","l":"Dot product","u":""},{"k":"A","l":"Angle between them","u":"°"}],
    how: [["s","(need(a.length===b.length,\"Both vectors need the same number of values.\"),vtext(a.map((x,i)=>x+b[i])))"],["t","vtext(a.map((x,i)=>x-b[i]))"],["d","dot(a,b)"],["A","deg(acos(clamp(dot(a,b)/(norm(a)*norm(b)),-1,1)))"]],
    calc: ({ a, b }, see) => { const s = (need(a.length===b.length,"Both vectors need the same number of values."),vtext(a.map((x,i)=>x+b[i]))); const t = vtext(a.map((x,i)=>x-b[i])); const d = dot(a,b); const A = deg(acos(clamp(dot(a,b)/(norm(a)*norm(b)),-1,1))); see?.({ s, t, d, A }); return [s, t, d, A]; },
  },
  "dot-product-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"2,3,1"},{"k":"b","l":"Second","t":"list","d":"1,-1,4"}],
    out: [{"k":"d","l":"Dot product","u":""},{"k":"r","l":"Right angle?","u":""}],
    how: [["d","dot(a,b)"],["r","abs(dot(a,b))<1e-12 ? \"Yes\" : \"No\""]],
    calc: ({ a, b }, see) => { const d = dot(a,b); const r = abs(dot(a,b))<1e-12 ? "Yes" : "No"; see?.({ d, r }); return [d, r]; },
  },
  "cross-product-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"2,3,1"},{"k":"b","l":"Second","t":"list","d":"1,-1,4"}],
    out: [{"k":"c","l":"Cross product","u":""},{"k":"S","l":"Area they span","u":""}],
    how: [["c","vtext(cross(a,b))"],["S","norm(cross(a,b))"]],
    calc: ({ a, b }, see) => { const c = vtext(cross(a,b)); const S = norm(cross(a,b)); see?.({ c, S }); return [c, S]; },
  },
  "vector-magnitude-calculator": {
    in: [{"k":"a","l":"Vector","t":"list","d":"2,3,6"}],
    out: [{"k":"m","l":"Length","u":""}],
    how: [["m","norm(a)"]],
    calc: ({ a }, see) => { const m = norm(a); see?.({ m }); return [m]; },
  },
  "vector-direction-calculator": {
    solve: ["x","y"],
    in: [{"k":"x","l":"x","t":"num","u":"","d":"3"},{"k":"y","l":"y","t":"num","u":"","d":"4"}],
    out: [{"k":"A","l":"Angle","u":"°"},{"k":"m","l":"Length","u":""}],
    how: [["A","mod(deg(atan2(y,x)),360)"],["m","hypot(x,y)"]],
    calc: ({ x, y }, see) => { const A = mod(deg(atan2(y,x)),360); const m = hypot(x,y); see?.({ A, m }); return [A, m]; },
  },
  "unit-vector-calculator": {
    in: [{"k":"a","l":"Vector","t":"list","d":"3,4"}],
    out: [{"k":"u","l":"Unit vector","u":""}],
    how: [["u","(need(norm(a)>0,\"This vector has no direction.\"),vtext(a.map(x=>x/norm(a))))"]],
    calc: ({ a }, see) => { const u = (need(norm(a)>0,"This vector has no direction."),vtext(a.map(x=>x/norm(a)))); see?.({ u }); return [u]; },
  },
  "vector-projection-calculator": {
    in: [{"k":"a","l":"Vector","t":"list","d":"2,3,1"},{"k":"b","l":"Onto","t":"list","d":"1,0,1"}],
    out: [{"k":"p","l":"Projection","u":""},{"k":"l","l":"Length of it, with sign","u":""}],
    how: [["p","vtext(b.map(x=>x*dot(a,b)/dot(b,b)))"],["l","dot(a,b)/norm(b)"]],
    calc: ({ a, b }, see) => { const p = vtext(b.map(x=>x*dot(a,b)/dot(b,b))); const l = dot(a,b)/norm(b); see?.({ p, l }); return [p, l]; },
  },
  "angle-between-two-vectors-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"1,0,0"},{"k":"b","l":"Second","t":"list","d":"1,1,0"}],
    out: [{"k":"A","l":"Angle","u":"°"}],
    how: [["A","deg(acos(clamp(dot(a,b)/(norm(a)*norm(b)),-1,1)))"]],
    calc: ({ a, b }, see) => { const A = deg(acos(clamp(dot(a,b)/(norm(a)*norm(b)),-1,1))); see?.({ A }); return [A]; },
  },
  "cosine-similarity-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"1,2,3"},{"k":"b","l":"Second","t":"list","d":"2,4,5"}],
    out: [{"k":"s","l":"Similarity","u":""},{"k":"d","l":"Distance","u":""}],
    how: [["s","dot(a,b)/(norm(a)*norm(b))"],["d","1-dot(a,b)/(norm(a)*norm(b))"]],
    calc: ({ a, b }, see) => { const s = dot(a,b)/(norm(a)*norm(b)); const d = 1-dot(a,b)/(norm(a)*norm(b)); see?.({ s, d }); return [s, d]; },
  },
  "linear-combination-calculator": {
    in: [{"k":"a","l":"First","t":"list","d":"1,2"},{"k":"b","l":"Second","t":"list","d":"3,1"},{"k":"c","l":"Wanted","t":"list","d":"9,8"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["D","(need(a.length===2&&b.length===2&&c.length===2,\"Give two numbers for each.\"),a[0]*b[1]-a[1]*b[0])"],["r","(need(D!==0,\"The first two point the same way.\"),`${num((c[0]*b[1]-c[1]*b[0])/D)} × first + ${num((a[0]*c[1]-a[1]*c[0])/D)} × second`)"]],
    calc: ({ a, b, c }, see) => { const D = (need(a.length===2&&b.length===2&&c.length===2,"Give two numbers for each."),a[0]*b[1]-a[1]*b[0]); const r = (need(D!==0,"The first two point the same way."),`${num((c[0]*b[1]-c[1]*b[0])/D)} × first + ${num((a[0]*c[1]-a[1]*c[0])/D)} × second`); see?.({ D, r }); return [r]; },
  },
  "linear-independence-calculator": {
    in: [{"k":"m","l":"One vector on each line","t":"long","d":"1 2 3\n4 5 6\n7 8 9"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"n","l":"Independent ones","u":""}],
    how: [["k","rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length"],["r","k===matrix(m).length ? \"Independent\" : \"Dependent\""],["n","k"]],
    calc: ({ m }, see) => { const k = rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length; const r = k===matrix(m).length ? "Independent" : "Dependent"; const n = k; see?.({ k, r, n }); return [r, n]; },
  },
  "gram-schmidt-calculator": {
    in: [{"k":"m","l":"One vector on each line","t":"long","d":"1 1 0\n1 0 1\n0 1 1"}],
    out: [{"k":"r","l":"Right-angled, length 1","u":""}],
    how: [["r","mtext(transpose(qr(transpose(matrix(m))).Q).map(q=>q.map(x=>round(x,6))))"]],
    calc: ({ m }, see) => { const r = mtext(transpose(qr(transpose(matrix(m))).Q).map(q=>q.map(x=>round(x,6)))); see?.({ r }); return [r]; },
  },
  "determinant-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1 3\n0 4 1\n5 2 1"}],
    out: [{"k":"d","l":"Determinant","u":""}],
    how: [["d","det(matrix(m))"]],
    calc: ({ m }, see) => { const d = det(matrix(m)); see?.({ d }); return [d]; },
  },
  "matrix-inverse-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1\n5 3"}],
    out: [{"k":"r","l":"Inverse","u":""},{"k":"f","l":"As fractions","u":""}],
    how: [["r","mtext(minv(square(matrix(m))).map(q=>q.map(x=>round(x,10))))"],["f","minv(square(matrix(m))).map(q=>q.map(x=>frac(round(x,10))).join(\"  \")).join(\"\\n\")"]],
    calc: ({ m }, see) => { const r = mtext(minv(square(matrix(m))).map(q=>q.map(x=>round(x,10)))); const f = minv(square(matrix(m))).map(q=>q.map(x=>frac(round(x,10))).join("  ")).join("\n"); see?.({ r, f }); return [r, f]; },
  },
  "matrix-transpose-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n4 5 6"}],
    out: [{"k":"r","l":"Transpose","u":""}],
    how: [["r","mtext(transpose(matrix(m)))"]],
    calc: ({ m }, see) => { const r = mtext(transpose(matrix(m))); see?.({ r }); return [r]; },
  },
  "matrix-rank-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n4 5 6\n7 8 9"}],
    out: [{"k":"k","l":"Rank","u":""}],
    how: [["k","rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length"]],
    calc: ({ m }, see) => { const k = rref(matrix(m)).m.filter(q=>q.some(x=>abs(x)>1e-9)).length; see?.({ k }); return [k]; },
  },
  "matrix-trace-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n4 5 6\n7 8 9"}],
    out: [{"k":"t","l":"Trace","u":""}],
    how: [["t","sum(square(matrix(m)).map((q,i)=>q[i]))"]],
    calc: ({ m }, see) => { const t = sum(square(matrix(m)).map((q,i)=>q[i])); see?.({ t }); return [t]; },
  },
  "matrix-power-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 1\n1 0"},{"k":"n","l":"Power","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","{let A=square(matrix(m)),R=A.map((q,i)=>q.map((_,j)=>i===j ? 1 : 0)),k=int(n);need(abs(k)<=1000,\"Use a smaller power.\");if(k<0){A=minv(A);k=-k;}while(k){if(k%2)R=mmul(R,A);A=mmul(A,A);k=floor(k/2);}return mtext(R);}"]],
    calc: ({ m, n }, see) => { const r = (() => {let A=square(matrix(m)),R=A.map((q,i)=>q.map((_,j)=>i===j ? 1 : 0)),k=int(n);need(abs(k)<=1000,"Use a smaller power.");if(k<0){A=minv(A);k=-k;}while(k){if(k%2)R=mmul(R,A);A=mmul(A,A);k=floor(k/2);}return mtext(R);})(); see?.({ r }); return [r]; },
  },
  "matrix-times-a-number-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4"},{"k":"k","l":"Number","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","mtext(matrix(m).map(q=>q.map(x=>x*k)))"]],
    calc: ({ m, k }, see) => { const r = mtext(matrix(m).map(q=>q.map(x=>x*k))); see?.({ r }); return [r]; },
  },
  "matrix-norm-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4"}],
    out: [{"k":"F","l":"Frobenius norm","u":""},{"k":"a","l":"Biggest column sum","u":""},{"k":"b","l":"Biggest row sum","u":""},{"k":"s","l":"Spectral norm","u":""}],
    how: [["M","matrix(m)"],["F","sqrt(sum(M.flat().map(x=>x*x)))"],["a","max(...transpose(M).map(q=>sum(q.map(abs))))"],["b","max(...M.map(q=>sum(q.map(abs))))"],["s","svd(M).S[0]"]],
    calc: ({ m }, see) => { const M = matrix(m); const F = sqrt(sum(M.flat().map(x=>x*x))); const a = max(...transpose(M).map(q=>sum(q.map(abs)))); const b = max(...M.map(q=>sum(q.map(abs)))); const s = svd(M).S[0]; see?.({ M, F, a, b, s }); return [F, a, b, s]; },
  },
  "condition-number-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4"}],
    out: [{"k":"k","l":"Condition number","u":""}],
    how: [["S","svd(square(matrix(m))).S"],["k","(need(S.length===matrix(m).length,\"This matrix has no inverse.\"),S[0]/S.at(-1))"]],
    calc: ({ m }, see) => { const S = svd(square(matrix(m))).S; const k = (need(S.length===matrix(m).length,"This matrix has no inverse."),S[0]/S.at(-1)); see?.({ S, k }); return [k]; },
  },
  "adjoint-matrix-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4"}],
    out: [{"k":"r","l":"Adjugate","u":""}],
    how: [["r","mtext(transpose(cofactors(square(matrix(m)))))"]],
    calc: ({ m }, see) => { const r = mtext(transpose(cofactors(square(matrix(m))))); see?.({ r }); return [r]; },
  },
  "cofactor-matrix-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n0 4 5\n1 0 6"}],
    out: [{"k":"r","l":"Cofactors","u":""}],
    how: [["r","mtext(cofactors(square(matrix(m))))"]],
    calc: ({ m }, see) => { const r = mtext(cofactors(square(matrix(m)))); see?.({ r }); return [r]; },
  },
  "characteristic-polynomial-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1\n1 2"}],
    out: [{"k":"r","l":"Polynomial","u":""}],
    how: [["r","poly(charpoly(matrix(m)),\"λ\")"]],
    calc: ({ m }, see) => { const r = poly(charpoly(matrix(m)),"λ"); see?.({ r }); return [r]; },
  },
  "eigenvalues-and-eigenvectors-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1\n1 2"}],
    out: [{"k":"r","l":"Eigenvalues","u":""},{"k":"v","l":"Eigenvectors","u":""}],
    how: [["E","eigenpairs(matrix(m))"],["r","E.map(e=>cx(...e.v)).join(\", \")"],["v","E.filter(e=>e.x.length).map(e=>`${cx(...e.v)}: ${e.x.map(q=>vtext(q,5)).join(\" and \")}`).join(\"\\n\")||\"Only complex ones\""]],
    calc: ({ m }, see) => { const E = eigenpairs(matrix(m)); const r = E.map(e=>cx(...e.v)).join(", "); const v = E.filter(e=>e.x.length).map(e=>`${cx(...e.v)}: ${e.x.map(q=>vtext(q,5)).join(" and ")}`).join("\n")||"Only complex ones"; see?.({ E, r, v }); return [r, v]; },
  },
  "diagonalize-a-matrix-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"4 1\n2 3"}],
    out: [{"k":"d","l":"D, the eigenvalues","u":""},{"k":"p","l":"P, the eigenvectors","u":""}],
    how: [["E","eigenpairs(matrix(m))"],["X","E.flatMap(e=>e.x.map(q=>[e.v[0],q]))"],["d","X.length===matrix(m).length ? mtext(X.map((e,i)=>X.map((_,j)=>i===j ? e[0] : 0))) : \"This matrix can not be diagonalized with real numbers\""],["p","X.length===matrix(m).length ? mtext(transpose(X.map(e=>e[1]))) : \"None\""]],
    calc: ({ m }, see) => { const E = eigenpairs(matrix(m)); const X = E.flatMap(e=>e.x.map(q=>[e.v[0],q])); const d = X.length===matrix(m).length ? mtext(X.map((e,i)=>X.map((_,j)=>i===j ? e[0] : 0))) : "This matrix can not be diagonalized with real numbers"; const p = X.length===matrix(m).length ? mtext(transpose(X.map(e=>e[1]))) : "None"; see?.({ E, X, d, p }); return [d, p]; },
  },
  "null-space-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n4 5 6\n7 8 9"}],
    out: [{"k":"r","l":"Null space, one vector a line","u":""},{"k":"n","l":"Dimension","u":""}],
    how: [["N","nullspace(matrix(m))"],["r","N.length ? N.map(q=>vtext(q)).join(\"\\n\") : \"Only the zero vector\""],["n","N.length"]],
    calc: ({ m }, see) => { const N = nullspace(matrix(m)); const r = N.length ? N.map(q=>vtext(q)).join("\n") : "Only the zero vector"; const n = N.length; see?.({ N, r, n }); return [r, n]; },
  },
  "column-space-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2 3\n4 5 6\n7 8 9"}],
    out: [{"k":"r","l":"Basis, one vector a line","u":""},{"k":"n","l":"Dimension","u":""}],
    how: [["M","matrix(m)"],["P","rref(M).m.map(q=>q.findIndex(x=>abs(x)>1e-9)).filter(k=>k>=0)"],["r","P.map(k=>vtext(M.map(q=>q[k]))).join(\"\\n\")"],["n","P.length"]],
    calc: ({ m }, see) => { const M = matrix(m); const P = rref(M).m.map(q=>q.findIndex(x=>abs(x)>1e-9)).filter(k=>k>=0); const r = P.map(k=>vtext(M.map(q=>q[k]))).join("\n"); const n = P.length; see?.({ M, P, r, n }); return [r, n]; },
  },
  "hadamard-product-calculator": {
    in: [{"k":"a","l":"First matrix","t":"long","d":"1 2\n3 4"},{"k":"b","l":"Second matrix","t":"long","d":"5 6\n7 8"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","{const A=matrix(a),B=matrix(b);need(A.length===B.length&&A[0].length===B[0].length,\"Both matrices must have the same size.\");return mtext(A.map((q,i)=>q.map((x,j)=>x*B[i][j])));}"]],
    calc: ({ a, b }, see) => { const r = (() => {const A=matrix(a),B=matrix(b);need(A.length===B.length&&A[0].length===B[0].length,"Both matrices must have the same size.");return mtext(A.map((q,i)=>q.map((x,j)=>x*B[i][j])));})(); see?.({ r }); return [r]; },
  },
  "tensor-product-calculator": {
    in: [{"k":"a","l":"First matrix","t":"long","d":"1 2\n3 4"},{"k":"b","l":"Second matrix","t":"long","d":"0 5\n6 7"}],
    out: [{"k":"r","l":"Answer","u":""}],
    how: [["r","mtext(matrix(a).flatMap(q=>matrix(b).map(s=>q.flatMap(x=>s.map(y=>x*y)))))"]],
    calc: ({ a, b }, see) => { const r = mtext(matrix(a).flatMap(q=>matrix(b).map(s=>q.flatMap(x=>s.map(y=>x*y))))); see?.({ r }); return [r]; },
  },
  "lu-decomposition-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"2 1 1\n4 3 3\n8 7 9"}],
    out: [{"k":"L","l":"L","u":""},{"k":"U","l":"U","u":""},{"k":"p","l":"Row order","u":""}],
    how: [["F","lu(matrix(m))"],["L","mtext(F.L)"],["U","mtext(F.U)"],["p","F.P.map(x=>x+1).join(\", \")"]],
    calc: ({ m }, see) => { const F = lu(matrix(m)); const L = mtext(F.L); const U = mtext(F.U); const p = F.P.map(x=>x+1).join(", "); see?.({ F, L, U, p }); return [L, U, p]; },
  },
  "qr-decomposition-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 1\n0 1\n1 0"}],
    out: [{"k":"Q","l":"Q","u":""},{"k":"R","l":"R","u":""}],
    how: [["F","qr(matrix(m))"],["Q","mtext(F.Q.map(q=>q.map(x=>round(x,6))))"],["R","mtext(F.R.map(q=>q.map(x=>round(x,6))))"]],
    calc: ({ m }, see) => { const F = qr(matrix(m)); const Q = mtext(F.Q.map(q=>q.map(x=>round(x,6)))); const R = mtext(F.R.map(q=>q.map(x=>round(x,6)))); see?.({ F, Q, R }); return [Q, R]; },
  },
  "cholesky-decomposition-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"4 12 -16\n12 37 -43\n-16 -43 98"}],
    out: [{"k":"r","l":"L","u":""}],
    how: [["r","{const A=square(matrix(m)),n=A.length,L=A.map(q=>q.map(()=>0));need(A.every((q,i)=>q.every((x,j)=>abs(x-A[j][i])<1e-9)),\"The matrix must be symmetric.\");for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){need(s>0,\"The matrix must be positive definite.\");L[i][i]=sqrt(s);}else L[i][j]=s/L[j][j];}return mtext(L);}"]],
    calc: ({ m }, see) => { const r = (() => {const A=square(matrix(m)),n=A.length,L=A.map(q=>q.map(()=>0));need(A.every((q,i)=>q.every((x,j)=>abs(x-A[j][i])<1e-9)),"The matrix must be symmetric.");for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){need(s>0,"The matrix must be positive definite.");L[i][i]=sqrt(s);}else L[i][j]=s/L[j][j];}return mtext(L);})(); see?.({ r }); return [r]; },
  },
  "singular-values-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"3 0\n4 5"}],
    out: [{"k":"r","l":"Singular values","u":""}],
    how: [["r","svd(matrix(m)).S.map(x=>num(x)).join(\", \")"]],
    calc: ({ m }, see) => { const r = svd(matrix(m)).S.map(x=>num(x)).join(", "); see?.({ r }); return [r]; },
  },
  "svd-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"3 0\n4 5"}],
    out: [{"k":"s","l":"Singular values","u":""},{"k":"U","l":"U","u":""},{"k":"V","l":"V","u":""}],
    how: [["F","svd(matrix(m))"],["s","F.S.map(x=>num(x)).join(\", \")"],["U","mtext(F.U.map(q=>q.map(x=>round(x,6))))"],["V","mtext(F.V.map(q=>q.map(x=>round(x,6))))"]],
    calc: ({ m }, see) => { const F = svd(matrix(m)); const s = F.S.map(x=>num(x)).join(", "); const U = mtext(F.U.map(q=>q.map(x=>round(x,6)))); const V = mtext(F.V.map(q=>q.map(x=>round(x,6)))); see?.({ F, s, U, V }); return [s, U, V]; },
  },
  "pseudoinverse-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4\n5 6"}],
    out: [{"k":"r","l":"Pseudoinverse","u":""}],
    how: [["r","{const F=svd(matrix(m));return mtext(mmul(F.V.map(q=>q.map((x,j)=>x/F.S[j])),transpose(F.U)).map(q=>q.map(x=>round(x,6))));}"]],
    calc: ({ m }, see) => { const r = (() => {const F=svd(matrix(m));return mtext(mmul(F.V.map(q=>q.map((x,j)=>x/F.S[j])),transpose(F.U)).map(q=>q.map(x=>round(x,6))));})(); see?.({ r }); return [r]; },
  },
  "polar-decomposition-calculator": {
    in: [{"k":"m","l":"Matrix","t":"long","d":"1 2\n3 4"}],
    out: [{"k":"u","l":"U, the turn","u":""},{"k":"p","l":"P, the stretch","u":""}],
    how: [["F","svd(square(matrix(m)))"],["u","(need(F.S.length===matrix(m).length,\"The matrix must have an inverse.\"),mtext(mmul(F.U,transpose(F.V)).map(q=>q.map(x=>round(x,6)))))"],["p","mtext(mmul(F.V.map(q=>q.map((x,j)=>x*F.S[j])),transpose(F.V)).map(q=>q.map(x=>round(x,6))))"]],
    calc: ({ m }, see) => { const F = svd(square(matrix(m))); const u = (need(F.S.length===matrix(m).length,"The matrix must have an inverse."),mtext(mmul(F.U,transpose(F.V)).map(q=>q.map(x=>round(x,6))))); const p = mtext(mmul(F.V.map(q=>q.map((x,j)=>x*F.S[j])),transpose(F.V)).map(q=>q.map(x=>round(x,6)))); see?.({ F, u, p }); return [u, p]; },
  },
};
like(ALL, "complex-number-calculator", "complex-numbers-calculator", {"set":{"a":"4","b":"-1","o":"×","c":"2","d":"3"}});
like(ALL, "imaginary-number-calculator", "complex-numbers-calculator", {"set":{"a":"0","b":"2","o":"×","c":"0","d":"3"}});
like(ALL, "cos-1-calculator", "arccos-calculator", {"set":{"x":"0.7071"},"solve":["x"]});
like(ALL, "cos-inverse-calculator", "arccos-calculator", {"set":{"x":"-0.5"},"solve":["x"]});
like(ALL, "inverse-cosine-calculator", "arccos-calculator", {"set":{"x":"0.25"},"order":[1,0],"solve":["x"]});
like(ALL, "inverse-sine-calculator", "arcsin-calculator", {"set":{"x":"0.7071"},"solve":["x"]});
like(ALL, "sin-1-calculator", "arcsin-calculator", {"set":{"x":"0.866"},"order":[1,0],"solve":["x"]});
like(ALL, "arcus-tangent-calculator", "arctan-calculator", {"set":{"x":"0.5"},"solve":["x"]});
like(ALL, "inverse-tangent-calculator", "arctan-calculator", {"set":{"x":"1.7321"},"solve":["x"]});
like(ALL, "tan-1-calculator", "arctan-calculator", {"set":{"x":"2"},"solve":["x"]});
like(ALL, "tan-inverse-calculator", "arctan-calculator", {"set":{"x":"0.25"},"order":[1,0],"solve":["x"]});
like(ALL, "generic-rectangle-calculator", "multiply-polynomials-calculator", {"set":{"a":"1,5","b":"1,3"},"order":[1,0]});
like(ALL, "multiplying-binomials-calculator", "multiply-polynomials-calculator", {"set":{"a":"1,4","b":"1,-2"}});
like(ALL, "multiplying-polynomials-calculator", "multiply-polynomials-calculator", {"set":{"a":"2,0,-3","b":"1,1,4"}});
like(ALL, "rectangular-to-polar-calculator", "polar-form-of-a-point-calculator", {"set":{"x":"-1","y":"1"},"solve":["y"]});
like(ALL, "center-of-ellipse-calculator", "ellipse-standard-form-calculator", {"set":{"h":"-2","k":"4"},"order":[3,0,1,2]});
like(ALL, "foci-of-ellipse-calculator", "ellipse-standard-form-calculator", {"set":{"h":"0","k":"0","a":"5","b":"4"}});
like(ALL, "general-form-equation-circle-calculator", "centre-of-a-circle-calculator", {"set":{"D":"2","E":"-8","F":"8"}});
like(ALL, "general-to-standard-form-circle-calculator", "centre-of-a-circle-calculator", {"set":{"D":"6","E":"-2","F":"-6"},"order":[1,0],"solve":["D","F"]});
like(ALL, "standard-equation-circle-calculator", "circle-equation-calculator", {"set":{"a":"1","b":"4","r":"3"}});
like(ALL, "standard-to-general-form-circle-calculator", "circle-equation-calculator", {"set":{"a":"-1","b":"2","r":"4"},"order":[1,0,2]});
like(ALL, "cofactor-expansion-old-calculator", "determinant-calculator", {"set":{"m":"1 2 3\n0 4 5\n1 0 6"}});
like(ALL, "completing-the-square-practice-calculator", "completing-the-square-calculator", {"set":{"b":"-8","c":"7"}});
like(ALL, "completing-the-square-works-calculator", "completing-the-square-calculator", {"set":{"a":"2","b":"12","c":"10"}});
like(ALL, "solving-by-completing-the-square-calculator", "completing-the-square-calculator", {"set":{"b":"4","c":"-12"},"order":[1,0]});
like(ALL, "complex-number-to-trigonometric-form-calculator", "complex-number-to-polar-form-calculator", {"set":{"a":"1","b":"1"},"order":[2,0,1,3]});
like(ALL, "polar-form-calculator", "complex-number-to-polar-form-calculator", {"set":{"a":"-2","b":"2"},"order":[3,2,0,1]});
like(ALL, "cos-2-theta-calculator", "double-angle-calculator", {"set":{"A":"25"},"order":[1,0,2],"solve":["A"]});
like(ALL, "double-angle-formula-calculator", "double-angle-calculator", {"set":{"A":"22.5"},"solve":["A"]});
like(ALL, "double-angle-identities-calculator", "double-angle-calculator", {"set":{"A":"40"},"order":[2,0,1],"solve":["A"]});
like(ALL, "sin-2-theta-calculator", "double-angle-calculator", {"set":{"A":"15"},"solve":["A"]});
like(ALL, "cramers-rule-calculator", "systems-of-equations-calculator", {"set":{"m":"3 -2 4\n1 5 7"},"order":[1,0]});
like(ALL, "elimination-method-calculator", "systems-of-equations-calculator", {"set":{"m":"4 3 10\n2 -3 2"}});
like(ALL, "substitution-method-calculator", "systems-of-equations-calculator", {"set":{"m":"1 1 7\n2 -1 5"}});
like(ALL, "reverse-foil-calculator", "factor-trinomials-calculator", {"set":{"a":"1","b":"7","c":"12"}});
like(ALL, "row-echelon-form-calculator", "gauss-jordan-elimination-calculator", {"set":{"m":"1 2 -1 4\n2 4 1 5\n-1 1 3 2"},"order":[1,0,2]});
like(ALL, "i-number-calculator", "powers-of-i-calculator", {"set":{"n":"50"}});
like(ALL, "polar-to-rectangular-calculator", "polar-to-cartesian-calculator", {"set":{"r":"10","A":"30"},"solve":["r","A"]});
like(ALL, "sin-degrees-calculator", "sine-calculator", {"set":{"A":"45"},"solve":["A"]});
like(ALL, "sine-function-calculator", "sine-calculator", {"set":{"A":"60"},"solve":["A"]});
like(ALL, "sin-theta-calculator", "sine-calculator", {"set":{"A":"75"},"solve":["A"]});
like(ALL, "sin-cosine-tangent-calculator", "trigonometric-functions-calculator", {"set":{"A":"30"},"solve":["A"]});
like(ALL, "trig-calculator", "trigonometric-functions-calculator", {"set":{"A":"55"},"solve":["A"]});
like(ALL, "trig-degree-calculator", "trigonometric-functions-calculator", {"set":{"A":"20"},"order":[2,0,1,3,4,5],"solve":["A"]});
like(ALL, "trig-function-calculator", "trigonometric-functions-calculator", {"set":{"A":"65"},"order":[3,4,5,0,1,2],"solve":["A"]});
like(ALL, "vector-addition-calculator", "vector-calculator", {"set":{"a":"3,-2,5","b":"4,6,-1"}});
export default ALL;
