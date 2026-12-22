// Made from calculators/statistics.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, chicdf, chiinv, clamp, comb, corr, cov, enough, fcdf, finv, frac, gcd, int, mean, median, modes, ncdf, need, ninv, num, pairs, poly, polyfit, polyval, psd, quantile, r2, ranks, round, sd, sorted, ss, sum, table, tcdf, tinv, unfrac, variance } from "../lib.js";
const { abs, ceil, exp, floor, hypot, log, log2, max, min, random, sqrt } = Math;
const ALL = {
  "median-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"7,3,9,12,5"}],
    out: [{"k":"m","l":"Median","u":""},{"k":"s","l":"In order","u":""}],
    calc: ({ a }) => { const m = median(a); const s = sorted(a).map(x=>num(x,12)).join(", "); return [m, s]; },
  },
  "mode-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"2,4,4,5,7,7,7,9"}],
    out: [{"k":"m","l":"Mode","u":""},{"k":"t","l":"Times it appears","u":""}],
    calc: ({ a }) => { const m = modes(a).map(x=>num(x,12)).join(", ")||"Every number appears once"; const t = max(...a.map(x=>a.filter(y=>y===x).length)); return [m, t]; },
  },
  "range-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,5,22,30,7"}],
    out: [{"k":"r","l":"Range","u":""},{"k":"s","l":"Smallest","u":""},{"k":"l","l":"Largest","u":""}],
    calc: ({ a }) => { const r = max(...a)-min(...a); const s = min(...a); const l = max(...a); return [r, s, l]; },
  },
  "midrange-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"12,5,22,30,7"}],
    out: [{"k":"m","l":"Midrange","u":""}],
    calc: ({ a }) => { const m = (max(...a)+min(...a))/2; return [m]; },
  },
  "percentile-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"15,20,35,40,50"},{"k":"p","l":"Percentile","t":"num","u":"","d":"40"},{"k":"k","l":"Way","t":"pick","o":[["Between values (Excel PERCENTILE.INC)","Between values (Excel PERCENTILE.INC)"],["Nearest value","Nearest value"]]}],
    out: [{"k":"v","l":"Value","u":""}],
    calc: ({ a, p, k }) => { const v = k[0]==="B" ? quantile(a,p/100) : sorted(a)[max(0,ceil(p/100*a.length)-1)]; return [v]; },
  },
  "quartiles-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"3,7,8,5,12,14,21,13,18"},{"k":"k","l":"Way","t":"pick","o":[["Between values (Excel QUARTILE.INC)","Between values (Excel QUARTILE.INC)"],["Halves without the middle","Halves without the middle"]]}],
    out: [{"k":"Q","l":"First quartile","u":""},{"k":"M","l":"Median","u":""},{"k":"T","l":"Third quartile","u":""},{"k":"I","l":"Range of the middle half","u":""}],
    calc: ({ a, k }) => { const s = sorted(a); const h = floor(s.length/2); const q = f=>k[0]==="B" ? quantile(a,f) : median(f<0.5 ? s.slice(0,h) : s.slice(s.length-h)); const Q = q(0.25); const M = median(a); const T = q(0.75); const I = q(0.75)-q(0.25); return [Q, M, T, I]; },
  },
  "interquartile-range-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"3,7,8,5,12,14,21,13,18"}],
    out: [{"k":"I","l":"Interquartile range","u":""}],
    calc: ({ a }) => { const I = quantile(a,0.75)-quantile(a,0.25); return [I]; },
  },
  "deciles-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"1,2,3,4,5,6,7,8,9,10,11"}],
    out: [{"k":"d","l":"Deciles","u":""}],
    calc: ({ a }) => { const d = [1,2,3,4,5,6,7,8,9].map(k=>num(quantile(a,k/10))).join(", "); return [d]; },
  },
  "five-number-summary-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"3,7,8,5,12,14,21,13,18"}],
    out: [{"k":"r","l":"Summary","u":""}],
    calc: ({ a }) => { const r = [0,0.25,0.5,0.75,1].map(q=>num(quantile(a,q))).join(", "); return [r]; },
  },
  "outliers-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"3,7,8,5,12,14,21,13,18,60"},{"k":"k","l":"Fence distance","opt":1,"t":"num","u":"","d":"1.5"}],
    out: [{"k":"o","l":"Outliers","u":""},{"k":"l","l":"Lower fence","u":""},{"k":"u","l":"Upper fence","u":""}],
    calc: ({ a, k }) => { const q = quantile(a,0.25); const r = quantile(a,0.75); const o = a.filter(x=>x<q-k*(r-q)||x>r+k*(r-q)).map(x=>num(x,12)).join(", ")||"None"; const l = q-k*(r-q); const u = r+k*(r-q); return [o, l, u]; },
  },
  "variance-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"4,8,6,5,3"}],
    out: [{"k":"v","l":"Sample variance","u":""},{"k":"p","l":"Population variance","u":""},{"k":"s","l":"Standard deviation","u":""}],
    calc: ({ a }) => { const v = (enough(a),variance(a)); const p = ss(a)/a.length; const s = sd(a); return [v, p, s]; },
  },
  "population-variance-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"4,8,6,5,3"}],
    out: [{"k":"v","l":"Population variance","u":""},{"k":"s","l":"Standard deviation","u":""}],
    calc: ({ a }) => { const v = ss(a)/a.length; const s = psd(a); return [v, s]; },
  },
  "sum-of-squares-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"4,8,6,5,3"}],
    out: [{"k":"s","l":"Sum of squares","u":""},{"k":"r","l":"Plain sum of the squares","u":""}],
    calc: ({ a }) => { const s = ss(a); const r = sum(a.map(x=>x*x)); return [s, r]; },
  },
  "coefficient-of-variation-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"4,8,6,5,3"}],
    out: [{"k":"c","l":"Coefficient of variation","u":"%"},{"k":"s","l":"Standard deviation","u":""},{"k":"m","l":"Mean","u":""}],
    calc: ({ a }) => { const c = sd(a)/abs(mean(a))*100; const s = sd(a); const m = mean(a); return [c, s, m]; },
  },
  "mean-absolute-deviation-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"4,8,6,5,3"},{"k":"k","l":"Middle","t":"pick","o":[["Mean","Mean"],["Median","Median"]]}],
    out: [{"k":"m","l":"Mean absolute deviation","u":""}],
    calc: ({ a, k }) => { const m = mean(a.map(x=>abs(x-(k==="Mean" ? mean(a) : median(a))))); return [m]; },
  },
  "median-absolute-deviation-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"1,1,2,2,4,6,9"}],
    out: [{"k":"m","l":"Median absolute deviation","u":""},{"k":"s","l":"As a standard deviation","u":""}],
    calc: ({ a }) => { const m = median(a.map(x=>abs(x-median(a)))); const s = 1.4826*median(a.map(x=>abs(x-median(a)))); return [m, s]; },
  },
  "skewness-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"2,3,5,8,14"}],
    out: [{"k":"g","l":"Sample skewness","u":""},{"k":"p","l":"Population skewness","u":""},{"k":"k","l":"Leans to the","u":""}],
    calc: ({ a }) => { const n = (enough(a,3),a.length); const g = n/((n-1)*(n-2))*sum(a.map(x=>((x-mean(a))/sd(a))**3)); const p = mean(a.map(x=>((x-mean(a))/psd(a))**3)); const k = mean(a.map(x=>((x-mean(a))/psd(a))**3))>0 ? "Right" : "Left"; return [g, p, k]; },
  },
  "order-numbers-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"7,-3,0.5,12,0.45"}],
    out: [{"k":"r","l":"Least to greatest","u":""}],
    calc: ({ a }) => { const r = sorted(a).map(x=>num(x,12)).join(", "); return [r]; },
  },
  "greatest-to-least-calculator": {
    in: [{"k":"a","l":"Numbers","t":"list","d":"7,-3,0.5,12,0.45"}],
    out: [{"k":"r","l":"Greatest to least","u":""}],
    calc: ({ a }) => { const r = sorted(a).reverse().map(x=>num(x,12)).join(", "); return [r]; },
  },
  "grouped-data-calculator": {
    in: [{"k":"m","l":"Middle of each group","t":"list","d":"5,15,25,35"},{"k":"f","l":"How many in each","t":"list","d":"4,10,8,3"}],
    out: [{"k":"s","l":"Sample standard deviation","u":""},{"k":"p","l":"Population standard deviation","u":""},{"k":"a","l":"Mean","u":""}],
    calc: ({ m, f }) => { const n = (pairs(m,f),sum(f)); const M = sum(m.map((x,i)=>x*f[i]))/n; const s = sqrt(sum(m.map((x,i)=>f[i]*(x-M)**2))/(n-1)); const p = sqrt(sum(m.map((x,i)=>f[i]*(x-M)**2))/n); const a = M; return [s, p, a]; },
  },
  "raw-score": {
    solve: ["z","m","s"],
    in: [{"k":"z","l":"z-score","t":"num","u":"","d":"1.5"},{"k":"m","l":"Mean","t":"num","u":"","d":"100"},{"k":"s","l":"Standard deviation","t":"num","u":"","d":"15"}],
    out: [{"k":"x","l":"Score","u":""}],
    calc: ({ z, m, s }) => { const x = m+z*s; return [x]; },
  },
  "standard-deviation-index-calculator": {
    solve: ["x","m","s"],
    in: [{"k":"x","l":"Your lab's mean","t":"num","u":"","d":"102"},{"k":"m","l":"Group mean","t":"num","u":"","d":"100"},{"k":"s","l":"Group standard deviation","t":"num","u":"","d":"4"}],
    out: [{"k":"i","l":"SDI","u":""},{"k":"r","l":"Meaning","u":""}],
    calc: ({ x, m, s }) => { const i = (x-m)/s; const r = band(abs((x-m)/s),[1.25,"Fine"],[1.5,"Look into it"],[2,"Limited"],["Not acceptable"]); return [i, r]; },
  },
  "pooled-standard-deviation-calculator": {
    solve: ["s","n","t","m"],
    in: [{"k":"s","l":"First standard deviation","t":"num","u":"","d":"5"},{"k":"n","l":"First group size","t":"num","u":"","d":"30"},{"k":"t","l":"Second standard deviation","t":"num","u":"","d":"6"},{"k":"m","l":"Second group size","t":"num","u":"","d":"40"}],
    out: [{"k":"p","l":"Pooled standard deviation","u":""}],
    calc: ({ s, n, t, m }) => { const p = sqrt(((n-1)*s**2+(m-1)*t**2)/(n+m-2)); return [p]; },
  },
  "five-star-rating-calculator": {
    solve: ["e","d","c","b","a"],
    in: [{"k":"e","l":"5 stars","t":"num","u":"","d":"40"},{"k":"d","l":"4 stars","t":"num","u":"","d":"20"},{"k":"c","l":"3 stars","t":"num","u":"","d":"5"},{"k":"b","l":"2 stars","t":"num","u":"","d":"3"},{"k":"a","l":"1 star","t":"num","u":"","d":"2"}],
    out: [{"k":"r","l":"Rating","u":""},{"k":"n","l":"Ratings","u":""}],
    calc: ({ e, d, c, b, a }) => { const r = (5*e+4*d+3*c+2*b+a)/(a+b+c+d+e); const n = a+b+c+d+e; return [r, n]; },
  },
  "qualitative-variation-calculator": {
    in: [{"k":"f","l":"People in each group","t":"list","d":"20,30,50"}],
    out: [{"k":"q","l":"Index","u":""}],
    calc: ({ f }) => { const n = sum(f); const q = (enough(f),f.length/(f.length-1)*(1-sum(f.map(x=>(x/n)**2)))); return [q]; },
  },
  "simpsons-diversity-index-calculator": {
    in: [{"k":"f","l":"How many of each kind","t":"list","d":"10,20,30"}],
    out: [{"k":"D","l":"Diversity (1 − D)","u":""},{"k":"r","l":"Reciprocal (1/D)","u":""}],
    calc: ({ f }) => { const n = sum(f); const D = 1-sum(f.map(x=>x*(x-1)))/(n*(n-1)); const r = n*(n-1)/sum(f.map(x=>x*(x-1))); return [D, r]; },
  },
  "shannon-entropy-calculator": {
    in: [{"k":"p","l":"Chances or counts","t":"list","d":"0.5,0.25,0.25"}],
    out: [{"k":"H","l":"Entropy","u":"bits"},{"k":"n","l":"In nats","u":""}],
    calc: ({ p }) => { const q = p.filter(x=>x>0).map(x=>x/sum(p)); const H = -sum(q.map(x=>x*log2(x))); const n = -sum(q.map(x=>x*log(x))); return [H, n]; },
  },
  "proportion-constant-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"2,4,6"},{"k":"y","l":"y values","t":"list","d":"5,10,15"}],
    out: [{"k":"k","l":"Constant","u":""},{"k":"r","l":"Always the same?","u":""}],
    calc: ({ x, y }) => { const k = (pairs(x,y),y[0]/x[0]); const r = x.every((v,i)=>abs(y[i]/v-y[0]/x[0])<1e-9*abs(y[0]/x[0])) ? "Yes, y grows with x" : "No"; return [k, r]; },
  },
  "pie-chart-percentage-calculator": {
    in: [{"k":"a","l":"Values","t":"list","d":"25,40,35"}],
    out: [{"k":"p","l":"Shares","u":""},{"k":"g","l":"Angles","u":""}],
    calc: ({ a }) => { const p = a.map(x=>num(x/sum(a)*100,4)+"%").join(", "); const g = a.map(x=>num(x/sum(a)*360,4)+"°").join(", "); return [p, g]; },
  },
  "confidence-interval-90-calculator": {
    in: [{"k":"m","l":"Mean","t":"num","u":"","d":"50"},{"k":"s","l":"Standard deviation","t":"num","u":"","d":"10"},{"k":"n","l":"Sample size","t":"num","u":"","d":"100"}],
    out: [{"k":"r","l":"Interval","u":""},{"k":"e","l":"Margin of error","u":""}],
    calc: ({ m, s, n }) => { const r = `${num(m-ninv(0.95)*s/sqrt(n))} to ${num(m+ninv(0.95)*s/sqrt(n))}`; const e = ninv(0.95)*s/sqrt(n); return [r, e]; },
  },
  "confidence-interval-95-calculator": {
    in: [{"k":"m","l":"Mean","t":"num","u":"","d":"50"},{"k":"s","l":"Standard deviation","t":"num","u":"","d":"10"},{"k":"n","l":"Sample size","t":"num","u":"","d":"100"}],
    out: [{"k":"r","l":"Interval","u":""},{"k":"e","l":"Margin of error","u":""}],
    calc: ({ m, s, n }) => { const r = `${num(m-ninv(0.975)*s/sqrt(n))} to ${num(m+ninv(0.975)*s/sqrt(n))}`; const e = ninv(0.975)*s/sqrt(n); return [r, e]; },
  },
  "confidence-interval-99-calculator": {
    in: [{"k":"m","l":"Mean","t":"num","u":"","d":"50"},{"k":"s","l":"Standard deviation","t":"num","u":"","d":"10"},{"k":"n","l":"Sample size","t":"num","u":"","d":"100"}],
    out: [{"k":"r","l":"Interval","u":""},{"k":"e","l":"Margin of error","u":""}],
    calc: ({ m, s, n }) => { const r = `${num(m-ninv(0.995)*s/sqrt(n))} to ${num(m+ninv(0.995)*s/sqrt(n))}`; const e = ninv(0.995)*s/sqrt(n); return [r, e]; },
  },
  "margin-of-error-calculator": {
    solve: ["p","n","c"],
    in: [{"k":"p","l":"Share in the poll","t":"num","u":"%","d":"50"},{"k":"n","l":"People asked","t":"num","u":"","d":"1000"},{"k":"c","l":"Confidence","t":"num","u":"%","d":"95"},{"k":"N","l":"Whole population","opt":1,"t":"num","u":"","d":"1000000"}],
    out: [{"k":"e","l":"Margin of error","u":"%"}],
    calc: ({ p, n, c, N }) => { const e = ninv(0.5+c/200)*sqrt(p/100*(1-p/100)/n)*sqrt((N-n)/(N-1))*100; return [e]; },
  },
  "standard-error-calculator": {
    solve: ["s","n"],
    in: [{"k":"s","l":"Standard deviation","t":"num","u":"","d":"10"},{"k":"n","l":"Sample size","t":"num","u":"","d":"25"}],
    out: [{"k":"e","l":"Standard error","u":""}],
    calc: ({ s, n }) => { const e = s/sqrt(n); return [e]; },
  },
  "point-estimate-calculator": {
    solve: ["x","n"],
    in: [{"k":"x","l":"Successes","t":"num","u":"","d":"8"},{"k":"n","l":"Tries","t":"num","u":"","d":"10"},{"k":"c","l":"Confidence","t":"num","u":"%","d":"95"}],
    out: [{"k":"p","l":"Plain rate (maximum likelihood)","u":""},{"k":"w","l":"Wilson","u":""},{"k":"l","l":"Laplace","u":""},{"k":"j","l":"Jeffrey","u":""}],
    calc: ({ x, n, c }) => { const z = ninv(0.5+c/200); const p = x/n; const w = (x+z**2/2)/(n+z**2); const l = (x+1)/(n+2); const j = (x+0.5)/(n+1); return [p, w, l, j]; },
  },
  "critical-value-calculator": {
    in: [{"k":"k","l":"Test","t":"pick","o":[["z","z"],["t","t"],["Chi-square","Chi-square"],["F","F"]]},{"k":"a","l":"Significance level","t":"num","u":"","d":"0.05"},{"k":"s","l":"Sides","t":"pick","o":[["Two-sided","Two-sided"],["Right side","Right side"],["Left side","Left side"]]},{"k":"d","l":"Degrees of freedom","opt":1,"t":"num","u":"","d":"10"},{"k":"e","l":"Second degrees of freedom, for F","opt":1,"t":"num","u":"","d":"20"}],
    out: [{"k":"r","l":"Critical value","u":""}],
    calc: ({ k, a, s, d, e }) => { const f = {z:p=>ninv(p),t:p=>tinv(p,d),"Chi-square":p=>chiinv(p,d),F:p=>finv(p,d,e)}[k]; const r = s[0]==="T" ? (k==="z"||k==="t" ? `±${num(f(1-a/2))}` : `${num(f(a/2))} and ${num(f(1-a/2))}`) : num(f(s[0]==="R" ? 1-a : a)); return [r]; },
  },
  "degrees-of-freedom-calculator": {
    solve: ["n"],
    in: [{"k":"k","l":"Test","t":"pick","o":[["One sample","One sample"],["Two samples, same spread","Two samples, same spread"],["Two samples, other spread","Two samples, other spread"],["Chi-square table","Chi-square table"],["ANOVA","ANOVA"]]},{"k":"n","l":"First size, rows or groups","t":"num","u":"","d":"12"},{"k":"m","l":"Second size, columns or all values","opt":1,"t":"num","u":"","d":"15"},{"k":"s","l":"First variance","opt":1,"t":"num","u":"","d":"4"},{"k":"t","l":"Second variance","opt":1,"t":"num","u":"","d":"9"}],
    out: [{"k":"d","l":"Degrees of freedom","u":""},{"k":"w","l":"Second one, for ANOVA","u":""}],
    calc: ({ k, n, m, s, t }) => { const d = k==="One sample" ? n-1 : k==="Two samples, same spread" ? n+m-2 : k==="Two samples, other spread" ? (s/n+t/m)**2/((s/n)**2/(n-1)+(t/m)**2/(m-1)) : k==="Chi-square table" ? (n-1)*(m-1) : n-1; const w = k==="ANOVA" ? m-n : "Not needed"; return [d, w]; },
  },
  "z-test-calculator": {
    solve: ["x","m","s","n"],
    in: [{"k":"x","l":"Sample mean","t":"num","u":"","d":"52"},{"k":"m","l":"Mean to test","t":"num","u":"","d":"50"},{"k":"s","l":"Known standard deviation","t":"num","u":"","d":"8"},{"k":"n","l":"Sample size","t":"num","u":"","d":"64"},{"k":"k","l":"Other idea","t":"pick","o":[["Different","Different"],["Larger","Larger"],["Smaller","Smaller"]]}],
    out: [{"k":"z","l":"z","u":""},{"k":"p","l":"p-value","u":""},{"k":"r","l":"At the 5% level","u":""}],
    calc: ({ x, m, s, n, k }) => { const z0 = (x-m)/(s/sqrt(n)); const z = z0; const p = k==="Different" ? 2*(1-ncdf(abs(z0))) : k==="Larger" ? 1-ncdf(z0) : ncdf(z0); const r = (k==="Different" ? 2*(1-ncdf(abs(z0))) : k==="Larger" ? 1-ncdf(z0) : ncdf(z0))<0.05 ? "A real difference" : "No clear difference"; return [z, p, r]; },
  },
  "t-test-calculator": {
    in: [{"k":"k","l":"Test","t":"pick","o":[["Two groups, other spread (Welch)","Two groups, other spread (Welch)"],["Two groups, same spread","Two groups, same spread"],["Paired","Paired"]]},{"k":"a","l":"First group","t":"list","d":"5.1,4.9,6.2,5.8,5.5"},{"k":"b","l":"Second group","t":"list","d":"4.1,4.5,5.0,4.3,4.8"}],
    out: [{"k":"t","l":"t","u":""},{"k":"d","l":"Degrees of freedom","u":""},{"k":"p","l":"p-value, two-sided","u":""},{"k":"r","l":"At the 5% level","u":""}],
    calc: ({ k, a, b }) => { const n = (enough(a),enough(b),a.length); const m = b.length; const D = k==="Paired" ? (pairs(a,b),a.map((x,i)=>x-b[i])) : []; const v = k==="Paired" ? n-1 : k.includes("same") ? n+m-2 : (variance(a)/n+variance(b)/m)**2/((variance(a)/n)**2/(n-1)+(variance(b)/m)**2/(m-1)); const t0 = k==="Paired" ? mean(D)/(sd(D)/sqrt(n)) : k.includes("same") ? (mean(a)-mean(b))/sqrt((ss(a)+ss(b))/(n+m-2)*(1/n+1/m)) : (mean(a)-mean(b))/sqrt(variance(a)/n+variance(b)/m); const t = t0; const d = v; const p = 2*(1-tcdf(abs(t0),v)); const r = 2*(1-tcdf(abs(t0),v))<0.05 ? "A real difference" : "No clear difference"; return [t, d, p, r]; },
  },
  "t-statistic-calculator": {
    solve: ["x","m","s","n"],
    in: [{"k":"x","l":"Sample mean","t":"num","u":"","d":"52"},{"k":"m","l":"Mean to test","t":"num","u":"","d":"50"},{"k":"s","l":"Sample standard deviation","t":"num","u":"","d":"8"},{"k":"n","l":"Sample size","t":"num","u":"","d":"25"}],
    out: [{"k":"t","l":"t","u":""},{"k":"p","l":"p-value, two-sided","u":""}],
    calc: ({ x, m, s, n }) => { const t = (x-m)/(s/sqrt(n)); const p = 2*(1-tcdf(abs((x-m)/(s/sqrt(n))),n-1)); return [t, p]; },
  },
  "f-statistic-calculator": {
    solve: ["s","t"],
    in: [{"k":"s","l":"First variance","t":"num","u":"","d":"25"},{"k":"n","l":"First group size","t":"num","u":"","d":"21"},{"k":"t","l":"Second variance","t":"num","u":"","d":"10"},{"k":"m","l":"Second group size","t":"num","u":"","d":"16"}],
    out: [{"k":"F","l":"F","u":""},{"k":"p","l":"p-value, right side","u":""}],
    calc: ({ s, n, t, m }) => { const F = s/t; const p = 1-fcdf(s/t,n-1,m-1); return [F, p]; },
  },
  "a-b-test-calculator": {
    solve: ["a","x","b","y"],
    in: [{"k":"a","l":"Visitors of A","t":"num","u":"","d":"1000"},{"k":"x","l":"Sales from A","t":"num","u":"","d":"50"},{"k":"b","l":"Visitors of B","t":"num","u":"","d":"1000"},{"k":"y","l":"Sales from B","t":"num","u":"","d":"72"}],
    out: [{"k":"u","l":"B is better by","u":"%"},{"k":"p","l":"p-value, two-sided","u":""},{"k":"r","l":"Answer","u":""},{"k":"z","l":"z","u":""}],
    calc: ({ a, x, b, y }) => { const P = (x+y)/(a+b); const z0 = (y/b-x/a)/sqrt(P*(1-P)*(1/a+1/b)); const u = (y/b/(x/a)-1)*100; const p = 2*(1-ncdf(abs(z0))); const r = 2*(1-ncdf(abs(z0)))<0.05 ? (z0>0 ? "B wins" : "A wins") : "No clear winner yet"; const z = z0; return [u, p, r, z]; },
  },
  "power-analysis-calculator": {
    solve: ["d","a"],
    in: [{"k":"d","l":"Effect size (Cohen's d)","t":"num","u":"","d":"0.5"},{"k":"a","l":"Significance level","t":"num","u":"","d":"0.05"},{"k":"w","l":"Wanted power","t":"num","u":"%","d":"80"}],
    out: [{"k":"n","l":"People in each group","u":""},{"k":"o","l":"People for a one group test","u":""}],
    note: "Uses the normal curve. A t-test needs about one person more in each group.",
    calc: ({ d, a, w }) => { const n = ceil(2*((ninv(1-a/2)+ninv(w/100))/d)**2); const o = ceil(((ninv(1-a/2)+ninv(w/100))/d)**2); return [n, o]; },
  },
  "bonferroni-correction-calculator": {
    solve: ["a","n"],
    in: [{"k":"a","l":"Significance level","t":"num","u":"","d":"0.05"},{"k":"n","l":"Tests","t":"num","u":"","d":"10"}],
    out: [{"k":"b","l":"Level for each test","u":""},{"k":"s","l":"Šidák level","u":""},{"k":"f","l":"Chance of a false alarm without it","u":"%"}],
    calc: ({ a, n }) => { const b = a/n; const s = 1-(1-a)**(1/n); const f = (1-(1-a)**n)*100; return [b, s, f]; },
  },
  "fishers-exact-test-calculator": {
    in: [{"k":"a","l":"First row, first","t":"num","u":"","d":"3"},{"k":"b","l":"First row, second","t":"num","u":"","d":"1"},{"k":"c","l":"Second row, first","t":"num","u":"","d":"1"},{"k":"d","l":"Second row, second","t":"num","u":"","d":"3"}],
    out: [{"k":"p","l":"p-value, two-sided","u":""},{"k":"g","l":"One-sided, this many or more","u":""},{"k":"o","l":"Odds ratio","u":""}],
    calc: ({ a, b, c, d }) => { const n = a+b+c+d; const P = x=>comb(a+b,x)*comb(c+d,a+c-x)/comb(n,a+c); const X = [...Array(min(a+b,a+c)-max(0,a-d)+1).keys()].map(i=>i+max(0,a-d)); const p = sum(X.map(P).filter(q=>q<=P(a)*(1+1e-9))); const g = sum(X.filter(x=>x>=a).map(P)); const o = b*c ? a*d/(b*c) : "Not defined"; return [p, g, o]; },
  },
  "mcnemars-test-calculator": {
    solve: ["b","c"],
    in: [{"k":"b","l":"Yes then no","t":"num","u":"","d":"15"},{"k":"c","l":"No then yes","t":"num","u":"","d":"5"}],
    out: [{"k":"x","l":"Chi-square","u":""},{"k":"p","l":"p-value","u":""},{"k":"e","l":"With correction, p-value","u":""}],
    calc: ({ b, c }) => { const x = (b-c)**2/(b+c); const p = 1-chicdf((b-c)**2/(b+c),1); const e = 1-chicdf((abs(b-c)-1)**2/(b+c),1); return [x, p, e]; },
  },
  "mann-whitney-u-test-calculator": {
    in: [{"k":"a","l":"First group","t":"list","d":"12,15,18,20,22"},{"k":"b","l":"Second group","t":"list","d":"10,11,13,14,16"}],
    out: [{"k":"u","l":"U","u":""},{"k":"w","l":"Rank sum of the first group","u":""},{"k":"z","l":"z","u":""},{"k":"p","l":"p-value, two-sided, about","u":""}],
    calc: ({ a, b }) => { const n = a.length; const m = b.length; const R = sum(ranks([...a,...b]).slice(0,n)); const U = R-n*(n+1)/2; const z0 = (U-n*m/2)/sqrt(n*m*(n+m+1)/12); const u = min(U,n*m-U); const w = R; const z = z0; const p = 2*(1-ncdf(abs(z0))); return [u, w, z, p]; },
  },
  "normal-approximation-calculator": {
    solve: ["n","p","a","b"],
    in: [{"k":"n","l":"Tries","t":"num","u":"","d":"100"},{"k":"p","l":"Chance each","t":"num","u":"%","d":"40"},{"k":"a","l":"From","t":"num","u":"","d":"35"},{"k":"b","l":"To","t":"num","u":"","d":"45"}],
    out: [{"k":"P","l":"Chance","u":"%"},{"k":"u","l":"Mean","u":""},{"k":"v","l":"Standard deviation","u":""}],
    calc: ({ n, p, a, b }) => { const m = n*p/100; const s = sqrt(n*p/100*(1-p/100)); const P = (ncdf((b+0.5-m)/s)-ncdf((a-0.5-m)/s))*100; const u = m; const v = s; return [P, u, v]; },
  },
  "process-capability-calculator": {
    solve: ["U","m","s"],
    in: [{"k":"U","l":"Upper limit","t":"num","u":"","d":"10.5"},{"k":"L","l":"Lower limit","t":"num","u":"","d":"9.5"},{"k":"m","l":"Mean","t":"num","u":"","d":"10.1"},{"k":"s","l":"Standard deviation","t":"num","u":"","d":"0.1"}],
    out: [{"k":"c","l":"Cpk","u":""},{"k":"p","l":"Cp","u":""},{"k":"r","l":"Meaning","u":""}],
    calc: ({ U, L, m, s }) => { const c = min(U-m,m-L)/(3*s); const p = (U-L)/(6*s); const r = band(min(U-m,m-L)/(3*s),[1,"Not capable"],[1.33,"Just capable"],["Capable"]); return [c, p, r]; },
  },
  "correlation-calculator": {
    in: [{"k":"x","l":"First list","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"Second list","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"r","l":"Pearson correlation","u":""},{"k":"s","l":"Spearman correlation","u":""},{"k":"q","l":"R²","u":""},{"k":"p","l":"p-value","u":""}],
    calc: ({ x, y }) => { const r = (pairs(x,y),corr(x,y)); const s = corr(ranks(x),ranks(y)); const q = corr(x,y)**2; const p = (() => {const r=corr(x,y),n=x.length;return 2*(1-tcdf(abs(r)*sqrt((n-2)/(1-r*r)),n-2));})(); return [r, s, q, p]; },
  },
  "spearmans-rank-correlation-calculator": {
    in: [{"k":"x","l":"First list","t":"list","d":"10,20,30,40,50"},{"k":"y","l":"Second list","t":"list","d":"1,3,2,5,4"}],
    out: [{"k":"r","l":"Spearman correlation","u":""}],
    calc: ({ x, y }) => { const r = (pairs(x,y),corr(ranks(x),ranks(y))); return [r]; },
  },
  "covariance-calculator": {
    in: [{"k":"x","l":"First list","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"Second list","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"c","l":"Sample covariance","u":""},{"k":"p","l":"Population covariance","u":""}],
    calc: ({ x, y }) => { const c = (pairs(x,y),cov(x,y)); const p = cov(x,y)*(x.length-1)/x.length; return [c, p]; },
  },
  "coefficient-of-determination-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"r","l":"R²","u":""}],
    calc: ({ x, y }) => { const r = (pairs(x,y),corr(x,y)**2); return [r]; },
  },
  "matthews-correlation-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"True yes","t":"num","u":"","d":"90"},{"k":"b","l":"False yes","t":"num","u":"","d":"10"},{"k":"c","l":"False no","t":"num","u":"","d":"5"},{"k":"d","l":"True no","t":"num","u":"","d":"95"}],
    out: [{"k":"m","l":"MCC","u":""}],
    calc: ({ a, b, c, d }) => { const m = (a*d-b*c)/sqrt((a+b)*(a+c)*(d+b)*(d+c)); return [m]; },
  },
  "youden-index-calculator": {
    solve: ["s","p"],
    in: [{"k":"s","l":"Finds true cases","t":"num","u":"%","d":"90"},{"k":"p","l":"Clears others","t":"num","u":"%","d":"85"}],
    out: [{"k":"J","l":"Youden index","u":""}],
    calc: ({ s, p }) => { const J = s/100+p/100-1; return [J]; },
  },
  "linear-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"6"}],
    out: [{"k":"r","l":"Line","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""},{"k":"e","l":"Error of the slope","u":""}],
    calc: ({ x, y, g }) => { const p = polyfit(x,y,1); const s = sqrt(sum(y.map((v,i)=>(v-polyval(p,x[i]))**2))/(x.length-2)); const r = `y = ${poly(p.map(v=>round(v,8)))}`; const q = r2(y,x.map(v=>polyval(p,v))); const f = polyval(p,g); const e = s/sqrt(ss(x)); return [r, q, f, e]; },
  },
  "quadratic-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"0,1,2,3"},{"k":"y","l":"y values","t":"list","d":"1,3,9,19"},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""}],
    calc: ({ x, y, g }) => { const p = polyfit(x,y,2); const r = `y = ${poly(p.map(v=>round(v,8)))}`; const q = r2(y,x.map(v=>polyval(p,v))); const f = polyval(p,g); return [r, q, f]; },
  },
  "cubic-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"0,1,2,3,4"},{"k":"y","l":"y values","t":"list","d":"1,2,9,28,65"},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""}],
    calc: ({ x, y, g }) => { const p = polyfit(x,y,3); const r = `y = ${poly(p.map(v=>round(v,8)))}`; const q = r2(y,x.map(v=>polyval(p,v))); const f = polyval(p,g); return [r, q, f]; },
  },
  "quartic-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"-2,-1,0,1,2,3"},{"k":"y","l":"y values","t":"list","d":"16,1,0,1,16,81"},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""}],
    calc: ({ x, y, g }) => { const p = polyfit(x,y,4); const r = `y = ${poly(p.map(v=>round(v,7)))}`; const q = r2(y,x.map(v=>polyval(p,v))); const f = polyval(p,g); return [r, q, f]; },
  },
  "polynomial-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"0,1,2,3,4"},{"k":"y","l":"y values","t":"list","d":"1,3,9,19,33"},{"k":"n","l":"Degree","t":"pick","o":[["2","2"],["1","1"],["3","3"],["4","4"],["5","5"],["6","6"]]},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"5"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""}],
    calc: ({ x, y, n, g }) => { const p = polyfit(x,y,+n); const r = `y = ${poly(p.map(v=>round(v,7)))}`; const q = r2(y,x.map(v=>polyval(p,v))); const f = polyval(p,g); return [r, q, f]; },
  },
  "exponential-regression-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"0,1,2,3"},{"k":"y","l":"y values","t":"list","d":"2,6,18,54"},{"k":"g","l":"Guess y at x","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Curve","u":""},{"k":"q","l":"R²","u":""},{"k":"f","l":"y at that x","u":""}],
    calc: ({ x, y, g }) => { const p = (need(y.every(v=>v>0),"Every y must be above 0."),polyfit(x,y.map(v=>log(v)),1)); const r = `y = ${num(exp(p[1]))} × ${num(exp(p[0]))}^x`; const q = r2(y.map(v=>log(v)),x.map(v=>polyval(p,v))); const f = exp(polyval(p,g)); return [r, q, f]; },
  },
  "residuals-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"s","l":"Sum of squared residuals","u":""},{"k":"table","l":"Residuals","u":""}],
    calc: ({ x, y }) => { const p = polyfit(x,y,1); const s = sum(y.map((v,i)=>(v-polyval(p,x[i]))**2)); const _table = table(["x","y","Line","Residual"],x.map((v,i)=>[v,y[i],round(polyval(p,v),6),round(y[i]-polyval(p,v),6)])); return [s, _table]; },
  },
  "residual-standard-error-calculator": {
    in: [{"k":"x","l":"x values","t":"list","d":"1,2,3,4,5"},{"k":"y","l":"y values","t":"list","d":"2,4,5,4,5"}],
    out: [{"k":"e","l":"Residual standard error","u":""}],
    calc: ({ x, y }) => { const e = (() => {const p=polyfit(x,y,1);return sqrt(sum(y.map((v,i)=>(v-polyval(p,x[i]))**2))/(x.length-2));})(); return [e]; },
  },
  "mean-squared-error-calculator": {
    in: [{"k":"a","l":"Real values","t":"list","d":"3,5,2.5,7"},{"k":"b","l":"Guesses","t":"list","d":"2.5,5,4,8"}],
    out: [{"k":"m","l":"Mean squared error","u":""},{"k":"r","l":"Root of it (RMSE)","u":""},{"k":"d","l":"Mean absolute error","u":""}],
    calc: ({ a, b }) => { const E = (pairs(a,b),a.map((x,i)=>x-b[i])); const m = mean(E.map(x=>x*x)); const r = sqrt(mean(E.map(x=>x*x))); const d = mean(E.map(x=>abs(x))); return [m, r, d]; },
  },
  "absolute-uncertainty-calculator": {
    solve: ["v","r"],
    in: [{"k":"v","l":"Measured value","t":"num","u":"","d":"25"},{"k":"r","l":"Relative uncertainty","t":"num","u":"%","d":"2"}],
    out: [{"k":"u","l":"Absolute uncertainty","u":""},{"k":"i","l":"Range","u":""}],
    calc: ({ v, r }) => { const u = v*r/100; const i = `${num(v-v*r/100)} to ${num(v+v*r/100)}`; return [u, i]; },
  },
  "relative-error-calculator": {
    solve: ["b"],
    in: [{"k":"a","l":"Measured","t":"num","u":"","d":"9.7"},{"k":"b","l":"Real value","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"Relative error","u":"%"},{"k":"d","l":"Absolute error","u":""}],
    calc: ({ a, b }) => { const r = abs(a-b)/abs(b)*100; const d = abs(a-b); return [r, d]; },
  },
  "error-propagation-calculator": {
    solve: ["x","y"],
    in: [{"k":"k","l":"Sum","t":"pick","o":[["X + Y","X + Y"],["X − Y","X − Y"],["X × Y","X × Y"],["X ÷ Y","X ÷ Y"]]},{"k":"x","l":"X","t":"num","u":"","d":"10"},{"k":"a","l":"Error of X","t":"num","u":"","d":"0.2"},{"k":"y","l":"Y","t":"num","u":"","d":"5"},{"k":"b","l":"Error of Y","t":"num","u":"","d":"0.1"}],
    out: [{"k":"v","l":"Result","u":""},{"k":"e","l":"Error of the result","u":""}],
    calc: ({ k, x, a, y, b }) => { const v = k.includes("+") ? x+y : k.includes("−") ? x-y : k.includes("×") ? x*y : x/y; const e = k.includes("+")||k.includes("−") ? hypot(a,b) : k.includes("×") ? abs(x*y)*hypot(a/x,b/y) : abs(x/y)*hypot(a/x,b/y); return [v, e]; },
  },
  "false-positives-calculator": {
    solve: ["p","s","q"],
    in: [{"k":"p","l":"People who have it","t":"num","u":"%","d":"1"},{"k":"s","l":"Test finds it","t":"num","u":"%","d":"95"},{"k":"q","l":"Test clears others","t":"num","u":"%","d":"90"}],
    out: [{"k":"r","l":"A positive result is right","u":"%"},{"k":"w","l":"False alarms for each 1,000 people","u":""}],
    calc: ({ p, s, q }) => { const t = p/100*s/100; const f = (1-p/100)*(1-q/100); const r = t/(t+f)*100; const w = f*1000; return [r, w]; },
  },
  "combinations-with-repetition-calculator": {
    in: [{"k":"n","l":"Things","t":"num","u":"","d":"5"},{"k":"k","l":"Picked","t":"num","u":"","d":"3"}],
    out: [{"k":"C","l":"Combinations","u":""}],
    calc: ({ n, k }) => { const C = comb(int(n)+int(k)-1,k); return [C]; },
  },
  "permutations-with-repetition-calculator": {
    in: [{"k":"n","l":"Things","t":"num","u":"","d":"10"},{"k":"k","l":"Picked","t":"num","u":"","d":"4"}],
    out: [{"k":"P","l":"Permutations","u":""}],
    calc: ({ n, k }) => { const P = int(n)**int(k); return [P]; },
  },
  "or-probability-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Chance of the first","t":"num","u":"%","d":"30"},{"k":"b","l":"Chance of the second","t":"num","u":"%","d":"40"},{"k":"k","l":"Events","t":"pick","o":[["Independent","Independent"],["Can not both happen","Can not both happen"]]}],
    out: [{"k":"P","l":"Chance of one or both","u":"%"}],
    calc: ({ a, b, k }) => { const P = k==="Independent" ? a+b-a*b/100 : a+b; return [P]; },
  },
  "probability-as-a-fraction-calculator": {
    in: [{"k":"a","l":"Good outcomes","t":"num","u":"","d":"3"},{"k":"b","l":"All outcomes","t":"num","u":"","d":"8"}],
    out: [{"k":"f","l":"Fraction","u":""},{"k":"p","l":"Percent","u":"%"},{"k":"o","l":"Odds for","u":""}],
    calc: ({ a, b }) => { const f = frac(a/b); const p = a/b*100; const o = `${a/gcd(int(a),int(b)-a)} to ${(b-a)/gcd(a,b-a)}`; return [f, p, o]; },
  },
  "decimal-odds-calculator": {
    solve: ["d"],
    in: [{"k":"d","l":"Decimal odds","t":"num","u":"","d":"2.5"}],
    out: [{"k":"p","l":"Chance they imply","u":"%"},{"k":"f","l":"Fractional odds","u":""},{"k":"m","l":"Moneyline","u":""}],
    calc: ({ d }) => { const p = 100/d; const f = frac(d-1); const m = d>=2 ? "+"+num((d-1)*100) : num(-100/(d-1)); return [p, f, m]; },
  },
  "fractional-odds-calculator": {
    in: [{"k":"f","l":"Fractional odds","t":"text","d":"3/2"}],
    out: [{"k":"d","l":"Decimal odds","u":""},{"k":"p","l":"Chance they imply","u":"%"},{"k":"m","l":"Moneyline","u":""}],
    calc: ({ f }) => { const d = unfrac(f)+1; const p = 100/(unfrac(f)+1); const m = unfrac(f)>=1 ? "+"+num(unfrac(f)*100) : num(-100/unfrac(f)); return [d, p, m]; },
  },
  "moneyline-odds-calculator": {
    in: [{"k":"m","l":"Moneyline","t":"num","u":"","d":"-150"}],
    out: [{"k":"d","l":"Decimal odds","u":""},{"k":"p","l":"Chance they imply","u":"%"},{"k":"f","l":"Fractional odds","u":""}],
    calc: ({ m }) => { const d = m>0 ? m/100+1 : 100/abs(m)+1; const p = 100/(m>0 ? m/100+1 : 100/abs(m)+1); const f = frac(m>0 ? m/100 : 100/abs(m)); return [d, p, f]; },
  },
  "venn-diagram-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"In the first","t":"num","u":"","d":"30"},{"k":"b","l":"In the second","t":"num","u":"","d":"25"},{"k":"c","l":"In both","t":"num","u":"","d":"10"},{"k":"n","l":"Everyone","opt":1,"t":"num","u":"","d":"60"}],
    out: [{"k":"u","l":"In one or both","u":""},{"k":"x","l":"Only the first","u":""},{"k":"y","l":"Only the second","u":""},{"k":"z","l":"In neither","u":""}],
    calc: ({ a, b, c, n }) => { const u = a+b-c; const x = a-c; const y = b-c; const z = n-(a+b-c); return [u, x, y, z]; },
  },
  "random-decimal-generator": {
    in: [{"k":"a","l":"From","t":"num","u":"","d":"0"},{"k":"b","l":"To","t":"num","u":"","d":"1"},{"k":"n","l":"How many","t":"num","u":"","d":"5"},{"k":"d","l":"Decimal places","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"r","l":"Numbers","u":""}],
    calc: ({ a, b, n, d }) => { const r = [...Array(clamp(int(n),1,1000)).keys()].map(()=>(a+random()*(b-a)).toFixed(clamp(int(d),0,12))).join(", "); return [r]; },
  },
};
like(ALL, "uncertainty-calculator", "absolute-uncertainty-calculator", {"set":{"v":"9.81","r":"1.5"},"order":[1,0]});
like(ALL, "least-to-greatest-calculator", "order-numbers-calculator", {"set":{"a":"14,3,27,9,-2"}});
like(ALL, "least-to-greatest-decimals-calculator", "order-numbers-calculator", {"set":{"a":"0.7,0.07,0.77,0.707"}});
like(ALL, "order-from-least-to-greatest-calculator", "order-numbers-calculator", {"set":{"a":"5.5,2,11,-4,8"}});
like(ALL, "ordering-decimals-calculator", "order-numbers-calculator", {"set":{"a":"3.14,3.4,3.041,3.104"}});
like(ALL, "ordering-numbers-calculator", "order-numbers-calculator", {"set":{"a":"101,11,110,1001,10"}});
like(ALL, "dispersion-calculator", "coefficient-of-variation-calculator", {"set":{"a":"12,15,9,20,14"},"order":[1,0,2]});
like(ALL, "relative-standard-deviation-calculator", "coefficient-of-variation-calculator", {"set":{"a":"10.1,9.8,10.3,10"}});
like(ALL, "pearson-correlation-calculator", "correlation-calculator", {"set":{"x":"10,20,30,40,50","y":"12,25,31,38,52"}});
like(ALL, "quartile-calculator", "quartiles-calculator", {"set":{"a":"2,4,4,5,7,9,11,12"},"order":[1,0,2,3]});
like(ALL, "third-quartile-calculator", "quartiles-calculator", {"set":{"a":"6,7,15,36,39,40,41,42,43,47,49"},"order":[2,0,1,3]});
like(ALL, "hypothesis-testing-calculator", "z-test-calculator", {"set":{"x":"104","m":"100","s":"15","n":"50"},"order":[2,1,0]});
like(ALL, "outlier-calculator", "outliers-calculator", {"set":{"a":"10,12,11,13,12,35"}});
like(ALL, "upper-fence-calculator", "outliers-calculator", {"set":{"a":"5,7,8,9,10,12,30"},"order":[2,1,0]});
like(ALL, "upper-lower-fence-calculator", "outliers-calculator", {"set":{"a":"1,14,15,16,17,18,34"},"order":[1,2,0]});
like(ALL, "sampling-error-calculator", "margin-of-error-calculator", {"set":{"n":"400","p":"60"},"solve":["p","n","c"]});
like(ALL, "min-max-calculator", "range-calculator", {"set":{"a":"23,8,42,15,4,16"},"order":[1,2,0]});
like(ALL, "pie-chart-angle-calculator", "pie-chart-percentage-calculator", {"set":{"a":"12,18,30"},"order":[1,0]});
like(ALL, "standard-deviation-sample-mean-calculator", "standard-error-calculator", {"set":{"s":"12","n":"36"},"solve":["s","n"]});
like(ALL, "wilcoxon-rank-sum-test-calculator", "mann-whitney-u-test-calculator", {"set":{"a":"8,9,12,14,17","b":"5,6,7,10,11"},"order":[1,2,3,0]});
export default ALL;
