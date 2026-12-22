// Made from calculators/finance-loans.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, day, num, pairs, pmt, sum } from "../lib.js";
const { abs, ceil, log, max, min } = Math;
const ALL = {
  "28-36-rule-calculator": {
    solve: ["i"],
    in: [{"k":"i","l":"Income a month before tax","t":"num","u":"$","d":"6000"},{"k":"d","l":"Other debt payments a month","opt":1,"t":"num","u":"$","d":"500"}],
    out: [{"k":"m","l":"Most for housing a month","u":"$"},{"k":"a","l":"By the 28% rule","u":"$"},{"k":"b","l":"By the 36% rule","u":"$"}],
    calc: ({ i, d }) => { const m = min(i*0.28,i*0.36-d); const a = i*0.28; const b = i*0.36-d; return [m, a, b]; },
  },
  "arm-mortgage-calculator": {
    solve: ["P","r"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"First rate","t":"num","u":"%","d":"6"},{"k":"f","l":"Years at the first rate","t":"num","u":"","d":"10"},{"k":"q","l":"Rate after that","t":"num","u":"%","d":"8"},{"k":"n","l":"Loan years","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"p","l":"First payment a month","u":"$"},{"k":"s","l":"Later payment a month","u":"$"},{"k":"l","l":"Left to pay when it changes","u":"$"}],
    calc: ({ P, r, f, q, n }) => { const a = pmt(P,r/1200,n*12); const B = P*(1+r/1200)**(f*12)-a*((1+r/1200)**(f*12)-1)/(r/1200); const p = a; const s = pmt(B,q/1200,(n-f)*12); const l = B; return [p, s, l]; },
  },
  "balloon-payment-calculator": {
    solve: ["P","r","n","b"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"200000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"n","l":"Payment worked out over years","t":"num","u":"","d":"30"},{"k":"b","l":"Balloon due after years","t":"num","u":"","d":"7"}],
    out: [{"k":"B","l":"Balloon payment","u":"$"},{"k":"p","l":"Payment a month","u":"$"}],
    calc: ({ P, r, n, b }) => { const a = pmt(P,r/1200,n*12); const B = P*(1+r/1200)**(b*12)-a*((1+r/1200)**(b*12)-1)/(r/1200); const p = a; return [B, p]; },
  },
  "biweekly-mortgage-calculator": {
    solve: ["P","r","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"n","l":"Years","t":"num","u":"","d":"30"}],
    out: [{"k":"b","l":"Pay every two weeks","u":"$"},{"k":"s","l":"Interest saved","u":"$"},{"k":"y","l":"Paid off in years","u":""}],
    calc: ({ P, r, n }) => { const a = pmt(P,r/1200,n*12); const k = -log(1-P*(r/2600)/(a/2))/log(1+r/2600); const b = a/2; const s = a*n*12-a/2*k; const y = k/26; return [b, s, y]; },
  },
  "interest-only-mortgage-calculator": {
    solve: ["P","r"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"f","l":"Years of interest only","t":"num","u":"","d":"5"},{"k":"n","l":"Loan years","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"p","l":"Interest a month","u":"$"},{"k":"s","l":"Payment after that","u":"$"}],
    calc: ({ P, r, f, n }) => { const p = P*r/1200; const s = pmt(P,r/1200,(n-f)*12); return [p, s]; },
  },
  "mortgage-interest-calculator": {
    solve: ["P","r","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"n","l":"Years","t":"num","u":"","d":"30"}],
    out: [{"k":"i","l":"Interest in total","u":"$"},{"k":"f","l":"Interest in the first month","u":"$"},{"k":"p","l":"Payment a month","u":"$"}],
    calc: ({ P, r, n }) => { const i = pmt(P,r/1200,n*12)*n*12-P; const f = P*r/1200; const p = pmt(P,r/1200,n*12); return [i, f, p]; },
  },
  "mortgage-comparison-calculator": {
    solve: ["P","r","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"First rate","t":"num","u":"%","d":"6"},{"k":"n","l":"First years","t":"num","u":"","d":"30"},{"k":"q","l":"Second rate","t":"num","u":"%","d":"5.5"},{"k":"m","l":"Second years","t":"num","u":"","d":"15"}],
    out: [{"k":"a","l":"First payment a month","u":"$"},{"k":"b","l":"Second payment a month","u":"$"},{"k":"d","l":"Second costs less in total by","u":"$"}],
    calc: ({ P, r, n, q, m }) => { const a = pmt(P,r/1200,n*12); const b = pmt(P,q/1200,m*12); const d = pmt(P,r/1200,n*12)*n*12-pmt(P,q/1200,m*12)*m*12; return [a, b, d]; },
  },
  "mortgage-points-calculator": {
    solve: ["r","q","k","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rate without points","t":"num","u":"%","d":"6.5"},{"k":"q","l":"Rate with points","t":"num","u":"%","d":"6"},{"k":"k","l":"Points","t":"num","u":"%","d":"2"},{"k":"n","l":"Years","t":"num","u":"","d":"30"}],
    out: [{"k":"m","l":"Months to break even","u":""},{"k":"s1","l":"Saved a month","u":"$"},{"k":"c","l":"Cost of the points","u":"$"}],
    calc: ({ P, r, q, k, n }) => { const s = pmt(P,r/1200,n*12)-pmt(P,q/1200,n*12); const m = P*k/100/s; const s1 = s; const c = P*k/100; return [m, s1, c]; },
  },
  "mortgage-penalty-calculator": {
    solve: ["B","r","q","m"],
    in: [{"k":"B","l":"Left to pay","t":"num","u":"$","d":"250000"},{"k":"r","l":"Your rate","t":"num","u":"%","d":"5"},{"k":"q","l":"Rate offered now","t":"num","u":"%","d":"3.5"},{"k":"m","l":"Months left in the term","t":"num","u":"","d":"24"}],
    out: [{"k":"p","l":"Penalty","u":"$"},{"k":"a","l":"Three months of interest","u":"$"},{"k":"b","l":"Rate difference","u":"$"}],
    note: "Lenders have their own rules. Many charge the higher of the two.",
    calc: ({ B, r, q, m }) => { const p = max(B*r/100/4,B*max(0,r-q)/100*m/12); const a = B*r/100/4; const b = B*max(0,r-q)/100*m/12; return [p, a, b]; },
  },
  "pmi-calculator": {
    solve: ["H","d","k"],
    in: [{"k":"H","l":"Home price","t":"num","u":"$","d":"300000"},{"k":"d","l":"Down payment","t":"num","u":"$","d":"30000"},{"k":"k","l":"Insurance rate a year","t":"num","u":"%","d":"0.6"},{"k":"r","l":"Loan rate","t":"num","u":"%","d":"6"},{"k":"n","l":"Years","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"m","l":"Insurance a month","u":"$"},{"k":"t","l":"Months until 80% is left","u":""},{"k":"v","l":"Loan to value","u":"%"}],
    calc: ({ H, d, k, r, n }) => { const P = H-d; const a = pmt(P,r/1200,n*12); const m = P/H>0.8 ? P*k/1200 : 0; const t = P/H>0.8 ? ceil(log((a-0.8*H*r/1200)/(a-P*r/1200))/log(1+r/1200)) : 0; const v = P/H*100; return [m, t, v]; },
  },
  "ltv-calculator": {
    solve: ["L","V"],
    in: [{"k":"L","l":"Loan","t":"num","u":"$","d":"240000"},{"k":"V","l":"Home value","t":"num","u":"$","d":"300000"}],
    out: [{"k":"r","l":"Loan to value","u":"%"},{"k":"e","l":"Your share","u":"$"}],
    calc: ({ L, V }) => { const r = L/V*100; const e = V-L; return [r, e]; },
  },
  "cltv-calculator": {
    solve: ["a","b","V"],
    in: [{"k":"a","l":"First loan","t":"num","u":"$","d":"200000"},{"k":"b","l":"Second loan","t":"num","u":"$","d":"40000"},{"k":"c","l":"Credit line used","opt":1,"t":"num","u":"$","d":"0"},{"k":"V","l":"Home value","t":"num","u":"$","d":"300000"}],
    out: [{"k":"r","l":"Combined loan to value","u":"%"}],
    calc: ({ a, b, c, V }) => { const r = (a+b+c)/V*100; return [r]; },
  },
  "cash-out-refinance-calculator": {
    solve: ["V","B","k"],
    in: [{"k":"V","l":"Home value","t":"num","u":"$","d":"400000"},{"k":"B","l":"Left to pay","t":"num","u":"$","d":"200000"},{"k":"k","l":"Most you may borrow","t":"num","u":"%","d":"80"},{"k":"f","l":"Costs","opt":1,"t":"num","u":"%","d":"3"},{"k":"r","l":"New rate","t":"num","u":"%","d":"6"},{"k":"n","l":"Years","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"c","l":"Cash you get","u":"$"},{"k":"p","l":"New payment a month","u":"$"}],
    calc: ({ V, B, k, f, r, n }) => { const L = V*k/100; const c = L-B-L*f/100; const p = pmt(L,r/1200,n*12); return [c, p]; },
  },
  "refinance-break-even-calculator": {
    solve: ["o","p","c"],
    in: [{"k":"o","l":"Payment now","t":"num","u":"$","d":"1900"},{"k":"p","l":"New payment","t":"num","u":"$","d":"1700"},{"k":"c","l":"Costs","t":"num","u":"$","d":"5000"}],
    out: [{"k":"m","l":"Months to break even","u":""},{"k":"y","l":"In years","u":""}],
    calc: ({ o, p, c }) => { const m = c/(o-p); const y = c/(o-p)/12; return [m, y]; },
  },
  "earnest-money-calculator": {
    solve: ["p","k"],
    in: [{"k":"p","l":"Home price","t":"num","u":"$","d":"300000"},{"k":"k","l":"Deposit","t":"num","u":"%","d":"2"}],
    out: [{"k":"d","l":"Deposit","u":"$"}],
    calc: ({ p, k }) => { const d = p*k/100; return [d]; },
  },
  "gift-of-equity-calculator": {
    solve: ["v","p"],
    in: [{"k":"v","l":"Home value","t":"num","u":"$","d":"300000"},{"k":"p","l":"Price you pay","t":"num","u":"$","d":"240000"}],
    out: [{"k":"g","l":"Gift of equity","u":"$"},{"k":"s","l":"As a down payment","u":"%"}],
    calc: ({ v, p }) => { const g = v-p; const s = (v-p)/v*100; return [g, s]; },
  },
  "what-to-offer-on-a-house-calculator": {
    solve: ["s","a"],
    in: [{"k":"p","l":"Asking price","t":"num","u":"$","d":"300000"},{"k":"s","l":"Price of similar homes for each m² or sq ft","t":"num","u":"$","d":"190"},{"k":"a","l":"Size of this home","t":"num","u":"","d":"1500"},{"k":"r","l":"Repairs needed","opt":1,"t":"num","u":"$","d":"10000"},{"k":"k","l":"Room to talk","opt":1,"t":"num","u":"%","d":"3"}],
    out: [{"k":"o","l":"Offer to start with","u":"$"},{"k":"f","l":"Fair price","u":"$"},{"k":"d","l":"Below the asking price","u":"%"}],
    calc: ({ p, s, a, r, k }) => { const o = (s*a-r)*(1-k/100); const f = s*a-r; const d = (1-(s*a-r)*(1-k/100)/p)*100; return [o, f, d]; },
  },
  "home-value-calculator": {
    solve: ["p","g","n"],
    in: [{"k":"p","l":"Price now","t":"num","u":"$","d":"300000"},{"k":"g","l":"Price rise a year","t":"num","u":"%","d":"4"},{"k":"n","l":"Years","t":"num","u":"","d":"10"}],
    out: [{"k":"v","l":"Value later","u":"$"},{"k":"u","l":"Gain","u":"$"}],
    calc: ({ p, g, n }) => { const v = p*(1+g/100)**n; const u = p*(1+g/100)**n-p; return [v, u]; },
  },
  "price-per-square-foot-calculator": {
    solve: ["p","a"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"300000"},{"k":"a","l":"Size","t":"num","u":"ft²","d":"1500"}],
    out: [{"k":"r","l":"Price for a square foot","u":"$"},{"k":"m","l":"Price for a square metre","u":"$"}],
    calc: ({ p, a }) => { const r = p/a; const m = p/a*10.7639104; return [r, m]; },
  },
  "price-per-square-metre-calculator": {
    solve: ["p","a"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"300000"},{"k":"a","l":"Size","t":"num","u":"m²","d":"120"}],
    out: [{"k":"r","l":"Price for a square metre","u":"$"},{"k":"f","l":"Price for a square foot","u":"$"}],
    calc: ({ p, a }) => { const r = p/a; const f = p/a/10.7639104; return [r, f]; },
  },
  "real-estate-commission-calculator": {
    solve: ["p","k"],
    in: [{"k":"p","l":"Sale price","t":"num","u":"$","d":"300000"},{"k":"k","l":"Commission","t":"num","u":"%","d":"5"},{"k":"s","l":"Share of the seller's agent","opt":1,"t":"num","u":"%","d":"50"}],
    out: [{"k":"c","l":"Commission","u":"$"},{"k":"a","l":"Seller's agent","u":"$"},{"k":"n","l":"Left for the seller","u":"$"}],
    calc: ({ p, k, s }) => { const c = p*k/100; const a = p*k*s/10000; const n = p-p*k/100; return [c, a, n]; },
  },
  "real-estate-commission-with-vat-calculator": {
    solve: ["p","k","v"],
    in: [{"k":"p","l":"Sale price","t":"num","u":"$","d":"300000"},{"k":"k","l":"Commission","t":"num","u":"%","d":"3"},{"k":"v","l":"VAT","t":"num","u":"%","d":"20"}],
    out: [{"k":"t","l":"Fee with VAT","u":"$"},{"k":"x","l":"VAT","u":"$"}],
    calc: ({ p, k, v }) => { const t = p*k/100*(1+v/100); const x = p*k/100*v/100; return [t, x]; },
  },
  "true-cost-of-commission-calculator": {
    solve: ["p","b","k"],
    in: [{"k":"p","l":"Sale price","t":"num","u":"$","d":"300000"},{"k":"b","l":"Left on the loan","t":"num","u":"$","d":"220000"},{"k":"k","l":"Commission","t":"num","u":"%","d":"6"}],
    out: [{"k":"s","l":"Share of your money taken","u":"%"},{"k":"c","l":"Commission","u":"$"},{"k":"l","l":"You keep","u":"$"}],
    calc: ({ p, b, k }) => { const s = p*k/100/(p-b)*100; const c = p*k/100; const l = p-b-p*k/100; return [s, c, l]; },
  },
  "rental-commission-calculator": {
    solve: ["r","m","k"],
    in: [{"k":"r","l":"Rent a month","t":"num","u":"$","d":"1500"},{"k":"m","l":"Months in the contract","t":"num","u":"","d":"12"},{"k":"k","l":"Commission","t":"num","u":"%","d":"8"}],
    out: [{"k":"c","l":"Commission","u":"$"}],
    calc: ({ r, m, k }) => { const c = r*m*k/100; return [c]; },
  },
  "rent-increase-calculator": {
    solve: ["r","i"],
    in: [{"k":"r","l":"Rent now","t":"num","u":"$","d":"1200"},{"k":"i","l":"Rise","t":"num","u":"%","d":"5"}],
    out: [{"k":"n","l":"New rent","u":"$"},{"k":"y","l":"More a year","u":"$"}],
    calc: ({ r, i }) => { const n = r*(1+i/100); const y = r*i/100*12; return [n, y]; },
  },
  "rent-split-calculator": {
    in: [{"k":"r","l":"Rent a month","t":"num","u":"$","d":"1800"},{"k":"a","l":"Room sizes","t":"list","d":"12,15,18"},{"k":"c","l":"Shared space","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"s","l":"Each pays","u":"$"}],
    calc: ({ r, a, c }) => { const s = a.map(x=>num(r*(x+c/a.length)/(sum(a)+c),7)).join(", "); return [s]; },
  },
  "prorated-rent-calculator": {
    solve: ["r","d","t"],
    in: [{"k":"r","l":"Rent a month","t":"num","u":"$","d":"1200"},{"k":"d","l":"Days you stay","t":"num","u":"","d":"10"},{"k":"t","l":"Days in the month","t":"num","u":"","d":"30"}],
    out: [{"k":"p","l":"Rent for these days","u":"$"}],
    calc: ({ r, d, t }) => { const p = r/t*d; return [p]; },
  },
  "3-times-the-rent-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Rent a month","t":"num","u":"$","d":"1500"},{"k":"k","l":"Times the rent","opt":1,"t":"num","u":"","d":"3"}],
    out: [{"k":"m","l":"Income needed a month","u":"$"},{"k":"y","l":"Income needed a year","u":"$"}],
    calc: ({ r, k }) => { const m = r*k; const y = r*k*12; return [m, y]; },
  },
  "net-effective-rent-calculator": {
    solve: ["r","m","f"],
    in: [{"k":"r","l":"Rent a month","t":"num","u":"$","d":"2000"},{"k":"m","l":"Months in the contract","t":"num","u":"","d":"12"},{"k":"f","l":"Months without rent","t":"num","u":"","d":"1"},{"k":"c","l":"Cash gift","opt":1,"t":"num","u":"$","d":"0"}],
    out: [{"k":"n","l":"Real rent a month","u":"$"}],
    calc: ({ r, m, f, c }) => { const n = (r*(m-f)-c)/m; return [n]; },
  },
  "gross-rent-multiplier-calculator": {
    solve: ["p","r"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rent a year","t":"num","u":"$","d":"30000"}],
    out: [{"k":"g","l":"Multiplier","u":""}],
    calc: ({ p, r }) => { const g = p/r; return [g]; },
  },
  "cap-rate-calculator": {
    solve: ["p","r","c"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"300000"},{"k":"r","l":"Rent a year","t":"num","u":"$","d":"30000"},{"k":"v","l":"Empty time","opt":1,"t":"num","u":"%","d":"5"},{"k":"c","l":"Costs a year","t":"num","u":"$","d":"8000"}],
    out: [{"k":"k","l":"Cap rate","u":"%"},{"k":"n","l":"Income after costs","u":"$"}],
    calc: ({ p, r, v, c }) => { const k = (r*(1-v/100)-c)/p*100; const n = r*(1-v/100)-c; return [k, n]; },
  },
  "cash-on-cash-return-calculator": {
    solve: ["f","i"],
    in: [{"k":"f","l":"Cash left a year","t":"num","u":"$","d":"6000"},{"k":"i","l":"Your money put in","t":"num","u":"$","d":"75000"}],
    out: [{"k":"r","l":"Return","u":"%"}],
    calc: ({ f, i }) => { const r = f/i*100; return [r]; },
  },
  "net-operating-income-calculator": {
    solve: ["r","c"],
    in: [{"k":"r","l":"Rent a year","t":"num","u":"$","d":"60000"},{"k":"o","l":"Other income","opt":1,"t":"num","u":"$","d":"2000"},{"k":"v","l":"Empty time","opt":1,"t":"num","u":"%","d":"5"},{"k":"c","l":"Costs a year","t":"num","u":"$","d":"20000"}],
    out: [{"k":"n","l":"Net operating income","u":"$"}],
    calc: ({ r, o, v, c }) => { const n = r*(1-v/100)+o-c; return [n]; },
  },
  "occupancy-rate-calculator": {
    solve: ["u","t"],
    in: [{"k":"u","l":"Rooms in use","t":"num","u":"","d":"85"},{"k":"t","l":"All rooms","t":"num","u":"","d":"100"}],
    out: [{"k":"r","l":"Occupancy","u":"%"}],
    calc: ({ u, t }) => { const r = u/t*100; return [r]; },
  },
  "parking-ratio-calculator": {
    solve: ["s","a"],
    in: [{"k":"s","l":"Parking spaces","t":"num","u":"","d":"200"},{"k":"a","l":"Building size","t":"num","u":"ft²","d":"50000"}],
    out: [{"k":"r","l":"Spaces for each 1,000 sq ft","u":""}],
    calc: ({ s, a }) => { const r = s/a*1000; return [r]; },
  },
  "commercial-lease-calculator": {
    solve: ["a","r"],
    in: [{"k":"a","l":"Size","t":"num","u":"ft²","d":"2000"},{"k":"r","l":"Rent for a sq ft a year","t":"num","u":"$","d":"24"},{"k":"c","l":"Shared costs for a sq ft a year","opt":1,"t":"num","u":"$","d":"6"}],
    out: [{"k":"m","l":"Rent a month","u":"$"},{"k":"y","l":"Rent a year","u":"$"}],
    calc: ({ a, r, c }) => { const m = a*(r+c)/12; const y = a*(r+c); return [m, y]; },
  },
  "pag-ibig-housing-loan-calculator": {
    solve: ["P","r","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"₱","d":"2000000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6.25"},{"k":"n","l":"Years","t":"num","u":"","d":"30"}],
    out: [{"k":"m","l":"Payment a month","u":"₱"},{"k":"i","l":"Income needed a month, at 35%","u":"₱"},{"k":"t","l":"Interest in total","u":"₱"}],
    note: "The rate depends on how long it is fixed, so put in the one you are offered.",
    calc: ({ P, r, n }) => { const m = pmt(P,r/1200,n*12); const i = pmt(P,r/1200,n*12)/0.35; const t = pmt(P,r/1200,n*12)*n*12-P; return [m, i, t]; },
  },
  "emi-with-a-payment-break-calculator": {
    solve: ["P","r","n","m"],
    in: [{"k":"P","l":"Left to pay","t":"num","u":"$","d":"100000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"9"},{"k":"n","l":"Months left","t":"num","u":"","d":"60"},{"k":"m","l":"Months without payment","t":"num","u":"","d":"3"}],
    out: [{"k":"e","l":"New payment a month","u":"$"},{"k":"o","l":"Payment before","u":"$"},{"k":"x","l":"Extra interest","u":"$"}],
    calc: ({ P, r, n, m }) => { const Q = P*(1+r/1200)**m; const e = pmt(Q,r/1200,n); const o = pmt(P,r/1200,n); const x = (pmt(Q,r/1200,n)-pmt(P,r/1200,n))*n; return [e, o, x]; },
  },
  "bike-emi-calculator": {
    solve: ["p","r","n"],
    in: [{"k":"p","l":"Bike price","t":"num","u":"$","d":"2000"},{"k":"d","l":"Down payment","opt":1,"t":"num","u":"$","d":"400"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"10"},{"k":"n","l":"Months","t":"num","u":"","d":"24"}],
    out: [{"k":"e","l":"Payment a month","u":"$"},{"k":"i","l":"Interest in total","u":"$"}],
    calc: ({ p, d, r, n }) => { const e = pmt(p-d,r/1200,n); const i = pmt(p-d,r/1200,n)*n-(p-d); return [e, i]; },
  },
  "car-affordability-calculator": {
    solve: ["m","r","n"],
    in: [{"k":"m","l":"Payment you can make a month","t":"num","u":"$","d":"400"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"7"},{"k":"n","l":"Months","t":"num","u":"","d":"60"},{"k":"d","l":"Down payment","opt":1,"t":"num","u":"$","d":"3000"},{"k":"t","l":"Sales tax","opt":1,"t":"num","u":"%","d":"6"}],
    out: [{"k":"p","l":"Car price","u":"$"},{"k":"l","l":"Loan","u":"$"}],
    calc: ({ m, r, n, d, t }) => { const p = (m*(1-(1+r/1200)**-n)/(r/1200)+d)/(1+t/100); const l = m*(1-(1+r/1200)**-n)/(r/1200); return [p, l]; },
  },
  "car-refinance-calculator": {
    solve: ["B","a","k","r","n"],
    in: [{"k":"B","l":"Left to pay","t":"num","u":"$","d":"15000"},{"k":"a","l":"Payment now","t":"num","u":"$","d":"400"},{"k":"k","l":"Months left","t":"num","u":"","d":"42"},{"k":"r","l":"New rate","t":"num","u":"%","d":"5"},{"k":"n","l":"New months","t":"num","u":"","d":"42"},{"k":"f","l":"Costs","opt":1,"t":"num","u":"$","d":"100"}],
    out: [{"k":"s","l":"Saved in total","u":"$"},{"k":"p","l":"New payment","u":"$"}],
    calc: ({ B, a, k, r, n, f }) => { const s = a*k-pmt(B,r/1200,n)*n-f; const p = pmt(B,r/1200,n); return [s, p]; },
  },
  "car-depreciation-calculator": {
    solve: ["p","f","g","n"],
    in: [{"k":"p","l":"Price new","t":"num","u":"$","d":"30000"},{"k":"f","l":"First year loss","t":"num","u":"%","d":"20"},{"k":"g","l":"Loss each year after","t":"num","u":"%","d":"15"},{"k":"n","l":"Years","t":"num","u":"","d":"5"}],
    out: [{"k":"v","l":"Value","u":"$"},{"k":"l","l":"Lost","u":"$"}],
    calc: ({ p, f, g, n }) => { const v = n<1 ? p*(1-f/100*n) : p*(1-f/100)*(1-g/100)**(n-1); const l = p-(n<1 ? p*(1-f/100*n) : p*(1-f/100)*(1-g/100)**(n-1)); return [v, l]; },
  },
  "lease-mileage-calculator": {
    solve: ["a","n","d","m","c"],
    in: [{"k":"a","l":"Allowed a year","t":"num","u":"","d":"12000"},{"k":"n","l":"Lease months","t":"num","u":"","d":"36"},{"k":"d","l":"Driven so far","t":"num","u":"","d":"20000"},{"k":"m","l":"Months so far","t":"num","u":"","d":"18"},{"k":"c","l":"Price for each extra mile or km","t":"num","u":"$","d":"0.25"}],
    out: [{"k":"x","l":"Extra cost at the end","u":"$"},{"k":"e","l":"Distance at the end","u":""},{"k":"l","l":"You can still drive a month","u":""}],
    calc: ({ a, n, d, m, c }) => { const x = max(0,d/m*n-a*n/12)*c; const e = d/m*n; const l = max(0,(a*n/12-d)/(n-m)); return [x, e, l]; },
  },
  "money-factor-calculator": {
    solve: ["f"],
    in: [{"k":"f","l":"Money factor","t":"num","u":"","d":"0.0025"}],
    out: [{"k":"r","l":"Rate a year","u":"%"}],
    calc: ({ f }) => { const r = f*2400; return [r]; },
  },
  "rv-loan-calculator": {
    solve: ["p","r","n"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"60000"},{"k":"d","l":"Down payment","opt":1,"t":"num","u":"$","d":"12000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"8"},{"k":"n","l":"Years","t":"num","u":"","d":"15"}],
    out: [{"k":"m","l":"Payment a month","u":"$"},{"k":"i","l":"Interest in total","u":"$"}],
    calc: ({ p, d, r, n }) => { const m = pmt(p-d,r/1200,n*12); const i = pmt(p-d,r/1200,n*12)*n*12-(p-d); return [m, i]; },
  },
  "land-loan-calculator": {
    solve: ["p","d","r","n"],
    in: [{"k":"p","l":"Land price","t":"num","u":"$","d":"80000"},{"k":"d","l":"Down payment","t":"num","u":"%","d":"25"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"8"},{"k":"n","l":"Years","t":"num","u":"","d":"15"}],
    out: [{"k":"m","l":"Payment a month","u":"$"},{"k":"i","l":"Interest in total","u":"$"}],
    calc: ({ p, d, r, n }) => { const m = pmt(p*(1-d/100),r/1200,n*12); const i = pmt(p*(1-d/100),r/1200,n*12)*n*12-p*(1-d/100); return [m, i]; },
  },
  "home-improvement-loan-calculator": {
    solve: ["c","r","n"],
    in: [{"k":"c","l":"Cost of the work","t":"num","u":"$","d":"20000"},{"k":"o","l":"Paid by you","opt":1,"t":"num","u":"$","d":"5000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"9"},{"k":"n","l":"Months","t":"num","u":"","d":"60"},{"k":"v","l":"Value added","opt":1,"t":"num","u":"%","d":"60"}],
    out: [{"k":"m","l":"Payment a month","u":"$"},{"k":"t","l":"Real cost of the work","u":"$"},{"k":"g","l":"Value added","u":"$"}],
    calc: ({ c, o, r, n, v }) => { const m = pmt(c-o,r/1200,n); const t = pmt(c-o,r/1200,n)*n+o; const g = c*v/100; return [m, t, g]; },
  },
  "loan-balance-calculator": {
    solve: ["P","r","n","k"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"200000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"n","l":"Months in total","t":"num","u":"","d":"360"},{"k":"k","l":"Payments made","t":"num","u":"","d":"60"}],
    out: [{"k":"B","l":"Left to pay","u":"$"},{"k":"i","l":"Interest paid so far","u":"$"}],
    calc: ({ P, r, n, k }) => { const a = pmt(P,r/1200,n); const B = P*(1+r/1200)**k-a*((1+r/1200)**k-1)/(r/1200); const i = a*k-(P-(P*(1+r/1200)**k-a*((1+r/1200)**k-1)/(r/1200))); return [B, i]; },
  },
  "loan-comparison-calculator": {
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"20000"},{"k":"r","l":"First rate","t":"num","u":"%","d":"7"},{"k":"n","l":"First months","t":"num","u":"","d":"60"},{"k":"f","l":"First fee","opt":1,"t":"num","u":"$","d":"0"},{"k":"q","l":"Second rate","t":"num","u":"%","d":"6"},{"k":"m","l":"Second months","t":"num","u":"","d":"48"},{"k":"g","l":"Second fee","opt":1,"t":"num","u":"$","d":"300"}],
    out: [{"k":"w","l":"Cheaper loan","u":""},{"k":"d","l":"Difference in total","u":"$"},{"k":"a1","l":"First payment a month","u":"$"},{"k":"b1","l":"Second payment a month","u":"$"}],
    calc: ({ P, r, n, f, q, m, g }) => { const a = pmt(P,r/1200,n); const b = pmt(P,q/1200,m); const w = a*n+f<b*m+g ? "First" : "Second"; const d = abs(a*n+f-b*m-g); const a1 = a; const b1 = b; return [w, d, a1, b1]; },
  },
  "loan-interest-calculator": {
    solve: ["P","r","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"10000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"8"},{"k":"n","l":"Months","t":"num","u":"","d":"36"}],
    out: [{"k":"i","l":"Interest in total","u":"$"},{"k":"f","l":"Interest in the first month","u":"$"}],
    calc: ({ P, r, n }) => { const i = pmt(P,r/1200,n)*n-P; const f = P*r/1200; return [i, f]; },
  },
  "early-loan-payoff-calculator": {
    solve: ["P","r","m","e"],
    in: [{"k":"P","l":"Left to pay","t":"num","u":"$","d":"20000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"7"},{"k":"m","l":"Payment a month","t":"num","u":"$","d":"400"},{"k":"e","l":"Extra a month","t":"num","u":"$","d":"100"}],
    out: [{"k":"s","l":"Interest saved","u":"$"},{"k":"k","l":"Months sooner","u":""},{"k":"t","l":"Months with extra","u":""}],
    calc: ({ P, r, m, e }) => { const N = x=>-log(1-P*r/1200/x)/log(1+r/1200); const s = m*N(m)-(m+e)*N(m+e); const k = N(m)-N(m+e); const t = N(m+e); return [s, k, t]; },
  },
  "deferred-payment-loan-calculator": {
    solve: ["P","r","d","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"10000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"d","l":"Months before you pay","t":"num","u":"","d":"12"},{"k":"n","l":"Months of payments","t":"num","u":"","d":"48"}],
    out: [{"k":"m","l":"Payment a month","u":"$"},{"k":"b","l":"Owed when payments start","u":"$"}],
    calc: ({ P, r, d, n }) => { const m = pmt(P*(1+r/1200)**d,r/1200,n); const b = P*(1+r/1200)**d; return [m, b]; },
  },
  "payday-loan-calculator": {
    solve: ["P","f","d"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"500"},{"k":"f","l":"Fee","t":"num","u":"$","d":"75"},{"k":"d","l":"Days","t":"num","u":"","d":"14"}],
    out: [{"k":"a","l":"Rate a year","u":"%"},{"k":"t","l":"To pay back","u":"$"}],
    calc: ({ P, f, d }) => { const a = f/P*365/d*100; const t = P+f; return [a, t]; },
  },
  "balance-transfer-calculator": {
    solve: ["B","f","m"],
    in: [{"k":"B","l":"Card debt","t":"num","u":"$","d":"5000"},{"k":"r","l":"Card rate","t":"num","u":"%","d":"22"},{"k":"f","l":"Transfer fee","t":"num","u":"%","d":"3"},{"k":"q","l":"Offer rate","t":"num","u":"%","d":"0"},{"k":"m","l":"Months of the offer","t":"num","u":"","d":"15"}],
    out: [{"k":"p","l":"Payment a month to clear it","u":"$"},{"k":"v","l":"Saved","u":"$"}],
    calc: ({ B, r, f, q, m }) => { const s = B*(1+f/100); const p = pmt(s,q/1200,m); const v = pmt(B,r/1200,m)*m-pmt(s,q/1200,m)*m; return [p, v]; },
  },
  "credit-card-interest-calculator": {
    solve: ["B","r"],
    in: [{"k":"B","l":"Card debt","t":"num","u":"$","d":"2000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"22"},{"k":"d","l":"Days in the month","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"i","l":"Interest","u":"$"},{"k":"y","l":"If never paid, a year","u":"$"}],
    calc: ({ B, r, d }) => { const i = B*r/36500*d; const y = B*((1+r/36500)**365-1); return [i, y]; },
  },
  "credit-card-minimum-payment-calculator": {
    solve: ["B","k"],
    in: [{"k":"B","l":"Card debt","t":"num","u":"$","d":"3000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"20"},{"k":"k","l":"Minimum","t":"num","u":"%","d":"3"},{"k":"f","l":"Never less than","opt":1,"t":"num","u":"$","d":"25"}],
    out: [{"k":"p","l":"First payment","u":"$"},{"k":"n","l":"Months to pay it off","u":""},{"k":"i","l":"Interest in total","u":"$"}],
    calc: ({ B, r, k, f }) => { const R = (() => {let b=B,n=0,t=0;while(b>0.005&&n<1200){const i=b*r/1200,p=Math.min(b+i,Math.max(f,b*k/100));if(p<=i)return [Infinity,Infinity,0];b+=i-p;t+=i;n++;}return [n,t,b];})(); const p = max(f,B*k/100); const n = isFinite(R[0]) ? R[0] : "Never, the minimum is too small"; const i = isFinite(R[1]) ? R[1] : "No end"; return [p, n, i]; },
  },
  "credit-utilization-calculator": {
    in: [{"k":"b","l":"Card debts","t":"list","d":"500,1200"},{"k":"l","l":"Card limits","t":"list","d":"3000,5000"}],
    out: [{"k":"u","l":"Credit used","u":"%"},{"k":"t","l":"Owe this much for 30%","u":"$"}],
    calc: ({ b, l }) => { const u = (pairs(b,l),sum(b)/sum(l)*100); const t = sum(l)*0.3; return [u, t]; },
  },
  "debt-snowball-or-avalanche-calculator": {
    in: [{"k":"b","l":"Debts","t":"list","d":"1000,4000,2500"},{"k":"r","l":"Rates a year","t":"list","d":"12,22,18"},{"k":"m","l":"Minimum payments","t":"list","d":"30,100,70"},{"k":"e","l":"Extra a month","t":"num","u":"$","d":"200"}],
    out: [{"k":"s","l":"Avalanche saves","u":"$"},{"k":"a","l":"Interest with the highest rate first (avalanche)","u":"$"},{"k":"c","l":"Interest with the smallest debt first (snowball)","u":"$"},{"k":"n","l":"Months, avalanche","u":""},{"k":"k","l":"Months, snowball","u":""}],
    calc: ({ b, r, m, e }) => { const run = (() => {const go=(by)=>{const B=[...b],o=b.map((_,i)=>i).sort(by);let n=0,t=0;while(B.some(x=>x>0.005)&&n<1200){let left=sum(m)+e;for(const i of o){const c=B[i]*r[i]/1200;t+=c;B[i]+=c;}for(const i of o){const p=Math.min(B[i],m[i]);B[i]-=p;left-=p;}for(const i of o){const p=Math.min(B[i],left);B[i]-=p;left-=p;}n++;}return [n,t];};return [go((x,y)=>r[y]-r[x]),go((x,y)=>b[x]-b[y])];})(); const s = (pairs(b,r),pairs(b,m),run[1][1]-run[0][1]); const a = run[0][1]; const c = run[1][1]; const n = run[0][0]; const k = run[1][0]; return [s, a, c, n, k]; },
  },
  "total-debt-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Home loan","t":"num","u":"$","d":"150000"},{"k":"c","l":"Car loan","opt":1,"t":"num","u":"$","d":"12000"},{"k":"k","l":"Cards","opt":1,"t":"num","u":"$","d":"3000"},{"k":"s","l":"Student loans","opt":1,"t":"num","u":"$","d":"20000"},{"k":"o","l":"Other","opt":1,"t":"num","u":"$","d":"0"},{"k":"i","l":"Income a year","opt":1,"t":"num","u":"$","d":"60000"}],
    out: [{"k":"t","l":"Total debt","u":"$"},{"k":"r","l":"Compared with a year of income","u":"%"}],
    calc: ({ h, c, k, s, o, i }) => { const t = h+c+k+s+o; const r = (h+c+k+s+o)/i*100; return [t, r]; },
  },
  "student-loan-forgiveness-calculator": {
    solve: ["P","r","m","n"],
    in: [{"k":"P","l":"Loan","t":"num","u":"$","d":"40000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"m","l":"Payment a month","t":"num","u":"$","d":"250"},{"k":"n","l":"Months until forgiven","t":"num","u":"","d":"120"}],
    out: [{"k":"f","l":"Forgiven","u":"$"},{"k":"t","l":"Paid by you","u":"$"}],
    note: "Works for any plan where the rest is dropped after a set number of payments. Check that your plan allows it.",
    calc: ({ P, r, m, n }) => { const B = max(0,P*(1+r/1200)**n-m*((1+r/1200)**n-1)/(r/1200)); const f = B; const t = m*n; return [f, t]; },
  },
  "effective-interest-rate-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"k","l":"Added","t":"pick","o":[["Monthly",12],["Daily",365],["Every 3 months",4],["Every 6 months",2],["Yearly",1]]}],
    out: [{"k":"e","l":"Real rate a year","u":"%"}],
    calc: ({ r, k }) => { const e = ((1+r/100/k)**k-1)*100; return [e]; },
  },
  "equivalent-rate-calculator": {
    solve: ["r"],
    in: [{"k":"r","l":"Rate a year","t":"num","u":"%","d":"6"},{"k":"k","l":"Added now","t":"pick","o":[["Monthly",12],["Daily",365],["Every 3 months",4],["Every 6 months",2],["Yearly",1]]},{"k":"m","l":"Added instead","t":"pick","o":[["Yearly",1],["Every 6 months",2],["Every 3 months",4],["Monthly",12],["Daily",365]]}],
    out: [{"k":"e","l":"Same as","u":"%"}],
    calc: ({ r, k, m }) => { const e = m*((1+r/100/k)**(k/m)-1)*100; return [e]; },
  },
  "blended-rate-calculator": {
    in: [{"k":"b","l":"Loans","t":"list","d":"200000,50000"},{"k":"r","l":"Rates","t":"list","d":"4,9"}],
    out: [{"k":"w","l":"Blended rate","u":"%"},{"k":"y","l":"Interest a year","u":"$"}],
    calc: ({ b, r }) => { const w = (pairs(b,r),sum(b.map((x,i)=>x*r[i]))/sum(b)); const y = sum(b.map((x,i)=>x*r[i]))/100; return [w, y]; },
  },
  "interest-per-day-calculator": {
    solve: ["P","r"],
    in: [{"k":"P","l":"Amount","t":"num","u":"$","d":"10000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"8"},{"k":"d","l":"Days in the year","opt":1,"t":"num","u":"","d":"365"}],
    out: [{"k":"i","l":"Interest a day","u":"$"}],
    calc: ({ P, r, d }) => { const i = P*r/100/d; return [i]; },
  },
  "post-judgment-interest-calculator": {
    in: [{"k":"P","l":"Award","t":"num","u":"$","d":"10000"},{"k":"r","l":"Rate a year","t":"num","u":"%","d":"4.5"},{"k":"a","l":"From","t":"date","d":"2026-01-01"},{"k":"b","l":"To","t":"date","d":"2026-12-31"},{"k":"p","l":"Paid already","opt":1,"t":"num","u":"$","d":"0"}],
    out: [{"k":"i","l":"Interest","u":"$"},{"k":"t","l":"Total to pay","u":"$"}],
    calc: ({ P, r, a, b, p }) => { const i = (P-p)*r/100*(day(b)-day(a))/365; const t = (P-p)*(1+r/100*(day(b)-day(a))/365); return [i, t]; },
  },
  "dscr-calculator": {
    solve: ["n","d"],
    in: [{"k":"n","l":"Income after costs a year","t":"num","u":"$","d":"120000"},{"k":"d","l":"Loan payments a year","t":"num","u":"$","d":"96000"}],
    out: [{"k":"r","l":"DSCR","u":""},{"k":"k","l":"Meaning","u":""}],
    calc: ({ n, d }) => { const r = n/d; const k = band(n/d,[1,"Not enough to pay the loan"],[1.25,"Just enough"],["Safe for most lenders"]); return [r, k]; },
  },
};
like(ALL, "10-1-arm-calculator", "arm-mortgage-calculator", {"set":{"P":"400000"},"solve":["P","r"]});
like(ALL, "home-value-us-calculator", "home-value-calculator", {"set":{"p":"420000","g":"3.5","n":"5"},"solve":["p","g","n"]});
like(ALL, "apy-calculator", "effective-interest-rate-calculator", {"set":{"r":"4.5","k":"Daily"},"solve":["r"]});
like(ALL, "ear-calculator", "effective-interest-rate-calculator", {"set":{"r":"12","k":"Monthly"},"solve":["r"]});
like(ALL, "effective-annual-yield-calculator", "effective-interest-rate-calculator", {"set":{"r":"5","k":"Every 6 months"},"solve":["r"]});
like(ALL, "partially-amortized-loan-calculator", "balloon-payment-calculator", {"set":{"P":"500000","b":"10"},"order":[1,0],"solve":["P","r","n"]});
like(ALL, "bi-weekly-mortgage-payment-calculator", "biweekly-mortgage-calculator", {"set":{"P":"250000"},"order":[0,2,1],"solve":["P","r","n"]});
like(ALL, "finance-charge-calculator", "credit-card-interest-calculator", {"set":{"B":"3500","r":"24"},"solve":["B","r"]});
like(ALL, "debt-snowball-calculator", "debt-snowball-or-avalanche-calculator", {"order":[2,4,0,1,3]});
export default ALL;
