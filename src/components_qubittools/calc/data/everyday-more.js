// Made from calculators/everyday-more.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { band, clamp, clock, cosd, day, eachLetter, font, frac, hm, hms, mins, mod, need, num, round, secs, sind, sum, swapLetters, tand } from "../lib.js";
const { PI, abs, ceil, floor, hypot, log10, max, min, sqrt } = Math;
const ALL = {
  "add-time-calculator": {
    in: [{"k":"a","l":"Times, one on each line","t":"long","d":"1:30:00\n0:45:30\n2:10:15"}],
    out: [{"k":"t","l":"Total","u":""},{"k":"h","l":"In hours","u":"h"},{"k":"m","l":"In minutes","u":"min"}],
    calc: ({ a }) => { const T = sum(a.split(/[\n,;]+/).filter(x=>x.trim()).map(secs)); const t = hms(T); const h = T/3600; const m = T/60; return [t, h, m]; },
  },
  "add-hours-to-a-time-calculator": {
    in: [{"k":"t","l":"Start time","t":"time","d":"09:30"},{"k":"h","l":"Hours to add (minus to go back)","t":"num","u":"h","d":"8"},{"k":"m","l":"Minutes to add","opt":1,"t":"num","u":"","d":"0"}],
    out: [{"k":"r","l":"The time will be","u":""},{"k":"d","l":"Days later","u":""}],
    calc: ({ t, h, m }) => { const r = clock(mins(t)+h*60+m); const d = floor((mins(t)+h*60+m)/1440); return [r, d]; },
  },
  "add-minutes-to-a-time-calculator": {
    in: [{"k":"t","l":"Start time","t":"time","d":"09:30"},{"k":"m","l":"Minutes to add (minus to go back)","t":"num","u":"min","d":"30"}],
    out: [{"k":"r","l":"The time will be","u":""}],
    calc: ({ t, m }) => { const r = clock(mins(t)+m); return [r]; },
  },
  "subtract-time-calculator": {
    in: [{"k":"a","l":"From","t":"text","d":"5:30:00"},{"k":"b","l":"Take away","t":"text","d":"1:45:30"}],
    out: [{"k":"r","l":"Time left","u":""},{"k":"h","l":"In hours","u":"h"}],
    calc: ({ a, b }) => { const r = `${secs(a)<secs(b) ? "−" : ""}${hms(abs(secs(a)-secs(b)))}`; const h = (secs(a)-secs(b))/3600; return [r, h]; },
  },
  "hours-between-two-times-calculator": {
    in: [{"k":"a","l":"From","t":"time","d":"09:00"},{"k":"b","l":"To","t":"time","d":"17:30"},{"k":"c","l":"Break","opt":1,"t":"num","u":"min","d":"0"}],
    out: [{"k":"r","l":"Time between","u":""},{"k":"h","l":"In hours","u":"h"},{"k":"n","l":"In minutes","u":"min"}],
    note: "If the second time is earlier, it is read as the next day.",
    calc: ({ a, b, c }) => { const m = mod(mins(b)-mins(a),1440)-c; const r = hm(m); const h = m/60; const n = m; return [r, h, n]; },
  },
  "minutes-between-two-times-calculator": {
    in: [{"k":"a","l":"From","t":"time","d":"09:00"},{"k":"b","l":"To","t":"time","d":"10:45"}],
    out: [{"k":"m","l":"Minutes","u":"min"}],
    calc: ({ a, b }) => { const m = mod(mins(b)-mins(a),1440); return [m]; },
  },
  "8-hour-shift-calculator": {
    in: [{"k":"s","l":"Shift starts","t":"time","d":"09:00"},{"k":"h","l":"Hours to work","t":"num","u":"h","d":"8"},{"k":"b","l":"Unpaid break","opt":1,"t":"num","u":"min","d":"30"}],
    out: [{"k":"e","l":"Shift ends","u":""},{"k":"m","l":"Half way","u":""}],
    calc: ({ s, h, b }) => { const e = clock(mins(s)+h*60+b); const m = clock(mins(s)+(h*60+b)/2); return [e, m]; },
  },
  "hours-to-decimal-calculator": {
    in: [{"k":"t","l":"Time in hours and minutes","t":"text","d":"7:45"}],
    out: [{"k":"d","l":"Decimal hours","u":"h"},{"k":"m","l":"Minutes","u":"min"}],
    calc: ({ t }) => { const d = secs(`${t}:0`)/3600; const m = secs(`${t}:0`)/60; return [d, m]; },
  },
  "decimal-hours-to-hours-and-minutes": {
    in: [{"k":"d","l":"Decimal hours","t":"num","u":"","d":"7.75"}],
    out: [{"k":"t","l":"Time","u":""}],
    calc: ({ d }) => { const t = hm(d*60); return [t]; },
  },
  "reverse-time-calculator": {
    in: [{"k":"e","l":"Finish at","t":"time","d":"18:00"},{"k":"h","l":"Hours needed","t":"num","u":"","d":"2"},{"k":"m","l":"Minutes needed","opt":1,"t":"num","u":"","d":"45"}],
    out: [{"k":"s","l":"Start at","u":""}],
    calc: ({ e, h, m }) => { const s = clock(mins(e)-h*60-m); return [s]; },
  },
  "every-second-calculator": {
    in: [{"k":"n","l":"Amount in a year","t":"num","u":"","d":"1000000000"},{"k":"w","l":"What it counts","opt":1,"t":"text","d":"things"}],
    out: [{"k":"s","l":"Each second","u":""},{"k":"m","l":"Each minute","u":""},{"k":"h","l":"Each hour","u":""},{"k":"d","l":"Each day","u":""}],
    calc: ({ n, w }) => { const s = n/31556952; const m = n/525949.2; const h = n/8765.82; const d = n/365.2425; return [s, m, h, d]; },
  },
  "cycle-time-calculator": {
    solve: ["t","n"],
    in: [{"k":"t","l":"Working time","t":"num","u":"min","d":"480"},{"k":"n","l":"Items made","t":"num","u":"","d":"120"}],
    out: [{"k":"c","l":"Cycle time for each item","u":"min"},{"k":"r","l":"Items an hour","u":""}],
    calc: ({ t, n }) => { const c = t/n; const r = n/t*60; return [c, r]; },
  },
  "lead-time-calculator": {
    solve: ["p","m","d"],
    in: [{"k":"p","l":"Getting ready","t":"num","u":"days","d":"2"},{"k":"m","l":"Making it","t":"num","u":"days","d":"5"},{"k":"d","l":"Delivery","t":"num","u":"days","d":"3"}],
    out: [{"k":"L","l":"Lead time","u":"days"},{"k":"r","l":"Stock to order again at, for each unit used a day","u":""}],
    calc: ({ p, m, d }) => { const L = p+m+d; const r = p+m+d; return [L, r]; },
  },
  "slack-time-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Earliest start","t":"num","u":"days","d":"5"},{"k":"b","l":"Latest start","t":"num","u":"days","d":"9"},{"k":"f","l":"Earliest finish","opt":1,"t":"num","u":"days","d":"12"},{"k":"g","l":"Start of the next task","opt":1,"t":"num","u":"days","d":"14"}],
    out: [{"k":"s","l":"Total slack","u":"days"},{"k":"e","l":"Free slack","u":"days"},{"k":"r","l":"Result","u":""}],
    calc: ({ a, b, f, g }) => { const s = b-a; const e = g-f; const r = b-a===0 ? "On the critical path: no room for delay" : "It can wait"; return [s, e, r]; },
  },
  "date-and-time-between-calculator": {
    in: [{"k":"a","l":"From date","t":"date","d":"2026-01-01"},{"k":"b","l":"From time","t":"time","d":"08:00"},{"k":"c","l":"To date","t":"date","d":"2026-01-03"},{"k":"d","l":"To time","t":"time","d":"10:30"}],
    out: [{"k":"r","l":"Time between","u":""},{"k":"h","l":"Hours","u":"h"}],
    calc: ({ a, b, c, d }) => { const m = (day(c)-day(a))*1440+mins(d)-mins(b); const r = `${floor(m/1440)} days, ${floor(mod(m,1440)/60)} hours, ${mod(m,60)} minutes`; const h = m/60; return [r, h]; },
  },
  "back-to-school-calculator": {
    in: [{"k":"d","l":"School starts","t":"date","d":"2027-09-01"},{"k":"t","l":"Today","t":"date","d":"today"},{"k":"c","l":"Children","t":"num","u":"","d":"2"},{"k":"s","l":"Supplies for each","opt":1,"t":"num","u":"$","d":"60"},{"k":"k","l":"Clothes for each","opt":1,"t":"num","u":"$","d":"120"},{"k":"b","l":"Bag and shoes for each","opt":1,"t":"num","u":"$","d":"80"}],
    out: [{"k":"C","l":"Total to spend","u":"$"},{"k":"n","l":"Days left","u":""},{"k":"w","l":"Put aside each week","u":"$"}],
    calc: ({ d, t, c, s, k, b }) => { const C = c*(s+k+b); const n = day(d)-day(t); const w = c*(s+k+b)/max(1,(day(d)-day(t))/7); return [C, n, w]; },
  },
  "0-to-60-calculator": {
    solve: ["w","P"],
    in: [{"k":"w","l":"Weight with driver","t":"num","u":"kg","d":"1500"},{"k":"P","l":"Engine power","t":"num","u":"hp","d":"200"},{"k":"d","l":"Driven wheels","t":"pick","o":[["Front",0.92],["Rear",1],["All",1.08]]}],
    out: [{"k":"t","l":"Time to 60 mph","u":"s"},{"k":"r","l":"Time to 100 km/h","u":"s"}],
    note: "An estimate: tyres, gears and grip change the real time.",
    calc: ({ w, P, d }) => { const k = P*745.7; const t = w*26.8224**2/2/(k*0.5*d)+0.6; const r = w*27.7778**2/2/(k*0.5*d)+0.6; return [t, r]; },
  },
  "boat-speed-calculator": {
    solve: ["P","W"],
    in: [{"k":"P","l":"Engine power","t":"num","u":"hp","d":"150"},{"k":"W","l":"Weight with everything","t":"num","u":"kg","d":"1200"},{"k":"C","l":"Boat","t":"pick","o":[["Runabout or cruiser",180],["High-speed runabout",190],["Race boat",210],["Average boat",150]]}],
    out: [{"k":"v","l":"Top speed","u":"mph"},{"k":"k","l":"In knots","u":"kn"}],
    note: "Uses Crouch's formula, for boats that plane.",
    calc: ({ P, W, C }) => { const v = C/sqrt(W/0.45359237/P); const k = C/sqrt(W/0.45359237/P)*0.868976; return [v, k]; },
  },
  "boost-horsepower-calculator": {
    solve: ["P","b"],
    in: [{"k":"P","l":"Power now","t":"num","u":"hp","d":"200"},{"k":"b","l":"Boost","t":"num","u":"psi","d":"8"}],
    out: [{"k":"N","l":"Power with boost","u":"hp"},{"k":"g","l":"Gain","u":"hp"}],
    calc: ({ P, b }) => { const N = P*(b/14.7+1); const g = P*b/14.7; return [N, g]; },
  },
  "brake-specific-fuel-consumption-calculator": {
    solve: ["f","P"],
    in: [{"k":"f","l":"Fuel used","t":"num","u":"kg/h","d":"20"},{"k":"P","l":"Power","t":"num","u":"kW","d":"80"}],
    out: [{"k":"b","l":"BSFC","u":"g/kWh"},{"k":"e","l":"Efficiency for petrol","u":"%"}],
    calc: ({ f, P }) => { const b = f*1000/P; const e = 3600/(f*1000/P*44)*100; return [b, e]; },
  },
  "horsepower-calculator": {
    solve: ["T","n"],
    in: [{"k":"T","l":"Torque","t":"num","u":"lbf·ft","d":"300"},{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"5252"}],
    out: [{"k":"P","l":"Power","u":"hp"},{"k":"k","l":"In kilowatts","u":"kW"}],
    calc: ({ T, n }) => { const P = T*n/5252.113; const k = T*n/5252.113*0.745699872; return [P, k]; },
  },
  "wheel-horsepower-calculator": {
    solve: ["P"],
    in: [{"k":"P","l":"Engine power","t":"num","u":"hp","d":"250"},{"k":"l","l":"Drive loss","t":"pick","o":[["Front wheels, 12%",12],["Rear wheels, 15%",15],["All wheels, 20%",20]]}],
    out: [{"k":"w","l":"Wheel horsepower","u":"hp"}],
    calc: ({ P, l }) => { const w = P*(1-l/100); return [w]; },
  },
  "engine-rpm-calculator": {
    solve: ["v","g","f","d"],
    in: [{"k":"v","l":"Speed","t":"num","u":"mph","d":"65"},{"k":"g","l":"Gear ratio","t":"num","u":"","d":"1"},{"k":"f","l":"Final drive ratio","t":"num","u":"","d":"3.73"},{"k":"d","l":"Tyre height","t":"num","u":"in","d":"26"}],
    out: [{"k":"n","l":"Engine speed","u":"rpm"}],
    calc: ({ v, g, f, d }) => { const n = v*g*f*336.135/d; return [n]; },
  },
  "compression-ratio-to-psi": {
    solve: ["r"],
    in: [{"k":"r","l":"Compression ratio","t":"num","u":"","d":"10"},{"k":"a","l":"Air pressure","opt":1,"t":"num","u":"psi","d":"14.7"},{"k":"n","l":"Exponent","opt":1,"t":"num","u":"","d":"1.2"}],
    out: [{"k":"p","l":"Cylinder pressure","u":"psi"}],
    calc: ({ r, a, n }) => { const p = a*r**n-a; return [p]; },
  },
  "fuel-injector-calculator": {
    solve: ["P","n","b","d"],
    in: [{"k":"P","l":"Engine power","t":"num","u":"hp","d":"400"},{"k":"n","l":"Injectors","t":"num","u":"","d":"8"},{"k":"b","l":"Fuel use (BSFC)","t":"num","u":"lb/h for each hp","d":"0.5"},{"k":"d","l":"Most open time","t":"num","u":"%","d":"80"}],
    out: [{"k":"F","l":"Injector size","u":"lb/h"},{"k":"c","l":"In cc a minute","u":"cc/min"}],
    calc: ({ P, n, b, d }) => { const F = P*b/(n*d/100); const c = P*b/(n*d/100)*10.5; return [F, c]; },
  },
  "fuel-pump-calculator": {
    solve: ["P","b","s"],
    in: [{"k":"P","l":"Engine power","t":"num","u":"hp","d":"400"},{"k":"b","l":"Fuel use (BSFC)","t":"num","u":"lb/h for each hp","d":"0.5"},{"k":"s","l":"Spare","t":"num","u":"%","d":"20"}],
    out: [{"k":"F","l":"Pump flow","u":"lb/h"},{"k":"l","l":"In litres an hour","u":"L/h"}],
    calc: ({ P, b, s }) => { const F = P*b*(1+s/100); const l = P*b*(1+s/100)*0.45359237/0.74; return [F, l]; },
  },
  "turbo-size-calculator": {
    solve: ["P","a","b"],
    in: [{"k":"P","l":"Wanted power","t":"num","u":"hp","d":"400"},{"k":"a","l":"Air to fuel ratio","t":"num","u":"","d":"12"},{"k":"b","l":"Fuel use (BSFC)","t":"num","u":"lb/h for each hp","d":"0.55"},{"k":"V","l":"Engine size","t":"num","u":"L","d":"2"},{"k":"n","l":"Engine speed","t":"num","u":"rpm","d":"7000"},{"k":"e","l":"Breathing (volumetric efficiency)","t":"num","u":"%","d":"92"},{"k":"T","l":"Intake air","t":"num","u":"°C","d":"50"}],
    out: [{"k":"W","l":"Air flow","u":"lb/min"},{"k":"p","l":"Boost needed","u":"psi"}],
    calc: ({ P, a, b, V, n, e, T }) => { const W = P*a*b/60; const p = P*a*b/60*639.6*(T*9/5+32+460)/(e/100*n/2*V*61.0237)-14.7; return [W, p]; },
  },
  "gas-and-oil-mix-calculator": {
    solve: ["f"],
    in: [{"k":"f","l":"Fuel","t":"num","u":"L","d":"5"},{"k":"r","l":"Mix","t":"pick","o":[["50 to 1",50],["40 to 1",40],["32 to 1",32],["25 to 1",25]]}],
    out: [{"k":"o","l":"Oil","u":"mL"}],
    calc: ({ f, r }) => { const o = f*1000/r; return [o]; },
  },
  "engine-hours-to-miles": {
    solve: ["h"],
    in: [{"k":"h","l":"Engine hours","t":"num","u":"","d":"1000"},{"k":"k","l":"Miles for each hour","t":"pick","o":[["Truck or car",33],["Work van that idles",25],["Motorway truck",60]]}],
    out: [{"k":"m","l":"Same wear as","u":"mi"}],
    calc: ({ h, k }) => { const m = h*k; return [m]; },
  },
  "idling-fuel-calculator": {
    solve: ["V","t"],
    in: [{"k":"V","l":"Engine size","t":"num","u":"L","d":"2"},{"k":"t","l":"Idling a day","t":"num","u":"min","d":"15"},{"k":"d","l":"Days a year","opt":1,"t":"num","u":"","d":"250"},{"k":"p","l":"Fuel price per litre","t":"num","u":"$","d":"1.5"}],
    out: [{"k":"F","l":"Fuel a year","u":"L"},{"k":"C","l":"Cost a year","u":"$"},{"k":"g","l":"Carbon a year","u":"kg CO₂"}],
    calc: ({ V, t, d, p }) => { const F = 0.6*V*t/60*d; const C = 0.6*V*t/60*d*p; const g = 0.6*V*t/60*d*2.31; return [F, C, g]; },
  },
  "fuel-consumption-calculator": {
    solve: ["d","f"],
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"500"},{"k":"f","l":"Fuel used","t":"num","u":"L","d":"35"},{"k":"p","l":"Fuel price per litre","opt":1,"t":"num","u":"$","d":"1.5"}],
    out: [{"k":"c","l":"Fuel use","u":"L/100 km"},{"k":"u","l":"Miles per US gallon","u":"mpg"},{"k":"k","l":"Kilometres per litre","u":"km/L"},{"k":"m","l":"Cost for each 100 km","u":"$"}],
    calc: ({ d, f, p }) => { const c = f/d*100; const u = 235.214583/(f/d*100); const k = d/f; const m = f/d*100*p; return [c, u, k, m]; },
  },
  "fuel-cost-calculator": {
    solve: ["d","c","p"],
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"300"},{"k":"c","l":"Fuel use","t":"num","u":"L/100 km","d":"7"},{"k":"p","l":"Fuel price per litre","t":"num","u":"$","d":"1.5"},{"k":"n","l":"People sharing","opt":1,"t":"num","u":"","d":"1"},{"k":"r","l":"Trip","t":"pick","o":[["One way",1],["Return",2]]}],
    out: [{"k":"C","l":"Fuel cost","u":"$"},{"k":"e","l":"Each person pays","u":"$"},{"k":"F","l":"Fuel","u":"L"}],
    calc: ({ d, c, p, n, r }) => { const C = d*r*c/100*p; const e = d*r*c/100*p/n; const F = d*r*c/100; return [C, e, F]; },
  },
  "fuel-distance-calculator": {
    solve: ["f","c"],
    in: [{"k":"f","l":"Fuel in the tank","t":"num","u":"L","d":"50"},{"k":"c","l":"Fuel use","t":"num","u":"L/100 km","d":"7"},{"k":"r","l":"Keep in reserve","opt":1,"t":"num","u":"L","d":"5"}],
    out: [{"k":"d","l":"Distance","u":"km"}],
    calc: ({ f, c, r }) => { const d = (f-r)/c*100; return [d]; },
  },
  "drive-time-calculator": {
    in: [{"k":"d","l":"Distance","t":"num","u":"km","d":"450"},{"k":"v","l":"Average speed","t":"num","u":"km/h","d":"90"},{"k":"s","l":"Leave at","t":"time","d":"08:00"},{"k":"b","l":"Breaks","opt":1,"t":"num","u":"min","d":"30"}],
    out: [{"k":"t","l":"Time on the road","u":""},{"k":"a","l":"Arrive at","u":""}],
    calc: ({ d, v, s, b }) => { const t = hm(d/v*60+b); const a = clock(mins(s)+d/v*60+b); return [t, a]; },
  },
  "miles-to-hours": {
    in: [{"k":"m","l":"Distance","t":"num","u":"mi","d":"300"},{"k":"v","l":"Average speed","t":"num","u":"mph","d":"60"}],
    out: [{"k":"t","l":"Time","u":""},{"k":"h","l":"In hours","u":"h"}],
    calc: ({ m, v }) => { const t = hm(m/v*60); const h = m/v; return [t, h]; },
  },
  "mileage-pay-calculator": {
    solve: ["m","r"],
    in: [{"k":"m","l":"Miles driven","t":"num","u":"","d":"500"},{"k":"r","l":"Rate per mile","t":"num","u":"$","d":"0.7"}],
    out: [{"k":"P","l":"Payment","u":"$"}],
    note: "The rate changes each year. Enter this year's rate from your tax office or employer.",
    calc: ({ m, r }) => { const P = m*r; return [P]; },
  },
  "miles-per-year-calculator": {
    solve: ["a","b","d"],
    in: [{"k":"a","l":"First reading","t":"num","u":"","d":"24000"},{"k":"b","l":"Second reading","t":"num","u":"","d":"27500"},{"k":"d","l":"Days between","t":"num","u":"","d":"90"}],
    out: [{"k":"y","l":"Miles a year","u":""},{"k":"w","l":"Miles a week","u":""}],
    calc: ({ a, b, d }) => { const y = (b-a)/d*365; const w = (b-a)/d*7; return [y, w]; },
  },
  "cost-per-mile-calculator": {
    solve: ["m","f","i","r","v"],
    in: [{"k":"m","l":"Miles a year","t":"num","u":"","d":"12000"},{"k":"f","l":"Fuel a year","t":"num","u":"$","d":"1800"},{"k":"i","l":"Insurance a year","t":"num","u":"$","d":"1200"},{"k":"r","l":"Repairs and tyres a year","t":"num","u":"$","d":"700"},{"k":"v","l":"Value lost a year","t":"num","u":"$","d":"2500"},{"k":"o","l":"Tax, parking and other","opt":1,"t":"num","u":"$","d":"400"}],
    out: [{"k":"c","l":"Cost per mile","u":"$"},{"k":"y","l":"Cost a year","u":"$"}],
    calc: ({ m, f, i, r, v, o }) => { const c = (f+i+r+v+o)/m; const y = f+i+r+v+o; return [c, y]; },
  },
  "carpooling-calculator": {
    solve: ["d","n","w","c","p"],
    in: [{"k":"d","l":"Distance each way","t":"num","u":"km","d":"25"},{"k":"n","l":"People in the car","t":"num","u":"","d":"3"},{"k":"w","l":"Days a month","t":"num","u":"","d":"20"},{"k":"c","l":"Fuel use","t":"num","u":"L/100 km","d":"7"},{"k":"p","l":"Fuel price per litre","t":"num","u":"$","d":"1.5"},{"k":"k","l":"Parking a day","opt":1,"t":"num","u":"$","d":"5"}],
    out: [{"k":"S","l":"Each person saves a month","u":"$"},{"k":"g","l":"Carbon saved a month","u":"kg CO₂"}],
    calc: ({ d, n, w, c, p, k }) => { const S = (2*d*c/100*p+k)*w*(1-1/n); const g = 2*d*c/100*2.31*w*(n-1); return [S, g]; },
  },
  "tyre-size-calculator": {
    solve: ["a","b","c"],
    in: [{"k":"a","l":"Width 1","t":"num","u":"mm","d":"205"},{"k":"b","l":"Side height 1","t":"num","u":"%","d":"55"},{"k":"c","l":"Wheel 1","t":"num","u":"in","d":"16"},{"k":"w","l":"Width 2","t":"num","u":"mm","d":"225"},{"k":"h","l":"Side height 2","t":"num","u":"%","d":"45"},{"k":"r","l":"Wheel 2","t":"num","u":"in","d":"17"}],
    out: [{"k":"D","l":"Height of tyre 1","u":"mm"},{"k":"E","l":"Height of tyre 2","u":"mm"},{"k":"d","l":"Difference","u":"%"},{"k":"s","l":"At a shown speed of 100 km/h you really do","u":"km/h"}],
    note: "Stay within 3% of the original height.",
    calc: ({ a, b, c, w, h, r }) => { const p = 2*a*b/100+c*25.4; const q = 2*w*h/100+r*25.4; const D = p; const E = q; const d = (q-p)/p*100; const s = 100*q/p; return [D, E, d, s]; },
  },
  "wheel-offset-calculator": {
    solve: ["a","b","c","d"],
    in: [{"k":"a","l":"Old width","t":"num","u":"in","d":"7"},{"k":"b","l":"Old offset","t":"num","u":"mm","d":"45"},{"k":"c","l":"New width","t":"num","u":"in","d":"8"},{"k":"d","l":"New offset","t":"num","u":"mm","d":"35"}],
    out: [{"k":"o","l":"Sticks out more by","u":"mm"},{"k":"i","l":"Closer to the suspension by","u":"mm"},{"k":"s","l":"Backspacing of the new wheel","u":"mm"}],
    calc: ({ a, b, c, d }) => { const o = (c-a)*12.7+(b-d); const i = (c-a)*12.7-(b-d); const s = (c+1)*12.7+d; return [o, i, s]; },
  },
  "speedometer-gear-calculator": {
    solve: ["g","r","d"],
    in: [{"k":"g","l":"Drive gear teeth","t":"num","u":"","d":"7"},{"k":"r","l":"Axle ratio","t":"num","u":"","d":"3.73"},{"k":"d","l":"Tyre height","t":"num","u":"in","d":"27"}],
    out: [{"k":"n","l":"Driven gear teeth","u":""},{"k":"x","l":"Exact answer","u":""}],
    calc: ({ g, r, d }) => { const n = round(g*r*20168/d/1001); const x = g*r*20168/d/1001; return [n, x]; },
  },
  "winch-size-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Vehicle weight, loaded","t":"num","u":"kg","d":"2500"},{"k":"k","l":"Use","t":"pick","o":[["Pulling a stuck vehicle",1.5],["Pulling out of deep mud",2],["Loading a boat or trailer",0.67]]}],
    out: [{"k":"W","l":"Smallest winch","u":"kg"}],
    calc: ({ w, k }) => { const W = w*k; return [W]; },
  },
  "gvwr-calculator": {
    solve: ["g","c"],
    in: [{"k":"g","l":"Most the loaded vehicle may weigh (GVWR)","t":"num","u":"kg","d":"3200"},{"k":"c","l":"Empty vehicle","t":"num","u":"kg","d":"2300"},{"k":"p","l":"People","opt":1,"t":"num","u":"kg","d":"160"},{"k":"l","l":"Cargo","opt":1,"t":"num","u":"kg","d":"200"},{"k":"t","l":"Weight pressing on the tow bar","opt":1,"t":"num","u":"kg","d":"100"}],
    out: [{"k":"L","l":"Load still allowed","u":"kg"},{"k":"P","l":"Payload","u":"kg"},{"k":"r","l":"Result","u":""}],
    calc: ({ g, c, p, l, t }) => { const L = g-c-p-l-t; const P = g-c; const r = g-c-p-l-t>=0 ? "Within the limit" : "Too heavy"; return [L, P, r]; },
  },
  "traffic-density-calculator": {
    solve: ["q","v"],
    in: [{"k":"q","l":"Cars an hour","t":"num","u":"","d":"1800"},{"k":"v","l":"Average speed","t":"num","u":"km/h","d":"90"}],
    out: [{"k":"k","l":"Cars on each km","u":""},{"k":"g","l":"Gap between cars","u":"s"}],
    calc: ({ q, v }) => { const k = q/v; const g = 3600/q; return [k, g]; },
  },
  "crosswind-calculator": {
    solve: ["v","w","r"],
    in: [{"k":"v","l":"Wind speed","t":"num","u":"kn","d":"20"},{"k":"w","l":"Wind comes from","t":"num","u":"°","d":"240"},{"k":"r","l":"Runway or road direction","t":"num","u":"°","d":"270"}],
    out: [{"k":"c","l":"Crosswind","u":"kn"},{"k":"h","l":"Head wind (minus is a tail wind)","u":"kn"}],
    calc: ({ v, w, r }) => { const c = v*abs(sind(w-r)); const h = v*cosd(w-r); return [c, h]; },
  },
  "windsock-calculator": {
    in: [{"k":"s","l":"Stripes standing out","t":"pick","o":[["5","5"],["4","4"],["3","3"],["2","2"],["1","1"]]}],
    out: [{"k":"v","l":"Wind speed","u":"kn"},{"k":"k","l":"In km/h","u":"km/h"}],
    note: "For the common five-stripe sock, where each full stripe is about 3 knots.",
    calc: ({ s }) => { const v = Number(s)*3; const k = Number(s)*3*1.852; return [v, k]; },
  },
  "pulse-per-mile-calculator": {
    solve: ["d","n","r"],
    in: [{"k":"d","l":"Tyre height","t":"num","u":"in","d":"27"},{"k":"n","l":"Pulses each turn of the shaft","t":"num","u":"","d":"8"},{"k":"r","l":"Axle ratio","t":"num","u":"","d":"3.73"}],
    out: [{"k":"p","l":"Pulses each mile","u":""},{"k":"t","l":"Tyre turns each mile","u":""}],
    calc: ({ d, n, r }) => { const p = 63360/(PI*d)*n*r; const t = 63360/(PI*d); return [p, t]; },
  },
  "tesla-charging-cost-calculator": {
    solve: ["B","a","b","p"],
    in: [{"k":"B","l":"Battery","t":"num","u":"kWh","d":"75"},{"k":"a","l":"Charge now","t":"num","u":"%","d":"20"},{"k":"b","l":"Charge to","t":"num","u":"%","d":"80"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"},{"k":"P","l":"Charger power","t":"num","u":"kW","d":"11"},{"k":"e","l":"Charging efficiency","opt":1,"t":"num","u":"%","d":"90"}],
    out: [{"k":"C","l":"Cost","u":"$"},{"k":"t","l":"Time","u":""},{"k":"E","l":"Energy","u":"kWh"}],
    calc: ({ B, a, b, p, P, e }) => { const C = B*(b-a)/100/(e/100)*p; const t = hm(B*(b-a)/100/(e/100)/P*60); const E = B*(b-a)/100/(e/100); return [C, t, E]; },
  },
  "nautical-miles-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Nautical miles","t":"num","u":"","d":"100"},{"k":"v","l":"Boat speed","opt":1,"t":"num","u":"kn","d":"10"}],
    out: [{"k":"k","l":"Kilometres","u":"km"},{"k":"m","l":"Miles","u":"mi"},{"k":"t","l":"Time","u":""}],
    calc: ({ n, v }) => { const k = n*1.852; const m = n*1.150779448; const t = hm(n/v*60); return [k, m, t]; },
  },
  "tent-size-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"People","t":"num","u":"","d":"4"},{"k":"c","l":"Comfort","t":"pick","o":[["Some space",2.8],["Tight",1.9],["Lots of space",3.7]]},{"k":"g","l":"Bags and gear","opt":1,"t":"num","u":"m²","d":"1"}],
    out: [{"k":"A","l":"Floor area","u":"m²"},{"k":"s","l":"Look for a tent for","u":""}],
    calc: ({ n, c, g }) => { const A = n*c+g; const s = `${ceil((n*c+g)/1.9)} people`; return [A, s]; },
  },
  "hammock-hang-calculator": {
    solve: ["L"],
    in: [{"k":"L","l":"Hammock length","t":"num","u":"cm","d":"330"},{"k":"a","l":"Rope angle","t":"num","u":"°","d":"30"},{"k":"h","l":"Sitting height","t":"num","u":"cm","d":"45"},{"k":"d","l":"Distance between trees","t":"num","u":"cm","d":"400"}],
    out: [{"k":"r","l":"Ridge line length","u":"cm"},{"k":"s","l":"Rope on each side","u":"cm"},{"k":"H","l":"Hang the ropes at","u":"cm"}],
    calc: ({ L, a, h, d }) => { const r = L*0.83; const s = max(0,(d-L*0.83)/2/cosd(a)); const H = h+L*0.83/2*tand(a)+max(0,(d-L*0.83)/2)*tand(a); return [r, s, H]; },
  },
  "appliance-wattage-calculator": {
    solve: ["V","I"],
    in: [{"k":"V","l":"Voltage","t":"num","u":"V","d":"230"},{"k":"I","l":"Current","t":"num","u":"A","d":"8"},{"k":"h","l":"Hours a day","t":"num","u":"h","d":"1"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"}],
    out: [{"k":"P","l":"Power","u":"W"},{"k":"c","l":"Cost a month","u":"$"}],
    calc: ({ V, I, h, p }) => { const P = V*I; const c = V*I/1000*h*30.4*p; return [P, c]; },
  },
  "appliance-depreciation-calculator": {
    solve: ["c","a","l"],
    in: [{"k":"c","l":"Price when new","t":"num","u":"$","d":"800"},{"k":"a","l":"Age","t":"num","u":"years","d":"4"},{"k":"l","l":"Useful life","t":"num","u":"years","d":"10"}],
    out: [{"k":"v","l":"Worth now","u":"$"},{"k":"y","l":"Loses each year","u":"$"}],
    calc: ({ c, a, l }) => { const v = max(0,c*(1-a/l)); const y = c/l; return [v, y]; },
  },
  "one-off-electricity-cost-calculator": {
    solve: ["P","t","p"],
    in: [{"k":"P","l":"Power","t":"num","u":"W","d":"2000"},{"k":"t","l":"Time used","t":"num","u":"min","d":"60"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"},{"k":"n","l":"Times a week","opt":1,"t":"num","u":"","d":"3"}],
    out: [{"k":"c","l":"Cost of one use","u":"$"},{"k":"y","l":"Cost a year","u":"$"}],
    calc: ({ P, t, p, n }) => { const c = P/1000*t/60*p; const y = P/1000*t/60*p*n*52; return [c, y]; },
  },
  "led-savings-calculator": {
    solve: ["n","o","l","h","p"],
    in: [{"k":"n","l":"Bulbs","t":"num","u":"","d":"10"},{"k":"o","l":"Old bulb","t":"num","u":"W","d":"60"},{"k":"l","l":"LED bulb","t":"num","u":"W","d":"9"},{"k":"h","l":"Hours a day","t":"num","u":"h","d":"4"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"},{"k":"c","l":"Price of an LED bulb","opt":1,"t":"num","u":"$","d":"3"}],
    out: [{"k":"S","l":"Saved a year","u":"$"},{"k":"b","l":"Days to pay back","u":""}],
    calc: ({ n, o, l, h, p, c }) => { const S = n*(o-l)/1000*h*365*p; const b = c/((o-l)/1000*h*p); return [S, b]; },
  },
  "lumens-to-watts": {
    solve: ["l"],
    in: [{"k":"l","l":"Brightness","t":"num","u":"lm","d":"800"},{"k":"t","l":"Bulb","t":"pick","o":[["LED",90],["Compact fluorescent",60],["Halogen",20],["Old filament bulb",13.5]]}],
    out: [{"k":"w","l":"Power","u":"W"}],
    calc: ({ l, t }) => { const w = l/t; return [w]; },
  },
  "lighting-calculator": {
    solve: ["l","w"],
    in: [{"k":"l","l":"Room length","t":"num","u":"m","d":"5"},{"k":"w","l":"Room width","t":"num","u":"m","d":"4"},{"k":"k","l":"Room","t":"pick","o":[["Living room",150],["Kitchen",300],["Bathroom",300],["Bedroom",100],["Office",500],["Hall",100]]},{"k":"b","l":"Light from each bulb","opt":1,"t":"num","u":"lm","d":"800"}],
    out: [{"k":"L","l":"Light needed","u":"lm"},{"k":"n","l":"Bulbs","u":""}],
    calc: ({ l, w, k, b }) => { const L = l*w*k; const n = ceil(l*w*k/b); return [L, n]; },
  },
  "recessed-lighting-calculator": {
    solve: ["l","h"],
    in: [{"k":"l","l":"Room length","t":"num","u":"m","d":"5"},{"k":"w","l":"Room width","t":"num","u":"m","d":"4"},{"k":"h","l":"Ceiling height","t":"num","u":"m","d":"2.5"}],
    out: [{"k":"n","l":"Lights","u":""},{"k":"r","l":"Rows","u":""},{"k":"g","l":"Space between lights","u":"m"},{"k":"e","l":"Distance from the wall","u":"m"}],
    calc: ({ l, w, h }) => { const s = h/2; const a = max(1,round(l/s)); const b = max(1,round(w/s)); const n = a*b; const r = `${b} rows of ${a}`; const g = l/a; const e = l/a/2; return [n, r, g, e]; },
  },
  "gas-or-electric-dryer-calculator": {
    solve: ["n","e","p","g","q"],
    in: [{"k":"n","l":"Loads a week","t":"num","u":"","d":"5"},{"k":"e","l":"Electric dryer, each load","t":"num","u":"kWh","d":"3.3"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"},{"k":"g","l":"Gas dryer, each load","t":"num","u":"kWh of gas","d":"3.8"},{"k":"q","l":"Gas price per kWh","t":"num","u":"$","d":"0.06"},{"k":"x","l":"Gas dryer electricity","opt":1,"t":"num","u":"kWh","d":"0.3"},{"k":"d","l":"Extra price of the gas dryer","opt":1,"t":"num","u":"$","d":"150"}],
    out: [{"k":"S","l":"Gas saves a year","u":"$"},{"k":"a","l":"Electric cost a year","u":"$"},{"k":"b","l":"Gas cost a year","u":"$"},{"k":"y","l":"Years to pay back the extra price","u":""}],
    calc: ({ n, e, p, g, q, x, d }) => { const S = n*52*(e*p-g*q-x*p); const a = n*52*e*p; const b = n*52*(g*q+x*p); const y = d/(n*52*(e*p-g*q-x*p)); return [S, a, b, y]; },
  },
  "generator-wattage-calculator": {
    solve: ["r","s"],
    in: [{"k":"r","l":"Running watts of everything","t":"num","u":"W","d":"2500"},{"k":"s","l":"Biggest extra start-up watts","t":"num","u":"W","d":"1500"},{"k":"m","l":"Spare","opt":1,"t":"num","u":"%","d":"10"}],
    out: [{"k":"G","l":"Generator size","u":"W"}],
    calc: ({ r, s, m }) => { const G = (r+s)*(1+m/100); return [G]; },
  },
  "battery-charge-time-calculator": {
    in: [{"k":"C","l":"Battery size","t":"num","u":"mAh","d":"5000"},{"k":"I","l":"Charger current","t":"num","u":"mA","d":"2000"},{"k":"e","l":"Charging efficiency","opt":1,"t":"num","u":"%","d":"85"},{"k":"a","l":"Charge now","opt":1,"t":"num","u":"%","d":"0"}],
    out: [{"k":"t","l":"Time","u":""},{"k":"h","l":"In hours","u":"h"}],
    calc: ({ C, I, e, a }) => { const t = hm(C*(1-a/100)/I/(e/100)*60); const h = C*(1-a/100)/I/(e/100); return [t, h]; },
  },
  "microwave-wattage-calculator": {
    in: [{"k":"w","l":"Recipe watts","t":"num","u":"W","d":"800"},{"k":"t","l":"Recipe time","t":"text","d":"5:00"},{"k":"y","l":"Your microwave","t":"num","u":"W","d":"1000"}],
    out: [{"k":"T","l":"Cook for","u":""}],
    calc: ({ w, t, y }) => { const T = hms(secs(t)*w/y); return [T]; },
  },
  "energy-use-of-a-building-calculator": {
    solve: ["E","A"],
    in: [{"k":"E","l":"Energy a year","t":"num","u":"kWh","d":"150000"},{"k":"A","l":"Floor area","t":"num","u":"m²","d":"1000"}],
    out: [{"k":"e","l":"Energy for each m²","u":"kWh/m²"},{"k":"k","l":"In US units","u":"kBtu/ft²"}],
    calc: ({ E, A }) => { const e = E/A; const k = E/A*0.316998; return [e, k]; },
  },
  "shower-cost-calculator": {
    solve: ["t","f","c","h","p","w"],
    in: [{"k":"t","l":"Minutes","t":"num","u":"min","d":"8"},{"k":"f","l":"Shower flow","t":"num","u":"L/min","d":"9"},{"k":"c","l":"Cold water","t":"num","u":"°C","d":"12"},{"k":"h","l":"Shower water","t":"num","u":"°C","d":"39"},{"k":"p","l":"Energy price per kWh","t":"num","u":"$","d":"0.2"},{"k":"w","l":"Water price per m³","t":"num","u":"$","d":"3"},{"k":"n","l":"Showers a day in the home","opt":1,"t":"num","u":"","d":"2"}],
    out: [{"k":"C","l":"Cost of one shower","u":"$"},{"k":"y","l":"Cost a year","u":"$"},{"k":"W","l":"Water","u":"L"}],
    calc: ({ t, f, c, h, p, w, n }) => { const C = t*f*4.186*(h-c)/3600*p+t*f/1000*w; const y = (t*f*4.186*(h-c)/3600*p+t*f/1000*w)*n*365; const W = t*f; return [C, y, W]; },
  },
  "bath-or-shower-calculator": {
    solve: ["b","t","f"],
    in: [{"k":"b","l":"Bath water","t":"num","u":"L","d":"150"},{"k":"t","l":"Shower time","t":"num","u":"min","d":"8"},{"k":"f","l":"Shower flow","t":"num","u":"L/min","d":"9"},{"k":"d","l":"Water heated by","t":"num","u":"°C change","d":"27"}],
    out: [{"k":"s","l":"The shower saves","u":"L"},{"k":"e","l":"Energy saved each time","u":"kWh"},{"k":"r","l":"Shower time that uses as much as the bath","u":"min"}],
    calc: ({ b, t, f, d }) => { const s = b-t*f; const e = (b-t*f)*4.186*d/3600; const r = b/f; return [s, e, r]; },
  },
  "hot-tub-cost-calculator": {
    solve: ["p"],
    in: [{"k":"V","l":"Water","t":"num","u":"L","d":"1200"},{"k":"a","l":"Starts at","t":"num","u":"°C","d":"12"},{"k":"b","l":"Heated to","t":"num","u":"°C","d":"38"},{"k":"p","l":"Electricity price per kWh","t":"num","u":"$","d":"0.2"},{"k":"k","l":"Energy to stay warm each day","opt":1,"t":"num","u":"kWh","d":"6"}],
    out: [{"k":"m","l":"Cost a month","u":"$"},{"k":"f","l":"Cost of the first heating","u":"$"}],
    calc: ({ V, a, b, p, k }) => { const m = k*30.4*p; const f = V*4.186*(b-a)/3600*p; return [m, f]; },
  },
  "well-volume-calculator": {
    solve: ["d","D","w"],
    in: [{"k":"d","l":"Well diameter","t":"num","u":"cm","d":"15"},{"k":"D","l":"Well depth","t":"num","u":"m","d":"50"},{"k":"w","l":"Depth to the water","t":"num","u":"m","d":"20"}],
    out: [{"k":"V","l":"Water in the well","u":"L"}],
    calc: ({ d, D, w }) => { const V = PI/4*(d/100)**2*(D-w)*1000; return [V]; },
  },
  "pool-salt-calculator": {
    solve: ["V","a","b"],
    in: [{"k":"V","l":"Pool water","t":"num","u":"m³","d":"50"},{"k":"a","l":"Salt now","t":"num","u":"ppm","d":"500"},{"k":"b","l":"Salt wanted","t":"num","u":"ppm","d":"3200"}],
    out: [{"k":"S","l":"Salt to add","u":"kg"}],
    calc: ({ V, a, b }) => { const S = V*(b-a)/1000; return [S]; },
  },
  "pool-shock-calculator": {
    solve: ["V","a","b"],
    in: [{"k":"V","l":"Pool water","t":"num","u":"m³","d":"50"},{"k":"a","l":"Chlorine now","t":"num","u":"ppm","d":"1"},{"k":"b","l":"Chlorine wanted","t":"num","u":"ppm","d":"10"},{"k":"k","l":"Product","t":"pick","o":[["Calcium hypochlorite 65%",65],["Sodium dichlor 56%",56],["Liquid chlorine 12.5%",12.5]]}],
    out: [{"k":"S","l":"Product to add","u":"kg"}],
    note: "Follow the product label. Never mix two pool chemicals together.",
    calc: ({ V, a, b, k }) => { const S = V*(b-a)/1000/(k/100); return [S]; },
  },
  "dilution-ratio-calculator": {
    solve: ["V","r"],
    in: [{"k":"V","l":"Mix wanted","t":"num","u":"mL","d":"1000"},{"k":"r","l":"Parts of water to one part product","t":"num","u":"","d":"10"}],
    out: [{"k":"p","l":"Product","u":"mL"},{"k":"w","l":"Water","u":"mL"},{"k":"s","l":"Strength","u":"%"}],
    calc: ({ V, r }) => { const p = V/(r+1); const w = V*r/(r+1); const s = 100/(r+1); return [p, w, s]; },
  },
  "cleaning-cost-calculator": {
    solve: ["A","r","w"],
    in: [{"k":"A","l":"Home size","t":"num","u":"m²","d":"100"},{"k":"r","l":"Cleaning speed","t":"num","u":"m² an hour","d":"30"},{"k":"w","l":"Price for an hour","t":"num","u":"$","d":"25"},{"k":"k","l":"Clean","t":"pick","o":[["Normal",1],["Deep",1.8],["Moving out",2.2]]},{"k":"s","l":"Supplies","opt":1,"t":"num","u":"$","d":"5"}],
    out: [{"k":"C","l":"Price","u":"$"},{"k":"t","l":"Hours","u":"h"}],
    calc: ({ A, r, w, k, s }) => { const C = A/r*k*w+s; const t = A/r*k; return [C, t]; },
  },
  "roll-length-calculator": {
    solve: ["D","d","t"],
    in: [{"k":"D","l":"Outside diameter","t":"num","u":"cm","d":"20"},{"k":"d","l":"Core diameter","t":"num","u":"cm","d":"5"},{"k":"t","l":"Material thickness","t":"num","u":"mm","d":"0.2"}],
    out: [{"k":"L","l":"Length","u":"m"},{"k":"w","l":"Turns","u":""}],
    calc: ({ D, d, t }) => { const L = PI*(D**2-d**2)/4/t*10/100; const w = (D-d)/2/t*10; return [L, w]; },
  },
  "paper-thickness-calculator": {
    solve: ["n"],
    in: [{"k":"n","l":"Sheets","t":"num","u":"","d":"500"},{"k":"t","l":"Paper","t":"pick","o":[["Copy paper 80 g",0.1],["Card 160 g",0.2],["Newspaper",0.07],["Photo paper",0.25]]},{"k":"f","l":"Folds in half","opt":1,"t":"num","u":"","d":"0"}],
    out: [{"k":"T","l":"Thickness","u":"mm"}],
    calc: ({ n, t, f }) => { const T = n*t*2**f; return [T]; },
  },
  "paper-weight-calculator": {
    solve: ["n","g"],
    in: [{"k":"n","l":"Sheets","t":"num","u":"","d":"500"},{"k":"g","l":"Paper weight","t":"num","u":"g/m²","d":"80"},{"k":"s","l":"Size","t":"pick","o":[["A4",0.06237],["A3",0.12474],["A5",0.03108],["US letter",0.0603223]]}],
    out: [{"k":"W","l":"Weight","u":"kg"}],
    calc: ({ n, g, s }) => { const W = n*g*s/1000; return [W]; },
  },
  "money-weight-calculator": {
    solve: ["a","d","w"],
    in: [{"k":"a","l":"Amount of money","t":"num","u":"","d":"1000000"},{"k":"d","l":"Value of each note","t":"num","u":"","d":"100"},{"k":"w","l":"Weight of a note","t":"num","u":"g","d":"1"},{"k":"t","l":"Thickness of a note","opt":1,"t":"num","u":"mm","d":"0.11"}],
    out: [{"k":"W","l":"Weight","u":"kg"},{"k":"n","l":"Notes","u":""},{"k":"h","l":"Height of the pile","u":"m"}],
    calc: ({ a, d, w, t }) => { const W = a/d*w/1000; const n = a/d; const h = a/d*t/1000; return [W, n, h]; },
  },
  "garbage-bag-size-calculator": {
    solve: ["a"],
    in: [{"k":"s","l":"Bin","t":"pick","o":[["Round","Round"],["Square or rectangular","Square or rectangular"]]},{"k":"a","l":"Diameter or length","t":"num","u":"cm","d":"30"},{"k":"b","l":"Width","opt":1,"t":"num","u":"cm","d":"30"},{"k":"h","l":"Height","t":"num","u":"cm","d":"60"}],
    out: [{"k":"w","l":"Bag width","u":"cm"},{"k":"l","l":"Bag height","u":"cm"},{"k":"V","l":"Bin size","u":"L"}],
    calc: ({ s, a, b, h }) => { const w = s==="Round" ? PI*a/2 : a+b; const l = h+(s==="Round" ? a/2 : b/2)+10; const V = (s==="Round" ? PI/4*a**2 : a*b)*h/1000; return [w, l, V]; },
  },
  "cord-of-wood-calculator": {
    solve: ["l","h","w"],
    in: [{"k":"l","l":"Length","t":"num","u":"ft","d":"8"},{"k":"h","l":"Height","t":"num","u":"ft","d":"4"},{"k":"w","l":"Depth","t":"num","u":"ft","d":"4"},{"k":"p","l":"Price of a cord","opt":1,"t":"num","u":"$","d":"300"}],
    out: [{"k":"c","l":"Full cords","u":""},{"k":"f","l":"Face cords","u":""},{"k":"C","l":"Cost","u":"$"}],
    calc: ({ l, h, w, p }) => { const c = l*h*w/128; const f = l*h/32; const C = l*h*w/128*p; return [c, f, C]; },
  },
  "bathroom-mirror-size-calculator": {
    solve: ["v"],
    in: [{"k":"v","l":"Basin unit width","t":"num","u":"cm","d":"90"},{"k":"n","l":"Mirrors","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"w","l":"Mirror width up to","u":"cm"},{"k":"m","l":"Middle of the mirror at","u":"cm"}],
    calc: ({ v, n }) => { const w = (v-5*n)/n; const m = 150; return [w, m]; },
  },
  "picture-frame-calculator": {
    in: [{"k":"w","l":"Picture width","t":"num","u":"cm","d":"30"},{"k":"h","l":"Picture height","t":"num","u":"cm","d":"20"},{"k":"m","l":"Mount border","t":"num","u":"cm","d":"5"},{"k":"f","l":"Frame width","t":"num","u":"cm","d":"2"}],
    out: [{"k":"s","l":"Outside size","u":""},{"k":"g","l":"Glass size","u":""},{"k":"L","l":"Frame wood needed","u":"cm"}],
    calc: ({ w, h, m, f }) => { const a = w+2*m+2*f; const b = h+2*m+2*f; const s = `${num(a)} × ${num(b)} cm`; const g = `${num(w+2*m)} × ${num(h+2*m)} cm`; const L = 2*(a+b); return [s, g, L]; },
  },
  "balloon-arch-calculator": {
    solve: ["w","h"],
    in: [{"k":"w","l":"Arch width","t":"num","u":"m","d":"3"},{"k":"h","l":"Arch height","t":"num","u":"m","d":"2.2"},{"k":"d","l":"Balloon size","t":"num","u":"cm","d":"28"},{"k":"k","l":"Look","t":"pick","o":[["Full",4],["Thin",3]]}],
    out: [{"k":"A","l":"Arch length","u":"m"},{"k":"n","l":"Balloons","u":""}],
    calc: ({ w, h, d, k }) => { const L = PI*(3*(w/2+h)-sqrt((3*w/2+h)*(w/2+3*h)))/2; const A = L; const n = ceil(L/(d/100)*k*1.25); return [A, n]; },
  },
  "helium-balloons-calculator": {
    solve: ["m","d"],
    in: [{"k":"m","l":"Weight to lift","t":"num","u":"kg","d":"70"},{"k":"d","l":"Balloon size","t":"num","u":"cm","d":"28"},{"k":"b","l":"Weight of an empty balloon","opt":1,"t":"num","u":"g","d":"3"}],
    out: [{"k":"n","l":"Balloons","u":""},{"k":"l","l":"Each balloon lifts","u":"g"},{"k":"V","l":"Helium","u":"m³"}],
    calc: ({ m, d, b }) => { const v = PI/6*(d/100)**3; const n = ceil(m*1000/(v*1025-b)); const l = v*1025-b; const V = ceil(m*1000/(v*1025-b))*v; return [n, l, V]; },
  },
  "bean-bag-filling-calculator": {
    solve: ["d","h","f"],
    in: [{"k":"s","l":"Shape","t":"pick","o":[["Round (ball)",0.5236],["Cylinder",0.7854],["Cube",1]]},{"k":"d","l":"Width","t":"num","u":"cm","d":"80"},{"k":"h","l":"Height","t":"num","u":"cm","d":"80"},{"k":"f","l":"How full","t":"num","u":"%","d":"70"}],
    out: [{"k":"V","l":"Filling","u":"L"},{"k":"W","l":"Weight of beads","u":"kg"}],
    calc: ({ s, d, h, f }) => { const V = s*d*d*h/1000*f/100; const W = s*d*d*h/1000*f/100*0.015; return [V, W]; },
  },
  "blind-size-calculator": {
    solve: ["w"],
    in: [{"k":"k","l":"Fit","t":"pick","o":[["Inside the frame","Inside the frame"],["Outside the frame","Outside the frame"]]},{"k":"w","l":"Window width","t":"num","u":"cm","d":"120"},{"k":"h","l":"Window height","t":"num","u":"cm","d":"140"}],
    out: [{"k":"W","l":"Blind width","u":"cm"},{"k":"H","l":"Blind height","u":"cm"}],
    calc: ({ k, w, h }) => { const W = k[0]==="I" ? w-1 : w+15; const H = k[0]==="I" ? h : h+20; return [W, H]; },
  },
  "curtain-size-calculator": {
    solve: ["p"],
    in: [{"k":"w","l":"Rail width","t":"num","u":"cm","d":"200"},{"k":"f","l":"Fullness","t":"pick","o":[["Double",2],["One and a half",1.5],["Two and a half",2.5]]},{"k":"p","l":"Panel width","t":"num","u":"cm","d":"140"},{"k":"h","l":"Rail height above the floor","t":"num","u":"cm","d":"230"},{"k":"g","l":"Gap to the floor","opt":1,"t":"num","u":"cm","d":"1"}],
    out: [{"k":"n","l":"Panels","u":""},{"k":"F","l":"Fabric width","u":"cm"},{"k":"L","l":"Curtain length","u":"cm"}],
    calc: ({ w, f, p, h, g }) => { const n = ceil(w*f/p); const F = w*f; const L = h-g; return [n, F, L]; },
  },
  "rug-size-calculator": {
    in: [{"k":"l","l":"Room length","t":"num","u":"cm","d":"450"},{"k":"w","l":"Room width","t":"num","u":"cm","d":"350"},{"k":"g","l":"Bare floor at the edge","t":"num","u":"cm","d":"45"}],
    out: [{"k":"s","l":"Biggest rug","u":""},{"k":"r","l":"Closest common size","u":""}],
    calc: ({ l, w, g }) => { const s = `${num(l-2*g)} × ${num(w-2*g)} cm`; const r = [[160,230],[200,290],[240,340],[300,400],[120,170],[80,150]].filter(x=>x[1]<=l-2*g&&x[0]<=w-2*g).sort((a,b)=>b[0]*b[1]-a[0]*a[1]).map(x=>`${x[0]} × ${x[1]} cm`)[0]||"A smaller mat"; return [s, r]; },
  },
  "sofa-size-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Wall length","t":"num","u":"cm","d":"350"},{"k":"n","l":"People to seat","t":"num","u":"","d":"3"},{"k":"d","l":"Door width","opt":1,"t":"num","u":"cm","d":"80"}],
    out: [{"k":"s","l":"Longest sofa for the wall","u":"cm"},{"k":"m","l":"Length to seat them","u":"cm"},{"k":"r","l":"Result","u":""}],
    calc: ({ w, n, d }) => { const s = w*2/3; const m = n*60+35; const r = n*60+35<=w*2/3 ? "It fits nicely" : "Too long for this wall"; return [s, m, r]; },
  },
  "bed-size-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Tallest person","t":"num","u":"cm","d":"180"},{"k":"n","l":"People","t":"pick","o":[["Two","Two"],["One","One"]]},{"k":"w","l":"Room width","t":"num","u":"cm","d":"330"},{"k":"l","l":"Room length","t":"num","u":"cm","d":"350"}],
    out: [{"k":"L","l":"Mattress length","u":"cm"},{"k":"W","l":"Mattress width","u":""},{"k":"f","l":"Floor left at each side","u":"cm"}],
    calc: ({ h, n, w, l }) => { const L = max(190,ceil((h+15)/10)*10); const W = n==="One" ? "90 to 120 cm" : w>=300 ? "160 to 180 cm" : "140 cm"; const f = (w-(n==="One" ? 100 : w>=300 ? 160 : 140))/2; return [L, W, f]; },
  },
  "desk-height-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Your height","t":"num","u":"cm","d":"175"}],
    out: [{"k":"d","l":"Desk height","u":"cm"},{"k":"c","l":"Seat height","u":"cm"},{"k":"m","l":"Middle of the screen","u":"cm"}],
    calc: ({ h }) => { const d = h*0.41; const c = h*0.25; const m = h*0.66; return [d, c, m]; },
  },
  "standing-desk-height-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Your height","t":"num","u":"cm","d":"175"}],
    out: [{"k":"d","l":"Desk height","u":"cm"},{"k":"m","l":"Top of the screen","u":"cm"}],
    calc: ({ h }) => { const d = h*0.6; const m = h*0.94; return [d, m]; },
  },
  "tablecloth-size-calculator": {
    in: [{"k":"s","l":"Table","t":"pick","o":[["Rectangular","Rectangular"],["Round","Round"],["Square","Square"]]},{"k":"l","l":"Length or diameter","t":"num","u":"cm","d":"180"},{"k":"w","l":"Width","opt":1,"t":"num","u":"cm","d":"90"},{"k":"d","l":"Hang at each side","t":"num","u":"cm","d":"25"}],
    out: [{"k":"r","l":"Tablecloth","u":""}],
    calc: ({ s, l, w, d }) => { const r = s==="Rectangular" ? `${num(l+2*d)} × ${num(w+2*d)} cm` : s==="Round" ? `${num(l+2*d)} cm across` : `${num(l+2*d)} × ${num(l+2*d)} cm`; return [r]; },
  },
  "how-many-tables-calculator": {
    solve: ["n","s"],
    in: [{"k":"n","l":"Guests","t":"num","u":"","d":"120"},{"k":"s","l":"Seats at each table","t":"num","u":"","d":"8"},{"k":"d","l":"Table width","opt":1,"t":"num","u":"cm","d":"150"}],
    out: [{"k":"t","l":"Tables","u":""},{"k":"A","l":"Floor area","u":"m²"}],
    calc: ({ n, s, d }) => { const t = ceil(n/s); const A = ceil(n/s)*((d+180)/100)**2; return [t, A]; },
  },
  "tickets-calculator": {
    solve: ["n","p"],
    in: [{"k":"n","l":"Tickets sold","t":"num","u":"","d":"200"},{"k":"p","l":"Price","t":"num","u":"$","d":"25"},{"k":"f","l":"Fee for each ticket","opt":1,"t":"num","u":"$","d":"1.5"},{"k":"c","l":"Event costs","opt":1,"t":"num","u":"$","d":"3000"}],
    out: [{"k":"P","l":"Profit","u":"$"},{"k":"b","l":"Tickets to break even","u":""},{"k":"I","l":"Income","u":"$"}],
    calc: ({ n, p, f, c }) => { const P = n*(p-f)-c; const b = ceil(c/(p-f)); const I = n*p; return [P, b, I]; },
  },
  "price-per-ounce-calculator": {
    solve: ["p","w"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"4.8"},{"k":"w","l":"Weight","t":"num","u":"oz","d":"16"},{"k":"q","l":"Second pack price","opt":1,"t":"num","u":"$","d":"7"},{"k":"v","l":"Second pack weight","opt":1,"t":"num","u":"oz","d":"28"}],
    out: [{"k":"a","l":"Price per ounce","u":"$"},{"k":"b","l":"Second pack, price per ounce","u":"$"},{"k":"r","l":"Better deal","u":""}],
    calc: ({ p, w, q, v }) => { const a = p/w; const b = q/v; const r = p/w<=q/v ? "First pack" : "Second pack"; return [a, b, r]; },
  },
  "price-per-pound-calculator": {
    solve: ["p","w"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"12"},{"k":"w","l":"Weight","t":"num","u":"lb","d":"2.5"}],
    out: [{"k":"a","l":"Price per pound","u":"$"},{"k":"k","l":"Price per kilogram","u":"$"}],
    calc: ({ p, w }) => { const a = p/w; const k = p/w/0.45359237; return [a, k]; },
  },
  "price-per-weight-calculator": {
    solve: ["p","w"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"3.5"},{"k":"w","l":"Weight","t":"num","u":"g","d":"250"}],
    out: [{"k":"k","l":"Price per kilogram","u":"$"},{"k":"h","l":"Price for 100 g","u":"$"}],
    calc: ({ p, w }) => { const k = p/w*1000; const h = p/w*100; return [k, h]; },
  },
  "price-per-acre-calculator": {
    solve: ["p","a"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"90000"},{"k":"a","l":"Area","t":"num","u":"acre","d":"12"}],
    out: [{"k":"r","l":"Price per acre","u":"$"},{"k":"h","l":"Price per hectare","u":"$"}],
    calc: ({ p, a }) => { const r = p/a; const h = p/a/0.40468564; return [r, h]; },
  },
  "price-per-linear-foot-calculator": {
    solve: ["p","l"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"45"},{"k":"l","l":"Length","t":"num","u":"ft","d":"12"}],
    out: [{"k":"r","l":"Price per foot","u":"$"},{"k":"m","l":"Price per metre","u":"$"}],
    calc: ({ p, l }) => { const r = p/l; const m = p/l/0.3048; return [r, m]; },
  },
  "linear-inches-calculator": {
    solve: ["l","w","h"],
    in: [{"k":"l","l":"Length","t":"num","u":"in","d":"28"},{"k":"w","l":"Width","t":"num","u":"in","d":"18"},{"k":"h","l":"Height","t":"num","u":"in","d":"11"},{"k":"m","l":"Airline limit","opt":1,"t":"num","u":"in","d":"62"}],
    out: [{"k":"t","l":"Linear inches","u":"in"},{"k":"r","l":"Result","u":""}],
    calc: ({ l, w, h, m }) => { const t = l+w+h; const r = l+w+h<=m ? "Within the limit" : "Too big"; return [t, r]; },
  },
  "price-per-round-calculator": {
    solve: ["p","n"],
    in: [{"k":"p","l":"Price of a box","t":"num","u":"$","d":"25"},{"k":"n","l":"Rounds in the box","t":"num","u":"","d":"50"},{"k":"s","l":"Delivery","opt":1,"t":"num","u":"$","d":"0"}],
    out: [{"k":"r","l":"Price per round","u":"$"}],
    calc: ({ p, n, s }) => { const r = (p+s)/n; return [r]; },
  },
  "price-per-square-inch-calculator": {
    solve: ["p","w","h"],
    in: [{"k":"p","l":"Price","t":"num","u":"$","d":"15"},{"k":"w","l":"Width","t":"num","u":"in","d":"12"},{"k":"h","l":"Height","t":"num","u":"in","d":"10"}],
    out: [{"k":"r","l":"Price per square inch","u":"$"}],
    calc: ({ p, w, h }) => { const r = p/(w*h); return [r]; },
  },
  "cost-per-minute-calculator": {
    solve: ["c","t"],
    in: [{"k":"c","l":"Cost","t":"num","u":"$","d":"60"},{"k":"t","l":"Time","t":"num","u":"min","d":"45"}],
    out: [{"k":"r","l":"Cost per minute","u":"$"},{"k":"h","l":"Cost per hour","u":"$"}],
    calc: ({ c, t }) => { const r = c/t; const h = c/t*60; return [r, h]; },
  },
  "grocery-budget-calculator": {
    solve: ["a","p"],
    in: [{"k":"a","l":"Adults","t":"num","u":"","d":"2"},{"k":"c","l":"Children","opt":1,"t":"num","u":"","d":"2"},{"k":"b","l":"Spending","t":"pick","o":[["Normal",1],["Careful",0.75],["Generous",1.35]]},{"k":"p","l":"Cost to feed an adult for a week","t":"num","u":"$","d":"70"}],
    out: [{"k":"w","l":"Budget a week","u":"$"},{"k":"m","l":"Budget a month","u":"$"}],
    calc: ({ a, c, b, p }) => { const w = (a+c*0.7)*p*b; const m = (a+c*0.7)*p*b*52/12; return [w, m]; },
  },
  "child-cost-calculator": {
    solve: ["f","h","c","o","y"],
    in: [{"k":"f","l":"Food a month","t":"num","u":"$","d":"200"},{"k":"h","l":"Extra housing a month","t":"num","u":"$","d":"300"},{"k":"c","l":"Childcare and school a month","t":"num","u":"$","d":"350"},{"k":"o","l":"Clothes, health and fun a month","t":"num","u":"$","d":"200"},{"k":"y","l":"Years","t":"num","u":"","d":"18"},{"k":"i","l":"Prices rise each year","opt":1,"t":"num","u":"%","d":"2"}],
    out: [{"k":"T","l":"Total cost","u":"$"},{"k":"m","l":"Cost a month today","u":"$"}],
    calc: ({ f, h, c, o, y, i }) => { const T = (f+h+c+o)*12*(i>0 ? ((1+i/100)**y-1)/(i/100) : y); const m = f+h+c+o; return [T, m]; },
  },
  "diapers-calculator": {
    solve: ["n","m","p"],
    in: [{"k":"n","l":"Nappies a day","t":"num","u":"","d":"7"},{"k":"m","l":"Months","t":"num","u":"","d":"12"},{"k":"p","l":"Price of each","t":"num","u":"$","d":"0.25"}],
    out: [{"k":"C","l":"Cost","u":"$"},{"k":"t","l":"Nappies","u":""}],
    calc: ({ n, m, p }) => { const C = n*30.4375*m*p; const t = ceil(n*30.4375*m); return [C, t]; },
  },
  "period-products-cost-calculator": {
    solve: ["n","p","c"],
    in: [{"k":"n","l":"Products each period","t":"num","u":"","d":"20"},{"k":"p","l":"Price of each","t":"num","u":"$","d":"0.25"},{"k":"c","l":"Cycle length","t":"num","u":"days","d":"28"},{"k":"y","l":"Years left","opt":1,"t":"num","u":"","d":"30"}],
    out: [{"k":"C","l":"Cost a year","u":"$"},{"k":"L","l":"Cost over those years","u":"$"}],
    calc: ({ n, p, c, y }) => { const C = 365.25/c*n*p; const L = 365.25/c*n*p*y; return [C, L]; },
  },
  "beauty-products-calculator": {
    solve: ["p","d"],
    in: [{"k":"p","l":"Price of the product","t":"num","u":"$","d":"30"},{"k":"d","l":"Days it lasts","t":"num","u":"","d":"45"},{"k":"n","l":"How many like it","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"y","l":"Cost a year","u":"$"},{"k":"a","l":"Cost a day","u":"$"}],
    calc: ({ p, d, n }) => { const y = p/d*365*n; const a = p/d*n; return [y, a]; },
  },
  "quit-smoking-calculator": {
    solve: ["c","p"],
    in: [{"k":"c","l":"Cigarettes a day","t":"num","u":"","d":"15"},{"k":"p","l":"Price of a pack","t":"num","u":"$","d":"8"},{"k":"n","l":"Cigarettes in a pack","opt":1,"t":"num","u":"","d":"20"},{"k":"y","l":"Years ahead","opt":1,"t":"num","u":"","d":"5"}],
    out: [{"k":"S","l":"Money saved in a year","u":"$"},{"k":"T","l":"Money saved over the years","u":"$"},{"k":"l","l":"Life gained in a year","u":"days"}],
    note: "Counts about 11 minutes of life for each cigarette, from a British study.",
    calc: ({ c, p, n, y }) => { const S = c/n*p*365; const T = c/n*p*365*y; const l = c*365*11/1440; return [S, T, l]; },
  },
  "toilet-paper-calculator": {
    solve: ["r","s","p","v","u"],
    in: [{"k":"r","l":"Rolls","t":"num","u":"","d":"9"},{"k":"s","l":"Sheets on a roll","t":"num","u":"","d":"200"},{"k":"p","l":"People","t":"num","u":"","d":"3"},{"k":"v","l":"Visits a day each","t":"num","u":"","d":"5"},{"k":"u","l":"Sheets each visit","t":"num","u":"","d":"8"}],
    out: [{"k":"d","l":"Lasts for","u":"days"},{"k":"y","l":"Rolls a year","u":""}],
    calc: ({ r, s, p, v, u }) => { const d = r*s/(p*v*u); const y = p*v*u*365/s; return [d, y]; },
  },
  "toothpaste-calculator": {
    solve: ["g","p","b","u"],
    in: [{"k":"g","l":"Tube","t":"num","u":"g","d":"100"},{"k":"p","l":"People","t":"num","u":"","d":"2"},{"k":"b","l":"Brushes a day each","t":"num","u":"","d":"2"},{"k":"u","l":"Used each time","t":"num","u":"g","d":"0.5"}],
    out: [{"k":"d","l":"Lasts for","u":"days"},{"k":"y","l":"Tubes a year","u":""}],
    calc: ({ g, p, b, u }) => { const d = g/(p*b*u); const y = p*b*u*365/g; return [d, y]; },
  },
  "sun-cream-amount-calculator": {
    solve: ["h","w","c"],
    in: [{"k":"h","l":"Height","t":"num","u":"cm","d":"170"},{"k":"w","l":"Weight","t":"num","u":"kg","d":"70"},{"k":"c","l":"Skin covered by clothes","t":"num","u":"%","d":"20"},{"k":"t","l":"Time outside","t":"num","u":"h","d":"4"}],
    out: [{"k":"a","l":"Each time","u":"mL"},{"k":"n","l":"Times to put it on","u":""},{"k":"T","l":"Total","u":"mL"}],
    calc: ({ h, w, c, t }) => { const a = sqrt(h*w/3600)*10000*(1-c/100)*0.002; const n = ceil(t/2); const T = sqrt(h*w/3600)*10000*(1-c/100)*0.002*ceil(t/2); return [a, n, T]; },
  },
  "shopping-bag-choice-calculator": {
    solve: ["a","b","n"],
    in: [{"k":"a","l":"Price of a reusable bag","t":"num","u":"$","d":"3"},{"k":"b","l":"Price of a throwaway bag","t":"num","u":"$","d":"0.1"},{"k":"n","l":"Bags each week","t":"num","u":"","d":"4"},{"k":"m","l":"Reusable bags to buy","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"w","l":"Weeks to pay back","u":""},{"k":"y","l":"Saved in a year","u":"$"}],
    calc: ({ a, b, n, m }) => { const w = a*m/(b*n); const y = b*n*52-a*m; return [w, y]; },
  },
  "beach-price-index-calculator": {
    solve: ["n","i","w","b","l","s"],
    in: [{"k":"n","l":"People","t":"num","u":"","d":"4"},{"k":"i","l":"Ice cream","t":"num","u":"$","d":"2.5"},{"k":"w","l":"Water","t":"num","u":"$","d":"1.5"},{"k":"b","l":"Beer or soft drink","t":"num","u":"$","d":"3"},{"k":"l","l":"Lunch","t":"num","u":"$","d":"12"},{"k":"s","l":"Two chairs and an umbrella","t":"num","u":"$","d":"15"}],
    out: [{"k":"C","l":"Cost of the day","u":"$"},{"k":"p","l":"For each person","u":"$"}],
    calc: ({ n, i, w, b, l, s }) => { const C = n*(i+w+b+l)+ceil(n/2)*s; const p = (n*(i+w+b+l)+ceil(n/2)*s)/n; return [C, p]; },
  },
  "ring-size-calculator": {
    solve: ["m"],
    in: [{"k":"k","l":"You measured","t":"pick","o":[["Around the finger","Around the finger"],["Across a ring","Across a ring"]]},{"k":"m","l":"Measurement","t":"num","u":"mm","d":"54.4"}],
    out: [{"k":"u","l":"US size","u":""},{"k":"e","l":"EU size","u":""},{"k":"b","l":"UK size","u":""},{"k":"w","l":"Inside diameter","u":"mm"}],
    calc: ({ k, m }) => { const d = k[0]==="A"&&k[1]==="c" ? m : m/PI; const u = round((d-11.63)/0.8128*2)/2; const e = round(d*PI,1); const b = (()=>{const n=round((d*PI-37.8)/1.2542*2)/2;const l="ABCDEFGHIJKLMNOPQRSTUVWXYZ";return n<0||n>25.5 ? "Outside the chart" : l[floor(n)]+(n%1 ? "½" : "");})(); const w = d; return [u, e, b, w]; },
  },
  "bra-size-calculator": {
    in: [{"k":"u","l":"Under the bust","t":"num","u":"cm","d":"75"},{"k":"b","l":"Around the bust","t":"num","u":"cm","d":"91"}],
    out: [{"k":"r","l":"EU size","u":""},{"k":"k","l":"UK size","u":""}],
    calc: ({ u, b }) => { const s = round(u/5)*5; const c = max(0,round((b-s-10)/2)); const r = `${s}${["AA","A","B","C","D","E","F","G","H","I"][min(9,c)]}`; const k = `${28+(s-60)/5*2}${["AA","A","B","C","D","DD","E","F","FF","G"][min(9,c)]}`; return [r, k]; },
  },
  "dress-size-calculator": {
    in: [{"k":"b","l":"Bust","t":"num","u":"cm","d":"92"},{"k":"w","l":"Waist","t":"num","u":"cm","d":"74"},{"k":"h","l":"Hips","t":"num","u":"cm","d":"98"}],
    out: [{"k":"u","l":"UK size","u":""},{"k":"s","l":"US size","u":""},{"k":"e","l":"EU size","u":""}],
    calc: ({ b, w, h }) => { const n = max((b-76)/4,(w-58)/4,(h-82)/4); const i = clamp(ceil(n-1e-9),0,14); const u = 4+2*i; const s = 2*i; const e = 32+2*i; return [u, s, e]; },
  },
  "jacket-size-calculator": {
    solve: ["c"],
    in: [{"k":"c","l":"Chest","t":"num","u":"cm","d":"100"},{"k":"h","l":"Height","t":"num","u":"cm","d":"178"}],
    out: [{"k":"e","l":"EU size","u":""},{"k":"k","l":"UK and US size","u":""},{"k":"l","l":"Letter size","u":""}],
    calc: ({ c, h }) => { const e = round(c/2); const k = `${round(c/2.54)}${h<170 ? "S" : h<=183 ? "R" : "L"}`; const l = band(c,[89,"XS"],[95,"S"],[103,"M"],[111,"L"],[119,"XL"],["XXL"]); return [e, k, l]; },
  },
  "jeans-size-calculator": {
    in: [{"k":"w","l":"Waist","t":"num","u":"cm","d":"84"},{"k":"l","l":"Inside leg","t":"num","u":"cm","d":"81"}],
    out: [{"k":"r","l":"Jeans size","u":""},{"k":"e","l":"EU size","u":""}],
    calc: ({ w, l }) => { const r = `W${round(w/2.54)} L${2*round(l/2.54/2)}`; const e = round(w/2+6); return [r, e]; },
  },
  "belt-size-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Trouser waist","t":"num","u":"cm","d":"86"}],
    out: [{"k":"b","l":"Belt length to the middle hole","u":"cm"},{"k":"i","l":"In inches","u":"in"}],
    calc: ({ w }) => { const b = w+5; const i = (w+5)/2.54; return [b, i]; },
  },
  "hat-size-calculator": {
    in: [{"k":"c","l":"Around the head","t":"num","u":"cm","d":"57"}],
    out: [{"k":"u","l":"US size","u":""},{"k":"k","l":"UK size","u":""},{"k":"l","l":"Letter size","u":""}],
    calc: ({ c }) => { const u = frac(round(c/2.54/PI*8)/8,true); const k = frac(round((c/2.54/PI-0.125)*8)/8,true); const l = band(c,[55,"XS"],[57,"S"],[59,"M"],[61,"L"],["XL"]); return [u, k, l]; },
  },
  "glove-size-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Around the palm","t":"num","u":"cm","d":"20.5"},{"k":"l","l":"Hand length","opt":1,"t":"num","u":"cm","d":"18.5"}],
    out: [{"k":"s","l":"Glove size","u":"in"},{"k":"L","l":"Letter size","u":""}],
    calc: ({ h, l }) => { const s = round(max(h,l)/2.54*2)/2; const L = band(max(h,l)/2.54,[7,"XS"],[7.5,"S"],[8.5,"M"],[9.5,"L"],["XL"]); return [s, L]; },
  },
  "sock-size-calculator": {
    in: [{"k":"e","l":"EU shoe size","t":"num","u":"","d":"41"}],
    out: [{"k":"s","l":"Sock size","u":""},{"k":"f","l":"Foot length","u":"cm"}],
    calc: ({ e }) => { const s = band(e,[36,"33 to 35"],[39,"36 to 38"],[42,"39 to 41"],[45,"42 to 44"],["45 to 47"]); const f = e/1.5-1.5; return [s, f]; },
  },
  "tie-length-calculator": {
    solve: ["h","n"],
    in: [{"k":"h","l":"Height","t":"num","u":"cm","d":"180"},{"k":"n","l":"Neck","t":"num","u":"cm","d":"40"},{"k":"k","l":"Knot","t":"pick","o":[["Four in hand",0],["Half Windsor",5],["Full Windsor",10]]}],
    out: [{"k":"L","l":"Tie length","u":"cm"}],
    calc: ({ h, n, k }) => { const L = h*0.6+n+k; return [L]; },
  },
  "shoelace-length-calculator": {
    solve: ["p","v","w"],
    in: [{"k":"p","l":"Pairs of holes","t":"num","u":"","d":"6"},{"k":"v","l":"Space between holes up","t":"num","u":"cm","d":"1.5"},{"k":"w","l":"Space between holes across","t":"num","u":"cm","d":"5"},{"k":"e","l":"Each end for the bow","opt":1,"t":"num","u":"cm","d":"25"}],
    out: [{"k":"L","l":"Lace length","u":"cm"}],
    calc: ({ p, v, w, e }) => { const L = w+2*(p-1)*hypot(v,w)+2*e; return [L]; },
  },
  "swimwear-size-calculator": {
    in: [{"k":"b","l":"Bust","t":"num","u":"cm","d":"90"},{"k":"h","l":"Hips","t":"num","u":"cm","d":"98"}],
    out: [{"k":"t","l":"Top","u":""},{"k":"l","l":"Bottom","u":""}],
    calc: ({ b, h }) => { const t = band(b,[84,"XS"],[89,"S"],[96,"M"],[104,"L"],["XL"]); const l = band(h,[90,"XS"],[95,"S"],[101,"M"],[109,"L"],["XL"]); return [t, l]; },
  },
  "sunglasses-size-calculator": {
    in: [{"k":"f","l":"Face width","t":"num","u":"cm","d":"13.5"},{"k":"l","l":"Light","t":"pick","o":[["Bright sun","Bright sun"],["Cloudy","Cloudy"],["Snow or sea","Snow or sea"]]}],
    out: [{"k":"s","l":"Frame size","u":""},{"k":"c","l":"Lens darkness","u":""}],
    calc: ({ f, l }) => { const s = band(f,[12.9,"Small: lenses under 51 mm"],[13.6,"Medium: lenses 51 to 54 mm"],["Large: lenses 55 mm and up"]); const c = l==="Cloudy" ? "Category 1 or 2" : l==="Bright sun" ? "Category 3" : "Category 4 (not for driving)"; return [s, c]; },
  },
  "weighted-blanket-calculator": {
    solve: ["w","p"],
    in: [{"k":"w","l":"Your weight","t":"num","u":"kg","d":"70"},{"k":"p","l":"Share of body weight","t":"num","u":"%","d":"10"}],
    out: [{"k":"b","l":"Blanket weight","u":"kg"}],
    note: "Not for babies or young children. Ask a doctor first if you have breathing or heart trouble.",
    calc: ({ w, p }) => { const b = w*p/100; return [b]; },
  },
  "hair-growth-calculator": {
    solve: ["a","b","g"],
    in: [{"k":"a","l":"Length now","t":"num","u":"cm","d":"20"},{"k":"b","l":"Wanted length","t":"num","u":"cm","d":"40"},{"k":"g","l":"Growth each month","t":"num","u":"cm","d":"1.25"},{"k":"t","l":"Trimmed off each month","opt":1,"t":"num","u":"cm","d":"0.2"}],
    out: [{"k":"m","l":"Months needed","u":""},{"k":"y","l":"Years","u":"years"}],
    calc: ({ a, b, g, t }) => { const m = (b-a)/(g-t); const y = (b-a)/(g-t)/12; return [m, y]; },
  },
  "fabric-calculator": {
    solve: ["n","l","w","F"],
    in: [{"k":"n","l":"Pieces","t":"num","u":"","d":"10"},{"k":"l","l":"Piece length","t":"num","u":"cm","d":"40"},{"k":"w","l":"Piece width","t":"num","u":"cm","d":"30"},{"k":"F","l":"Fabric width","t":"num","u":"cm","d":"140"}],
    out: [{"k":"L","l":"Fabric length","u":"cm"}],
    calc: ({ n, l, w, F }) => { const L = min(floor(F/w)>0 ? ceil(n/floor(F/w))*l : Infinity,floor(F/l)>0 ? ceil(n/floor(F/l))*w : Infinity); return [L]; },
  },
  "quilt-calculator": {
    solve: ["w","l","b"],
    in: [{"k":"w","l":"Quilt width","t":"num","u":"cm","d":"150"},{"k":"l","l":"Quilt length","t":"num","u":"cm","d":"200"},{"k":"b","l":"Block size when sewn","t":"num","u":"cm","d":"25"},{"k":"s","l":"Seam","opt":1,"t":"num","u":"cm","d":"0.6"}],
    out: [{"k":"n","l":"Blocks","u":""},{"k":"c","l":"Cut each block","u":"cm"},{"k":"B","l":"Backing size","u":""}],
    calc: ({ w, l, b, s }) => { const n = ceil(w/b)*ceil(l/b); const c = b+2*s; const B = `${num(w+20)} × ${num(l+20)} cm`; return [n, c, B]; },
  },
  "quilt-binding-calculator": {
    solve: ["w","l","s","F"],
    in: [{"k":"w","l":"Quilt width","t":"num","u":"cm","d":"150"},{"k":"l","l":"Quilt length","t":"num","u":"cm","d":"200"},{"k":"s","l":"Strip width","t":"num","u":"cm","d":"6.5"},{"k":"F","l":"Fabric width","t":"num","u":"cm","d":"110"}],
    out: [{"k":"n","l":"Strips","u":""},{"k":"L","l":"Fabric length","u":"cm"}],
    calc: ({ w, l, s, F }) => { const n = ceil((2*(w+l)+25)/(F-s)); const L = ceil((2*(w+l)+25)/(F-s))*s; return [n, L]; },
  },
  "hexagon-quilt-calculator": {
    solve: ["w","l","s"],
    in: [{"k":"w","l":"Quilt width","t":"num","u":"cm","d":"150"},{"k":"l","l":"Quilt length","t":"num","u":"cm","d":"200"},{"k":"s","l":"Side of each hexagon","t":"num","u":"cm","d":"5"}],
    out: [{"k":"n","l":"Hexagons","u":""},{"k":"a","l":"Hexagon height","u":"cm"}],
    calc: ({ w, l, s }) => { const n = ceil(w/(1.5*s))*ceil(l/(sqrt(3)*s)); const a = sqrt(3)*s; return [n, a]; },
  },
  "half-square-triangles-calculator": {
    solve: ["f","s"],
    in: [{"k":"f","l":"Finished size","t":"num","u":"cm","d":"10"},{"k":"s","l":"Seam","t":"num","u":"cm","d":"0.6"},{"k":"k","l":"Method","t":"pick","o":[["Two at a time",2],["Four at a time",4],["Eight at a time",8]]},{"k":"n","l":"Triangle units needed","t":"num","u":"","d":"24"}],
    out: [{"k":"c","l":"Cut squares of","u":"cm"},{"k":"q","l":"Squares of each colour","u":""}],
    calc: ({ f, s, k, n }) => { const c = k===2 ? f+3.4*s : k===4 ? (f+2*s)*sqrt(2)+0.3 : 2*(f+3.4*s); const q = ceil(n/k); return [c, q]; },
  },
  "circle-skirt-calculator": {
    solve: ["w"],
    in: [{"k":"w","l":"Waist","t":"num","u":"cm","d":"72"},{"k":"l","l":"Skirt length","t":"num","u":"cm","d":"60"},{"k":"k","l":"Skirt","t":"pick","o":[["Full circle",1],["Half circle",0.5],["Three quarter circle",0.75],["Quarter circle",0.25]]},{"k":"h","l":"Hem","opt":1,"t":"num","u":"cm","d":"2"}],
    out: [{"k":"r","l":"Waist radius","u":"cm"},{"k":"R","l":"Outside radius","u":"cm"}],
    calc: ({ w, l, k, h }) => { const r = w/(2*PI*k); const R = w/(2*PI*k)+l+h; return [r, R]; },
  },
  "pleated-skirt-calculator": {
    solve: ["w","p","d"],
    in: [{"k":"w","l":"Waist","t":"num","u":"cm","d":"72"},{"k":"p","l":"Pleat width","t":"num","u":"cm","d":"3"},{"k":"d","l":"Pleat depth","t":"num","u":"cm","d":"3"},{"k":"s","l":"Seams","opt":1,"t":"num","u":"cm","d":"3"}],
    out: [{"k":"F","l":"Fabric width","u":"cm"},{"k":"n","l":"Pleats","u":""}],
    calc: ({ w, p, d, s }) => { const F = w+w/p*2*d+s; const n = w/p; return [F, n]; },
  },
  "cross-stitch-calculator": {
    in: [{"k":"w","l":"Stitches across","t":"num","u":"","d":"120"},{"k":"h","l":"Stitches down","t":"num","u":"","d":"160"},{"k":"c","l":"Fabric count (stitches in an inch)","t":"num","u":"","d":"14"},{"k":"o","l":"Stitched over","opt":1,"t":"pick","o":[["One thread",1],["Two threads",2]]},{"k":"b","l":"Extra at each side","opt":1,"t":"num","u":"cm","d":"7"}],
    out: [{"k":"s","l":"Finished size","u":""},{"k":"f","l":"Fabric to buy","u":""}],
    calc: ({ w, h, c, o, b }) => { const s = `${num(round(w/c*o*2.54,1))} × ${num(round(h/c*o*2.54,1))} cm`; const f = `${num(round(w/c*o*2.54+2*b,1))} × ${num(round(h/c*o*2.54+2*b,1))} cm`; return [s, f]; },
  },
  "clay-shrinkage-calculator": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Wet size","t":"num","u":"cm","d":"10"},{"k":"b","l":"Fired size","t":"num","u":"cm","d":"8.8"},{"k":"w","l":"Wanted fired size","opt":1,"t":"num","u":"cm","d":"15"}],
    out: [{"k":"s","l":"Shrinkage","u":"%"},{"k":"m","l":"Make it this big when wet","u":"cm"}],
    calc: ({ a, b, w }) => { const s = (a-b)/a*100; const m = w/(b/a); return [s, m]; },
  },
  "reading-speed-calculator": {
    in: [{"k":"w","l":"Words you read","t":"num","u":"","d":"1000"},{"k":"t","l":"Time taken","t":"text","d":"4:00"},{"k":"p","l":"Pages in the book","t":"num","u":"","d":"300"},{"k":"k","l":"Words on a page","opt":1,"t":"num","u":"","d":"275"}],
    out: [{"k":"s","l":"Reading speed","u":"words/min"},{"k":"T","l":"Time for the book","u":""}],
    calc: ({ w, t, p, k }) => { const s = w/secs(t)*60; const T = hm(p*k/(w/secs(t)*60)); return [s, T]; },
  },
  "audiobook-speed-calculator": {
    in: [{"k":"h","l":"Audiobook length","t":"num","u":"h","d":"10"},{"k":"s","l":"Speed","t":"pick","o":[["1.25 times",1.25],["1.5 times",1.5],["1.75 times",1.75],["2 times",2],["0.75 times",0.75]]},{"k":"d","l":"Listening a day","opt":1,"t":"num","u":"min","d":"45"}],
    out: [{"k":"t","l":"New length","u":""},{"k":"v","l":"Time saved","u":""},{"k":"n","l":"Days to finish","u":""}],
    calc: ({ h, s, d }) => { const t = hm(h*60/s); const v = hm(h*60-h*60/s); const n = ceil(h*60/s/d); return [t, v, n]; },
  },
  "podcasts-calculator": {
    solve: ["l","s","t"],
    in: [{"k":"l","l":"Episode length","t":"num","u":"min","d":"45"},{"k":"s","l":"Speed","t":"num","u":"","d":"1.25"},{"k":"t","l":"Listening time a day","t":"num","u":"min","d":"60"}],
    out: [{"k":"n","l":"Episodes a week","u":""},{"k":"y","l":"Episodes a year","u":""}],
    calc: ({ l, s, t }) => { const n = t*7*s/l; const y = t*365*s/l; return [n, y]; },
  },
  "book-challenge-calculator": {
    solve: ["b","p","d"],
    in: [{"k":"b","l":"Books to read","t":"num","u":"","d":"24"},{"k":"p","l":"Pages in each","t":"num","u":"","d":"300"},{"k":"d","l":"Days left","t":"num","u":"","d":"365"},{"k":"s","l":"Pages an hour","opt":1,"t":"num","u":"","d":"40"}],
    out: [{"k":"n","l":"Pages a day","u":""},{"k":"m","l":"Minutes a day","u":"min"}],
    calc: ({ b, p, d, s }) => { const n = b*p/d; const m = b*p/d/s*60; return [n, m]; },
  },
  "read-an-authors-books-calculator": {
    solve: ["b","p","s","m"],
    in: [{"k":"b","l":"Books","t":"num","u":"","d":"12"},{"k":"p","l":"Pages in each","t":"num","u":"","d":"280"},{"k":"s","l":"Pages an hour","t":"num","u":"","d":"40"},{"k":"m","l":"Reading a day","t":"num","u":"min","d":"30"}],
    out: [{"k":"d","l":"Days needed","u":""},{"k":"h","l":"Hours in all","u":"h"}],
    calc: ({ b, p, s, m }) => { const d = ceil(b*p/s*60/m); const h = b*p/s; return [d, h]; },
  },
  "series-binge-planner": {
    solve: ["s","e","l"],
    in: [{"k":"s","l":"Seasons","t":"num","u":"","d":"5"},{"k":"e","l":"Episodes in each","t":"num","u":"","d":"10"},{"k":"l","l":"Episode length","t":"num","u":"min","d":"45"},{"k":"d","l":"Hours a day","opt":1,"t":"num","u":"h","d":"2"}],
    out: [{"k":"t","l":"Total time","u":"h"},{"k":"n","l":"Days to finish","u":""},{"k":"f","l":"Without breaks","u":""}],
    calc: ({ s, e, l, d }) => { const t = s*e*l/60; const n = ceil(s*e*l/60/d); const f = `${floor(s*e*l/1440)} days, ${floor(mod(s*e*l,1440)/60)} hours`; return [t, n, f]; },
  },
  "typing-speed-gwam-calculator": {
    solve: ["c","t"],
    in: [{"k":"c","l":"Characters typed","t":"num","u":"","d":"1500"},{"k":"t","l":"Time","t":"num","u":"min","d":"5"},{"k":"e","l":"Mistakes","opt":1,"t":"num","u":"","d":"4"}],
    out: [{"k":"g","l":"Gross words a minute","u":""},{"k":"n","l":"Net words a minute","u":""},{"k":"a","l":"Accuracy","u":"%"}],
    calc: ({ c, t, e }) => { const g = c/5/t; const n = c/5/t-e/t; const a = (c/5-e)/(c/5)*100; return [g, n, a]; },
  },
  "keystrokes-per-hour-calculator": {
    solve: ["k","t"],
    in: [{"k":"k","l":"Keystrokes","t":"num","u":"","d":"5000"},{"k":"t","l":"Time","t":"num","u":"min","d":"30"},{"k":"e","l":"Mistakes","opt":1,"t":"num","u":"","d":"50"}],
    out: [{"k":"h","l":"Keystrokes an hour","u":""},{"k":"n","l":"Correct keystrokes an hour","u":""},{"k":"w","l":"Words a minute","u":""}],
    calc: ({ k, t, e }) => { const h = k/t*60; const n = (k-e)/t*60; const w = k/t/5; return [h, n, w]; },
  },
  "screen-time-swap-calculator": {
    solve: ["m"],
    in: [{"k":"m","l":"Screen time a day","t":"num","u":"min","d":"120"},{"k":"w","l":"Weight","opt":1,"t":"num","u":"kg","d":"70"}],
    out: [{"k":"h","l":"Hours a year","u":"h"},{"k":"b","l":"Books you could read","u":""},{"k":"k","l":"Distance you could walk","u":"km"},{"k":"c","l":"Calories you could burn walking","u":"kcal"},{"k":"l","l":"Share of the day you are awake","u":"%"}],
    calc: ({ m, w }) => { const h = m*365/60; const b = floor(m*365/60/7); const k = m*365/60*4.8; const c = m*365*3.5*3.5*w/200; const l = m/960*100; return [h, b, k, c, l]; },
  },
  "phone-data-use-calculator": {
    in: [{"k":"v","l":"Video a day","opt":1,"t":"num","u":"min","d":"30"},{"k":"q","l":"Video quality","t":"pick","o":[["Normal (0.7 GB an hour)",0.7],["Low (0.3 GB an hour)",0.3],["HD (3 GB an hour)",3],["4K (7 GB an hour)",7]]},{"k":"m","l":"Music a day","opt":1,"t":"num","u":"min","d":"60"},{"k":"s","l":"Social media a day","opt":1,"t":"num","u":"min","d":"45"},{"k":"b","l":"Browsing a day","opt":1,"t":"num","u":"min","d":"30"},{"k":"c","l":"Video calls a day","opt":1,"t":"num","u":"min","d":"10"}],
    out: [{"k":"D","l":"Data a month","u":"GB"}],
    calc: ({ v, q, m, s, b, c }) => { const D = (v/60*q+m/60*0.07+s/60*0.7+b/60*0.06+c/60*1)*30.4; return [D]; },
  },
  "headphone-power-calculator": {
    solve: ["s","P"],
    in: [{"k":"s","l":"Sensitivity","t":"num","u":"dB for 1 mW","d":"100"},{"k":"P","l":"Power","t":"num","u":"mW","d":"10"},{"k":"R","l":"Headphone resistance","opt":1,"t":"num","u":"Ω","d":"32"}],
    out: [{"k":"L","l":"Loudness","u":"dB"},{"k":"V","l":"Voltage","u":"V"},{"k":"t","l":"Safe listening time a day","u":"h"}],
    note: "Loud sound harms your hearing for good. Stay near 80 dB for long listening.",
    calc: ({ s, P, R }) => { const L = s+10*log10(P); const V = sqrt(P/1000*R); const t = min(24,8/2**((s+10*log10(P)-85)/3)); return [L, V, t]; },
  },
  "flight-radiation-calculator": {
    solve: ["h"],
    in: [{"k":"h","l":"Flight hours","t":"num","u":"h","d":"10"},{"k":"r","l":"Radiation each hour","t":"pick","o":[["Long flight, high up (6)",6],["Short flight (3)",3],["Over the poles (9)",9]]},{"k":"n","l":"Flights a year","opt":1,"t":"num","u":"","d":"2"}],
    out: [{"k":"D","l":"Each flight","u":"µSv"},{"k":"y","l":"In a year","u":"µSv"},{"k":"c","l":"Same as chest X-rays","u":""}],
    note: "Everyone gets about 2,400 µSv a year from nature.",
    calc: ({ h, r, n }) => { const D = h*r; const y = h*r*n; const c = h*r*n/20; return [D, y, c]; },
  },
  "socks-lost-in-the-wash-calculator": {
    solve: ["w","t","s","a","p"],
    in: [{"k":"w","l":"Loads a week","t":"num","u":"","d":"3"},{"k":"t","l":"Kinds of wash each week","t":"num","u":"","d":"2"},{"k":"s","l":"Socks in each load","t":"num","u":"","d":"8"},{"k":"a","l":"How closely you check, from 1 to 5","t":"num","u":"","d":"3"},{"k":"p","l":"How much you like washing, from 1 to 5","t":"num","u":"","d":"2"}],
    out: [{"k":"i","l":"Sock loss score","u":""}],
    note: "From a light-hearted British study made for a washing machine maker.",
    calc: ({ w, t, s, a, p }) => { const i = (w*2+t*s)-p*a; return [i]; },
  },
  "love-equation-calculator": {
    solve: ["P","g","a","s","l","m","k"],
    in: [{"k":"P","l":"People in your city","t":"num","u":"","d":"1000000"},{"k":"g","l":"The gender you like","t":"num","u":"%","d":"50"},{"k":"a","l":"The right age","t":"num","u":"%","d":"20"},{"k":"s","l":"Single","t":"num","u":"%","d":"40"},{"k":"l","l":"You would like them","t":"num","u":"%","d":"10"},{"k":"m","l":"They would like you","t":"num","u":"%","d":"10"},{"k":"k","l":"Get along","t":"num","u":"%","d":"25"}],
    out: [{"k":"n","l":"Possible matches","u":""},{"k":"c","l":"One in","u":""}],
    calc: ({ P, g, a, s, l, m, k }) => { const n = P*g*a*s*l*m*k/1e12; const c = 1e12/(g*a*s*l*m*k); return [n, c]; },
  },
  "wizard-money-calculator": {
    solve: ["g"],
    in: [{"k":"g","l":"Galleons","t":"num","u":"","d":"1"},{"k":"s","l":"Sickles","opt":1,"t":"num","u":"","d":"0"},{"k":"k","l":"Knuts","opt":1,"t":"num","u":"","d":"0"},{"k":"r","l":"Value of a Galleon","opt":1,"t":"num","u":"$","d":"7"}],
    out: [{"k":"n","l":"In Knuts","u":""},{"k":"S","l":"In Sickles","u":""},{"k":"v","l":"Value","u":"$"}],
    calc: ({ g, s, k, r }) => { const n = g*493+s*29+k; const S = (g*493+s*29+k)/29; const v = (g*493+s*29+k)/493*r; return [n, S, v]; },
  },
  "gmat-score": {
    solve: ["q","v","d"],
    in: [{"k":"q","l":"Quantitative (60 to 90)","t":"num","u":"","d":"80"},{"k":"v","l":"Verbal (60 to 90)","t":"num","u":"","d":"82"},{"k":"d","l":"Data insights (60 to 90)","t":"num","u":"","d":"78"}],
    out: [{"k":"T","l":"Total score","u":""}],
    note: "An estimate from the published scale of 205 to 805.",
    calc: ({ q, v, d }) => { const T = clamp(round(((q+v+d-180)*20/3+205-5)/10)*10+5,205,805); return [T]; },
  },
  "acceptance-rate-calculator": {
    solve: ["a","n"],
    in: [{"k":"a","l":"Accepted","t":"num","u":"","d":"1200"},{"k":"n","l":"Applied","t":"num","u":"","d":"15000"}],
    out: [{"k":"r","l":"Acceptance rate","u":"%"},{"k":"o","l":"One in","u":""}],
    calc: ({ a, n }) => { const r = a/n*100; const o = n/a; return [r, o]; },
  },
  "dollars-in-words-calculator": {
    in: [{"k":"a","l":"Amount","t":"num","u":"$","d":"1250.75"}],
    out: [{"k":"w","l":"In words","u":""}],
    calc: ({ a }) => { const W = n=>{const o=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],t=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"]; const h=k=>[k>=100 ? o[floor(k/100)]+" hundred" : "",k%100 ? (k%100<20 ? o[k%100] : t[floor(k%100/10)]+(k%10 ? "-"+o[k%10] : "")) : ""].filter(Boolean).join(" and "); if(!n)return "zero"; const p=[]; ["","thousand","million","billion","trillion"].forEach((s,i)=>{const k=floor(n/1000**i)%1000; if(k)p.unshift(h(k)+(s ? " "+s : ""));}); return p.join(" ");}; const w = (()=>{const c=round(a*100);const s=`${W(floor(c/100))} and ${String(c%100).padStart(2,"0")}/100`;return s[0].toUpperCase()+s.slice(1);})(); return [w]; },
  },
  "bold-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Bold","u":""},{"k":"s","l":"Bold with serifs","u":""}],
    calc: ({ t }) => { const r = font(t,0x1D5D4,0x1D5EE,0x1D7EC); const s = font(t,0x1D400,0x1D41A,0x1D7CE); return [r, s]; },
  },
  "italic-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Italic","u":""},{"k":"b","l":"Bold italic","u":""}],
    calc: ({ t }) => { const r = font(t,0x1D608,0x1D622); const b = font(t,0x1D63C,0x1D656); return [r, b]; },
  },
  "cursive-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Cursive","u":""}],
    calc: ({ t }) => { const r = font(t,0x1D4D0,0x1D4EA); return [r]; },
  },
  "gothic-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Gothic","u":""}],
    calc: ({ t }) => { const r = font(t,0x1D56C,0x1D586); return [r]; },
  },
  "small-caps-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Small caps","u":""}],
    calc: ({ t }) => { const r = swapLetters(t,"abcdefghijklmnopqrstuvwxyz","ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ"); return [r]; },
  },
  "superscript-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"x2 + y2"}],
    out: [{"k":"r","l":"Superscript","u":""}],
    calc: ({ t }) => { const r = swapLetters(t.toLowerCase(),"0123456789+-=()abcdefghijklmnoprstuvwxyz","⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ"); return [r]; },
  },
  "subscript-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"H2O"}],
    out: [{"k":"r","l":"Subscript numbers","u":""},{"k":"a","l":"Letters too","u":""}],
    calc: ({ t }) => { const r = swapLetters(t,"0123456789+-=()","₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎"); const a = swapLetters(t.toLowerCase(),"0123456789+-=()aehijklmnoprstuvx","₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ"); return [r, a]; },
  },
  "underline-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Underlined","u":""},{"k":"d","l":"Double underlined","u":""}],
    calc: ({ t }) => { const r = eachLetter(t,"\u0332"); const d = eachLetter(t,"\u0333"); return [r, d]; },
  },
  "strikethrough-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Old price"}],
    out: [{"k":"r","l":"Crossed out","u":""},{"k":"s","l":"Slashed","u":""}],
    calc: ({ t }) => { const r = eachLetter(t,"\u0336"); const s = eachLetter(t,"\u0338"); return [r, s]; },
  },
  "upside-down-text-generator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Upside down","u":""}],
    calc: ({ t }) => { const r = [...swapLetters(t,"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890.,'?!()[]_","ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀qƆpƎℲפHIſʞ˥WNOԀQɹS┴∩ΛMX⅄ZƖᄅƐㄣϛ9ㄥ860˙',¿¡)(][‾")].reverse().join(""); return [r]; },
  },
  "mirror-text-converter": {
    in: [{"k":"t","l":"Your text","t":"long","d":"Hello world"}],
    out: [{"k":"r","l":"Mirrored","u":""},{"k":"b","l":"Backwards","u":""}],
    calc: ({ t }) => { const r = [...swapLetters(t,"abcdefghjklmnpqrstuyzABCDEFGJKLNPQRSZ?()[]","ɒdɔbɘʇǫʜꞁʞlmnqpɿꙅƚuʏzAᗺƆᗡƎꟻӘႱꓘ⅃ИꟼϘЯƧZ⸮)(][")].reverse().join(""); const b = [...t].reverse().join(""); return [r, b]; },
  },
  "wingdings-translator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"HELLO"}],
    out: [{"k":"r","l":"Symbols","u":""}],
    calc: ({ t }) => { const r = swapLetters(t.toUpperCase(),"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","✌👌👍👎☜☞☝☟✋☺😐☹💣☠⚐🏱✈☼💧❄🕆✞🕈✠✡☪📁📂📄🗏🗐🗄⌛🖮🖰🖲"); return [r]; },
  },
  "sentence-case-converter": {
    in: [{"k":"t","l":"Your text","t":"long","d":"THIS IS A TEST. IT WORKS WELL!"}],
    out: [{"k":"r","l":"Sentence case","u":""}],
    calc: ({ t }) => { const r = t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/\bi\b/g,"I"); return [r]; },
  },
  "title-case-converter": {
    in: [{"k":"t","l":"Your title","t":"long","d":"the lord of the dance"}],
    out: [{"k":"r","l":"Title case","u":""},{"k":"e","l":"Every word","u":""}],
    calc: ({ t }) => { const r = (()=>{const s=new Set("a an and as at but by for if in nor of off on or per so the to up via yet".split(" "));const w=t.toLowerCase().split(/\s+/).filter(Boolean);return w.map((x,i)=>i&&i<w.length-1&&s.has(x) ? x : x[0].toUpperCase()+x.slice(1)).join(" ");})(); const e = t.toLowerCase().replace(/(^|\s)(\S)/g,(_,a,b)=>a+b.toUpperCase()); return [r, e]; },
  },
  "capital-case-converter": {
    in: [{"k":"t","l":"Your text","t":"long","d":"hello big world"}],
    out: [{"k":"r","l":"Capital case","u":""},{"k":"u","l":"All capitals","u":""}],
    calc: ({ t }) => { const r = t.toLowerCase().replace(/(^|\s)(\S)/g,(_,a,b)=>a+b.toUpperCase()); const u = t.toUpperCase(); return [r, u]; },
  },
  "t9-to-text-converter": {
    in: [{"k":"t","l":"Key presses (space between letters)","t":"long","d":"44 33 555 555 666"}],
    out: [{"k":"r","l":"Text","u":""}],
    calc: ({ t }) => { const r = t.trim().split(/\s+/).map(p=>{if(/^0+$/.test(p))return " ";const k={2:"ABC",3:"DEF",4:"GHI",5:"JKL",6:"MNO",7:"PQRS",8:"TUV",9:"WXYZ"}[p[0]];need(k&&/^(.)\1*$/.test(p),"Put a space between letters, like 44 33.");return k[(p.length-1)%k.length];}).join(""); return [r]; },
  },
  "letters-to-numbers-calculator": {
    in: [{"k":"t","l":"Your text","t":"long","d":"HELLO"}],
    out: [{"k":"r","l":"Numbers","u":""},{"k":"s","l":"Sum","u":""}],
    calc: ({ t }) => { const r = [...t.toUpperCase()].map(c=>/[A-Z]/.test(c) ? c.charCodeAt(0)-64 : /\s/.test(c) ? "/" : c).join(" "); const s = sum([...t.toUpperCase()].filter(c=>/[A-Z]/.test(c)).map(c=>c.charCodeAt(0)-64)); return [r, s]; },
  },
  "numbers-to-letters-calculator": {
    in: [{"k":"t","l":"Numbers","t":"long","d":"8 5 12 12 15"}],
    out: [{"k":"r","l":"Letters","u":""}],
    calc: ({ t }) => { const r = t.split(/[\s,-]+/).filter(Boolean).map(x=>+x>=1&&+x<=26 ? String.fromCharCode(64+ +x) : x==="/" ? " " : "?").join(""); return [r]; },
  },
};
like(ALL, "add-minutes-calculator", "add-minutes-to-a-time-calculator", {"set":{"t":"14:20","m":"45"}});
like(ALL, "hours-calculator", "add-hours-to-a-time-calculator", {"set":{"t":"10:00","h":"12"}});
like(ALL, "adding-hours-and-minutes-calculator", "add-time-calculator", {"set":{"a":"2:45:00\n1:50:00"}});
like(ALL, "time-calculator", "add-time-calculator", {"set":{"a":"0:25:00\n0:40:00\n1:15:00"},"order":[0,2,1]});
like(ALL, "time-adder-calculator", "add-time-calculator", {"set":{"a":"0:03:45\n0:04:12\n0:02:58"}});
like(ALL, "audiobooks-calculator", "audiobook-speed-calculator", {"set":{"h":"14","s":"1.5 times"},"order":[0,2,1]});
like(ALL, "quarantine-books-calculator", "book-challenge-calculator", {"set":{"b":"5","d":"30"},"solve":["b","p","d"]});
like(ALL, "clock-duration-calculator", "hours-between-two-times-calculator", {"set":{"a":"22:15","b":"06:45"}});
like(ALL, "count-hours-calculator", "hours-between-two-times-calculator", {"set":{"a":"08:30","b":"17:00","c":"30"},"order":[1,0,2]});
like(ALL, "elapsed-time-calculator", "hours-between-two-times-calculator", {"set":{"a":"13:05","b":"15:50"}});
like(ALL, "time-difference-calculator", "hours-between-two-times-calculator", {"set":{"a":"07:20","b":"11:05"}});
like(ALL, "time-in-between-calculator", "hours-between-two-times-calculator", {"set":{"a":"16:40","b":"21:10"},"order":[2,0,1]});
like(ALL, "cm-to-mm-ring-size-converter", "ring-size-calculator", {"set":{"m":"5.4"},"units":{"m":"cm","w":"mm"},"order":[3,0,1,2],"solve":["m"]});
like(ALL, "cm-to-ring-size-converter", "ring-size-calculator", {"set":{"m":"5.7"},"units":{"m":"cm"},"solve":["m"]});
like(ALL, "inches-to-ring-size-converter", "ring-size-calculator", {"set":{"m":"2.2"},"units":{"m":"in"}});
like(ALL, "mm-to-ring-size-converter", "ring-size-calculator", {"set":{"k":"Across a ring","m":"17.3"},"solve":["m"]});
like(ALL, "curtain-panel-calculator", "curtain-size-calculator", {"set":{"w":"150","p":"117"},"solve":["p"]});
like(ALL, "decimal-time-converter", "hours-to-decimal-calculator", {"set":{"t":"8:20"}});
like(ALL, "time-to-decimal-calculator", "hours-to-decimal-calculator", {"set":{"t":"6:36"}});
like(ALL, "fuel-mileage-calculator", "fuel-consumption-calculator", {"set":{"d":"620","f":"45"},"order":[2,1,0,3],"solve":["d","f"]});
like(ALL, "gas-calculator", "fuel-consumption-calculator", {"set":{"d":"300","f":"24"},"order":[3,0,1,2],"solve":["d","f"]});
like(ALL, "mpg-calculator", "fuel-consumption-calculator", {"set":{"d":"350","f":"10"},"units":{"d":"mi","f":"US gal"},"order":[1,0,2,3],"solve":["d","f"]});
like(ALL, "time-to-hours-converter", "decimal-hours-to-hours-and-minutes", {"set":{"d":"3.4"}});
like(ALL, "olga-tokarczuk-books-calculator", "read-an-authors-books-calculator", {"set":{"b":"8","p":"350"},"solve":["b","p","s","m"]});
like(ALL, "minute-calculator", "minutes-between-two-times-calculator", {"set":{"a":"11:35","b":"12:20"}});
like(ALL, "social-media-time-alternatives-calculator", "screen-time-swap-calculator", {"set":{"m":"145"},"solve":["m"]});
like(ALL, "tiktok-time-alternatives-calculator", "screen-time-swap-calculator", {"set":{"m":"95"},"order":[1,0,2,3,4],"solve":["m"]});
like(ALL, "tv-alternatives-calculator", "screen-time-swap-calculator", {"set":{"m":"180"},"order":[2,3,0,1,4],"solve":["m"]});
export default ALL;
