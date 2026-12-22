// Made from calculators/math-numbers.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, comb, corr, deg, divisors, erf, fact, factors, frac, gamma, gcd, int, inverse, isPrime, lcm, mean, mod, need, num, pairs, perm, poly, polyfit, polyval, powers, powmod, r2, rad, root, round, sum, surd, table, tand, unfrac, xor } from "../lib.js";
const { PI, abs, atan, cbrt, ceil, cos, exp, floor, log, log10, log2, max, min, sin, sqrt, trunc } = Math;
const ALL = {
  "addition-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"345,78,1209"}],
    out: [{"k":"S","l":"Sum","u":""},{"k":"work","l":"Working","u":""}],
    calc: ({ a }) => { const S = sum(a); const work = a.map((x)=>num(x,15)).join("\n+ ")+"\n= "+num(sum(a),15); return [S, work]; },
  },
  "subtraction-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"From","t":"num","u":"","d":"1000"},{"k":"b","l":"Take away","t":"num","u":"","d":"387"}],
    out: [{"k":"d","l":"Difference","u":""}],
    calc: ({ a, b }) => { const d = a-b; return [d]; },
  },
  "multiplication-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,7,3"}],
    out: [{"k":"P","l":"Product","u":""}],
    calc: ({ a }) => { const P = a.reduce((x,y)=>x*y,1); return [P]; },
  },
  "partial-products-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"47"},{"k":"b","l":"Second number","t":"num","u":"","d":"36"}],
    out: [{"k":"P","l":"Product","u":""},{"k":"table","l":"Parts","u":""}],
    calc: ({ a, b }) => { const s = n=>[...String(int(abs(n)))].map((d,i,A)=>d*10**(A.length-1-i)).filter(x=>x); const P = a*b; const _table = table(["Part of the first","Part of the second","Product"],s(a).flatMap(x=>s(b).map(y=>[x,y,x*y]))); return [P, _table]; },
  },
  "remainder-calculator": {
    in: [{"k":"a","l":"Divide","t":"num","u":"","d":"100"},{"k":"b","l":"By","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Remainder","u":""},{"k":"q","l":"Whole part","u":""}],
    note: "The remainder has the sign of the first number. For clock-style maths use the modulo page.",
    calc: ({ a, b }) => { const r = a-b*trunc(a/b); const q = trunc(a/b); return [r, q]; },
  },
  "modulo-calculator": {
    solve: ["n"],
    in: [{"k":"a","l":"Number","t":"num","u":"","d":"-7"},{"k":"n","l":"Modulus","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Result","u":""},{"k":"s","l":"Same as in most programming languages","u":""}],
    calc: ({ a, n }) => { const r = mod(a,n); const s = a%n; return [r, s]; },
  },
  "uses-of-modulo-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"100"}],
    out: [{"k":"c","l":"Hour on a 12 hour clock after that many hours, from 12","u":""},{"k":"d","l":"Day of the week after that many days, from Monday","u":""},{"k":"e","l":"Even or odd","u":""},{"k":"l","l":"Last digit","u":""}],
    calc: ({ n }) => { const c = mod(n,12)||12; const d = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][mod(int(n),7)]; const e = mod(n,2) ? "Odd" : "Even"; const l = mod(n,10); return [c, d, e, l]; },
  },
  "order-of-operations-with-modulo-calculator": {
    solve: ["a","b","n"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"7"},{"k":"b","l":"Second number","t":"num","u":"","d":"8"},{"k":"n","l":"Modulus","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"a + b mod n","u":""},{"k":"s","l":"(a + b) mod n","u":""}],
    note: "Most languages do modulo together with multiplying and dividing, before adding.",
    calc: ({ a, b, n }) => { const r = a+mod(b,n); const s = mod(a+b,n); return [r, s]; },
  },
  "is-modulo-associative-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"17"},{"k":"b","l":"Second number","t":"num","u":"","d":"10"},{"k":"c","l":"Third number","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"(a mod b) mod c","u":""},{"k":"s","l":"a mod (b mod c)","u":""},{"k":"t","l":"Same?","u":""}],
    calc: ({ a, b, c }) => { const r = mod(mod(a,b),c); const s = mod(b,c) ? mod(a,mod(b,c)) : "Not possible: division by 0"; const t = mod(b,c)&&mod(mod(a,b),c)===mod(a,mod(b,c)) ? "Yes, here" : "No"; return [r, s, t]; },
  },
  "power-modulo-calculator": {
    in: [{"k":"a","l":"Base","t":"num","u":"","d":"7"},{"k":"b","l":"Power","t":"num","u":"","d":"222"},{"k":"n","l":"Modulus","t":"num","u":"","d":"13"}],
    out: [{"k":"r","l":"Result","u":""}],
    calc: ({ a, b, n }) => { const r = powmod(int(a),int(b),int(n)); return [r]; },
  },
  "inverse-modulo-calculator": {
    in: [{"k":"a","l":"Number","t":"num","u":"","d":"3"},{"k":"n","l":"Modulus","t":"num","u":"","d":"11"}],
    out: [{"k":"r","l":"Inverse","u":""}],
    calc: ({ a, n }) => { const r = (need(gcd(a,n)===1,"These share a factor, so there is no inverse."),inverse(int(a),int(n))); return [r]; },
  },
  "chinese-remainder-calculator": {
    in: [{"k":"r","l":"Remainders","t":"list","d":"2,3,2"},{"k":"m","l":"Moduli","t":"list","d":"3,5,7"}],
    out: [{"k":"x","l":"Smallest answer","u":""},{"k":"M","l":"Repeats every","u":""}],
    calc: ({ r, m }) => { const go = (need(r.length===m.length,"Give one remainder for each modulus."),r.reduce(([x,M],v,i)=>{const g=gcd(M,m[i]);need(mod(v-x,g)===0,"These have no answer together.");const L=M/g*m[i];const k=mod((v-x)/g*inverse(mod(M/g,m[i]/g)||0,m[i]/g)||0,m[i]/g);return [mod(x+M*k,L),L];},[0,1])); const x = go[0]; const M = go[1]; return [x, M]; },
  },
  "fermats-little-theorem-calculator": {
    in: [{"k":"a","l":"Base","t":"num","u":"","d":"2"},{"k":"p","l":"Number","t":"num","u":"","d":"13"}],
    out: [{"k":"r","l":"a to the power p − 1, mod p","u":""},{"k":"m","l":"Meaning","u":""}],
    calc: ({ a, p }) => { const r = powmod(int(a),int(p)-1,int(p)); const m = powmod(a,p-1,p)===1 ? (isPrime(p) ? "Passes, and it is prime" : "Passes, but it is not prime") : "It is not prime"; return [r, m]; },
  },
  "euclidean-algorithm-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"252"},{"k":"b","l":"Second number","t":"num","u":"","d":"105"}],
    out: [{"k":"g","l":"Greatest common divisor","u":""},{"k":"steps","l":"Steps","u":""}],
    calc: ({ a, b }) => { const g = gcd(int(a),int(b)); const steps = (() => {const o=[];let x=max(a,b),y=min(a,b);while(y){o.push(`${x} = ${floor(x/y)} × ${y} + ${x%y}`);[x,y]=[y,x%y];}return o.join("\n");})(); return [g, steps]; },
  },
  "relatively-prime-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"14"},{"k":"b","l":"Second number","t":"num","u":"","d":"15"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"g","l":"Greatest common factor","u":""}],
    calc: ({ a, b }) => { const r = gcd(int(a),int(b))===1 ? "Yes, they are relatively prime" : "No, they share a factor"; const g = gcd(a,b); return [r, g]; },
  },
  "prime-factorization-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"360"}],
    out: [{"k":"f","l":"Prime factors","u":""},{"k":"c","l":"Number of factors","u":""}],
    calc: ({ n }) => { const f = powers(factors(int(n))); const c = divisors(n).length; return [f, c]; },
  },
  "divisibility-test-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"2520"}],
    out: [{"k":"r","l":"Can be divided by","u":""},{"k":"table","l":"Test","u":""}],
    calc: ({ n }) => { const r = [2,3,4,5,6,7,8,9,10,11,12,13].filter(k=>int(n)%k===0).join(", ")||"None of 2 to 13"; const _table = table(["By","Remainder"],[2,3,4,5,6,7,8,9,10,11,12,13].map(k=>[k,mod(n,k)])); return [r, _table]; },
  },
  "perfect-square-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"144"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"Square just below","u":""},{"k":"c","l":"Square just above","u":""}],
    calc: ({ n }) => { const r = Number.isInteger(sqrt(int(n))) ? `Yes: ${sqrt(n)} × ${sqrt(n)}` : "No"; const b = floor(sqrt(n))**2; const c = (floor(sqrt(n))+1)**2; return [r, b, c]; },
  },
  "perfect-cube-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"343"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"Cube just below","u":""}],
    calc: ({ n }) => { const r = round(cbrt(int(n)))**3===n ? `Yes: ${round(cbrt(n))} × ${round(cbrt(n))} × ${round(cbrt(n))}` : "No"; const b = floor(cbrt(n)+1e-12)**3; return [r, b]; },
  },
  "reciprocal-calculator": {
    in: [{"k":"t","l":"Number","t":"text","d":"3/4"}],
    out: [{"k":"r","l":"Reciprocal","u":""},{"k":"f","l":"As a fraction","u":""}],
    calc: ({ t }) => { const r = 1/unfrac(t); const f = frac(1/unfrac(t)); return [r, f]; },
  },
  "absolute-value-calculator": {
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"-7.5"}],
    out: [{"k":"a","l":"Absolute value","u":""}],
    calc: ({ x }) => { const a = abs(x); return [a]; },
  },
  "absolute-change-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Old value","t":"num","u":"","d":"250"},{"k":"b","l":"New value","t":"num","u":"","d":"310"}],
    out: [{"k":"c","l":"Change","u":""},{"k":"p","l":"In percent","u":"%"}],
    calc: ({ a, b }) => { const c = b-a; const p = (b-a)/a*100; return [c, p]; },
  },
  "ceiling-function-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"4.2"}],
    out: [{"k":"r","l":"Rounded up","u":""}],
    calc: ({ x }) => { const r = ceil(x); return [r]; },
  },
  "floor-function-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"-4.2"}],
    out: [{"k":"r","l":"Rounded down","u":""}],
    calc: ({ x }) => { const r = floor(x); return [r]; },
  },
  "floor-division-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Divide","t":"num","u":"","d":"-17"},{"k":"b","l":"By","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"m","l":"Left over","u":""}],
    calc: ({ a, b }) => { const r = floor(a/b); const m = mod(a,b); return [r, m]; },
  },
  "integers-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"-8"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"],["×","×"],["÷","÷"]]},{"k":"b","l":"Second number","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, o, b }) => { const r = o==="+" ? a+b : o==="−" ? a-b : o==="×" ? a*b : a/b; return [r]; },
  },
  "consecutive-integers-calculator": {
    in: [{"k":"S","l":"Sum","t":"num","u":"","d":"72"},{"k":"n","l":"How many","t":"num","u":"","d":"3"},{"k":"k","l":"Kind","t":"pick","o":[["Any whole numbers",1],["Even or odd numbers",2]]}],
    out: [{"k":"r","l":"Numbers","u":""}],
    calc: ({ S, n, k }) => { const f = (S-k*n*(n-1)/2)/n; const r = Number.isInteger(f) ? [...Array(int(n)).keys()].map(i=>f+k*i).join(", ") : "No whole numbers do this"; return [r]; },
  },
  "greater-or-less-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"3/4"},{"k":"b","l":"Second","t":"text","d":"0.7"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, b }) => { const r = `${a.trim()} ${unfrac(a)>unfrac(b) ? ">" : unfrac(a)<unfrac(b) ? "<" : "="} ${b.trim()}`; return [r]; },
  },
  "compatible-numbers-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"397"},{"k":"b","l":"Second number","t":"num","u":"","d":"21"}],
    out: [{"k":"s","l":"Easy sum","u":""},{"k":"p","l":"Easy product","u":""},{"k":"q","l":"Easy division","u":""},{"k":"t","l":"Real sum","u":""}],
    calc: ({ a, b }) => { const e = x=>round(x,1-floor(log10(abs(x)||1))-1); const s = e(a)+e(b); const p = e(a)*e(b); const q = e(a)/e(b); const t = a+b; return [s, p, q, t]; },
  },
  "sum-of-digits-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"98765"}],
    out: [{"k":"s","l":"Sum","u":""}],
    calc: ({ n }) => { const s = sum([...n].filter(c=>/\d/.test(c)).map(Number)); return [s]; },
  },
  "digital-root-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"98765"}],
    out: [{"k":"r","l":"Digital root","u":""}],
    calc: ({ n }) => { const s = sum([...n].filter(c=>/\d/.test(c)).map(Number)); const r = s ? 1+mod(s-1,9) : 0; return [r]; },
  },
  "collatz-conjecture-calculator": {
    in: [{"k":"n","l":"Start","t":"num","u":"","d":"27"}],
    out: [{"k":"s","l":"Steps","u":""},{"k":"m","l":"Highest number","u":""},{"k":"path","l":"Path","u":""}],
    calc: ({ n }) => { const P = (() => {need(int(n)>0,"Start from 1 or more.");const o=[n];let x=n;while(x!==1&&o.length<5000){x=x%2 ? 3*x+1 : x/2;o.push(x);}return o;})(); const s = P.length-1; const m = max(...P); const path = P.slice(0,200).join(" → "); return [s, m, path]; },
  },
  "sum-and-product-calculator": {
    in: [{"k":"s","l":"Sum","t":"num","u":"","d":"10"},{"k":"p","l":"Product","t":"num","u":"","d":"21"}],
    out: [{"k":"r","l":"Numbers","u":""}],
    calc: ({ s, p }) => { const D = s**2-4*p; const r = D<0 ? "No real numbers do this" : `${num((s+sqrt(D))/2)} and ${num((s-sqrt(D))/2)}`; return [r]; },
  },
  "diamond-problem-calculator": {
    in: [{"k":"p","l":"Product, on top","t":"num","u":"","d":"24"},{"k":"s","l":"Sum, at the bottom","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Sides","u":""}],
    calc: ({ p, s }) => { const D = s**2-4*p; const r = D<0 ? "No real numbers do this" : `${num((s+sqrt(D))/2)} and ${num((s-sqrt(D))/2)}`; return [r]; },
  },
  "associative-property-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"4"},{"k":"b","l":"Second number","t":"num","u":"","d":"6"},{"k":"c","l":"Third number","t":"num","u":"","d":"5"}],
    out: [{"k":"s","l":"Sum either way","u":""},{"k":"p","l":"Product either way","u":""},{"k":"t","l":"Working","u":""}],
    calc: ({ a, b, c }) => { const s = (a+b)+c; const p = (a*b)*c; const t = `(${a} + ${b}) + ${c} = ${a} + (${b} + ${c})`; return [s, p, t]; },
  },
  "distributive-property-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Outside","t":"num","u":"","d":"3"},{"k":"b","l":"First inside","t":"num","u":"","d":"4"},{"k":"c","l":"Second inside","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"Working","u":""}],
    calc: ({ a, b, c }) => { const r = a*b+a*c; const t = `${a} × (${b} + ${c}) = ${a*b} + ${a*c}`; return [r, t]; },
  },
  "luhn-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"79927398713"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"c","l":"Digit to add to make a valid number","u":""}],
    note: "Do not type a real card number here or on any site you do not need to pay.",
    calc: ({ n }) => { const s = [...n.replace(/\D/g,"")].reverse().map(Number).reduce((t,d,i)=>t+(i%2 ? (d>4 ? d*2-9 : d*2) : d),0); const r = s%10 ? "Not valid" : "Valid"; const c = mod(10-[...n.replace(/\D/g,"")].reverse().map(Number).reduce((t,d,i)=>t+(i%2 ? d : (d>4 ? d*2-9 : d*2)),0)%10,10); return [r, c]; },
  },
  "rsa-calculator": {
    in: [{"k":"p","l":"First prime","t":"num","u":"","d":"61"},{"k":"q","l":"Second prime","t":"num","u":"","d":"53"},{"k":"e","l":"Public power","t":"num","u":"","d":"17"},{"k":"m","l":"Message, a number","t":"num","u":"","d":"65"}],
    out: [{"k":"c","l":"Locked message","u":""},{"k":"n","l":"Public modulus","u":""},{"k":"d","l":"Private power","u":""},{"k":"u","l":"Unlocked again","u":""}],
    note: "For learning only. Real keys are hundreds of digits long.",
    calc: ({ p, q, e, m }) => { const L = (need(isPrime(p)&&isPrime(q),"Both must be prime."),need(gcd(e,(p-1)*(q-1))===1,"Pick another public power."),(p-1)*(q-1)); const c = powmod(int(m),int(e),p*q); const n = p*q; const d = inverse(e,L); const u = powmod(powmod(m,e,p*q),inverse(e,L),p*q); return [c, n, d, u]; },
  },
  "magic-square-calculator": {
    in: [{"k":"n","l":"Size, an odd number","t":"num","u":"","d":"5"},{"k":"s","l":"First number","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"S","l":"Each line adds to","u":""},{"k":"grid","l":"Square","u":""}],
    calc: ({ n, s }) => { const S = int(n)*(n*n+1)/2+n*(s-1); const grid = (() => {need(n%2===1&&n>2&&n<20,"Use an odd size from 3 to 19.");const g=[...Array(n)].map(()=>Array(n).fill(0));let r=0,c=(n-1)/2;for(let i=0;i<n*n;i++){g[r][c]=s+i;const a=mod(r-1,n),b=mod(c+1,n);if(g[a][b])r=mod(r+1,n);else{r=a;c=b;}}const w=String(s+n*n).length;return g.map(x=>x.map(v=>String(v).padStart(w," ")).join(" ")).join("\n");})(); return [S, grid]; },
  },
  "babylonian-numbers-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"4000"}],
    out: [{"k":"r","l":"Base 60 places","u":""},{"k":"s","l":"In wedge marks","u":""}],
    calc: ({ n }) => { const r = (() => {let x=int(n);const o=[];do{o.unshift(x%60);x=floor(x/60);}while(x);return o.join(" ; ");})(); const s = (() => {let x=int(n);const o=[];do{const d=x%60;o.unshift(d ? "𒌋".repeat(floor(d/10))+"𒁹".repeat(d%10) : "·");x=floor(x/60);}while(x);return o.join("  ");})(); return [r, s]; },
  },
  "mayan-numerals-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"429"}],
    out: [{"k":"r","l":"Base 20 places","u":""},{"k":"s","l":"Dots and bars, top to bottom","u":""}],
    calc: ({ n }) => { const r = (() => {let x=int(n);const o=[];do{o.unshift(x%20);x=floor(x/20);}while(x);return o.join(" ; ");})(); const s = (() => {let x=int(n);const o=[];do{const d=x%20;o.unshift(d ? "●".repeat(d%5)+(d%5&&d>4 ? " " : "")+"▬".repeat(floor(d/5)) : "◯ (zero)");x=floor(x/20);}while(x);return o.join("\n");})(); return [r, s]; },
  },
  "polish-notation-calculator": {
    in: [{"k":"t","l":"Sum","t":"text","d":"+ 3 * 4 5"}],
    out: [{"k":"r","l":"Answer","u":""}],
    note: "Signs first (+ 3 4) or signs last (3 4 +) both work.",
    calc: ({ t }) => { const k = t.trim().split(/\s+/); const run = (T,back)=>{const s=[];for(const x of T){if(/^[+\-*\/^×÷]$/.test(x)){const a=s.pop(),b=s.pop();need(a!==undefined&&b!==undefined,"This sum is not complete.");const [p,q]=back ? [b,a] : [a,b];s.push(x==="+" ? p+q : x==="-" ? p-q : x==="*"||x==="×" ? p*q : x==="/"||x==="÷" ? p/q : p**q);}else s.push(unfrac(x));}need(s.length===1,"This sum is not complete.");return s[0];}; const r = /^\d/.test(k[0]) ? run(k,true) : run([...k].reverse(),false); return [r]; },
  },
  "miracle-odds-calculator": {
    solve: ["p","s","h"],
    in: [{"k":"p","l":"One in","t":"num","u":"","d":"1000000"},{"k":"s","l":"Events a second you notice","t":"num","u":"","d":"1"},{"k":"h","l":"Hours awake a day","t":"num","u":"","d":"8"}],
    out: [{"k":"d","l":"Days between, about","u":""},{"k":"m","l":"In a month","u":""}],
    note: "Littlewood's law: a one in a million event should happen about once a month.",
    calc: ({ p, s, h }) => { const d = p/(s*h*3600); const m = 30*s*h*3600/p; return [d, m]; },
  },
  "percentage-of-a-percentage-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First","t":"num","u":"%","d":"40"},{"k":"b","l":"Second","t":"num","u":"%","d":"25"}],
    out: [{"k":"r","l":"Together","u":"%"}],
    calc: ({ a, b }) => { const r = a*b/100; return [r]; },
  },
  "percentage-point-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Old","t":"num","u":"%","d":"20"},{"k":"b","l":"New","t":"num","u":"%","d":"25"}],
    out: [{"k":"d","l":"Change in percentage points","u":""},{"k":"p","l":"Change in percent","u":"%"}],
    calc: ({ a, b }) => { const d = b-a; const p = (b-a)/a*100; return [d, p]; },
  },
  "average-percentage-calculator": {
    in: [{"k":"p","l":"Percents","t":"list","d":"60,80"},{"k":"n","l":"Group sizes","t":"list","d":"100,300"}],
    out: [{"k":"r","l":"Average","u":"%"},{"k":"s","l":"Plain average","u":"%"}],
    calc: ({ p, n }) => { const r = (pairs(p,n),sum(p.map((x,i)=>x*n[i]))/sum(n)); const s = mean(p); return [r, s]; },
  },
  "percentage-of-time-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Time spent","t":"num","u":"h","d":"6"},{"k":"b","l":"All the time","t":"num","u":"h","d":"24"}],
    out: [{"k":"p","l":"Share","u":"%"}],
    calc: ({ a, b }) => { const p = a/b*100; return [p]; },
  },
  "percent-to-goal-calculator": {
    solve: ["a","g"],
    in: [{"k":"a","l":"So far","t":"num","u":"","d":"750"},{"k":"g","l":"Goal","t":"num","u":"","d":"1000"}],
    out: [{"k":"p","l":"Done","u":"%"},{"k":"l","l":"Left","u":""}],
    calc: ({ a, g }) => { const p = a/g*100; const l = g-a; return [p, l]; },
  },
  "decimal-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"0.1"},{"k":"k","l":"Do","t":"pick","o":[["Add","Add"],["Subtract","Subtract"],["Multiply","Multiply"],["Divide","Divide"]]},{"k":"b","l":"Second number","t":"num","u":"","d":"0.2"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, k, b }) => { const r = round({Add:a+b,Subtract:a-b,Multiply:a*b,Divide:a/b}[k],12); return [r]; },
  },
  "decimal-to-percent-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Decimal","t":"num","u":"","d":"0.375"}],
    out: [{"k":"p","l":"Percent","u":"%"}],
    calc: ({ x }) => { const p = x*100; return [p]; },
  },
  "fraction-to-percent-calculator": {
    in: [{"k":"f","l":"Fraction","t":"text","d":"3/8"}],
    out: [{"k":"p","l":"Percent","u":"%"},{"k":"d","l":"Decimal","u":""}],
    calc: ({ f }) => { const p = unfrac(f)*100; const d = unfrac(f); return [p, d]; },
  },
  "slope-percentage-calculator": {
    solve: ["r","d"],
    in: [{"k":"r","l":"Rise","t":"num","u":"","d":"5"},{"k":"d","l":"Run","t":"num","u":"","d":"100"}],
    out: [{"k":"p","l":"Slope","u":"%"},{"k":"a","l":"Angle","u":"°"}],
    calc: ({ r, d }) => { const p = r/d*100; const a = deg(atan(r/d)); return [p, a]; },
  },
  "potato-paradox-calculator": {
    solve: ["w","a"],
    in: [{"k":"w","l":"Weight at the start","t":"num","u":"kg","d":"100"},{"k":"a","l":"Water at the start","t":"num","u":"%","d":"99"},{"k":"b","l":"Water after drying","t":"num","u":"%","d":"98"}],
    out: [{"k":"W","l":"Weight after","u":"kg"}],
    note: "Losing one percent of water halves the weight, because the dry part stays the same.",
    calc: ({ w, a, b }) => { const W = w*(100-a)/(100-b); return [W]; },
  },
  "simplify-fractions-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"24"},{"k":"b","l":"Bottom","t":"num","u":"","d":"36"}],
    out: [{"k":"r","l":"Simplest form","u":""},{"k":"d","l":"Decimal","u":""},{"k":"g","l":"Divided by","u":""}],
    calc: ({ a, b }) => { const r = frac(int(a)/int(b)); const d = a/b; const g = gcd(a,b); return [r, d, g]; },
  },
  "fraction-to-decimal-calculator": {
    in: [{"k":"f","l":"Fraction","t":"text","d":"5/8"}],
    out: [{"k":"d","l":"Decimal","u":""}],
    calc: ({ f }) => { const d = unfrac(f); return [d]; },
  },
  "decimal-to-fraction-calculator": {
    in: [{"k":"x","l":"Decimal","t":"num","u":"","d":"0.375"}],
    out: [{"k":"f","l":"Fraction","u":""},{"k":"m","l":"Mixed number","u":""}],
    calc: ({ x }) => { const f = frac(x); const m = frac(x,true); return [f, m]; },
  },
  "mixed-number-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"2 1/2"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"],["×","×"],["÷","÷"]]},{"k":"b","l":"Second","t":"text","d":"1 3/4"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"Decimal","u":""}],
    calc: ({ a, o, b }) => { const v = (() => {const p=unfrac(a),q=unfrac(b);return o==="+" ? p+q : o==="−" ? p-q : o==="×" ? p*q : p/q;})(); const r = frac(v,true); const d = v; return [r, d]; },
  },
  "mixed-number-to-improper-fraction-calculator": {
    in: [{"k":"m","l":"Mixed number","t":"text","d":"2 1/3"}],
    out: [{"k":"r","l":"Improper fraction","u":""}],
    calc: ({ m }) => { const r = frac(unfrac(m)); return [r]; },
  },
  "improper-fraction-to-mixed-number-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"17"},{"k":"b","l":"Bottom","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Mixed number","u":""}],
    calc: ({ a, b }) => { const r = frac(a/b,true); return [r]; },
  },
  "equivalent-fractions-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"2"},{"k":"b","l":"Bottom","t":"num","u":"","d":"3"},{"k":"n","l":"How many","opt":1,"t":"num","u":"","d":"8"}],
    out: [{"k":"r","l":"Same fractions","u":""}],
    calc: ({ a, b, n }) => { const g = gcd(int(a),int(b)); const r = [...Array(int(n)).keys()].map(i=>`${a/g*(i+1)}/${b/g*(i+1)}`).join(", "); return [r]; },
  },
  "comparing-fractions-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"3/7"},{"k":"b","l":"Second","t":"text","d":"4/9"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"x","l":"First as a decimal","u":""},{"k":"y","l":"Second as a decimal","u":""}],
    calc: ({ a, b }) => { const r = unfrac(a)>unfrac(b) ? `${a} is bigger` : unfrac(a)<unfrac(b) ? `${b} is bigger` : "They are the same"; const x = unfrac(a); const y = unfrac(b); return [r, x, y]; },
  },
  "order-fractions-calculator": {
    in: [{"k":"f","l":"Fractions","t":"text","d":"3/4, 2/3, 5/8, 1/2"}],
    out: [{"k":"r","l":"In order","u":""}],
    calc: ({ f }) => { const r = f.split(",").map(x=>x.trim()).filter(Boolean).sort((x,y)=>unfrac(x)-unfrac(y)).join(", "); return [r]; },
  },
  "least-common-denominator-calculator": {
    in: [{"k":"f","l":"Fractions","t":"text","d":"1/4, 5/6, 3/8"}],
    out: [{"k":"d","l":"Common denominator","u":""},{"k":"r","l":"Fractions with it","u":""}],
    calc: ({ f }) => { const p = f.split(",").map(x=>x.trim()).filter(Boolean); const L = p.map(x=>int(Number(x.split("/")[1]||1))).reduce(lcm,1); const d = L; const r = p.map(x=>`${round(unfrac(x)*L,6)}/${L}`).join(", "); return [d, r]; },
  },
  "egyptian-fractions-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"5"},{"k":"b","l":"Bottom","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, b }) => { const r = (() => {let p=int(a),q=int(b);need(p>0&&q>0&&p<q,"Use a fraction between 0 and 1.");const o=[];while(p>0&&o.length<9){const n=ceil(q/p);o.push("1/"+n);p=p*n-q;q=q*n;need(q<9e15,"The numbers get too big for this fraction.");const g=gcd(p,q)||1;p/=g;q/=g;}return o.join(" + ");})(); return [r]; },
  },
  "terminating-decimals-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"7"},{"k":"b","l":"Bottom","t":"num","u":"","d":"40"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"Decimal","u":""}],
    calc: ({ a, b }) => { const q = (() => {let x=int(b)/gcd(int(a),int(b));while(x%2===0)x/=2;while(x%5===0)x/=5;return x;})(); const r = q===1 ? "It ends" : "It goes on forever and repeats"; const d = (() => {const n=b/gcd(a,b);let R=mod(a/gcd(a,b),n),s="";const seen={};while(R&&!(R in seen)&&s.length<60){seen[R]=s.length;R*=10;s+=floor(R/n);R%=n;}return `${trunc(a/b)}${s ? "." : ""}${R in seen ? s.slice(0,seen[R])+"("+s.slice(seen[R])+")" : s}`;})(); return [r, d]; },
  },
  "rational-or-irrational-calculator": {
    in: [{"k":"n","l":"Number under the root","t":"num","u":"","d":"50"},{"k":"k","l":"Root","t":"pick","o":[["Square root",2],["Cube root",3]]}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"f","l":"Simplest form","u":""},{"k":"d","l":"Decimal","u":""}],
    calc: ({ n, k }) => { const s = surd(int(n),k); const r = /^\d+$/.test(s) ? "Rational: it is a whole number" : "Irrational: it can not be written as a fraction"; const f = s; const d = root(n,k); return [r, f, d]; },
  },
  "ratio-of-two-numbers-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"12"},{"k":"b","l":"Second number","t":"num","u":"","d":"18"}],
    out: [{"k":"r","l":"Ratio","u":""},{"k":"p","l":"First as a percent of both","u":"%"}],
    calc: ({ a, b }) => { const r = `${a/gcd(int(a),int(b))} : ${b/gcd(a,b)}`; const p = a/(a+b)*100; return [r, p]; },
  },
  "ratio-of-three-numbers-calculator": {
    in: [{"k":"a","l":"First","t":"num","u":"","d":"10"},{"k":"b","l":"Second","t":"num","u":"","d":"20"},{"k":"c","l":"Third","t":"num","u":"","d":"30"},{"k":"t","l":"Share this total","opt":1,"t":"num","u":"","d":"120"}],
    out: [{"k":"r","l":"Ratio","u":""},{"k":"s","l":"Shares of the total","u":""}],
    calc: ({ a, b, c, t }) => { const g = gcd(gcd(int(a),int(b)),int(c)); const r = `${a/g} : ${b/g} : ${c/g}`; const s = [a,b,c].map(x=>num(t*x/(a+b+c))).join(", "); return [r, s]; },
  },
  "proportion-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"a","t":"num","u":"","d":"3"},{"k":"b","l":"b","t":"num","u":"","d":"4"},{"k":"c","l":"c","t":"num","u":"","d":"9"}],
    out: [{"k":"d","l":"d","u":""},{"k":"t","l":"Written out","u":""}],
    calc: ({ a, b, c }) => { const d = b*c/a; const t = `${a} / ${b} = ${c} / ${num(b*c/a)}`; return [d, t]; },
  },
  "unit-rate-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Amount","t":"num","u":"","d":"240"},{"k":"b","l":"For how many","t":"num","u":"","d":"6"}],
    out: [{"k":"r","l":"For one","u":""}],
    calc: ({ a, b }) => { const r = a/b; return [r]; },
  },
  "direct-variation-calculator": {
    solve: ["a","b","x"],
    in: [{"k":"a","l":"Known x","t":"num","u":"","d":"4"},{"k":"b","l":"Known y","t":"num","u":"","d":"10"},{"k":"x","l":"New x","t":"num","u":"","d":"14"}],
    out: [{"k":"y","l":"New y","u":""},{"k":"k","l":"Constant","u":""}],
    calc: ({ a, b, x }) => { const y = b/a*x; const k = b/a; return [y, k]; },
  },
  "inverse-variation-calculator": {
    solve: ["a","b","x"],
    in: [{"k":"a","l":"Known x","t":"num","u":"","d":"4"},{"k":"b","l":"Known y","t":"num","u":"","d":"10"},{"k":"x","l":"New x","t":"num","u":"","d":"8"}],
    out: [{"k":"y","l":"New y","u":""},{"k":"k","l":"Constant","u":""}],
    calc: ({ a, b, x }) => { const y = a*b/x; const k = a*b; return [y, k]; },
  },
  "golden-ratio-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Longer part","t":"num","u":"","d":"10"}],
    out: [{"k":"b","l":"Shorter part","u":""},{"k":"s","l":"Both together","u":""}],
    calc: ({ a }) => { const b = a*2/(1+sqrt(5)); const s = a*(1+sqrt(5))/2; return [b, s]; },
  },
  "golden-rectangle-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Shorter side","t":"num","u":"cm","d":"10"}],
    out: [{"k":"b","l":"Longer side","u":"cm"},{"k":"A","l":"Area","u":"cm²"}],
    calc: ({ a }) => { const b = a*(1+sqrt(5))/2; const A = a**2*(1+sqrt(5))/2; return [b, A]; },
  },
  "square-root-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"72"}],
    out: [{"k":"r","l":"Square root","u":""},{"k":"s","l":"Simplest form","u":""}],
    calc: ({ n }) => { const r = n<0 ? NaN : sqrt(n); const s = surd(n); return [r, s]; },
  },
  "cube-root-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"64"}],
    out: [{"k":"r","l":"Cube root","u":""},{"k":"s","l":"Simplest form","u":""}],
    calc: ({ n }) => { const r = cbrt(n); const s = surd(n,3); return [r, s]; },
  },
  "fourth-root-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"81"}],
    out: [{"k":"r","l":"Fourth root","u":""},{"k":"s","l":"Simplest form","u":""}],
    calc: ({ n }) => { const r = n**0.25; const s = surd(n,4); return [r, s]; },
  },
  "fifth-root-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"243"}],
    out: [{"k":"r","l":"Fifth root","u":""}],
    calc: ({ n }) => { const r = root(n,5); return [r]; },
  },
  "cube-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"7"}],
    out: [{"k":"r","l":"Cube","u":""}],
    calc: ({ n }) => { const r = n**3; return [r]; },
  },
  "square-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"13"}],
    out: [{"k":"r","l":"Square","u":""}],
    calc: ({ n }) => { const r = n**2; return [r]; },
  },
  "simplify-radicals-calculator": {
    in: [{"k":"k","l":"In front of the root","t":"num","u":"","d":"1"},{"k":"n","l":"Under the root","t":"num","u":"","d":"72"},{"k":"d","l":"Root","t":"pick","o":[["Square",2],["Cube",3],["Fourth",4]]}],
    out: [{"k":"r","l":"Simplest form","u":""},{"k":"v","l":"Decimal","u":""}],
    calc: ({ k, n, d }) => { const s = surd(int(n),d); const m = s.match(/^(\d*)(.*)$/); const r = m[2] ? `${k*(m[1]||1)===1 ? "" : k*(m[1]||1)}${m[2]}` : String(k*m[1]); const v = k*root(n,d); return [r, v]; },
  },
  "simplify-a-cube-root-calculator": {
    in: [{"k":"n","l":"Under the root","t":"num","u":"","d":"54"}],
    out: [{"k":"r","l":"Simplest form","u":""},{"k":"v","l":"Decimal","u":""}],
    calc: ({ n }) => { const r = surd(int(n),3); const v = cbrt(n); return [r, v]; },
  },
  "multiply-radicals-calculator": {
    in: [{"k":"a","l":"In front of the first","t":"num","u":"","d":"2"},{"k":"b","l":"Under the first root","t":"num","u":"","d":"6"},{"k":"c","l":"In front of the second","t":"num","u":"","d":"3"},{"k":"d","l":"Under the second root","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"v","l":"Decimal","u":""}],
    calc: ({ a, b, c, d }) => { const o = (() => {const s=surd(int(b)*int(d)),m=s.match(/^(\d*)(.*)$/);return [a*c*(m[1]||1),m[2]];})(); const r = o[1] ? `${o[0]===1 ? "" : o[0]}${o[1]}` : String(o[0]); const v = a*c*sqrt(b*d); return [r, v]; },
  },
  "divide-radicals-calculator": {
    in: [{"k":"a","l":"In front of the first","t":"num","u":"","d":"6"},{"k":"b","l":"Under the first root","t":"num","u":"","d":"20"},{"k":"c","l":"In front of the second","t":"num","u":"","d":"3"},{"k":"d","l":"Under the second root","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"v","l":"Decimal","u":""}],
    calc: ({ a, b, c, d }) => { const m = surd(int(b)*int(d)).match(/^(\d*)(.*)$/); const k = a*(m[1]||1)/(c*d); const r = !m[2] ? frac(k) : k===1 ? m[2] : Number.isInteger(k) ? `${k}${m[2]}` : `(${frac(k)})${m[2]}`; const v = a*sqrt(b)/(c*sqrt(d)); return [r, v]; },
  },
  "rationalize-the-denominator-calculator": {
    in: [{"k":"a","l":"Top","t":"num","u":"","d":"6"},{"k":"b","l":"In front of the bottom root","t":"num","u":"","d":"1"},{"k":"n","l":"Under the bottom root","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"v","l":"Decimal","u":""}],
    calc: ({ a, b, n }) => { const m = surd(int(n)).match(/^(\d*)(.*)$/); const k = a*(m[1]||1)/(b*n); const r = !m[2] ? frac(k) : k===1 ? m[2] : Number.isInteger(k) ? `${k}${m[2]}` : `(${frac(k)})${m[2]}`; const v = a/(b*sqrt(n)); return [r, v]; },
  },
  "fractional-exponent-calculator": {
    solve: ["x","p","q"],
    in: [{"k":"x","l":"Base","t":"num","u":"","d":"27"},{"k":"p","l":"Power, top","t":"num","u":"","d":"2"},{"k":"q","l":"Power, bottom","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"As a root","u":""}],
    calc: ({ x, p, q }) => { const r = root(x,q)**p; const t = `${q===2 ? "√" : q===3 ? "∛" : q+"√"}(${x}${p===1 ? "" : "^"+p})`; return [r, t]; },
  },
  "negative-exponent-calculator": {
    solve: ["x","n"],
    in: [{"k":"x","l":"Base","t":"num","u":"","d":"2"},{"k":"n","l":"Power","t":"num","u":"","d":"-3"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"f","l":"As a fraction","u":""}],
    calc: ({ x, n }) => { const r = x**n; const f = Number.isInteger(x)&&Number.isInteger(n)&&n<0 ? `1/${x**(-n)}` : frac(x**n); return [r, f]; },
  },
  "multiply-exponents-calculator": {
    solve: ["x","m","n"],
    in: [{"k":"x","l":"Base","t":"num","u":"","d":"2"},{"k":"m","l":"First power","t":"num","u":"","d":"3"},{"k":"n","l":"Second power","t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"As one power","u":""}],
    calc: ({ x, m, n }) => { const r = x**(m+n); const t = `${x}^${num(m+n)}`; return [r, t]; },
  },
  "divide-exponents-calculator": {
    solve: ["x","m","n"],
    in: [{"k":"x","l":"Base","t":"num","u":"","d":"2"},{"k":"m","l":"First power","t":"num","u":"","d":"8"},{"k":"n","l":"Second power","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"As one power","u":""}],
    calc: ({ x, m, n }) => { const r = x**(m-n); const t = `${x}^${num(m-n)}`; return [r, t]; },
  },
  "power-of-a-power-calculator": {
    solve: ["x","m","n"],
    in: [{"k":"x","l":"Base","t":"num","u":"","d":"2"},{"k":"m","l":"Inside power","t":"num","u":"","d":"3"},{"k":"n","l":"Outside power","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"As one power","u":""}],
    calc: ({ x, m, n }) => { const r = x**(m*n); const t = `${x}^${num(m*n)}`; return [r, t]; },
  },
  "power-of-10-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Power","t":"num","u":"","d":"6"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ n }) => { const r = 10**n; return [r]; },
  },
  "power-of-2-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Power","t":"num","u":"","d":"16"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"e","l":"Exact","u":""}],
    calc: ({ n }) => { const r = 2**n; const e = n>=0&&Number.isInteger(n) ? String(2n**BigInt(n)) : frac(2**n); return [r, e]; },
  },
  "e-to-the-power-x-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Power","t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ x }) => { const r = exp(x); return [r]; },
  },
  "exponential-form-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"1024"}],
    out: [{"k":"r","l":"Powers of primes","u":""}],
    calc: ({ n }) => { const r = powers(factors(int(n))); return [r]; },
  },
  "exponential-function-calculator": {
    solve: ["a","b","c","d","x"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"0"},{"k":"b","l":"First y","t":"num","u":"","d":"3"},{"k":"c","l":"Second x","t":"num","u":"","d":"2"},{"k":"d","l":"Second y","t":"num","u":"","d":"12"},{"k":"x","l":"Find y at x","t":"num","u":"","d":"5"}],
    out: [{"k":"y","l":"y","u":""},{"k":"g","l":"Growth factor","u":""},{"k":"f","l":"Function","u":""}],
    calc: ({ a, b, c, d, x }) => { const k = (d/b)**(1/(c-a)); const y = b*k**(x-a); const g = k; const f = `y = ${num(b/k**a)} × ${num(k)}^x`; return [y, g, f]; },
  },
  "exponential-growth-calculator": {
    solve: ["a","r","t"],
    in: [{"k":"a","l":"Start","t":"num","u":"","d":"100"},{"k":"r","l":"Growth each period","t":"num","u":"%","d":"5"},{"k":"t","l":"Periods","t":"num","u":"","d":"10"}],
    out: [{"k":"y","l":"End","u":""},{"k":"d","l":"Doubles in","u":""}],
    calc: ({ a, r, t }) => { const y = a*(1+r/100)**t; const d = log(2)/log(1+r/100); return [y, d]; },
  },
  "doubling-time-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Growth each period","t":"num","u":"%","d":"7"}],
    out: [{"k":"t","l":"Doubling time in periods","u":""},{"k":"q","l":"Rule of 72","u":""}],
    calc: ({ r }) => { const t = log(2)/log(1+r/100); const q = 72/r; return [t, q]; },
  },
  "natural-log-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"ln x","u":""}],
    calc: ({ x }) => { const r = x>0 ? log(x) : NaN; return [r]; },
  },
  "log-base-2-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"1024"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ x }) => { const r = x>0 ? log2(x) : NaN; return [r]; },
  },
  "negative-log-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"0.001"},{"k":"b","l":"Base","opt":1,"t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ x, b }) => { const r = -log(x)/log(b); return [r]; },
  },
  "antilog-calculator": {
    solve: ["y","b"],
    in: [{"k":"y","l":"Log value","t":"num","u":"","d":"3"},{"k":"b","l":"Base","t":"num","u":"","d":"10"}],
    out: [{"k":"x","l":"Number","u":""}],
    calc: ({ y, b }) => { const x = b**y; return [x]; },
  },
  "change-of-base-calculator": {
    solve: ["x","b"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"81"},{"k":"b","l":"Base","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"t","l":"Working","u":""}],
    calc: ({ x, b }) => { const r = log(x)/log(b); const t = `log ${x} ÷ log ${b} = ${num(log10(x))} ÷ ${num(log10(b))}`; return [r, t]; },
  },
  "condense-logarithms-calculator": {
    in: [{"k":"a","l":"First factor","t":"num","u":"","d":"2"},{"k":"x","l":"First number","t":"num","u":"","d":"3"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"]]},{"k":"b","l":"Second factor","t":"num","u":"","d":"1"},{"k":"y","l":"Second number","t":"num","u":"","d":"4"},{"k":"k","l":"Base","opt":1,"t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"One log","u":""},{"k":"w","l":"Value","u":""}],
    calc: ({ a, x, o, b, y, k }) => { const v = o==="+" ? x**a*y**b : x**a/y**b; const r = `log(${Number.isInteger(v) ? v : frac(v)})`; const w = log(v)/log(k); return [r, w]; },
  },
  "expand-logarithms-calculator": {
    in: [{"k":"n","l":"Number","t":"num","u":"","d":"72"},{"k":"b","l":"Base","opt":1,"t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Expanded","u":""},{"k":"v","l":"Value","u":""}],
    calc: ({ n, b }) => { const r = (() => {const c=new Map();factors(int(n)).forEach(p=>c.set(p,(c.get(p)||0)+1));return [...c].map(([p,e])=>`${e>1 ? e+" " : ""}log(${p})`).join(" + ");})(); const v = log(n)/log(b); return [r, v]; },
  },
  "sigmoid-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"0.5"}],
    out: [{"k":"s","l":"Sigmoid","u":""},{"k":"d","l":"Slope there","u":""}],
    calc: ({ x }) => { const s = 1/(1+exp(-x)); const d = 1/(1+exp(-x))*(1-1/(1+exp(-x))); return [s, d]; },
  },
  "expanded-form-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"4703.25"}],
    out: [{"k":"r","l":"Expanded","u":""}],
    calc: ({ n }) => { const r = (() => {const [w,f=""]=n.replace(/[,\s]/g,"").split(".");need(/^-?\d+$/.test(w)&&/^\d*$/.test(f),"Enter a number.");const a=[...w.replace("-","")].map((d,i,A)=>+d ? d+"0".repeat(A.length-1-i) : "").concat([...f].map((d,i)=>+d ? "0."+"0".repeat(i)+d : ""));return a.filter(Boolean).join(" + ")||"0";})(); return [r]; },
  },
  "place-value-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"4703.25"}],
    out: [{"k":"r","l":"In words","u":""},{"k":"table","l":"Places","u":""}],
    calc: ({ n }) => { const q = n.replace(/[,\s]/g,"").split("."); const names = ["ones","tens","hundreds","thousands","ten thousands","hundred thousands","millions","ten millions","hundred millions","billions","ten billions","hundred billions","trillions"]; const parts = [...q[0]].map((d,i,A)=>[d,names[A.length-1-i]||"10^"+(A.length-1-i),d*10**(A.length-1-i)]).concat([...(q[1]||"")].map((d,i)=>[d,["tenths","hundredths","thousandths","ten thousandths","hundred thousandths","millionths"][i]||"10^-"+(i+1),round(d/10**(i+1),i+1)])); const r = parts.map(p=>`${p[0]} ${p[1]}`).join(", "); const _table = table(["Digit","Place","Worth"],parts); return [r, _table]; },
  },
  "sig-fig-calculator": {
    in: [{"k":"n","l":"Number","t":"text","d":"0.004560"},{"k":"k","l":"Round to","t":"num","u":"","d":"2"}],
    out: [{"k":"c","l":"Significant figures","u":""},{"k":"r","l":"Rounded","u":""},{"k":"e","l":"In scientific notation","u":""}],
    calc: ({ n, k }) => { const s = n.trim().replace(/^[-+]/,"").toLowerCase().split("e")[0]; const c = (() => {need(/^\d*\.?\d+$|^\d+\.$/.test(s),"Enter a number.");const d=s.replace(".","").replace(/^0+/,"");return s.includes(".") ? d.length : d.replace(/0+$/,"").length;})(); const r = Number(Number(n).toPrecision(int(k))); const e = Number(n).toExponential(k-1).replace("e"," × 10^").replace("^+","^"); return [c, r, e]; },
  },
  "engineering-notation-calculator": {
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"45600"}],
    out: [{"k":"r","l":"Engineering notation","u":""},{"k":"p","l":"Prefix","u":""}],
    calc: ({ x }) => { const e = x ? floor(log10(abs(x))/3+1e-12)*3 : 0; const r = `${num(x/10**e,12)} × 10^${e}`; const p = {"-12":"pico","-9":"nano","-6":"micro","-3":"milli","0":"none","3":"kilo","6":"mega","9":"giga","12":"tera"}[e]||""; return [r, p]; },
  },
  "order-of-magnitude-calculator": {
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"4200"},{"k":"y","l":"Compare with","opt":1,"t":"num","u":"","d":"35"}],
    out: [{"k":"r","l":"Order of magnitude","u":""},{"k":"c","l":"Times bigger, in powers of ten","u":""}],
    calc: ({ x, y }) => { const r = floor(log10(abs(x))); const c = log10(abs(x/y)); return [r, c]; },
  },
  "scientific-notation-sums-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"3.2"},{"k":"m","l":"Its power of ten","t":"num","u":"","d":"5"},{"k":"o","l":"Sign","t":"pick","o":[["+","+"],["−","−"],["×","×"],["÷","÷"]]},{"k":"b","l":"Second number","t":"num","u":"","d":"4"},{"k":"n","l":"Its power of ten","t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"Plain number","u":""}],
    calc: ({ a, m, o, b, n }) => { const v = (() => {const p=a*10**m,q=b*10**n;return o==="+" ? p+q : o==="−" ? p-q : o==="×" ? p*q : p/q;})(); const r = (() => {const [x,y]=Number(v.toPrecision(12)).toExponential().split("e");return `${x} × 10^${Number(y)}`;})(); const d = v; return [r, d]; },
  },
  "multiply-in-scientific-notation-calculator": {
    in: [{"k":"a","l":"First number","t":"num","u":"","d":"3"},{"k":"m","l":"Its power of ten","t":"num","u":"","d":"5"},{"k":"b","l":"Second number","t":"num","u":"","d":"4"},{"k":"n","l":"Its power of ten","t":"num","u":"","d":"-2"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"Plain number","u":""}],
    calc: ({ a, m, b, n }) => { const r = (() => {const [x,y]=Number((a*b*10**(m+n)).toPrecision(12)).toExponential().split("e");return `${x} × 10^${Number(y)}`;})(); const d = a*b*10**(m+n); return [r, d]; },
  },
  "exact-cents-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Amount","t":"num","u":"$","d":"12.3456"}],
    out: [{"k":"r","l":"Rounded","u":"$"}],
    calc: ({ x }) => { const r = round(x,2); return [r]; },
  },
  "round-to-the-dollar-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Amount","t":"num","u":"$","d":"12.5"}],
    out: [{"k":"r","l":"Rounded","u":"$"}],
    calc: ({ x }) => { const r = round(x); return [r]; },
  },
  "binary-addition-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"1011"},{"k":"b","l":"Second","t":"text","d":"1101"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"In decimal","u":""}],
    calc: ({ a, b }) => { const r = (() => {need(/^[01]+$/.test(a)&&/^[01]+$/.test(b),"Use only 0 and 1.");return (BigInt("0b"+a)+BigInt("0b"+b)).toString(2);})(); const d = parseInt(a,2)+parseInt(b,2); return [r, d]; },
  },
  "binary-subtraction-calculator": {
    in: [{"k":"a","l":"From","t":"text","d":"11000"},{"k":"b","l":"Take away","t":"text","d":"1101"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"In decimal","u":""}],
    calc: ({ a, b }) => { const r = (() => {need(/^[01]+$/.test(a)&&/^[01]+$/.test(b),"Use only 0 and 1.");return (BigInt("0b"+a)-BigInt("0b"+b)).toString(2);})(); const d = parseInt(a,2)-parseInt(b,2); return [r, d]; },
  },
  "binary-multiplication-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"1011"},{"k":"b","l":"Second","t":"text","d":"101"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"d","l":"In decimal","u":""}],
    calc: ({ a, b }) => { const r = (() => {need(/^[01]+$/.test(a)&&/^[01]+$/.test(b),"Use only 0 and 1.");return (BigInt("0b"+a)*BigInt("0b"+b)).toString(2);})(); const d = parseInt(a,2)*parseInt(b,2); return [r, d]; },
  },
  "binary-division-calculator": {
    in: [{"k":"a","l":"Divide","t":"text","d":"110111"},{"k":"b","l":"By","t":"text","d":"101"}],
    out: [{"k":"q","l":"Answer","u":""},{"k":"r","l":"Remainder","u":""}],
    calc: ({ a, b }) => { const ok = need(/^[01]+$/.test(a)&&/^0*1[01]*$/.test(b),"Use only 0 and 1, and do not divide by 0."); const q = floor(parseInt(a,2)/parseInt(b,2)).toString(2); const r = (parseInt(a,2)%parseInt(b,2)).toString(2); return [q, r]; },
  },
  "binary-operations-calculator": {
    in: [{"k":"a","l":"First","t":"text","d":"1100"},{"k":"b","l":"Second","t":"text","d":"1010"}],
    out: [{"k":"s","l":"Added","u":""},{"k":"t","l":"Subtracted","u":""},{"k":"m","l":"Multiplied","u":""},{"k":"n","l":"AND","u":""},{"k":"o","l":"OR","u":""},{"k":"z","l":"XOR","u":""}],
    calc: ({ a, b }) => { const ok = need(/^[01]{1,30}$/.test(a)&&/^[01]{1,30}$/.test(b),"Use up to 30 digits of 0 and 1."); const x = parseInt(a,2); const y = parseInt(b,2); const s = (x+y).toString(2); const t = (x-y).toString(2); const m = (x*y).toString(2); const n = (x&y).toString(2); const o = (x|y).toString(2); const z = xor(x,y).toString(2); return [s, t, m, n, o, z]; },
  },
  "binary-fraction-calculator": {
    in: [{"k":"x","l":"Decimal","t":"num","u":"","d":"5.625"},{"k":"n","l":"Most places","opt":1,"t":"num","u":"","d":"16"}],
    out: [{"k":"r","l":"Binary","u":""}],
    calc: ({ x, n }) => { const r = (() => {let s=abs(x),w=floor(s),f=s-w,o="";while(f&&o.length<n){f*=2;const k=floor(f);o+=k;f-=k;}return (x<0 ? "-" : "")+w.toString(2)+(o ? "."+o : "");})(); return [r]; },
  },
  "ones-complement-calculator": {
    in: [{"k":"a","l":"Binary","t":"text","d":"00101101"}],
    out: [{"k":"r","l":"Ones' complement","u":""}],
    calc: ({ a }) => { const r = (need(/^[01]+$/.test(a),"Use only 0 and 1."),[...a].map(c=>1-c).join("")); return [r]; },
  },
  "twos-complement-calculator": {
    in: [{"k":"x","l":"Whole number","t":"num","u":"","d":"-45"},{"k":"b","l":"Bits","t":"pick","o":[["8","8"],["4","4"],["16","16"],["32","32"]]}],
    out: [{"k":"r","l":"Two's complement","u":""},{"k":"h","l":"In hex","u":""}],
    calc: ({ x, b }) => { const r = (() => {const N=+b;need(int(x)>=-(2**(N-1))&&x<2**(N-1),"This number does not fit.");return mod(x,2**N).toString(2).padStart(N,"0");})(); const h = mod(x,2**+b).toString(16).toUpperCase(); return [r, h]; },
  },
  "bit-shift-calculator": {
    solve: ["n"],
    in: [{"k":"x","l":"Whole number","t":"num","u":"","d":"5"},{"k":"n","l":"Places","t":"num","u":"","d":"3"},{"k":"d","l":"Way","t":"pick","o":[["Left","Left"],["Right","Right"]]}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"In binary","u":""}],
    calc: ({ x, n, d }) => { const r = d==="Left" ? int(x)*2**n : floor(int(x)/2**n); const b = (d==="Left" ? x*2**n : floor(x/2**n)).toString(2); return [r, b]; },
  },
  "bitwise-calculator": {
    in: [{"k":"a","l":"First","t":"num","u":"","d":"12"},{"k":"o","l":"Kind","t":"pick","o":[["AND","AND"],["OR","OR"],["XOR","XOR"],["NOT of the first","NOT of the first"]]},{"k":"b","l":"Second","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"c","l":"First in binary","u":""},{"k":"d","l":"Second in binary","u":""}],
    calc: ({ a, o, b }) => { const r = o==="AND" ? int(a)&int(b) : o==="OR" ? int(a)|int(b) : o==="XOR" ? xor(int(a),int(b)) : -a-1; const c = (a>>>0).toString(2); const d = (b>>>0).toString(2); return [r, c, d]; },
  },
  "and-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,10"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"In binary","u":""}],
    calc: ({ a }) => { const r = a.reduce((x,y)=>int(x)&int(y)); const b = (a.reduce((x,y)=>x&y)>>>0).toString(2); return [r, b]; },
  },
  "or-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,10"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"In binary","u":""}],
    calc: ({ a }) => { const r = a.reduce((x,y)=>int(x)|int(y)); const b = (a.reduce((x,y)=>x|y)>>>0).toString(2); return [r, b]; },
  },
  "xor-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,10"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"b","l":"In binary","u":""}],
    calc: ({ a }) => { const r = a.reduce((x,y)=>xor(int(x),int(y))); const b = (a.reduce((x,y)=>xor(x,y))>>>0).toString(2); return [r, b]; },
  },
  "nor-calculator": {
    solve: ["n"],
    in: [{"k":"a","l":"First","t":"num","u":"","d":"12"},{"k":"b","l":"Second","t":"num","u":"","d":"10"},{"k":"n","l":"Bits","t":"num","u":"","d":"8"}],
    out: [{"k":"r","l":"Answer","u":""},{"k":"s","l":"In binary","u":""}],
    calc: ({ a, b, n }) => { const r = (2**n-1)-(int(a)|int(b)); const s = ((2**n-1)-(a|b)).toString(2).padStart(n,"0"); return [r, s]; },
  },
  "truth-table": {
    in: [{"k":"t","l":"Sentence with A, B, C and D","t":"text","d":"A AND (B OR NOT C)"}],
    out: [{"k":"r","l":"Kind","u":""},{"k":"n","l":"True rows","u":""},{"k":"table","l":"Table","u":""}],
    note: "Use AND, OR, NOT, XOR, NAND, NOR, IMPLIES and IFF.",
    calc: ({ t }) => { const v = [...new Set(t.toUpperCase().replace(/\b(AND|OR|NOT|XOR|NAND|NOR|IMPLIES|IFF)\b/g," ").match(/[A-Z]/g)||[])].sort(); const T = t.toUpperCase().match(/\b(?:AND|OR|NOT|XOR|NAND|NOR|IMPLIES|IFF)\b|[A-Z]|[()]/g)||[]; const rank = {IFF:1,IMPLIES:2,OR:3,NOR:3,XOR:4,AND:5,NAND:5}; const run = s=>{let i=0;const one=()=>{const k=T[i++];if(k==="NOT")return !one();if(k==="("){const r=all(1);need(T[i++]===")","A bracket is not closed.");return r;}need(k&&k.length===1&&k in s,"This sentence is not complete.");return s[k];};const all=p=>{let l=one();while(i<T.length&&rank[T[i]]>=p){const o=T[i++],r=all(rank[o]+1);l=o==="AND" ? l&&r : o==="OR" ? l||r : o==="XOR" ? l!==r : o==="NAND" ? !(l&&r) : o==="NOR" ? !(l||r) : o==="IMPLIES" ? !l||r : l===r;}return l;};const r=all(1);need(i===T.length,"This sentence is not complete.");return r;}; const rows = (need(v.length>0&&v.length<6,"Use one to five letters."),[...Array(2**v.length).keys()].map(n=>{const s={};v.forEach((x,i)=>{s[x]=!((n>>(v.length-1-i))&1);});return [...v.map(x=>s[x] ? "T" : "F"),run(s) ? "T" : "F"];})); const r = rows.every(x=>x.at(-1)==="T") ? "Always true" : rows.every(x=>x.at(-1)==="F") ? "Never true" : "True in some cases"; const n = rows.filter(x=>x.at(-1)==="T").length; const _table = table([...v,"Result"],rows); return [r, n, _table]; },
  },
  "shift-register-calculator": {
    in: [{"k":"s","l":"Starting bits","t":"text","d":"1001"},{"k":"t","l":"Taps, counted from the left","t":"list","d":"1,4"},{"k":"n","l":"Steps","t":"num","u":"","d":"15"}],
    out: [{"k":"out","l":"Bits that come out","u":""},{"k":"p","l":"Repeats after","u":""},{"k":"steps","l":"States","u":""}],
    calc: ({ s, t, n }) => { const R = (() => {need(/^[01]+$/.test(s)&&t.every(x=>x>0&&x<=s.length),"Use bits, and taps inside them.");const o=[s];let x=s;for(let i=0;i<min(int(n),200);i++){const b=t.reduce((p,k)=>p+ +x[k-1],0)%2;x=b+x.slice(0,-1);o.push(x);}return o;})(); const out = R.slice(0,-1).map(x=>x.at(-1)).join(""); const p = (() => {const i=R.indexOf(s,1);return i>0 ? i : "More steps than shown";})(); const steps = R.join("\n"); return [out, p, steps]; },
  },
  "arithmetic-sequence-calculator": {
    solve: ["a","d"],
    in: [{"k":"a","l":"First term","t":"num","u":"","d":"3"},{"k":"d","l":"Step","t":"num","u":"","d":"4"},{"k":"n","l":"Which term","t":"num","u":"","d":"10"}],
    out: [{"k":"t","l":"That term","u":""},{"k":"S","l":"Sum up to it","u":""},{"k":"L","l":"First terms","u":""}],
    calc: ({ a, d, n }) => { const t = a+(n-1)*d; const S = n/2*(2*a+(n-1)*d); const L = [...Array(min(12,int(n))).keys()].map(i=>num(a+i*d)).join(", "); return [t, S, L]; },
  },
  "geometric-sequence-calculator": {
    solve: ["a","r","n"],
    in: [{"k":"a","l":"First term","t":"num","u":"","d":"2"},{"k":"r","l":"Ratio","t":"num","u":"","d":"3"},{"k":"n","l":"Which term","t":"num","u":"","d":"6"}],
    out: [{"k":"t","l":"That term","u":""},{"k":"S","l":"Sum up to it","u":""},{"k":"I","l":"Sum of all, forever","u":""}],
    calc: ({ a, r, n }) => { const t = a*r**(n-1); const S = r===1 ? a*n : a*(1-r**n)/(1-r); const I = abs(r)<1 ? a/(1-r) : "Has no end"; return [t, S, I]; },
  },
  "fibonacci-calculator": {
    in: [{"k":"n","l":"Which one","t":"num","u":"","d":"20"},{"k":"a","l":"First","opt":1,"t":"num","u":"","d":"0"},{"k":"b","l":"Second","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"r","l":"That number","u":""},{"k":"L","l":"The row","u":""}],
    calc: ({ n, a, b }) => { const F = (() => {let x=BigInt(int(a)),y=BigInt(int(b));const o=[x];for(let i=0;i<min(int(n),1000);i++){[x,y]=[y,x+y];o.push(x);}return o;})(); const r = String(F.at(-1)); const L = F.slice(0,30).join(", "); return [r, L]; },
  },
  "triangular-numbers-calculator": {
    in: [{"k":"n","l":"Which one","t":"num","u":"","d":"10"}],
    out: [{"k":"T","l":"Triangular number","u":""},{"k":"L","l":"First ones","u":""}],
    calc: ({ n }) => { const T = n*(n+1)/2; const L = [...Array(min(20,int(n))).keys()].map(i=>(i+1)*(i+2)/2).join(", "); return [T, L]; },
  },
  "sum-of-numbers-in-a-row-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"From","t":"num","u":"","d":"1"},{"k":"b","l":"To","t":"num","u":"","d":"100"},{"k":"s","l":"Step","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"S","l":"Sum","u":""},{"k":"n","l":"How many","u":""}],
    calc: ({ a, b, s }) => { const S = (floor((b-a)/s)+1)*(2*a+floor((b-a)/s)*s)/2; const n = floor((b-a)/s)+1; return [S, n]; },
  },
  "sum-of-a-series-calculator": {
    in: [{"k":"t","l":"Formula","t":"pick","o":[["n","n"],["n²","n²"],["n³","n³"],["1/n","1/n"],["1/n²","1/n²"],["2ⁿ","2ⁿ"],["1/2ⁿ","1/2ⁿ"],["1/n!","1/n!"]]},{"k":"a","l":"From n =","t":"num","u":"","d":"1"},{"k":"b","l":"To n =","t":"num","u":"","d":"10"}],
    out: [{"k":"S","l":"Sum","u":""}],
    calc: ({ t, a, b }) => { const f = {"n":n=>n,"n²":n=>n**2,"n³":n=>n**3,"1/n":n=>1/n,"1/n²":n=>1/n**2,"2ⁿ":n=>2**n,"1/2ⁿ":n=>2**(-n),"1/n!":n=>1/gamma(n+1)}[t]; const S = (() => {need(int(b)-int(a)<1e6,"Use fewer terms.");let s=0;for(let i=a;i<=b;i++)s+=f(i);return s;})(); return [S]; },
  },
  "harmonic-number-calculator": {
    in: [{"k":"n","l":"Up to","t":"num","u":"","d":"10"}],
    out: [{"k":"H","l":"Harmonic number","u":""}],
    calc: ({ n }) => { const H = (() => {let s=0;for(let i=1;i<=min(int(n),1e6);i++)s+=1/i;return s;})(); return [H]; },
  },
  "pascals-triangle-calculator": {
    in: [{"k":"n","l":"Rows","t":"num","u":"","d":"6"}],
    out: [{"k":"s","l":"Sum of the last row","u":""},{"k":"tri","l":"Triangle","u":""}],
    calc: ({ n }) => { const s = 2**(int(n)-1); const tri = [...Array(min(int(n),25)).keys()].map(r=>[...Array(r+1).keys()].map(k=>comb(r,k)).join(" ")).map((x,i,A)=>" ".repeat(floor((A.at(-1).length-x.length)/2))+x).join("\n"); return [s, tri]; },
  },
  "binomial-coefficient-calculator": {
    in: [{"k":"n","l":"n","t":"num","u":"","d":"10"},{"k":"k","l":"k","t":"num","u":"","d":"3"}],
    out: [{"k":"C","l":"n choose k","u":""}],
    calc: ({ n, k }) => { const C = comb(int(n),int(k)); return [C]; },
  },
  "permutation-and-combination-calculator": {
    in: [{"k":"n","l":"Things","t":"num","u":"","d":"10"},{"k":"k","l":"Picked","t":"num","u":"","d":"3"}],
    out: [{"k":"C","l":"Order does not matter","u":""},{"k":"P","l":"Order matters","u":""},{"k":"r","l":"Can be picked again, order matters","u":""},{"k":"q","l":"Can be picked again, order does not matter","u":""}],
    calc: ({ n, k }) => { const C = comb(int(n),int(k)); const P = perm(n,k); const r = n**k; const q = comb(n+k-1,k); return [C, P, r, q]; },
  },
  "counting-principle-calculator": {
    in: [{"k":"a","l":"Choices at each step","t":"list","d":"3,4,2"}],
    out: [{"k":"N","l":"All options","u":""}],
    calc: ({ a }) => { const N = a.reduce((x,y)=>x*y,1); return [N]; },
  },
  "gamma-function-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"4.5"}],
    out: [{"k":"g","l":"Gamma","u":""}],
    calc: ({ x }) => { const g = gamma(x); return [g]; },
  },
  "error-function-calculator": {
    solve: ["x"],
    in: [{"k":"x","l":"Number","t":"num","u":"","d":"0.5"}],
    out: [{"k":"r","l":"erf","u":""},{"k":"c","l":"erfc","u":""}],
    calc: ({ x }) => { const r = erf(x); const c = 1-erf(x); return [r, c]; },
  },
  "bessel-function-calculator": {
    solve: ["n","x"],
    in: [{"k":"n","l":"Order","t":"num","u":"","d":"0"},{"k":"x","l":"x","t":"num","u":"","d":"2.4"}],
    out: [{"k":"J","l":"Jₙ(x)","u":""}],
    calc: ({ n, x }) => { const J = (() => {let s=0,N=4000;for(let i=0;i<N;i++){const t=PI*(i+0.5)/N;s+=cos(int(n)*t-x*sin(t));}return s/N;})(); return [J]; },
  },
  "hilberts-hotel-calculator": {
    solve: ["n","k"],
    in: [{"k":"n","l":"Guest's room now","t":"num","u":"","d":"5"},{"k":"k","l":"New guests who arrive","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Room after they move","u":""},{"k":"e","l":"Room if endless guests arrive","u":""}],
    note: "In a hotel with endless rooms, everyone moves up and there is always space.",
    calc: ({ n, k }) => { const r = n+k; const e = 2*n; return [r, e]; },
  },
  "galileos-paradox-calculator": {
    in: [{"k":"n","l":"Count up to","t":"num","u":"","d":"1000000"}],
    out: [{"k":"s","l":"Squares up to it","u":""},{"k":"p","l":"Share that are squares","u":"%"},{"k":"m","l":"Partner of this number","u":""}],
    note: "Squares get rare, yet every number has its own square, so both lists are equally endless.",
    calc: ({ n }) => { const s = floor(sqrt(n)); const p = floor(sqrt(n))/n*100; const m = String(BigInt(int(n))**2n); return [s, p, m]; },
  },
  "subsets-calculator": {
    in: [{"k":"s","l":"Set","t":"text","d":"a, b, c"}],
    out: [{"k":"n","l":"Subsets","u":""},{"k":"p","l":"Proper subsets","u":""},{"k":"list","l":"All","u":""}],
    calc: ({ s }) => { const e = [...new Set(s.split(",").map(x=>x.trim()).filter(Boolean))]; const n = 2**e.length; const p = 2**e.length-1; const list = e.length>8 ? "Too many to list" : [...Array(2**e.length).keys()].map(m=>`{${e.filter((_,i)=>(m>>i)&1).join(", ")}}`).sort((a,b)=>a.split(",").length-b.split(",").length||a.length-b.length).join("\n"); return [n, p, list]; },
  },
  "power-set-calculator": {
    in: [{"k":"s","l":"Set","t":"text","d":"1, 2, 3"}],
    out: [{"k":"r","l":"Power set","u":""},{"k":"n","l":"Size","u":""}],
    calc: ({ s }) => { const e = [...new Set(s.split(",").map(x=>x.trim()).filter(Boolean))]; const r = e.length>8 ? "Too many to list" : "{"+[...Array(2**e.length).keys()].map(m=>`{${e.filter((_,i)=>(m>>i)&1).join(", ")}}`).join(", ")+"}"; const n = 2**e.length; return [r, n]; },
  },
  "union-and-intersection-calculator": {
    in: [{"k":"a","l":"First set","t":"text","d":"1, 2, 3, 4"},{"k":"b","l":"Second set","t":"text","d":"3, 4, 5"}],
    out: [{"k":"U","l":"In either","u":""},{"k":"I","l":"In both","u":""},{"k":"D","l":"Only in the first","u":""},{"k":"E","l":"Only in the second","u":""}],
    calc: ({ a, b }) => { const s = t=>[...new Set(t.split(",").map(x=>x.trim()).filter(Boolean))]; const A = s(a); const B = s(b); const w = x=>`{${x.join(", ")}}`; const U = w([...new Set([...A,...B])]); const I = w(A.filter(x=>B.includes(x))); const D = w(A.filter(x=>!B.includes(x))); const E = w(B.filter(x=>!A.includes(x))); return [U, I, D, E]; },
  },
  "set-builder-calculator": {
    in: [{"k":"a","l":"Bigger than or equal to","t":"num","u":"","d":"1"},{"k":"b","l":"Less than or equal to","t":"num","u":"","d":"20"},{"k":"k","l":"Kind","t":"pick","o":[["Even numbers","Even numbers"],["Odd numbers","Odd numbers"],["Whole numbers","Whole numbers"],["Primes","Primes"],["Squares","Squares"],["Multiples of m","Multiples of m"]]},{"k":"m","l":"m","opt":1,"t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Set","u":""},{"k":"n","l":"Size","u":""},{"k":"w","l":"Written with a rule","u":""}],
    calc: ({ a, b, k, m }) => { const f = {"Even numbers":x=>x%2===0,"Odd numbers":x=>abs(x%2)===1,"Whole numbers":()=>true,"Primes":isPrime,"Squares":x=>Number.isInteger(sqrt(x)),"Multiples of m":x=>x%m===0}[k]; const L = (need(b-a<=5000,"Use a smaller range."),[...Array(max(0,floor(b)-ceil(a)+1)).keys()].map(i=>i+ceil(a)).filter(f)); const r = `{${L.join(", ")}}`; const n = L.length; const w = `{x | ${num(a)} ≤ x ≤ ${num(b)}, x is in ${k.toLowerCase().replace("multiples of m","multiples of "+m)}}`; return [r, n, w]; },
  },
  "interval-notation-calculator": {
    in: [{"k":"a","l":"From","t":"num","u":"","d":"2"},{"k":"p","l":"Is it included?","t":"pick","o":[["Yes","Yes"],["No","No"]]},{"k":"b","l":"To","t":"num","u":"","d":"7"},{"k":"q","l":"Is that included?","t":"pick","o":[["No","No"],["Yes","Yes"]]}],
    out: [{"k":"r","l":"Interval","u":""},{"k":"i","l":"As an inequality","u":""},{"k":"l","l":"Length","u":""}],
    calc: ({ a, p, b, q }) => { const r = `${p==="Yes" ? "[" : "("}${num(a)}, ${num(b)}${q==="Yes" ? "]" : ")"}`; const i = `${num(a)} ${p==="Yes" ? "≤" : "<"} x ${q==="Yes" ? "≤" : "<"} ${num(b)}`; const l = b-a; return [r, i, l]; },
  },
  "inequality-to-interval-calculator": {
    in: [{"k":"s","l":"x is","t":"pick","o":[["greater than","greater than"],["greater than or equal to","greater than or equal to"],["less than","less than"],["less than or equal to","less than or equal to"]]},{"k":"a","l":"Number","t":"num","u":"","d":"3"}],
    out: [{"k":"r","l":"Interval","u":""},{"k":"g","l":"On the number line","u":""}],
    calc: ({ s, a }) => { const r = s==="greater than" ? `(${num(a)}, ∞)` : s==="less than" ? `(−∞, ${num(a)})` : s[0]==="g" ? `[${num(a)}, ∞)` : `(−∞, ${num(a)}]`; const g = `${s.includes("equal") ? "Filled" : "Open"} circle at ${num(a)}, shaded to the ${s[0]==="g" ? "right" : "left"}`; return [r, g]; },
  },
  "prisoners-dilemma-calculator": {
    in: [{"k":"R","l":"Both stay silent, years in prison","t":"num","u":"","d":"1"},{"k":"P","l":"Both talk","t":"num","u":"","d":"3"},{"k":"T","l":"You talk and the other does not","t":"num","u":"","d":"0"},{"k":"S","l":"You stay silent and the other talks","t":"num","u":"","d":"10"}],
    out: [{"k":"b","l":"Best for you alone","u":""},{"k":"t","l":"Best for both together","u":""}],
    calc: ({ R, P, T, S }) => { const b = T<=R&&P<=S ? "Talk, whatever the other does" : T>=R&&P>=S ? "Stay silent, whatever the other does" : "It depends on the other player"; const t = 2*R<=min(2*P,T+S) ? "Both stay silent" : 2*P<=T+S ? "Both talk" : "One talks"; return [b, t]; },
  },
  "ugly-duckling-theorem-calculator": {
    in: [{"k":"n","l":"Things","t":"num","u":"","d":"3"}],
    out: [{"k":"k","l":"Groups that hold any chosen two","u":""},{"k":"g","l":"All groups","u":""}],
    note: "Every pair shares the same number of groups, so \"similar\" needs a view on which traits matter.",
    calc: ({ n }) => { const k = 2**(int(n)-2); const g = 2**n; return [k, g]; },
  },
  "cyclomatic-complexity-calculator": {
    solve: ["e","n"],
    in: [{"k":"e","l":"Edges","t":"num","u":"","d":"9"},{"k":"n","l":"Nodes","t":"num","u":"","d":"8"},{"k":"p","l":"Separate parts","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"M","l":"Complexity","u":""},{"k":"r","l":"Risk","u":""}],
    calc: ({ e, n, p }) => { const M = e-n+2*p; const r = band(e-n+2*p,[11,"Simple, little risk"],[21,"More complex"],[51,"High risk"],["Very hard to test"]); return [M, r]; },
  },
  "queue-calculator": {
    solve: ["a","m"],
    in: [{"k":"a","l":"People who arrive each hour","t":"num","u":"","d":"10"},{"k":"m","l":"People served each hour by one server","t":"num","u":"","d":"12"},{"k":"s","l":"Servers","t":"num","u":"","d":"1"}],
    out: [{"k":"W","l":"Waiting in the queue","u":"min"},{"k":"L","l":"People in the queue","u":""},{"k":"T","l":"Time in all","u":"min"},{"k":"u","l":"Servers are busy","u":"%"}],
    calc: ({ a, m, s }) => { const r = (need(a<m*s,"More people arrive than can be served, so the queue never ends."),a/m); const P = 1/(sum([...Array(int(s)).keys()].map(k=>r**k/fact(k)))+r**s/fact(s)*s/(s-r)); const Q = P*r**s*(r/s)/(fact(s)*(1-r/s)**2); const W = Q/a*60; const L = Q; const T = Q/a*60+60/m; const u = r/s*100; return [W, L, T, u]; },
  },
  "convolution-calculator": {
    in: [{"k":"a","l":"First list","t":"list","d":"1,2,3"},{"k":"b","l":"Second list","t":"list","d":"0,1,0.5"}],
    out: [{"k":"r","l":"Answer","u":""}],
    calc: ({ a, b }) => { const r = (() => {const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{o[i+j]+=x*y;}));return o.map(x=>num(x)).join(", ");})(); return [r]; },
  },
  "involute-function-calculator": {
    solve: ["a"],
    in: [{"k":"a","l":"Pressure angle","t":"num","u":"°","d":"20"}],
    out: [{"k":"i","l":"Involute","u":""}],
    calc: ({ a }) => { const i = tand(a)-rad(a); return [i]; },
  },
  "root-mean-square-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"1,2,3,4,5"}],
    out: [{"k":"r","l":"Root mean square","u":""}],
    calc: ({ a }) => { const r = sqrt(mean(a.map(x=>x*x))); return [r]; },
  },
  "geometric-mean-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"2,8,4"}],
    out: [{"k":"g","l":"Geometric mean","u":""}],
    calc: ({ a }) => { const g = (need(a.every(x=>x>0),"Use numbers above 0."),exp(mean(a.map(x=>log(x))))); return [g]; },
  },
  "harmonic-mean-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"40,60"}],
    out: [{"k":"h","l":"Harmonic mean","u":""}],
    calc: ({ a }) => { const h = a.length/sum(a.map(x=>1/x)); return [h]; },
  },
  "weighted-average-calculator": {
    in: [{"k":"a","l":"Values","t":"list","d":"80,90,70"},{"k":"w","l":"Weights","t":"list","d":"2,3,1"}],
    out: [{"k":"r","l":"Weighted average","u":""}],
    calc: ({ a, w }) => { const r = (pairs(a,w),sum(a.map((x,i)=>x*w[i]))/sum(w)); return [r]; },
  },
  "least-squares-line-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"r","l":"Line","u":""},{"k":"m","l":"Slope","u":""},{"k":"b","l":"Crosses the y axis at","u":""},{"k":"q","l":"R²","u":""}],
    calc: ({ x, y }) => { const p = polyfit(x,y,1); const r = `y = ${poly(p)}`; const m = p[0]; const b = p[1]; const q = r2(y,x.map(v=>polyval(p,v))); return [r, m, b, q]; },
  },
  "scatter-plot-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"r","l":"Correlation","u":""},{"k":"w","l":"In words","u":""},{"k":"pts","l":"Points","u":""}],
    calc: ({ x, y }) => { const r = corr(x,y); const w = (() => {const c=corr(x,y),a=abs(c);return `${a<0.3 ? "Weak" : a<0.7 ? "Medium" : "Strong"} ${c<0 ? "falling" : "rising"} pattern`;})(); const pts = (pairs(x,y),x.map((v,i)=>`(${num(v)}, ${num(y[i])})`).join(", ")); return [r, w, pts]; },
  },
  "linear-interpolation-calculator": {
    solve: ["a","b","c","d","x"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"10"},{"k":"b","l":"First y","t":"num","u":"","d":"100"},{"k":"c","l":"Second x","t":"num","u":"","d":"20"},{"k":"d","l":"Second y","t":"num","u":"","d":"180"},{"k":"x","l":"Find y at x","t":"num","u":"","d":"14"}],
    out: [{"k":"y","l":"y","u":""}],
    calc: ({ a, b, c, d, x }) => { const y = b+(x-a)*(d-b)/(c-a); return [y]; },
  },
  "bilinear-interpolation-calculator": {
    solve: ["b","d","e","f","g","h","x","y"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"0"},{"k":"b","l":"Second x","t":"num","u":"","d":"10"},{"k":"c","l":"First y","t":"num","u":"","d":"0"},{"k":"d","l":"Second y","t":"num","u":"","d":"10"},{"k":"e","l":"Value at first x, first y","t":"num","u":"","d":"1"},{"k":"f","l":"Value at second x, first y","t":"num","u":"","d":"3"},{"k":"g","l":"Value at first x, second y","t":"num","u":"","d":"5"},{"k":"h","l":"Value at second x, second y","t":"num","u":"","d":"9"},{"k":"x","l":"x","t":"num","u":"","d":"5"},{"k":"y","l":"y","t":"num","u":"","d":"5"}],
    out: [{"k":"z","l":"Value","u":""}],
    calc: ({ a, b, c, d, e, f, g, h, x, y }) => { const z = (() => {const u=(x-a)/(b-a),v=(y-c)/(d-c);return e*(1-u)*(1-v)+f*u*(1-v)+g*(1-u)*v+h*u*v;})(); return [z]; },
  },
  "average-rate-of-change-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"First x","t":"num","u":"","d":"1"},{"k":"b","l":"First y","t":"num","u":"","d":"2"},{"k":"c","l":"Second x","t":"num","u":"","d":"4"},{"k":"d","l":"Second y","t":"num","u":"","d":"14"}],
    out: [{"k":"r","l":"Rate of change","u":""}],
    calc: ({ a, b, c, d }) => { const r = (d-b)/(c-a); return [r]; },
  },
  "lagrange-error-bound-calculator": {
    solve: ["M","x"],
    in: [{"k":"M","l":"Largest next derivative","t":"num","u":"","d":"1"},{"k":"n","l":"Degree","t":"num","u":"","d":"3"},{"k":"x","l":"x","t":"num","u":"","d":"0.5"},{"k":"c","l":"Centre","opt":1,"t":"num","u":"","d":"0"}],
    out: [{"k":"E","l":"Largest error","u":""}],
    calc: ({ M, n, x, c }) => { const E = M*abs(x-c)**(int(n)+1)/fact(n+1); return [E]; },
  },
};
like(ALL, "long-addition-calculator", "addition-calculator", {"set":{"a":"48291,7705,96314"},"order":[1,0]});
like(ALL, "common-denominator-calculator", "least-common-denominator-calculator", {"set":{"f":"2/3, 1/5"},"order":[1,0]});
like(ALL, "lcd-calculator", "least-common-denominator-calculator", {"set":{"f":"1/6, 3/4, 2/9"}});
like(ALL, "lowest-common-denominator-calculator", "least-common-denominator-calculator", {"set":{"f":"5/12, 7/18"}});
like(ALL, "rational-exponents-calculator", "fractional-exponent-calculator", {"set":{"x":"16","p":"3","q":"4"},"solve":["x","p","q"]});
like(ALL, "inequality-to-interval-notation-calculator", "inequality-to-interval-calculator", {"set":{"s":"less than or equal to","a":"5"}});
like(ALL, "multiplicative-inverse-modulo-calculator", "inverse-modulo-calculator", {"set":{"a":"7","n":"26"}});
like(ALL, "long-subtraction-calculator", "subtraction-calculator", {"set":{"a":"70032","b":"4876"},"solve":["a","b"]});
like(ALL, "lowest-term-calculator", "simplify-fractions-calculator", {"set":{"a":"45","b":"60"}});
like(ALL, "modulo-of-negative-numbers-calculator", "modulo-calculator", {"set":{"a":"-17","n":"5"},"solve":["n"]});
like(ALL, "multiplicative-inverse-calculator", "reciprocal-calculator", {"set":{"t":"2/7"}});
like(ALL, "round-to-the-nearest-penny-calculator", "exact-cents-calculator", {"set":{"x":"7.8951"},"solve":["x"]});
export default ALL;
