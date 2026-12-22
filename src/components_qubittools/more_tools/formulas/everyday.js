// The everyday calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "time-duration-calculator": {
    ...{"name":"Time duration calculator","inputs":[{"id":"start","label":"Start time (HH:MM, 24-hour)","type":"text","placeholder":"09:30","required":true},{"id":"end","label":"End time (HH:MM, 24-hour)","type":"text","placeholder":"17:45","required":true},{"id":"breakMin","label":"Break (minutes)","type":"number","placeholder":"30","required":false,"suffix":"min"}],"output":{"type":"key-value","summary":"The duration is **{Duration}** ({DecimalHours} in decimal — handy for timesheets)."}},
    calc(inputs) {
      const parse = (t) => { const m = String(t||'').trim().match(/^(\d{1,2}):(\d{2})$/); if (!m) return null; const h = Number(m[1]), min = Number(m[2]); if (h>23||min>59) return null; return h*60+min; }; const s = parse(inputs.start); const e = parse(inputs.end); if (s===null||e===null) return { 'Error': 'Enter times as HH:MM in 24-hour format.' }; let mins = e-s; if (mins<0) mins += 1440; mins -= Math.max(Number(inputs.breakMin)||0, 0); if (mins<0) return { 'Error': 'Break is longer than the shift.' }; return { 'Duration': Math.floor(mins/60)+' h '+(mins%60)+' min', 'Decimal Hours': (mins/60).toFixed(2)+' h', 'Total Minutes': String(mins), 'Overnight?': e<s ? 'Yes — crossed midnight' : 'No' };
    },
  },
  "final-grade-calculator": {
    ...{"name":"Final grade calculator","inputs":[{"id":"current","label":"Current grade (%)","type":"number","placeholder":"78","required":true,"suffix":"%"},{"id":"target","label":"Target grade (%)","type":"number","placeholder":"85","required":true,"suffix":"%"},{"id":"weight","label":"Final exam weight (%)","type":"number","placeholder":"30","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"You need **{ScoreNeededonFinal}** on the final to reach your target. {Verdict}"}},
    calc(inputs) {
      const cur = Number(inputs.current)||0; const tgt = Number(inputs.target)||0; const w = (Number(inputs.weight)||0)/100; if (w<=0||w>1) return { 'Error': 'Exam weight must be between 1 and 100%.' }; const needed = (tgt - cur*(1-w))/w; const verdict = needed<=0 ? 'You already secured the target — even 0% works.' : needed>100 ? 'Not achievable with a single exam scored out of 100.' : needed>90 ? 'Tough but possible — plan serious study time.' : 'Achievable.'; return { 'Score Needed on Final': needed.toFixed(1)+'%', 'Verdict': verdict, 'Current Grade': cur.toFixed(1)+'%', 'Exam Weight': (w*100).toFixed(0)+'%' };
    },
  },
  "electricity-cost-calculator": {
    ...{"name":"Electricity cost calculator","inputs":[{"id":"watts","label":"Appliance power","type":"number","placeholder":"1500","required":true,"suffix":"W"},{"id":"hours","label":"Hours used per day","type":"number","placeholder":"4","required":true,"suffix":"h"},{"id":"rate","label":"Electricity rate per kWh","type":"number","placeholder":"0.15","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"That appliance costs about **{CostperMonth}** per month to run ({EnergyperDay} daily)."}},
    calc(inputs) {
      const w = Number(inputs.watts)||0; const h = Number(inputs.hours)||0; const rate = Number(inputs.rate)||0; if (w<=0||h<=0||rate<=0) return { 'Error': 'Enter wattage, hours, and rate.' }; const kwhDay = w*h/1000; return { 'Energy per Day': kwhDay.toFixed(2)+' kWh', 'Cost per Day': '$'+(kwhDay*rate).toFixed(2), 'Cost per Month': '$'+(kwhDay*rate*30).toFixed(2), 'Cost per Year': '$'+(kwhDay*rate*365).toFixed(2) };
    },
  },
  "reading-time-calculator": {
    ...{"name":"Reading time calculator","inputs":[{"id":"text","label":"Paste text (or leave empty and enter word count)","type":"textarea","placeholder":"Paste your article, essay, or speech here...","required":false},{"id":"wordCount","label":"Or word count","type":"number","placeholder":"1500","required":false}],"output":{"type":"key-value","summary":"**{Words}** words — about **{SilentReading(238wpm)}** of silent reading or **{SpeakingAloud(150wpm)}** spoken."}},
    calc(inputs) {
      const text = String(inputs.text||'').trim(); const words = text ? text.split(/\s+/).filter(Boolean).length : Math.round(Number(inputs.wordCount)||0); if (words<=0) return { 'Error': 'Paste text or enter a word count.' }; const fmtT = (min) => { const s = Math.round(min*60); return s<60 ? s+' sec' : Math.floor(s/60)+' min '+(s%60)+' sec'; }; return { 'Words': words.toLocaleString('en-US'), 'Silent Reading (238 wpm)': fmtT(words/238), 'Fast Reading (300 wpm)': fmtT(words/300), 'Speaking Aloud (150 wpm)': fmtT(words/150), 'Presentation Pace (130 wpm)': fmtT(words/130) };
    },
  },
  "character-counter": {
    ...{"name":"Character counter","inputs":[{"id":"text","label":"Your text","type":"textarea","placeholder":"Type or paste to count characters...","required":true}],"output":{"type":"key-value","summary":"**{Characters}** characters ({WithoutSpaces} without spaces)."}},
    calc(inputs) {
      const t = String(inputs.text||''); if (!t) return { 'Error': 'Enter some text first.' }; const len = t.length; const check = (limit) => len<=limit ? 'OK ('+(limit-len)+' left)' : 'Over by '+(len-limit); return { 'Characters': len.toLocaleString('en-US'), 'Without Spaces': t.replace(/\s/g,'').length.toLocaleString('en-US'), 'Words': t.trim() ? String(t.trim().split(/\s+/).filter(Boolean).length) : '0', 'X / Twitter (280)': check(280), 'SEO Title (60)': check(60), 'Meta Description (160)': check(160) };
    },
  },
};
