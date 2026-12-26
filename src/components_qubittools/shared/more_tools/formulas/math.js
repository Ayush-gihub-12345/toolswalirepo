// The math calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "fraction-calculator": {
    ...{"name":"Fraction calculator","inputs":[{"id":"num1","label":"First numerator","type":"number","placeholder":"1","required":true},{"id":"den1","label":"First denominator","type":"number","placeholder":"2","required":true},{"id":"op","label":"Operation","type":"select","required":true,"options":["+","-","×","÷"]},{"id":"num2","label":"Second numerator","type":"number","placeholder":"3","required":true},{"id":"den2","label":"Second denominator","type":"number","placeholder":"4","required":true}],"output":{"type":"key-value","summary":"The simplified result is **{Result}** ({Decimal} as a decimal)."}},
    calc(inputs) {
      const a = Math.round(Number(inputs.num1)||0), b = Math.round(Number(inputs.den1)||0), c = Math.round(Number(inputs.num2)||0), d = Math.round(Number(inputs.den2)||0); if (b===0||d===0) return { 'Error': 'Denominators cannot be zero.' }; let n, m; const op = inputs.op || '+'; if (op==='+') { n = a*d+c*b; m = b*d; } else if (op==='-') { n = a*d-c*b; m = b*d; } else if (op==='×') { n = a*c; m = b*d; } else { if (c===0) return { 'Error': 'Cannot divide by zero.' }; n = a*d; m = b*c; } const gcd = (x,y) => y ? gcd(y, x%y) : Math.abs(x)||1; const g = gcd(n, m); n /= g; m /= g; if (m<0) { n = -n; m = -m; } const whole = Math.trunc(n/m); const rem = Math.abs(n%m); const mixed = rem!==0 && Math.abs(n)>Math.abs(m) ? whole+' '+rem+'/'+m : null; const out = { 'Result': n+'/'+m, 'Decimal': (n/m).toFixed(6).replace(/\.?0+$/, '') }; if (mixed) out['Mixed Number'] = mixed; return out;
    },
  },
  "average-calculator": {
    ...{"name":"Average calculator (mean, median, mode)","inputs":[{"id":"numbers","label":"Numbers (separated by commas, spaces, or new lines)","type":"textarea","placeholder":"4, 8, 15, 16, 23, 42","required":true}],"output":{"type":"key-value","summary":"The mean of your {Count} numbers is **{Mean(Average)}**, with a median of **{Median}**."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(Number).filter(n => isFinite(n)); if (nums.length===0) return { 'Error': 'Enter at least one number.' }; const sum = nums.reduce((a,b)=>a+b,0); const sorted = [...nums].sort((a,b)=>a-b); const mid = Math.floor(sorted.length/2); const median = sorted.length%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2; const counts = {}; nums.forEach(n => counts[n]=(counts[n]||0)+1); const maxCount = Math.max(...Object.values(counts)); const modes = Object.keys(counts).filter(k => counts[k]===maxCount); const fmt = (x) => String(parseFloat(Number(x).toPrecision(10))); return { 'Mean (Average)': fmt(sum/nums.length), 'Median': fmt(median), 'Mode': maxCount>1 ? modes.join(', ') : 'None (all unique)', 'Sum': fmt(sum), 'Count': String(nums.length), 'Min / Max': fmt(sorted[0])+' / '+fmt(sorted[sorted.length-1]), 'Range': fmt(sorted[sorted.length-1]-sorted[0]) };
    },
  },
  "standard-deviation-calculator": {
    ...{"name":"Standard deviation calculator","inputs":[{"id":"numbers","label":"Numbers (separated by commas, spaces, or new lines)","type":"textarea","placeholder":"2, 4, 4, 4, 5, 5, 7, 9","required":true}],"output":{"type":"key-value","summary":"Sample standard deviation is **{SampleStdDev(s)}** around a mean of **{Mean}**."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(Number).filter(n => isFinite(n)); if (nums.length<2) return { 'Error': 'Enter at least two numbers.' }; const n = nums.length; const mean = nums.reduce((a,b)=>a+b,0)/n; const ss = nums.reduce((a,b)=>a+(b-mean)*(b-mean),0); const popVar = ss/n; const samVar = ss/(n-1); const fmt = (x) => String(parseFloat(x.toPrecision(8))); return { 'Sample Std Dev (s)': fmt(Math.sqrt(samVar)), 'Population Std Dev (σ)': fmt(Math.sqrt(popVar)), 'Sample Variance': fmt(samVar), 'Population Variance': fmt(popVar), 'Mean': fmt(mean), 'Count': String(n) };
    },
  },
  "percentage-change-calculator": {
    ...{"name":"Percentage change calculator","inputs":[{"id":"from","label":"Original value","type":"number","placeholder":"80","required":true},{"id":"to","label":"New value","type":"number","placeholder":"104","required":true}],"output":{"type":"key-value","summary":"From {AbsoluteChange} change, that is a **{PercentageChange}** {Direction}."}},
    calc(inputs) {
      const a = Number(inputs.from); const b = Number(inputs.to); if (!isFinite(a)||!isFinite(b)) return { 'Error': 'Enter both values.' }; if (a===0) return { 'Error': 'Original value cannot be zero for percentage change.' }; const change = (b-a)/Math.abs(a)*100; const diff = Math.abs(b-a)/((Math.abs(a)+Math.abs(b))/2)*100; return { 'Percentage Change': (change>=0?'+':'')+change.toFixed(2)+'%', 'Direction': change>=0 ? 'Increase' : 'Decrease', 'Absolute Change': String(parseFloat((b-a).toPrecision(10))), 'Percentage Difference': diff.toFixed(2)+'%' };
    },
  },
  "ratio-calculator": {
    ...{"name":"Ratio calculator","inputs":[{"id":"a","label":"A","type":"number","placeholder":"16","required":true},{"id":"b","label":"B","type":"number","placeholder":"9","required":true},{"id":"c","label":"C (for proportion A:B = C:X, optional)","type":"number","placeholder":"32","required":false}],"output":{"type":"key-value","summary":"The ratio simplifies to **{SimplifiedRatio}**."}},
    calc(inputs) {
      const a = Number(inputs.a)||0; const b = Number(inputs.b)||0; const c = Number(inputs.c); if (a===0||b===0) return { 'Error': 'A and B must be non-zero.' }; const gcd = (x,y) => y ? gcd(y, x%y) : Math.abs(x); const isInt = Number.isInteger(a) && Number.isInteger(b); const g = isInt ? gcd(a,b) : 1; const out = { 'Simplified Ratio': (a/g)+' : '+(b/g), 'Decimal (A÷B)': (a/b).toFixed(4).replace(/\.?0+$/, ''), '1 : n Form': '1 : '+(b/a).toFixed(4).replace(/\.?0+$/, '') }; if (isFinite(c) && c!==0) out['X (A:B = C:X)'] = String(parseFloat((c*b/a).toPrecision(10))); return out;
    },
  },
  "gcf-lcm-calculator": {
    ...{"name":"GCF & LCM calculator","inputs":[{"id":"numbers","label":"Whole numbers (comma separated)","type":"text","placeholder":"12, 18, 24","required":true}],"output":{"type":"key-value","summary":"GCF is **{GCF(GreatestCommonFactor)}** and LCM is **{LCM(LeastCommonMultiple)}**."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(n => Math.abs(Math.round(Number(n)))).filter(n => n>0); if (nums.length<2) return { 'Error': 'Enter at least two whole numbers.' }; const gcd2 = (x,y) => y ? gcd2(y, x%y) : x; const gcf = nums.reduce((a,b)=>gcd2(a,b)); const lcm = nums.reduce((a,b)=>a/gcd2(a,b)*b); return { 'GCF (Greatest Common Factor)': String(gcf), 'LCM (Least Common Multiple)': String(lcm), 'Numbers': nums.join(', ') };
    },
  },
  "quadratic-equation-solver": {
    ...{"name":"Quadratic equation solver","inputs":[{"id":"a","label":"a (x² coefficient)","type":"number","placeholder":"1","required":true},{"id":"b","label":"b (x coefficient)","type":"number","placeholder":"-3","required":true},{"id":"c","label":"c (constant)","type":"number","placeholder":"2","required":true}],"output":{"type":"key-value","summary":"Solved with the quadratic formula x = (−b ± √(b²−4ac)) / 2a."}},
    calc(inputs) {
      const a = Number(inputs.a); const b = Number(inputs.b); const c = Number(inputs.c); if (!isFinite(a)||a===0) return { 'Error': 'Coefficient a cannot be zero (that would be linear).' }; const D = b*b-4*a*c; const fmt = (x) => String(parseFloat(x.toPrecision(8))); const vx = -b/(2*a); const vy = c - b*b/(4*a); if (D>0) { return { 'Root 1': fmt((-b+Math.sqrt(D))/(2*a)), 'Root 2': fmt((-b-Math.sqrt(D))/(2*a)), 'Discriminant': fmt(D)+' (two real roots)', 'Vertex': '('+fmt(vx)+', '+fmt(vy)+')' }; } if (D===0) { return { 'Double Root': fmt(vx), 'Discriminant': '0 (one repeated root)', 'Vertex': '('+fmt(vx)+', '+fmt(vy)+')' }; } const re = fmt(vx); const im = fmt(Math.sqrt(-D)/(2*Math.abs(a))); return { 'Root 1': re+' + '+im+'i', 'Root 2': re+' - '+im+'i', 'Discriminant': fmt(D)+' (complex roots)', 'Vertex': '('+re+', '+fmt(vy)+')' };
    },
  },
  "pythagorean-calculator": {
    ...{"name":"Pythagorean theorem calculator","inputs":[{"id":"solveFor","label":"Solve for","type":"select","required":true,"options":["Hypotenuse (c)","Leg (b)"]},{"id":"side1","label":"Side a","type":"number","placeholder":"3","required":true},{"id":"side2","label":"Side b (or hypotenuse c if solving a leg)","type":"number","placeholder":"4","required":true}],"output":{"type":"key-value","summary":"Solved using a² + b² = c²."}},
    calc(inputs) {
      const a = Number(inputs.side1)||0; const b = Number(inputs.side2)||0; if (a<=0||b<=0) return { 'Error': 'Sides must be positive.' }; const fmt = (x) => String(parseFloat(x.toPrecision(8))); if (inputs.solveFor==='Leg (b)') { if (b<=a) return { 'Error': 'The hypotenuse must be longer than the leg.' }; const leg = Math.sqrt(b*b-a*a); return { 'Missing Leg': fmt(leg), 'Perimeter': fmt(a+b+leg), 'Area': fmt(a*leg/2) }; } const c = Math.sqrt(a*a+b*b); return { 'Hypotenuse (c)': fmt(c), 'Perimeter': fmt(a+b+c), 'Area': fmt(a*b/2) };
    },
  },
  "triangle-area-calculator": {
    ...{"name":"Triangle area calculator","inputs":[{"id":"method","label":"Method","type":"select","required":true,"options":["Base & Height","Three Sides (Heron)"]},{"id":"v1","label":"Base — or side a","type":"number","placeholder":"6","required":true},{"id":"v2","label":"Height — or side b","type":"number","placeholder":"4","required":true},{"id":"v3","label":"Side c (Heron only)","type":"number","placeholder":"5","required":false}],"output":{"type":"key-value","summary":"The triangle’s area is **{Area}** square units."}},
    calc(inputs) {
      const x = Number(inputs.v1)||0; const y = Number(inputs.v2)||0; const z = Number(inputs.v3)||0; const fmt = (v) => String(parseFloat(v.toPrecision(8))); if (inputs.method==='Three Sides (Heron)') { if (x<=0||y<=0||z<=0) return { 'Error': 'Enter all three sides.' }; if (x+y<=z||y+z<=x||x+z<=y) return { 'Error': 'Those sides cannot form a triangle (triangle inequality).' }; const s = (x+y+z)/2; const area = Math.sqrt(s*(s-x)*(s-y)*(s-z)); return { 'Area': fmt(area), 'Perimeter': fmt(x+y+z), 'Semi-perimeter': fmt(s) }; } if (x<=0||y<=0) return { 'Error': 'Enter base and height.' }; return { 'Area': fmt(x*y/2), 'Formula': 'Area = ½ × base × height' };
    },
  },
  "circle-calculator": {
    ...{"name":"Circle calculator","inputs":[{"id":"known","label":"I know the","type":"select","required":true,"options":["Radius","Diameter","Circumference","Area"]},{"id":"value","label":"Value","type":"number","placeholder":"5","required":true}],"output":{"type":"key-value","summary":"Radius **{Radius}**, circumference **{Circumference}**, area **{Area}**."}},
    calc(inputs) {
      const v = Number(inputs.value)||0; if (v<=0) return { 'Error': 'Enter a positive value.' }; let r; if (inputs.known==='Diameter') r = v/2; else if (inputs.known==='Circumference') r = v/(2*Math.PI); else if (inputs.known==='Area') r = Math.sqrt(v/Math.PI); else r = v; const fmt = (x) => String(parseFloat(x.toPrecision(8))); return { 'Radius': fmt(r), 'Diameter': fmt(2*r), 'Circumference': fmt(2*Math.PI*r), 'Area': fmt(Math.PI*r*r) };
    },
  },
  "volume-calculator": {
    ...{"name":"Volume calculator","inputs":[{"id":"shape","label":"Shape","type":"select","required":true,"options":["Cube","Box","Sphere","Cylinder","Cone"]},{"id":"d1","label":"Side / radius / length","type":"number","placeholder":"3","required":true},{"id":"d2","label":"Height / width (if needed)","type":"number","placeholder":"4","required":false},{"id":"d3","label":"Depth (box only)","type":"number","placeholder":"5","required":false}],"output":{"type":"key-value","summary":"The {shape} volume is **{Volume}** cubic units."}},
    calc(inputs) {
      const a = Number(inputs.d1)||0; const b = Number(inputs.d2)||0; const c = Number(inputs.d3)||0; const fmt = (x) => String(parseFloat(x.toPrecision(8))); const shape = inputs.shape; if (a<=0) return { 'Error': 'Enter the first dimension.' }; if (shape==='Cube') return { 'Volume': fmt(a*a*a), 'Surface Area': fmt(6*a*a) }; if (shape==='Box') { if (b<=0||c<=0) return { 'Error': 'Boxes need length, width, and depth.' }; return { 'Volume': fmt(a*b*c), 'Surface Area': fmt(2*(a*b+b*c+a*c)) }; } if (shape==='Sphere') return { 'Volume': fmt(4/3*Math.PI*a*a*a), 'Surface Area': fmt(4*Math.PI*a*a) }; if (b<=0) return { 'Error': shape+' needs a radius and a height.' }; if (shape==='Cylinder') return { 'Volume': fmt(Math.PI*a*a*b), 'Surface Area': fmt(2*Math.PI*a*(a+b)) }; const slant = Math.sqrt(a*a+b*b); return { 'Volume': fmt(Math.PI*a*a*b/3), 'Surface Area': fmt(Math.PI*a*(a+slant)) };
    },
  },
  "exponent-calculator": {
    ...{"name":"Exponent calculator","inputs":[{"id":"exponentBase","label":"Base","type":"number","placeholder":"2","required":true},{"id":"exponent","label":"Exponent","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"**{Expression} = {Result}**"}},
    calc(inputs) {
      const b = Number(inputs.exponentBase); const e = Number(inputs.exponent); if (!isFinite(b)||!isFinite(e)) return { 'Error': 'Enter a base and an exponent.' }; const r = Math.pow(b, e); if (!isFinite(r)) return { 'Error': 'Result is too large to represent.' }; if (isNaN(r)) return { 'Error': 'Undefined result (negative base with fractional exponent).' }; const abs = Math.abs(r); const display = (abs!==0 && (abs>=1e15||abs<1e-9)) ? r.toExponential(8) : String(parseFloat(r.toPrecision(12))); return { 'Result': display, 'Expression': b+'^'+e, 'Reciprocal (base^-exp)': (abs!==0 ? String(parseFloat((1/r).toPrecision(8))) : 'undefined') };
    },
  },
  "root-calculator": {
    ...{"name":"Root calculator","inputs":[{"id":"value","label":"Number","type":"number","placeholder":"125","required":true},{"id":"degree","label":"Root degree (2 = square, 3 = cube...)","type":"number","placeholder":"3","required":true}],"output":{"type":"key-value","summary":"The root evaluates to **{Result}**."}},
    calc(inputs) {
      const v = Number(inputs.value); const n = Number(inputs.degree); if (!isFinite(v)||!isFinite(n)||n===0) return { 'Error': 'Enter a number and a non-zero root degree.' }; if (v<0 && n%2===0) return { 'Error': 'Even roots of negative numbers are not real.' }; const r = v<0 ? -Math.pow(-v, 1/n) : Math.pow(v, 1/n); const fmt = (x) => String(parseFloat(x.toPrecision(12))); const exact = Math.round(r); const isExact = Math.abs(Math.pow(exact, n)-v)<1e-9; return { 'Result': isExact ? String(exact) : fmt(r), 'Exact?': isExact ? 'Yes — perfect root' : 'No — irrational, rounded', 'Verification': fmt(Math.pow(r, n)) };
    },
  },
  "log-calculator": {
    ...{"name":"Logarithm calculator","inputs":[{"id":"value","label":"Number","type":"number","placeholder":"1000","required":true},{"id":"logBase","label":"Base (e.g. 10, 2, or e)","type":"text","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"log base {logBase} of {value} = **{Result}**"}},
    calc(inputs) {
      const v = Number(inputs.value); const baseRaw = String(inputs.logBase||'10').trim().toLowerCase(); const b = baseRaw==='e' ? Math.E : Number(baseRaw); if (!isFinite(v)||v<=0) return { 'Error': 'The number must be positive.' }; if (!isFinite(b)||b<=0||b===1) return { 'Error': 'Base must be positive and not equal to 1.' }; const fmt = (x) => String(parseFloat(x.toPrecision(12))); return { 'Result': fmt(Math.log(v)/Math.log(b)), 'log10': fmt(Math.log10(v)), 'ln (natural)': fmt(Math.log(v)), 'log2': fmt(Math.log2(v)) };
    },
  },
  "factorial-calculator": {
    ...{"name":"Factorial calculator","inputs":[{"id":"n","label":"n (whole number 0-170)","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"**{n}! = {n!}**"}},
    calc(inputs) {
      const n = Math.round(Number(inputs.n)); if (!isFinite(n)||n<0) return { 'Error': 'Enter a non-negative whole number.' }; if (n>170) return { 'Error': 'n must be 170 or less (171! overflows).' }; let r = 1; for (let i=2;i<=n;i++) r *= i; const display = r>=1e15 ? r.toExponential(8) : r.toLocaleString('en-US'); return { 'n!': display, 'Definition': n+'! = '+(n<=1 ? String(n===0?1:1) : '1 × 2 × ... × '+n) };
    },
  },
  "prime-checker": {
    ...{"name":"Prime number checker","inputs":[{"id":"n","label":"Number","type":"number","placeholder":"97","required":true}],"output":{"type":"key-value","summary":"**{IsPrime?}**. Factorization: {PrimeFactorization}."}},
    calc(inputs) {
      let n = Math.round(Number(inputs.n)); if (!isFinite(n)||n<2) return { 'Error': 'Enter a whole number of 2 or more.' }; if (n>1e12) return { 'Error': 'Number too large — use 1 trillion or less.' }; const orig = n; const factors = []; for (let p=2; p*p<=n; p += (p===2?1:2)) { while (n%p===0) { factors.push(p); n/=p; } } if (n>1) factors.push(n); const isPrime = factors.length===1; const counts = {}; factors.forEach(f => counts[f]=(counts[f]||0)+1); const facStr = Object.entries(counts).map(([p,e]) => e>1 ? p+'^'+e : p).join(' × '); return { 'Is Prime?': isPrime ? 'Yes — '+orig+' is prime' : 'No — composite', 'Prime Factorization': facStr, 'Number of Prime Factors': String(factors.length) };
    },
  },
  "slope-calculator": {
    ...{"name":"Slope calculator","inputs":[{"id":"x1","label":"x₁","type":"number","placeholder":"1","required":true},{"id":"y1","label":"y₁","type":"number","placeholder":"2","required":true},{"id":"x2","label":"x₂","type":"number","placeholder":"5","required":true},{"id":"y2","label":"y₂","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The line has slope **{Slope(m)}** with equation **{LineEquation}**."}},
    calc(inputs) {
      const x1 = Number(inputs.x1); const y1 = Number(inputs.y1); const x2 = Number(inputs.x2); const y2 = Number(inputs.y2); if ([x1,y1,x2,y2].some(v => !isFinite(v))) return { 'Error': 'Enter all four coordinates.' }; const fmt = (v) => String(parseFloat(v.toPrecision(8))); const dist = Math.sqrt((x2-x1)**2 + (y2-y1)**2); const mid = '('+fmt((x1+x2)/2)+', '+fmt((y1+y2)/2)+')'; if (x2===x1) return { 'Slope': 'Undefined (vertical line)', 'Line Equation': 'x = '+fmt(x1), 'Distance': fmt(dist), 'Midpoint': mid }; const m = (y2-y1)/(x2-x1); const b = y1-m*x1; return { 'Slope (m)': fmt(m), 'Y-Intercept (b)': fmt(b), 'Line Equation': 'y = '+fmt(m)+'x '+(b>=0?'+ ':'− ')+fmt(Math.abs(b)), 'Distance': fmt(dist), 'Midpoint': mid, 'Angle': fmt(Math.atan(m)*180/Math.PI)+'°' };
    },
  },
  "scientific-notation-converter": {
    ...{"name":"Scientific notation converter","inputs":[{"id":"value","label":"Number (e.g. 45000 or 4.5e4)","type":"text","placeholder":"45000","required":true}],"output":{"type":"key-value","summary":"In scientific notation: **{ScientificNotation}**"}},
    calc(inputs) {
      const raw = String(inputs.value||'').trim().replace(/,/g,''); const v = Number(raw); if (!isFinite(v)) return { 'Error': 'Enter a valid number (plain or E-notation).' }; if (v===0) return { 'Scientific Notation': '0 × 10^0', 'E-Notation': '0e0', 'Decimal': '0' }; const exp = Math.floor(Math.log10(Math.abs(v))); const mant = v/Math.pow(10,exp); return { 'Scientific Notation': parseFloat(mant.toPrecision(10))+' × 10^'+exp, 'E-Notation': v.toExponential(6).replace(/0+e/,'e').replace(/\.e/,'e'), 'Decimal': Math.abs(v)>=1e21 ? 'Too large to write out' : v.toLocaleString('en-US', { maximumFractionDigits: 20 }) };
    },
  },
  "number-sequence-calculator": {
    ...{"name":"Number sequence calculator","inputs":[{"id":"type","label":"Sequence type","type":"select","required":true,"options":["Arithmetic","Geometric"]},{"id":"first","label":"First term","type":"number","placeholder":"3","required":true},{"id":"diff","label":"Common difference (or ratio)","type":"number","placeholder":"5","required":true},{"id":"terms","label":"Number of terms","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The sequence is: **{Sequence}**"}},
    calc(inputs) {
      const type = inputs.type||'Arithmetic'; const a1 = Number(inputs.first)||0; const d = Number(inputs.diff)||0; const n = Math.round(Number(inputs.terms)||0); if (n<=0||n>1000) return { 'Error': 'Enter a number of terms between 1 and 1000.' }; const terms = []; let sum = 0; if (type==='Geometric') { for (let i=0;i<n;i++) { const t = a1*Math.pow(d,i); terms.push(parseFloat(t.toPrecision(8))); sum += t; } } else { for (let i=0;i<n;i++) { const t = a1+i*d; terms.push(parseFloat(t.toPrecision(8))); sum += t; } } return { 'Sequence': terms.join(', '), 'Sum': String(parseFloat(sum.toPrecision(10))), 'nth Term Formula': type==='Geometric' ? 'a₁ × r^(n-1)' : 'a₁ + (n-1)d' };
    },
  },
  "percent-error-calculator": {
    ...{"name":"Percent error calculator","inputs":[{"id":"experimental","label":"Experimental (measured) value","type":"number","placeholder":"9.8","required":true},{"id":"theoretical","label":"Theoretical (accepted) value","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The percent error is **{PercentError}**."}},
    calc(inputs) {
      const exp = Number(inputs.experimental); const theo = Number(inputs.theoretical); if (!isFinite(exp)||!isFinite(theo)||theo===0) return { 'Error': 'Enter both values (theoretical cannot be zero).' }; const error = Math.abs((exp-theo)/theo)*100; return { 'Percent Error': error.toFixed(4)+'%', 'Absolute Difference': String(parseFloat(Math.abs(exp-theo).toPrecision(10))) };
    },
  },
  "binary-calculator": {
    ...{"name":"Binary calculator","inputs":[{"id":"value","label":"Number","type":"text","placeholder":"1010","required":true},{"id":"fromBase","label":"Number is in","type":"select","required":true,"options":["Binary","Decimal","Hex","Octal"]}],"output":{"type":"key-value","summary":"In decimal, that number is **{Decimal}**."}},
    calc(inputs) {
      const raw = String(inputs.value||'').trim(); const fromBase = inputs.fromBase||'Decimal'; const baseMap = { 'Binary':2, 'Decimal':10, 'Hex':16, 'Octal':8 }; const base = baseMap[fromBase]||10; const num = parseInt(raw, base); if (!isFinite(num)||isNaN(num)) return { 'Error': 'Enter a valid number for the selected base.' }; return { 'Binary': num.toString(2), 'Decimal': num.toString(10), 'Hexadecimal': num.toString(16).toUpperCase(), 'Octal': num.toString(8) };
    },
  },
  "hex-calculator": {
    ...{"name":"Hex calculator","inputs":[{"id":"hex1","label":"First hex number","type":"text","placeholder":"1A","required":true},{"id":"op","label":"Operation","type":"select","required":true,"options":["+","-","×","÷"]},{"id":"hex2","label":"Second hex number","type":"text","placeholder":"F","required":true}],"output":{"type":"key-value","summary":"The result is **{Result(Hex)}** hex (**{Result(Decimal)}** decimal)."}},
    calc(inputs) {
      const a = parseInt(String(inputs.hex1||'0').trim(), 16); const b = parseInt(String(inputs.hex2||'0').trim(), 16); const op = inputs.op||'+'; if (isNaN(a)||isNaN(b)) return { 'Error': 'Enter valid hexadecimal numbers.' }; let result; if (op==='+') result = a+b; else if (op==='-') result = a-b; else if (op==='×') result = a*b; else result = b!==0 ? Math.floor(a/b) : NaN; if (isNaN(result)) return { 'Error': 'Cannot divide by zero.' }; return { 'Result (Hex)': result.toString(16).toUpperCase(), 'Result (Decimal)': String(result) };
    },
  },
  "half-life-calculator": {
    ...{"name":"Half-life calculator","inputs":[{"id":"initial","label":"Initial quantity","type":"number","placeholder":"100","required":true},{"id":"halfLife","label":"Half-life (any time unit)","type":"number","placeholder":"5730","required":true},{"id":"elapsed","label":"Elapsed time (same unit)","type":"number","placeholder":"11460","required":true}],"output":{"type":"key-value","summary":"After that time, **{PercentRemaining}** of the substance remains."}},
    calc(inputs) {
      const n0 = Number(inputs.initial)||0; const halfLife = Number(inputs.halfLife)||0; const t = Number(inputs.elapsed)||0; if (n0<=0||halfLife<=0) return { 'Error': 'Enter initial quantity and half-life.' }; const remaining = n0*Math.pow(0.5, t/halfLife); const decayConstant = Math.LN2/halfLife; return { 'Remaining Quantity': String(parseFloat(remaining.toPrecision(8))), 'Percent Remaining': (remaining/n0*100).toFixed(2)+'%', 'Decay Constant (λ)': String(parseFloat(decayConstant.toPrecision(6))) };
    },
  },
  "area-calculator": {
    ...{"name":"Area calculator","inputs":[{"id":"shape","label":"Shape","type":"select","required":true,"options":["Square","Rectangle","Trapezoid","Parallelogram","Ellipse"]},{"id":"d1","label":"Side / length / base / radius 1","type":"number","placeholder":"6","required":true},{"id":"d2","label":"Width / height / radius 2","type":"number","placeholder":"4"},{"id":"d3","label":"Second parallel side (trapezoid only)","type":"number","placeholder":"8"}],"output":{"type":"key-value","summary":"The area is **{Area}** square units."}},
    calc(inputs) {
      const shape = inputs.shape||'Rectangle'; const a = Number(inputs.d1)||0; const b = Number(inputs.d2)||0; const c = Number(inputs.d3)||0; if (a<=0) return { 'Error': 'Enter the first dimension.' }; let area; if (shape==='Square') area = a*a; else if (shape==='Rectangle') { if (b<=0) return { 'Error': 'Enter length and width.' }; area = a*b; } else if (shape==='Trapezoid') { if (b<=0||c<=0) return { 'Error': 'Enter both parallel sides and height.' }; area = (a+c)/2*b; } else if (shape==='Parallelogram') { if (b<=0) return { 'Error': 'Enter base and height.' }; area = a*b; } else { if (b<=0) return { 'Error': 'Enter both radii for an ellipse.' }; area = Math.PI*a*b; } return { 'Area': String(parseFloat(area.toPrecision(8))) };
    },
  },
  "sample-size-calculator": {
    ...{"name":"Sample size calculator","inputs":[{"id":"confidence","label":"Confidence level (%)","type":"select","required":true,"options":["90","95","99"]},{"id":"margin","label":"Margin of error (%)","type":"number","placeholder":"5","required":true},{"id":"proportion","label":"Expected response proportion (%)","type":"number","placeholder":"50"},{"id":"population","label":"Population size (optional)","type":"number","placeholder":"10000"}],"output":{"type":"key-value","summary":"You need a sample size of at least **{RequiredSampleSize}**."}},
    calc(inputs) {
      const conf = Number(inputs.confidence)||95; const margin = (Number(inputs.margin)||5)/100; const p = (Number(inputs.proportion)||50)/100; const pop = Number(inputs.population)||0; const zMap = { 90:1.645, 95:1.96, 99:2.576 }; const z = zMap[conf]||1.96; let n = (z*z*p*(1-p))/(margin*margin); if (pop>0) n = n/(1+((n-1)/pop)); return { 'Required Sample Size': String(Math.ceil(n)), 'Confidence Level': conf+'%', 'Margin of Error': (margin*100).toFixed(1)+'%' };
    },
  },
  "statistics-calculator": {
    ...{"name":"Statistics calculator","inputs":[{"id":"numbers","label":"Numbers (commas, spaces, or new lines)","type":"textarea","placeholder":"4, 8, 15, 16, 23, 42","required":true}],"output":{"type":"table","summary":"Full statistical summary of your data set."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(Number).filter(n => isFinite(n)); if (nums.length===0) return { 'Error': 'Enter at least one number.' }; const n = nums.length; const sum = nums.reduce((a,b)=>a+b,0); const mean = sum/n; const sorted = [...nums].sort((a,b)=>a-b); const mid = Math.floor(n/2); const median = n%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2; const ss = nums.reduce((a,b)=>a+(b-mean)*(b-mean),0); const variance = n>1 ? ss/(n-1) : 0; const stdDev = Math.sqrt(variance); const rows = [ { stat: 'Count', value: String(n) }, { stat: 'Sum', value: String(parseFloat(sum.toPrecision(10))) }, { stat: 'Mean', value: String(parseFloat(mean.toPrecision(8))) }, { stat: 'Median', value: String(parseFloat(median.toPrecision(8))) }, { stat: 'Min', value: String(sorted[0]) }, { stat: 'Max', value: String(sorted[n-1]) }, { stat: 'Std Deviation', value: String(parseFloat(stdDev.toPrecision(8))) }, { stat: 'Variance', value: String(parseFloat(variance.toPrecision(8))) } ]; return { table: { columns: [{ key: 'stat', label: 'Statistic' }, { key: 'value', label: 'Value' }], rows } };
    },
  },
  "z-score-calculator": {
    ...{"name":"Z-score calculator","inputs":[{"id":"value","label":"Value (x)","type":"number","placeholder":"85","required":true},{"id":"mean","label":"Mean","type":"number","placeholder":"75","required":true},{"id":"sd","label":"Standard deviation","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The z-score is **{Z-Score}**, corresponding to the **{Percentile}** percentile."}},
    calc(inputs) {
      const x = Number(inputs.value); const mean = Number(inputs.mean); const sd = Number(inputs.sd); if (!isFinite(x)||!isFinite(mean)||!isFinite(sd)||sd<=0) return { 'Error': 'Enter value, mean, and a positive standard deviation.' }; const z = (x-mean)/sd; function erf(t) { const sign = t>=0 ? 1 : -1; t = Math.abs(t); const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911; const u = 1/(1+p*t); const y = 1-(((((a5*u+a4)*u)+a3)*u+a2)*u+a1)*u*Math.exp(-t*t); return sign*y; } const percentile = 0.5*(1+erf(z/Math.sqrt(2)))*100; return { 'Z-Score': z.toFixed(4), 'Percentile': percentile.toFixed(2)+'%' };
    },
  },
  "distance-calculator": {
    ...{"name":"Distance calculator","inputs":[{"id":"x1","label":"x₁","type":"number","placeholder":"1","required":true},{"id":"y1","label":"y₁","type":"number","placeholder":"2","required":true},{"id":"z1","label":"z₁ (optional, for 3D)","type":"number","placeholder":"0"},{"id":"x2","label":"x₂","type":"number","placeholder":"4","required":true},{"id":"y2","label":"y₂","type":"number","placeholder":"6","required":true},{"id":"z2","label":"z₂ (optional, for 3D)","type":"number","placeholder":"0"}],"output":{"type":"key-value","summary":"The distance between the points is **{Distance}**."}},
    calc(inputs) {
      const x1 = Number(inputs.x1); const y1 = Number(inputs.y1); const x2 = Number(inputs.x2); const y2 = Number(inputs.y2); const z1 = Number(inputs.z1)||0; const z2 = Number(inputs.z2)||0; if ([x1,y1,x2,y2].some(v => !isFinite(v))) return { 'Error': 'Enter both points x and y coordinates.' }; const dist = Math.sqrt((x2-x1)**2 + (y2-y1)**2 + (z2-z1)**2); return { 'Distance': String(parseFloat(dist.toPrecision(10))) };
    },
  },
  "surface-area-calculator": {
    ...{"name":"Surface area calculator","inputs":[{"id":"shape","label":"Shape","type":"select","required":true,"options":["Cube","Box","Sphere","Cylinder","Cone"]},{"id":"d1","label":"Side / radius / length","type":"number","placeholder":"3","required":true},{"id":"d2","label":"Height / width (if needed)","type":"number","placeholder":"4"},{"id":"d3","label":"Depth (box only)","type":"number","placeholder":"5"}],"output":{"type":"key-value","summary":"The surface area is **{SurfaceArea}** square units."}},
    calc(inputs) {
      const a = Number(inputs.d1)||0; const b = Number(inputs.d2)||0; const c = Number(inputs.d3)||0; const shape = inputs.shape; if (a<=0) return { 'Error': 'Enter the first dimension.' }; if (shape==='Cube') return { 'Surface Area': String(parseFloat((6*a*a).toPrecision(8))) }; if (shape==='Box') { if (b<=0||c<=0) return { 'Error': 'Boxes need length, width, and depth.' }; return { 'Surface Area': String(parseFloat((2*(a*b+b*c+a*c)).toPrecision(8))) }; } if (shape==='Sphere') return { 'Surface Area': String(parseFloat((4*Math.PI*a*a).toPrecision(8))) }; if (b<=0) return { 'Error': shape+' needs a radius and a height.' }; if (shape==='Cylinder') return { 'Surface Area': String(parseFloat((2*Math.PI*a*(a+b)).toPrecision(8))) }; const slant = Math.sqrt(a*a+b*b); return { 'Surface Area': String(parseFloat((Math.PI*a*(a+slant)).toPrecision(8))) };
    },
  },
  "right-triangle-calculator": {
    ...{"name":"Right triangle calculator","inputs":[{"id":"a","label":"Leg a","type":"number","placeholder":"3"},{"id":"b","label":"Leg b","type":"number","placeholder":"4"},{"id":"angleA","label":"Angle A (degrees) — use instead of leg b","type":"number","placeholder":""}],"output":{"type":"key-value","summary":"The hypotenuse is **{Hypotenuse(c)}**."}},
    calc(inputs) {
      const a = Number(inputs.a)||0; const b = Number(inputs.b)||0; const angleA = Number(inputs.angleA)||0; if (a>0&&b>0) { const c = Math.sqrt(a*a+b*b); const A = Math.atan(a/b)*180/Math.PI; const B = 90-A; return { 'Hypotenuse (c)': String(parseFloat(c.toPrecision(8))), 'Angle A': A.toFixed(2)+'°', 'Angle B': B.toFixed(2)+'°' }; } if (a>0&&angleA>0) { const rad = angleA*Math.PI/180; const c = a/Math.sin(rad); const bSide = a/Math.tan(rad); return { 'Hypotenuse (c)': String(parseFloat(c.toPrecision(8))), 'Other Leg (b)': String(parseFloat(bSide.toPrecision(8))), 'Angle B': (90-angleA).toFixed(2)+'°' }; } return { 'Error': 'Enter either two legs, or one leg and one angle.' };
    },
  },
  "lcm-calculator": {
    ...{"name":"LCM calculator","inputs":[{"id":"numbers","label":"Whole numbers (comma separated)","type":"text","placeholder":"4, 6, 8","required":true}],"output":{"type":"key-value","summary":"The LCM is **{LCM(LeastCommonMultiple)}**."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(n => Math.abs(Math.round(Number(n)))).filter(n => n>0); if (nums.length<2) return { 'Error': 'Enter at least two whole numbers.' }; const gcd2 = (x,y) => y ? gcd2(y, x%y) : x; const lcm = nums.reduce((a,b)=>a/gcd2(a,b)*b); return { 'LCM (Least Common Multiple)': String(lcm), 'Numbers': nums.join(', ') };
    },
  },
  "gcf-calculator": {
    ...{"name":"GCF calculator","inputs":[{"id":"numbers","label":"Whole numbers (comma separated)","type":"text","placeholder":"12, 18, 30","required":true}],"output":{"type":"key-value","summary":"The GCF is **{GCF(GreatestCommonFactor)}**."}},
    calc(inputs) {
      const nums = String(inputs.numbers||'').split(/[\s,;]+/).map(n => Math.abs(Math.round(Number(n)))).filter(n => n>0); if (nums.length<2) return { 'Error': 'Enter at least two whole numbers.' }; const gcd2 = (x,y) => y ? gcd2(y, x%y) : x; const gcf = nums.reduce((a,b)=>gcd2(a,b)); return { 'GCF (Greatest Common Factor)': String(gcf), 'Numbers': nums.join(', ') };
    },
  },
  "factor-calculator": {
    ...{"name":"Factor calculator","inputs":[{"id":"n","label":"Number","type":"number","placeholder":"36","required":true}],"output":{"type":"key-value","summary":"That number has **{NumberofFactors}** factors: {Factors}"}},
    calc(inputs) {
      let n = Math.round(Number(inputs.n)); if (!isFinite(n)||n<1) return { 'Error': 'Enter a positive whole number.' }; if (n>1e7) return { 'Error': 'Number too large — use 10,000,000 or less.' }; const factors = []; for (let i=1;i*i<=n;i++) { if (n%i===0) { factors.push(i); if (i!==n/i) factors.push(n/i); } } factors.sort((a,b)=>a-b); return { 'Factors': factors.join(', '), 'Number of Factors': String(factors.length) };
    },
  },
  "rounding-calculator": {
    ...{"name":"Rounding calculator","inputs":[{"id":"value","label":"Number","type":"number","placeholder":"3.14159","required":true},{"id":"mode","label":"Round to","type":"select","required":true,"options":["Nearest Whole","1 Decimal","2 Decimals","3 Decimals","Nearest 10","Nearest 100","Nearest 1000"]}],"output":{"type":"key-value","summary":"Rounded, that number is **{RoundedResult}**."}},
    calc(inputs) {
      const v = Number(inputs.value); if (!isFinite(v)) return { 'Error': 'Enter a number.' }; const mode = inputs.mode||'Nearest Whole'; const decimalMap = { '1 Decimal':1, '2 Decimals':2, '3 Decimals':3 }; let result; if (decimalMap[mode]!==undefined) result = parseFloat(v.toFixed(decimalMap[mode])); else if (mode==='Nearest 10') result = Math.round(v/10)*10; else if (mode==='Nearest 100') result = Math.round(v/100)*100; else if (mode==='Nearest 1000') result = Math.round(v/1000)*1000; else result = Math.round(v); return { 'Rounded Result': String(result) };
    },
  },
  "matrix-calculator": {
    ...{"name":"Matrix calculator","inputs":[{"id":"matrixA","label":"Matrix A (rows separated by ; values by spaces/commas)","type":"text","placeholder":"1,2;3,4","required":true},{"id":"op","label":"Operation","type":"select","required":true,"options":["Add","Subtract","Multiply"]},{"id":"matrixB","label":"Matrix B (same format)","type":"text","placeholder":"5,6;7,8","required":true}],"output":{"type":"key-value","summary":"Result: **{ResultMatrix}**"}},
    calc(inputs) {
      function parseMatrix(str) { return String(str||'').trim().split(';').map(row => row.trim().split(/[\s,]+/).map(Number)); } const A = parseMatrix(inputs.matrixA); const B = parseMatrix(inputs.matrixB); const op = inputs.op||'Add'; if (A.some(r=>r.some(v=>!isFinite(v))) || B.some(r=>r.some(v=>!isFinite(v)))) return { 'Error': 'Enter valid matrices, rows separated by ; and values by spaces or commas.' }; let result; if (op==='Add' || op==='Subtract') { if (A.length!==B.length || A[0].length!==B[0].length) return { 'Error': 'Matrices must be the same size to add or subtract.' }; result = A.map((row,i) => row.map((v,j) => op==='Add' ? v+B[i][j] : v-B[i][j])); } else { if (A[0].length!==B.length) return { 'Error': 'Columns of A must match rows of B to multiply.' }; result = A.map(row => B[0].map((_,j) => row.reduce((sum,v,k) => sum+v*B[k][j], 0))); } const resultStr = result.map(row => row.join(', ')).join(' ; '); return { 'Result Matrix': resultStr };
    },
  },
  "big-number-calculator": {
    ...{"name":"Big number calculator","inputs":[{"id":"num1","label":"First number","type":"text","placeholder":"123456789012345678901234567890","required":true},{"id":"op","label":"Operation","type":"select","required":true,"options":["+","-","×","÷"]},{"id":"num2","label":"Second number","type":"text","placeholder":"987654321098765432109876543210","required":true}],"output":{"type":"key-value","summary":"Result: **{Result}**"}},
    calc(inputs) {
      const raw1 = String(inputs.num1||'0').trim(); const raw2 = String(inputs.num2||'0').trim(); const op = inputs.op||'+'; try { const a = BigInt(raw1); const b = BigInt(raw2); let result; if (op==='+') result = a+b; else if (op==='-') result = a-b; else if (op==='×') result = a*b; else { if (b===0n) return { 'Error': 'Cannot divide by zero.' }; result = a/b; } return { 'Result': result.toString(), 'Digits': String(result.toString().replace('-','').length) }; } catch (e) { return { 'Error': 'Enter valid whole numbers.' }; }
    },
  },
  "common-factor-calculator": {
    ...{"name":"Common factor calculator","inputs":[{"id":"a","label":"First number","type":"number","placeholder":"24","required":true},{"id":"b","label":"Second number","type":"number","placeholder":"36","required":true}],"output":{"type":"key-value","summary":"The common factors are: **{CommonFactors}**"}},
    calc(inputs) {
      const a = Math.abs(Math.round(Number(inputs.a)))||0; const b = Math.abs(Math.round(Number(inputs.b)))||0; if (a<=0||b<=0) return { 'Error': 'Enter two positive whole numbers.' }; function factorsOf(n) { const f = []; for (let i=1;i*i<=n;i++) { if (n%i===0) { f.push(i); if (i!==n/i) f.push(n/i); } } return f; } const fa = factorsOf(a); const fb = factorsOf(b); const common = fa.filter(f => fb.includes(f)).sort((x,y)=>x-y); return { 'Common Factors': common.join(', '), 'Greatest Common Factor': String(Math.max(...common)) };
    },
  },
  "long-division-calculator": {
    ...{"name":"Long division calculator","inputs":[{"id":"dividend","label":"Dividend (number being divided)","type":"number","placeholder":"175","required":true},{"id":"divisor","label":"Divisor (number dividing by)","type":"number","placeholder":"12","required":true}],"output":{"type":"key-value","summary":"**{Dividend} ÷ {Divisor} = {FullResult}**"}},
    calc(inputs) {
      const dividend = Math.round(Number(inputs.dividend))||0; const divisor = Math.round(Number(inputs.divisor))||0; if (divisor===0) return { 'Error': 'Divisor cannot be zero.' }; const quotient = Math.trunc(dividend/divisor); const remainder = dividend%divisor; return { 'Quotient': String(quotient), 'Remainder': String(remainder), 'Full Result': quotient+' remainder '+remainder, 'As Decimal': String(parseFloat((dividend/divisor).toPrecision(10))) };
    },
  },
  "p-value-calculator": {
    ...{"name":"P-value calculator","inputs":[{"id":"z","label":"Z test statistic","type":"number","placeholder":"1.96","required":true},{"id":"testType","label":"Test type","type":"select","required":true,"options":["Two-tailed","One-tailed"]}],"output":{"type":"key-value","summary":"The p-value is **{P-Value}** — {Significance}."}},
    calc(inputs) {
      const z = Number(inputs.z); const testType = inputs.testType||'Two-tailed'; if (!isFinite(z)) return { 'Error': 'Enter a test statistic (z-score).' }; function erf(t) { const sign = t>=0 ? 1 : -1; t = Math.abs(t); const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911; const u = 1/(1+p*t); const y = 1-(((((a5*u+a4)*u)+a3)*u+a2)*u+a1)*u*Math.exp(-t*t); return sign*y; } const oneTailed = 1-0.5*(1+erf(Math.abs(z)/Math.sqrt(2))); const pValue = testType==='Two-tailed' ? oneTailed*2 : oneTailed; const sig = pValue<0.05 ? 'Statistically significant at α=0.05' : 'Not statistically significant at α=0.05'; return { 'P-Value': pValue.toFixed(6), 'Significance': sig };
    },
  },
};
