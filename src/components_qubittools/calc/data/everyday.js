// Made from calculators/everyday.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { like } from "../like.js";
import { addMonths, band, dateOf, day, easterDay, fail, hms, int, longDate, mins, mod, need, nextDate, plural, round, workdays, ymd, ymdText } from "../lib.js";
const { abs, floor, max, min } = Math;
const ALL = {
  "30-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*30); const w = 30/7; const b = k>0 ? workdays(day(d),day(d)+30) : workdays(day(d)-30,day(d)); return [r, w, b]; },
  },
  "45-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*45); const w = 45/7; const b = k>0 ? workdays(day(d),day(d)+45) : workdays(day(d)-45,day(d)); return [r, w, b]; },
  },
  "60-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*60); const w = 60/7; const b = k>0 ? workdays(day(d),day(d)+60) : workdays(day(d)-60,day(d)); return [r, w, b]; },
  },
  "90-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*90); const w = 90/7; const b = k>0 ? workdays(day(d),day(d)+90) : workdays(day(d)-90,day(d)); return [r, w, b]; },
  },
  "100-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*100); const w = 100/7; const b = k>0 ? workdays(day(d),day(d)+100) : workdays(day(d)-100,day(d)); return [r, w, b]; },
  },
  "120-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*120); const w = 120/7; const b = k>0 ? workdays(day(d),day(d)+120) : workdays(day(d)-120,day(d)); return [r, w, b]; },
  },
  "180-days-from-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"w","l":"Same as","u":"weeks"},{"k":"b","l":"Working days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(day(d)+k*180); const w = 180/7; const b = k>0 ? workdays(day(d),day(d)+180) : workdays(day(d)-180,day(d)); return [r, w, b]; },
  },
  "days-until-christmas": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),12,25)-day(d); const w = `${plural(floor((nextDate(day(d),12,25)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),12,25)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),12,25)); return [n, w, f]; },
  },
  "days-until-valentines-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),2,14)-day(d); const w = `${plural(floor((nextDate(day(d),2,14)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),2,14)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),2,14)); return [n, w, f]; },
  },
  "days-until-new-year": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),1,1)-day(d); const w = `${plural(floor((nextDate(day(d),1,1)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),1,1)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),1,1)); return [n, w, f]; },
  },
  "days-until-december": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),12,1)-day(d); const w = `${plural(floor((nextDate(day(d),12,1)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),12,1)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),12,1)); return [n, w, f]; },
  },
  "days-until-june": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),6,1)-day(d); const w = `${plural(floor((nextDate(day(d),6,1)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),6,1)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),6,1)); return [n, w, f]; },
  },
  "days-until-autumn": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const n = nextDate(day(d),9,22)-day(d); const w = `${plural(floor((nextDate(day(d),9,22)-day(d))/7),"week")}, ${plural(mod(nextDate(day(d),9,22)-day(d),7),"day")}`; const f = longDate(nextDate(day(d),9,22)); return [n, w, f]; },
  },
  "easter-date-calculator": {
    in: [{"k":"y","l":"Year","opt":1,"t":"num","u":"","d":"2027"},{"k":"k","l":"Church","t":"pick","o":[["Western","Western"],["Orthodox","Orthodox"]]}],
    out: [{"k":"e","l":"Easter Sunday","u":""},{"k":"g","l":"Good Friday","u":""},{"k":"p","l":"Pentecost","u":""}],
    calc: ({ y, k }) => { const e = longDate(easterDay(int(y,"The year"),k==="Orthodox")); const g = longDate(easterDay(int(y,"The year"),k==="Orthodox")-2); const p = longDate(easterDay(int(y,"The year"),k==="Orthodox")+49); return [e, g, p]; },
  },
  "add-days-to-a-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"n","l":"Days to add (minus to go back)","t":"num","u":"","d":"10"}],
    out: [{"k":"r","l":"The date is","u":""}],
    calc: ({ d, n }) => { const r = longDate(day(d)+n); return [r]; },
  },
  "6-months-from-a-date-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"today"},{"k":"k","l":"Count","t":"pick","o":[["Forward",1],["Back",-1]]}],
    out: [{"k":"r","l":"The date is","u":""},{"k":"n","l":"Days in between","u":""}],
    calc: ({ d, k }) => { const r = longDate(addMonths(day(d),6*k)); const n = abs(addMonths(day(d),6*k)-day(d)); return [r, n]; },
  },
  "days-between-dates-calculator": {
    in: [{"k":"a","l":"From","t":"date","d":"2026-01-01"},{"k":"b","l":"To","t":"date","d":"2026-12-31"},{"k":"c","l":"Count the last day too","opt":1,"t":"pick","o":[["No",0],["Yes",1]]}],
    out: [{"k":"n","l":"Days","u":""},{"k":"t","l":"Years, months and days","u":""},{"k":"w","l":"Weeks","u":""},{"k":"k","l":"Working days","u":""}],
    calc: ({ a, b, c }) => { const n = abs(day(b)-day(a))+c; const t = ymdText(day(a),day(b)); const w = (abs(day(b)-day(a))+c)/7; const k = workdays(min(day(a),day(b)),max(day(a),day(b))+c); return [n, t, w, k]; },
  },
  "months-between-dates-calculator": {
    in: [{"k":"a","l":"From","t":"date","d":"2026-01-15"},{"k":"b","l":"To","t":"date","d":"2026-12-31"}],
    out: [{"k":"m","l":"Full months","u":""},{"k":"e","l":"Days left over","u":""},{"k":"x","l":"In months exactly","u":""}],
    calc: ({ a, b }) => { const m = ymd(day(a),day(b))[0]*12+ymd(day(a),day(b))[1]; const e = ymd(day(a),day(b))[2]; const x = abs(day(b)-day(a))/30.436875; return [m, e, x]; },
  },
  "years-between-dates-calculator": {
    in: [{"k":"a","l":"From","t":"date","d":"2000-05-20"},{"k":"b","l":"To","t":"date","d":"2026-12-31"}],
    out: [{"k":"y","l":"Full years","u":""},{"k":"t","l":"In full","u":""},{"k":"x","l":"In years exactly","u":""}],
    calc: ({ a, b }) => { const y = ymd(day(a),day(b))[0]; const t = ymdText(day(a),day(b)); const x = abs(day(b)-day(a))/365.2425; return [y, t, x]; },
  },
  "weeks-between-dates-calculator": {
    in: [{"k":"a","l":"From","t":"date","d":"2026-01-01"},{"k":"b","l":"To","t":"date","d":"2026-12-31"}],
    out: [{"k":"w","l":"Weeks","u":""},{"k":"e","l":"Days left over","u":""}],
    calc: ({ a, b }) => { const w = floor(abs(day(b)-day(a))/7); const e = abs(day(b)-day(a))%7; return [w, e]; },
  },
  "day-of-the-year-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"2026-12-31"}],
    out: [{"k":"n","l":"Day number","u":""},{"k":"l","l":"Days left in the year","u":""},{"k":"w","l":"Week number","u":""}],
    calc: ({ d }) => { const y = dateOf(day(d)).getUTCFullYear(); const n = day(d)-day(`${y}-01-01`)+1; const l = day(`${y}-12-31`)-day(d); const w = (()=>{const t=day(d)+3-mod(day(d)+3,7);const q=dateOf(t).getUTCFullYear();return 1+floor((t-day(`${q}-01-01`))/7);})(); return [n, l, w]; },
  },
  "day-of-the-week-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"2000-01-01"}],
    out: [{"k":"w","l":"Day","u":""}],
    calc: ({ d }) => { const w = dateOf(day(d)).toLocaleDateString("en-GB",{weekday:"long",timeZone:"UTC"}); return [w]; },
  },
  "business-days-calculator": {
    in: [{"k":"a","l":"From","t":"date","d":"2026-12-01"},{"k":"b","l":"To","t":"date","d":"2026-12-31"},{"k":"h","l":"Public holidays on weekdays","opt":1,"t":"num","u":"","d":"1"}],
    out: [{"k":"n","l":"Working days","u":""},{"k":"w","l":"Weekend days","u":""}],
    calc: ({ a, b, h }) => { const n = workdays(day(a),day(b)+1)-h; const w = day(b)+1-day(a)-workdays(day(a),day(b)+1); return [n, w]; },
  },
  "deadline-calculator": {
    in: [{"k":"d","l":"Start","t":"date","d":"today"},{"k":"n","l":"Time allowed","t":"num","u":"","d":"30"},{"k":"u","l":"Unit","t":"pick","o":[["Days","Days"],["Working days","Working days"],["Weeks","Weeks"],["Months","Months"]]}],
    out: [{"k":"r","l":"Deadline","u":""}],
    calc: ({ d, n, u }) => { const r = longDate(u==="Days" ? day(d)+n : u==="Weeks" ? day(d)+7*n : u==="Months" ? addMonths(day(d),round(n)) : (()=>{let k=day(d),i=0; need(n<=10000,"Use 10,000 days or fewer."); while(i<n){k++; if(![0,6].includes(mod(k+4,7)))i++;} return k;})()); return [r]; },
  },
  "expiration-date-calculator": {
    in: [{"k":"d","l":"Made or opened on","t":"date","d":"today"},{"k":"n","l":"Keeps for","t":"num","u":"","d":"6"},{"k":"u","l":"Unit","t":"pick","o":[["Months","Months"],["Days","Days"],["Weeks","Weeks"],["Years","Years"]]}],
    out: [{"k":"r","l":"Use before","u":""}],
    calc: ({ d, n, u }) => { const r = longDate(u==="Days" ? day(d)+n : u==="Weeks" ? day(d)+7*n : addMonths(day(d),round(u==="Years" ? n*12 : n))); return [r]; },
  },
  "bc-to-ad": {
    solve: ["a","b"],
    in: [{"k":"a","l":"Year BC","t":"num","u":"","d":"44"},{"k":"b","l":"Year AD","t":"num","u":"","d":"2026"}],
    out: [{"k":"y","l":"Years between","u":""}],
    note: "There was no year 0: 1 BC was followed by AD 1.",
    calc: ({ a, b }) => { const y = a+b-1; return [y]; },
  },
  "palindrome-date-calculator": {
    in: [{"k":"d","l":"From","t":"date","d":"2026-01-01"},{"k":"f","l":"Format","t":"pick","o":[["Day, month, year","Day, month, year"],["Month, day, year","Month, day, year"],["Year, month, day","Year, month, day"]]}],
    out: [{"k":"r","l":"Next one","u":""},{"k":"s","l":"Written as","u":""},{"k":"n","l":"Days away","u":""}],
    calc: ({ d, f }) => { const P = (()=>{let k=day(d);for(let i=0;i<400000;i++,k++){const x=dateOf(k).toISOString().slice(0,10).split("-");if(x.length!==3)break;const s=f[0]==="D" ? x[2]+x[1]+x[0] : f[0]==="M" ? x[1]+x[2]+x[0] : x.join("");if(s===[...s].reverse().join(""))return [k,s];}return fail("No such date found.");})(); const r = longDate(P[0]); const s = P[1]; const n = P[0]-day(d); return [r, s, n]; },
  },
  "anniversary-calculator": {
    in: [{"k":"d","l":"Start date","t":"date","d":"2016-06-18"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"y","l":"Time together","u":""},{"k":"n","l":"Days together","u":""},{"k":"k","l":"Days to the next anniversary","u":""},{"k":"g","l":"Traditional gift","u":""}],
    calc: ({ d, t }) => { const y = ymdText(day(d),day(t)); const n = day(t)-day(d); const k = nextDate(day(t),dateOf(day(d)).getUTCMonth()+1,dateOf(day(d)).getUTCDate())-day(t); const g = ({1:"Paper",2:"Cotton",3:"Leather",4:"Fruit or flowers",5:"Wood",6:"Iron",7:"Wool or copper",8:"Bronze",9:"Pottery",10:"Tin",11:"Steel",12:"Silk",13:"Lace",14:"Ivory (or elephant themed)",15:"Crystal",20:"China",25:"Silver",30:"Pearl",40:"Ruby",50:"Gold",60:"Diamond"})[ymd(day(d),day(t))[0]+1]||"No set gift for the next one"; return [y, n, k, g]; },
  },
  "wedding-countdown-calculator": {
    in: [{"k":"w","l":"Wedding day","t":"date","d":"2027-06-19"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days to go","u":""},{"k":"k","l":"Weeks","u":""},{"k":"i","l":"Send the invitations by","u":""},{"k":"r","l":"Ask for replies by","u":""}],
    calc: ({ w, t }) => { const n = day(w)-day(t); const k = (day(w)-day(t))/7; const i = longDate(day(w)-56); const r = longDate(day(w)-28); return [n, k, i, r]; },
  },
  "vacation-countdown-calculator": {
    in: [{"k":"v","l":"Holiday starts","t":"date","d":"2027-07-10"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days to go","u":""},{"k":"k","l":"Working days left","u":""},{"k":"s","l":"Nights to sleep","u":""}],
    calc: ({ v, t }) => { const n = day(v)-day(t); const k = workdays(day(t),day(v)); const s = day(v)-day(t); return [n, k, s]; },
  },
  "retirement-countdown-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1970-03-15"},{"k":"a","l":"Retirement age","t":"num","u":"years","d":"67"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"d","l":"Retirement date","u":""},{"k":"n","l":"Time left","u":""},{"k":"k","l":"Working days left","u":""}],
    calc: ({ b, a, t }) => { const r = addMonths(day(b),round(a*12)); const d = longDate(r); const n = r>day(t) ? ymdText(day(t),r) : "You have reached it"; const k = r>day(t) ? workdays(day(t),r) : 0; return [d, n, k]; },
  },
  "pregnancy-countdown-calculator": {
    in: [{"k":"b","l":"Due date","t":"date","d":"2027-04-15"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days to go","u":""},{"k":"w","l":"You are at","u":""},{"k":"s","l":"Trimester","u":""}],
    calc: ({ b, t }) => { const n = day(b)-day(t); const w = `${floor((280-(day(b)-day(t)))/7)} weeks, ${mod(280-(day(b)-day(t)),7)} days`; const s = band(280-(day(b)-day(t)),[98,"First"],[196,"Second"],["Third"]); return [n, w, s]; },
  },
  "hour-countdown-calculator": {
    in: [{"k":"a","l":"From date","t":"date","d":"today"},{"k":"b","l":"From time","t":"time","d":"09:00"},{"k":"c","l":"To date","t":"date","d":"2027-01-01"},{"k":"e","l":"To time","t":"time","d":"00:00"}],
    out: [{"k":"h","l":"Hours","u":"h"},{"k":"t","l":"Days, hours and minutes","u":""}],
    calc: ({ a, b, c, e }) => { const m = (day(c)-day(a))*1440+mins(e)-mins(b); const h = m/60; const t = `${floor(m/1440)} days, ${floor(mod(m,1440)/60)} hours, ${mod(m,60)} minutes`; return [h, t]; },
  },
  "mayan-calendar-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"2012-12-21"}],
    out: [{"k":"l","l":"Long count","u":""},{"k":"z","l":"Tzolkin","u":""},{"k":"h","l":"Haab","u":""}],
    calc: ({ d }) => { const n = day(d)+2440588-584283; const l = [144000,7200,360,20,1].map((k,i)=>floor(i ? n%[144000,7200,360,20][i-1]/k : n/k)).join("."); const z = `${mod(n+3,13)+1} ${["Imix","Ik","Akbal","Kan","Chicchan","Cimi","Manik","Lamat","Muluc","Oc","Chuen","Eb","Ben","Ix","Men","Cib","Caban","Etznab","Cauac","Ahau"][mod(n+19,20)]}`; const h = (()=>{const k=mod(n+348,365);return `${k%20} ${["Pop","Uo","Zip","Zotz","Tzec","Xul","Yaxkin","Mol","Chen","Yax","Zac","Ceh","Mac","Kankin","Muan","Pax","Kayab","Cumku","Uayeb"][floor(k/20)]}`;})(); return [l, z, h]; },
  },
  "sidereal-time-calculator": {
    in: [{"k":"d","l":"Date","t":"date","d":"2026-06-21"},{"k":"t","l":"Time (UTC)","t":"time","d":"00:00"},{"k":"l","l":"Longitude (west is negative)","t":"num","u":"°","d":"0"}],
    out: [{"k":"s","l":"Local sidereal time","u":""},{"k":"u","l":"Greenwich sidereal time","u":""}],
    calc: ({ d, t, l }) => { const D = day(d)+2440587.5+mins(t)/1440-2451545; const g = mod(18.697374558+24.06570982441908*D,24); const s = hms(mod(g+l/15,24)*3600); const u = hms(g*3600); return [s, u]; },
  },
  "age-in-days-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in days","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = floor(day(t)-day(b)); const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "age-in-weeks-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in weeks","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = floor((day(t)-day(b))/7); const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "age-in-hours-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in hours","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = floor((day(t)-day(b))*24); const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "age-in-minutes-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in minutes","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = floor((day(t)-day(b))*1440); const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "age-in-seconds-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in seconds","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = floor((day(t)-day(b))*86400); const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "age-in-months-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"On this date","t":"date","d":"today"}],
    out: [{"k":"a","l":"Age in months","u":""},{"k":"y","l":"In years, months and days","u":""}],
    calc: ({ b, t }) => { const a = ymd(day(b),day(t))[0]*12+ymd(day(b),day(t))[1]; const y = ymdText(day(b),day(t)); return [a, y]; },
  },
  "chronological-age-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2018-03-15"},{"k":"t","l":"Test date","t":"date","d":"2026-12-01"}],
    out: [{"k":"a","l":"Age","u":""},{"k":"s","l":"Short form","u":""}],
    calc: ({ b, t }) => { const a = ymdText(day(b),day(t)); const s = ymd(day(b),day(t)).join(";"); return [a, s]; },
  },
  "how-old-was-i-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1990-07-20"},{"k":"t","l":"That day","t":"date","d":"2001-09-11"}],
    out: [{"k":"a","l":"You were","u":""}],
    calc: ({ b, t }) => { const a = day(t)<day(b) ? "Not born yet" : ymdText(day(b),day(t)); return [a]; },
  },
  "baby-age-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2026-08-01"},{"k":"t","l":"Today","t":"date","d":"today"},{"k":"d","l":"Born early by","opt":1,"t":"num","u":"weeks","d":"0"}],
    out: [{"k":"w","l":"Weeks","u":""},{"k":"m","l":"Months and days","u":""},{"k":"c","l":"Corrected age","u":"weeks"}],
    calc: ({ b, t, d }) => { const w = floor((day(t)-day(b))/7); const m = ymdText(day(b),day(t)); const c = (day(t)-day(b))/7-d; return [w, m, c]; },
  },
  "birth-year-calculator": {
    in: [{"k":"a","l":"Age","t":"num","u":"","d":"30"},{"k":"t","l":"On this date","t":"date","d":"2026-12-22"}],
    out: [{"k":"y","l":"Born in","u":""}],
    calc: ({ a, t }) => { const y = `${dateOf(addMonths(day(t),-12*a)).getUTCFullYear()-1} or ${dateOf(addMonths(day(t),-12*a)).getUTCFullYear()}`; return [y]; },
  },
  "date-of-birth-calculator": {
    in: [{"k":"y","l":"Years","t":"num","u":"","d":"30"},{"k":"m","l":"Months","opt":1,"t":"num","u":"","d":"0"},{"k":"d","l":"Days","opt":1,"t":"num","u":"","d":"0"},{"k":"t","l":"On this date","t":"date","d":"2026-12-22"}],
    out: [{"k":"r","l":"Born on","u":""}],
    calc: ({ y, m, d, t }) => { const r = longDate(addMonths(day(t),-(12*y+m))-d); return [r]; },
  },
  "birth-from-death-date-calculator": {
    in: [{"k":"t","l":"Date of death","t":"date","d":"1890-05-17"},{"k":"y","l":"Years","t":"num","u":"","d":"63"},{"k":"m","l":"Months","opt":1,"t":"num","u":"","d":"4"},{"k":"d","l":"Days","opt":1,"t":"num","u":"","d":"12"}],
    out: [{"k":"r","l":"Born on","u":""}],
    calc: ({ t, y, m, d }) => { const r = longDate(addMonths(day(t),-(12*y+m))-d); return [r]; },
  },
  "age-at-a-birthday-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1990-07-20"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"n","l":"Next birthday","u":""},{"k":"a","l":"You will be","u":""}],
    calc: ({ b, t }) => { const n = longDate(nextDate(day(t),dateOf(day(b)).getUTCMonth()+1,dateOf(day(b)).getUTCDate())); const a = dateOf(nextDate(day(t),dateOf(day(b)).getUTCMonth()+1,dateOf(day(b)).getUTCDate())).getUTCFullYear()-dateOf(day(b)).getUTCFullYear(); return [n, a]; },
  },
  "half-birthday-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1990-01-20"}],
    out: [{"k":"r","l":"Half birthday","u":""}],
    calc: ({ b }) => { const r = longDate(addMonths(day(b),6)).replace(/^\S+ /,"").replace(/ \d+$/,""); return [r]; },
  },
  "korean-age-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1995-05-20"},{"k":"t","l":"Today","t":"date","d":"2026-12-22"}],
    out: [{"k":"k","l":"Korean age","u":""},{"k":"i","l":"International age","u":""}],
    note: "South Korea has used the international age in law since June 2023.",
    calc: ({ b, t }) => { const k = dateOf(day(t)).getUTCFullYear()-dateOf(day(b)).getUTCFullYear()+1; const i = ymd(day(b),day(t))[0]; return [k, i]; },
  },
  "lunar-age-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"1995-01-10"},{"k":"t","l":"Today","t":"date","d":"2026-12-22"}],
    out: [{"k":"a","l":"Lunar age","u":""},{"k":"y","l":"Lunar birth year","u":""}],
    calc: ({ b, t }) => { const c = k=>Number(new Intl.DateTimeFormat("en-u-ca-chinese",{year:"numeric",timeZone:"UTC"}).formatToParts(dateOf(k)).find(p=>p.type==="relatedYear").value); const a = c(day(t))-c(day(b))+1; const y = c(day(b)); return [a, y]; },
  },
  "age-on-other-planets-calculator": {
    in: [{"k":"b","l":"Date of birth","t":"date","d":"2000-01-01"},{"k":"t","l":"Today","t":"date","d":"today"}],
    out: [{"k":"m","l":"Mars","u":""},{"k":"v","l":"Venus","u":""},{"k":"e","l":"Mercury","u":""},{"k":"j","l":"Jupiter","u":""},{"k":"s","l":"Saturn","u":""},{"k":"u","l":"Uranus","u":""},{"k":"n","l":"Neptune","u":""}],
    calc: ({ b, t }) => { const d = day(t)-day(b); const m = d/686.98; const v = d/224.701; const e = d/87.969; const j = d/4332.59; const s = d/10759.22; const u = d/30688.5; const n = d/60182; return [m, v, e, j, s, u, n]; },
  },
};
like(ALL, "number-days-calculator", "add-days-to-a-date-calculator", {"set":{"n":"90"}});
like(ALL, "days-old-calculator", "age-in-days-calculator", {"set":{"b":"1995-06-15"}});
like(ALL, "how-many-days-have-i-been-alive-calculator", "age-in-days-calculator", {"set":{"b":"1990-03-21"}});
like(ALL, "age-in-years-months-and-days-calculator", "chronological-age-calculator", {"set":{"b":"2001-09-08"}});
like(ALL, "date-to-date-calculator", "days-between-dates-calculator", {"set":{"a":"2026-03-01","b":"2026-09-15"},"order":[1,0,2,3]});
like(ALL, "day-counter", "days-between-dates-calculator", {"set":{"c":"Yes","a":"2026-06-01","b":"2026-08-31"}});
like(ALL, "time-between-dates-calculator", "days-between-dates-calculator", {"set":{"a":"2025-05-10","b":"2026-12-22"},"order":[2,0,3,1]});
like(ALL, "time-until-calculator", "hour-countdown-calculator", {"set":{"c":"2027-06-01","e":"12:00"},"order":[1,0]});
like(ALL, "month-counter", "months-between-dates-calculator", {"set":{"a":"2025-09-01","b":"2026-12-01"},"order":[2,0,1]});
like(ALL, "resolutions-new-year-calculator", "days-until-new-year", {"order":[1,0,2]});
export default ALL;
