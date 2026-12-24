// Made from calculators/countdowns.calc by scripts/build-calculators.mjs. Change that file, not this one.
import { dateOf, day, longDate, mod, nextDate, plural } from "../lib.js";
const { floor } = Math;
export default {
  "days-until-halloween": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),10,31); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-christmas-eve": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),12,24); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-boxing-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),12,26); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-new-years-eve": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),12,31); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-st-patricks-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),3,17); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-april-fools-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),4,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-independence-day-4-july": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),7,4); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-bonfire-night": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,5); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-veterans-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,11); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-juneteenth": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),6,19); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-cinco-de-mayo": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),5,5); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-earth-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),4,22); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-groundhog-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),2,2); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-pi-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),3,14); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-star-wars-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),5,4); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-international-womens-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),3,8); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-world-book-day-unesco": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),4,23); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-labour-day-1-may": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),5,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-bastille-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),7,14); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-canada-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),7,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-australia-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),1,26); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-republic-day-india": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),1,26); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-independence-day-india": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),8,15); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-gandhi-jayanti": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),10,2); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-childrens-day-india": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,14); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-teachers-day-india": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),9,5); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-burns-night": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),1,25); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-st-georges-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),4,23); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-st-andrews-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,30); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-day-of-the-dead": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,2); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-epiphany": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),1,6); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-leap-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = (()=>{ let y=+String(d).slice(0,4); for(let i=0;i<13;i++,y++){ if((y%4===0&&y%100!==0||y%400===0)&&day(`${y}-02-29`)>=day(d)) return day(`${y}-02-29`); } return day(d); })(); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-thanksgiving-us": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-11-01`); return s+mod(4-dateOf(s).getUTCDay(),7)+21; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-thanksgiving-canada": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-10-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+7; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-black-friday": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-11-01`); return s+mod(4-dateOf(s).getUTCDay(),7)+22; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-cyber-monday": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-11-01`); return s+mod(4-dateOf(s).getUTCDay(),7)+25; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-mothers-day-us": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-05-01`); return s+mod(0-dateOf(s).getUTCDay(),7)+7; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-fathers-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-06-01`); return s+mod(0-dateOf(s).getUTCDay(),7)+14; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-martin-luther-king-jr-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-01-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+14; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-presidents-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-02-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+14; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-memorial-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-05-31`); return s-mod(dateOf(s).getUTCDay()-1,7); }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-labor-day-us": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-09-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+0; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-columbus-day": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-10-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+7; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-super-bowl-sunday": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-02-01`); return s+mod(0-dateOf(s).getUTCDay(),7)+7; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-election-day-us": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const at = (y)=>{ const s=day(`${y}-11-01`); return s+mod(1-dateOf(s).getUTCDay(),7)+1; }; const y = +String(d).slice(0,4); const z = (at(y)>=day(d) ? at(y) : at(y+1)); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-friday-the-13th": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = (()=>{ for(let n=day(d),i=0;i<500;i++,n++) if(dateOf(n).getUTCDate()===13&&dateOf(n).getUTCDay()===5) return n; return day(d); })(); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-january": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),1,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-february": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),2,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-march": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),3,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-april": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),4,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-may": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),5,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-july": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),7,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-august": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),8,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-september": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),9,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-october": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),10,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-november": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    calc: ({ d }) => { const z = nextDate(day(d),11,1); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-spring": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    note: "Dates of seasons are for the northern half of the world and move by a day in some years.",
    calc: ({ d }) => { const z = nextDate(day(d),3,20); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-summer": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    note: "Dates of seasons are for the northern half of the world and move by a day in some years.",
    calc: ({ d }) => { const z = nextDate(day(d),6,21); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
  "days-until-winter": {
    in: [{"k":"d","l":"From","t":"date","d":"today"}],
    out: [{"k":"n","l":"Days left","u":""},{"k":"w","l":"Weeks and days","u":""},{"k":"k","l":"Weekends left","u":""},{"k":"f","l":"It falls on","u":""}],
    note: "Dates of seasons are for the northern half of the world and move by a day in some years.",
    calc: ({ d }) => { const z = nextDate(day(d),12,21); const n = z-day(d); const w = `${plural(floor((z-day(d))/7),"week")}, ${plural(mod(z-day(d),7),"day")}`; const k = floor((z-day(d)+mod(dateOf(day(d)).getUTCDay(),7))/7); const f = longDate(z); return [n, w, k, f]; },
  },
};
