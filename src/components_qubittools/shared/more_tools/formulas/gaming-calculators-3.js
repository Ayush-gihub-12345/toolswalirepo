// The gaming-calculators-3 calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "game-bundle-savings-calculator": {
    ...{"name":"Game bundle savings calculator","inputs":[{"id":"bundle","label":"Bundle price","type":"number","placeholder":"2999","required":true},{"id":"p1","label":"Game 1 price","type":"number","placeholder":"1499","required":true},{"id":"p2","label":"Game 2 price","type":"number","placeholder":"1299","required":true},{"id":"p3","label":"Game 3 price (optional)","type":"number","placeholder":"999","required":false},{"id":"p4","label":"Game 4 price (optional)","type":"number","placeholder":"0","required":false}],"output":{"type":"key-value","summary":"**{Verdict}**, saving {Discount}."}},
    calc(inputs) {
      const bundle = Number(inputs.bundle); const items = [inputs.p1, inputs.p2, inputs.p3, inputs.p4].map(Number).filter((x) => x > 0); if (!(bundle > 0) || items.length < 2) return { 'Error': 'Enter the bundle price and at least two game prices.' }; const sum = items.reduce((a, b) => a + b, 0); const save = sum - bundle; return { 'Bought separately': sum.toFixed(0), 'Bundle price': bundle.toFixed(0), 'You save': save.toFixed(0), 'Discount': (save / sum * 100).toFixed(1) + '%', 'Price per game in the bundle': (bundle / items.length).toFixed(0), 'Verdict': save > 0 ? 'The bundle is cheaper' : 'Buying separately is cheaper' };
    },
  },
  "subscription-break-even-calculator": {
    ...{"name":"Game subscription break-even calculator","inputs":[{"id":"monthly","label":"Subscription per month","type":"number","placeholder":"599","required":true},{"id":"months","label":"Months you would subscribe","type":"number","placeholder":"6","required":true},{"id":"games","label":"Games you would play on it","type":"number","placeholder":"4","required":true},{"id":"price","label":"Average price if you bought them","type":"number","placeholder":"2500","required":true}],"output":{"type":"key-value","summary":"The **{Cheaper option}** is cheaper by {Difference}."}},
    calc(inputs) {
      const m = Number(inputs.monthly), n = Number(inputs.months), c = Number(inputs.games), p = Number(inputs.price); if (!(m > 0 && n > 0 && c > 0 && p > 0)) return { 'Error': 'Enter all four numbers.' }; const sub = m * n, buy = c * p; return { 'Subscription total': sub.toFixed(0), 'Buying them instead': buy.toFixed(0), 'Cheaper option': sub < buy ? 'Subscription' : (sub > buy ? 'Buying' : 'Same cost'), 'Difference': Math.abs(buy - sub).toFixed(0), 'Break-even': (buy / m).toFixed(1) + ' months', 'Cost per game on the subscription': (sub / c).toFixed(0) };
    },
  },
  "pixel-scaling-checker": {
    ...{"name":"Pixel perfect scaling checker","inputs":[{"id":"gw","label":"Game width","type":"number","placeholder":"320","required":true,"suffix":"px"},{"id":"gh","label":"Game height","type":"number","placeholder":"180","required":true,"suffix":"px"},{"id":"sw","label":"Screen width","type":"number","placeholder":"2560","required":true,"suffix":"px"},{"id":"sh","label":"Screen height","type":"number","placeholder":"1440","required":true,"suffix":"px"}],"output":{"type":"key-value","summary":"The sharpest fit is **{Largest whole scale}** at {Picture size}."}},
    calc(inputs) {
      const gw = Number(inputs.gw), gh = Number(inputs.gh), sw = Number(inputs.sw), sh = Number(inputs.sh); if (!(gw > 0 && gh > 0 && sw > 0 && sh > 0)) return { 'Error': 'Enter the game and screen sizes.' }; const fit = Math.min(sw / gw, sh / gh); const whole = Math.floor(fit); if (whole < 1) return { 'Result': 'The game is larger than the screen, so it cannot be shown at a whole scale.' }; const w = gw * whole, h = gh * whole; return { 'Exact fit scale': fit.toFixed(3) + 'x', 'Largest whole scale': whole + 'x', 'Picture size': w + ' x ' + h, 'Border left and right': Math.round((sw - w) / 2) + ' px each', 'Border top and bottom': Math.round((sh - h) / 2) + ' px each', 'Sharp at exact fit?': Number.isInteger(fit) ? 'Yes, fills the screen' : 'Only at ' + whole + 'x, with borders' };
    },
  },
  "speedrun-pace-calculator": {
    ...{"name":"Speedrun pace calculator","inputs":[{"id":"pb","label":"Personal best (mm:ss or h:mm:ss)","type":"text","placeholder":"1:42:30","required":true},{"id":"now","label":"Your time at this split","type":"text","placeholder":"0:52:10","required":true},{"id":"pbsplit","label":"Your PB at this split","type":"text","placeholder":"0:51:00","required":true}],"output":{"type":"key-value","summary":"{Versus PB at this split}, projected finish **{Projected finish}**."}},
    calc(inputs) {
      const parse = (t) => { const p = String(t).trim().split(':').map(Number); if (p.some((x) => isNaN(x)) || p.length < 2 || p.length > 3) return null; return p.length === 2 ? p[0] * 60 + p[1] : p[0] * 3600 + p[1] * 60 + p[2]; }; const fmt = (s) => { const sign = s < 0 ? '-' : ''; s = Math.abs(Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return sign + (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }; const pb = parse(inputs.pb), now = parse(inputs.now), ps = parse(inputs.pbsplit); if (pb === null || now === null || ps === null) return { 'Error': 'Enter times like 1:42:30 or 52:10.' }; const d = now - ps; return { 'Versus PB at this split': (d <= 0 ? 'Ahead by ' : 'Behind by ') + fmt(Math.abs(d)), 'Projected finish': fmt(pb + d), 'Personal best': fmt(pb), 'New PB?': d < 0 ? 'On pace for a new PB' : 'Not on PB pace yet' };
    },
  },
  "frame-to-time-converter": {
    ...{"name":"Frames to time converter","inputs":[{"id":"v","label":"Value","type":"number","placeholder":"12","required":true},{"id":"fps","label":"Frame rate","type":"select","required":true,"options":["60 FPS","30 FPS","120 FPS","144 FPS","240 FPS"]},{"id":"mode","label":"Convert","type":"select","required":true,"options":["Frames to time","Time (ms) to frames"]}],"output":{"type":"key-value","summary":"That is **{Time}**."}},
    calc(inputs) {
      const v = Number(inputs.v); const fps = parseFloat(inputs.fps); if (!(v >= 0) || !(fps > 0)) return { 'Error': 'Enter a value and pick a frame rate.' }; const frame = 1000 / fps; if (inputs.mode === 'Time (ms) to frames') return { 'Frames': (v / frame).toFixed(2), 'Time': v + ' ms', 'One frame lasts': frame.toFixed(2) + ' ms' }; const ms = v * frame; return { 'Time': ms.toFixed(1) + ' ms', 'Seconds': (ms / 1000).toFixed(3) + ' s', 'Frames': String(v), 'One frame lasts': frame.toFixed(2) + ' ms' };
    },
  },
  "frame-advantage-calculator": {
    ...{"name":"Frame advantage calculator","inputs":[{"id":"stun","label":"Hit or block stun","type":"number","placeholder":"17","required":true,"suffix":"frames"},{"id":"recovery","label":"Attacker recovery","type":"number","placeholder":"12","required":true,"suffix":"frames"},{"id":"active","label":"Active frames","type":"number","placeholder":"3","required":true,"suffix":"frames"},{"id":"hit","label":"Frame of the active window that connected (1 = first)","type":"number","placeholder":"1","required":true},{"id":"fast","label":"Defender fastest punish startup (optional)","type":"number","placeholder":"10","required":false,"suffix":"frames"}],"output":{"type":"key-value","summary":"Frame advantage is **{Frame advantage}**."}},
    calc(inputs) {
      const stun = Number(inputs.stun), rec = Number(inputs.recovery), act = Number(inputs.active), hit = Number(inputs.hit), fast = Number(inputs.fast) || 0; if (!(stun >= 0 && rec >= 0 && act >= 1 && hit >= 1 && hit <= act)) return { 'Error': 'Enter stun, recovery, active frames and a hit frame inside the active window.' }; const adv = stun - (rec + (act - hit)); const out = { 'Frame advantage': (adv > 0 ? '+' : '') + adv, 'Who acts first': adv > 0 ? 'The attacker, by ' + adv + ' frames' : (adv < 0 ? 'The defender, by ' + (-adv) + ' frames' : 'Both act on the same frame') }; if (fast > 0) out['Punishable?'] = (-adv >= fast) ? 'Yes: the defender fastest move hits first' : 'No, not with that move'; return out;
    },
  },
  "stacked-chance-calculator": {
    ...{"name":"Stacked chance calculator","inputs":[{"id":"a","label":"Chance 1","type":"number","placeholder":"20","required":true,"suffix":"%"},{"id":"b","label":"Chance 2","type":"number","placeholder":"20","required":true,"suffix":"%"},{"id":"c","label":"Chance 3 (optional)","type":"number","placeholder":"20","required":false,"suffix":"%"},{"id":"d","label":"Chance 4 (optional)","type":"number","placeholder":"0","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"Your real combined chance is **{Real combined chance}**."}},
    calc(inputs) {
      const list = [inputs.a, inputs.b, inputs.c, inputs.d].map(Number).filter((x) => x > 0); if (list.length < 2 || list.some((x) => x > 100)) return { 'Error': 'Enter at least two chances between 0 and 100.' }; const miss = list.reduce((m, x) => m * (1 - x / 100), 1); const sum = list.reduce((a, b) => a + b, 0); return { 'Real combined chance': ((1 - miss) * 100).toFixed(2) + '%', 'Simple sum (overcounts)': sum.toFixed(1) + '%', 'Chance none triggers': (miss * 100).toFixed(2) + '%' };
    },
  },
  "armor-effective-hp-calculator": {
    ...{"name":"Armor and effective HP calculator","inputs":[{"id":"armor","label":"Armor","type":"number","placeholder":"100","required":true},{"id":"hp","label":"Health","type":"number","placeholder":"1000","required":true},{"id":"k","label":"Armor constant (see your game)","type":"number","placeholder":"100","required":true}],"output":{"type":"key-value","summary":"Armor blocks **{Damage reduction}**, so {Effective health} damage is needed to kill you."}},
    calc(inputs) {
      const a = Number(inputs.armor), hp = Number(inputs.hp), k = Number(inputs.k); if (!(a >= 0 && hp > 0 && k > 0)) return { 'Error': 'Enter armor, health and the constant.' }; const red = a / (a + k); return { 'Damage reduction': (red * 100).toFixed(1) + '%', 'Effective health': (hp / (1 - red)).toFixed(0), 'Damage taken from 100': (100 * (1 - red)).toFixed(1), 'Armor for 75% reduction': String(Math.ceil(3 * k)) };
    },
  },
  "cooldown-reduction-calculator": {
    ...{"name":"Cooldown reduction calculator","inputs":[{"id":"base","label":"Base cooldown","type":"number","placeholder":"12","required":true,"suffix":"sec"},{"id":"mode","label":"Type","type":"select","required":true,"options":["Ability haste","Percent reduction"]},{"id":"v","label":"Haste or percent","type":"number","placeholder":"40","required":true}],"output":{"type":"key-value","summary":"The cooldown becomes **{New cooldown}**."}},
    calc(inputs) {
      const base = Number(inputs.base), v = Number(inputs.v); if (!(base > 0) || !(v >= 0)) return { 'Error': 'Enter a cooldown and a value.' }; if (inputs.mode === 'Percent reduction' && v >= 100) return { 'Error': 'A percent reduction must be under 100.' }; const cd = inputs.mode === 'Percent reduction' ? base * (1 - v / 100) : base * 100 / (100 + v); return { 'New cooldown': cd.toFixed(2) + ' sec', 'Cooldown cut': ((1 - cd / base) * 100).toFixed(1) + '%', 'Uses per minute before': (60 / base).toFixed(2), 'Uses per minute now': (60 / cd).toFixed(2), 'Extra uses per minute': (60 / cd - 60 / base).toFixed(2) };
    },
  },
  "farm-rate-calculator": {
    ...{"name":"Farm rate (CS per minute) calculator","inputs":[{"id":"cs","label":"Creeps or kills so far","type":"number","placeholder":"58","required":true},{"id":"min","label":"Minutes played","type":"number","placeholder":"8","required":true},{"id":"gold","label":"Gold per creep","type":"number","placeholder":"20","required":false},{"id":"target","label":"Target per minute (optional)","type":"number","placeholder":"9","required":false}],"output":{"type":"key-value","summary":"You farm **{Per minute}** per minute."}},
    calc(inputs) {
      const cs = Number(inputs.cs), m = Number(inputs.min), gold = Number(inputs.gold) || 0, t = Number(inputs.target) || 0; if (!(cs >= 0) || !(m > 0)) return { 'Error': 'Enter your count and the minutes played.' }; const rate = cs / m; const out = { 'Per minute': rate.toFixed(2), 'At 10 minutes': Math.round(rate * 10) + '', 'At 20 minutes': Math.round(rate * 20) + '' }; if (gold > 0) out['Gold per minute from farming'] = (rate * gold).toFixed(0); if (t > 0) { const gap = t * m - cs; out['Versus your target'] = gap > 0 ? 'Behind by ' + Math.round(gap) : 'Ahead by ' + Math.round(-gap); } return out;
    },
  },
  "win-streak-probability-calculator": {
    ...{"name":"Win streak probability calculator","inputs":[{"id":"p","label":"Win rate per game","type":"number","placeholder":"55","required":true,"suffix":"%"},{"id":"n","label":"Streak length","type":"number","placeholder":"5","required":true}],"output":{"type":"key-value","summary":"A streak of that length has a **{About 1 in}** chance."}},
    calc(inputs) {
      const p = Number(inputs.p) / 100, n = Math.floor(Number(inputs.n)); if (!(p > 0 && p < 1 && n >= 1)) return { 'Error': 'Enter a win rate between 0 and 100 and a streak of at least 1.' }; const s = Math.pow(p, n); const exp = (1 - s) / ((1 - p) * s); const q = 1 - p; const l = Math.pow(q, n); const out = {}; out['Chance the next ' + n + ' are all wins'] = (s * 100).toFixed(2) + '%'; out['About 1 in'] = (1 / s).toFixed(1) + ' attempts'; out['Games until a win streak of ' + n + ' (average)'] = exp.toFixed(0); out['Chance of ' + n + ' losses in a row'] = (l * 100).toFixed(2) + '%'; return out;
    },
  },
  "best-of-series-calculator": {
    ...{"name":"Best-of series win probability calculator","inputs":[{"id":"p","label":"Chance to win one game","type":"number","placeholder":"60","required":true,"suffix":"%"},{"id":"bo","label":"Series","type":"select","required":true,"options":["Best of 3","Best of 5","Best of 7","Best of 9"]}],"output":{"type":"key-value","summary":"You win the series **{Series win chance}** of the time."}},
    calc(inputs) {
      const p = Number(inputs.p) / 100; const n = parseInt(String(inputs.bo).replace(/[^0-9]/g, ''), 10); if (!(p > 0 && p < 1) || !(n >= 1)) return { 'Error': 'Enter a win chance between 0 and 100 and choose a series.' }; const need = (n + 1) / 2; const comb = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return r; }; let win = 0; for (let k = need; k <= n; k++) win += comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); return { 'Series win chance': (win * 100).toFixed(1) + '%', 'Single game': (p * 100).toFixed(1) + '%', 'Edge from the longer series': ((win - p) * 100).toFixed(1) + ' points', 'Wins needed': String(need) };
    },
  },
  "energy-refill-timer": {
    ...{"name":"Energy refill timer","inputs":[{"id":"max","label":"Maximum energy","type":"number","placeholder":"160","required":true},{"id":"cur","label":"Current energy","type":"number","placeholder":"40","required":true},{"id":"mins","label":"Minutes per 1 energy","type":"number","placeholder":"6","required":true}],"output":{"type":"key-value","summary":"Your energy is full in **{Time until full}**."}},
    calc(inputs) {
      const max = Number(inputs.max), cur = Number(inputs.cur), mpp = Number(inputs.mins); if (!(max > 0 && cur >= 0 && mpp > 0)) return { 'Error': 'Enter the maximum, your current energy and the minutes per point.' }; if (cur >= max) return { 'Status': 'Already full' }; const mins = (max - cur) * mpp; const full = new Date(Date.now() + mins * 60000); const when = full.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }); return { 'Time until full': Math.floor(mins / 60) + ' h ' + Math.round(mins % 60) + ' min', 'Full at': when, 'Energy missing': String(max - cur), 'Energy per hour': (60 / mpp).toFixed(1) };
    },
  },
  "event-reward-planner": {
    ...{"name":"Event reward planner","inputs":[{"id":"days","label":"Days left in the event","type":"number","placeholder":"14","required":true},{"id":"daily","label":"Reward each day","type":"number","placeholder":"120","required":true},{"id":"every","label":"Bonus every N days","type":"number","placeholder":"7","required":false},{"id":"bonus","label":"Bonus amount","type":"number","placeholder":"600","required":false},{"id":"goal","label":"Your goal (optional)","type":"number","placeholder":"3000","required":false}],"output":{"type":"key-value","summary":"By the end you will have **{Total by the end}**."}},
    calc(inputs) {
      const d = Math.floor(Number(inputs.days)), daily = Number(inputs.daily), every = Math.floor(Number(inputs.every)) || 0, bonus = Number(inputs.bonus) || 0, goal = Number(inputs.goal) || 0; if (!(d >= 1 && daily >= 0)) return { 'Error': 'Enter the days left and the daily reward.' }; const bonuses = every > 0 ? Math.floor(d / every) : 0; const total = d * daily + bonuses * bonus; const out = { 'Total from logins': String(d * daily), 'Bonuses earned': bonuses + ' x ' + bonus + ' = ' + (bonuses * bonus), 'Total by the end': String(total) }; if (goal > 0) { const gap = goal - total; out['Goal'] = gap <= 0 ? 'Reached with ' + (-gap) + ' to spare' : 'Short by ' + gap + ': earn ' + Math.ceil(gap / d) + ' extra per day'; } return out;
    },
  },
  "handheld-power-bank-calculator": {
    ...{"name":"Handheld gaming power bank calculator","inputs":[{"id":"mah","label":"Power bank capacity","type":"number","placeholder":"20000","required":true,"suffix":"mAh"},{"id":"watts","label":"Device power while gaming","type":"number","placeholder":"15","required":true,"suffix":"W"},{"id":"eff","label":"Conversion efficiency","type":"number","placeholder":"75","required":false,"suffix":"%"},{"id":"dev","label":"Device battery (optional)","type":"number","placeholder":"40","required":false,"suffix":"Wh"}],"output":{"type":"key-value","summary":"The power bank adds about **{Extra playtime}** of play."}},
    calc(inputs) {
      const mah = Number(inputs.mah), w = Number(inputs.watts), eff = (Number(inputs.eff) || 75) / 100, dev = Number(inputs.dev) || 0; if (!(mah > 0 && w > 0)) return { 'Error': 'Enter the capacity and the device power draw.' }; const wh = mah * 3.7 / 1000; const usable = wh * eff; const out = { 'Power bank energy': wh.toFixed(1) + ' Wh', 'Usable energy': usable.toFixed(1) + ' Wh', 'Extra playtime': (usable / w).toFixed(1) + ' hours' }; if (dev > 0) out['Full device charges'] = (usable / dev).toFixed(1); return out;
    },
  },
  "resolution-impact-calculator": {
    ...{"name":"Resolution performance impact calculator","inputs":[{"id":"a","label":"From","type":"select","required":true,"options":["1080p","1440p","1440p ultrawide","4K"]},{"id":"fps","label":"Your frame rate there","type":"number","placeholder":"120","required":true},{"id":"b","label":"To","type":"select","required":true,"options":["4K","1080p","1440p","1440p ultrawide"]}],"output":{"type":"key-value","summary":"Expect roughly **{Estimated FPS (GPU limited)}** FPS."}},
    calc(inputs) {
      const px = { '1080p': 1920 * 1080, '1440p': 2560 * 1440, '1440p ultrawide': 3440 * 1440, '4K': 3840 * 2160 }; const a = px[inputs.a], b = px[inputs.b], fps = Number(inputs.fps); if (!a || !b || !(fps > 0)) return { 'Error': 'Choose two resolutions and enter your frame rate.' }; const ratio = b / a; return { 'Pixels change': ((ratio - 1) * 100).toFixed(0) + '%', 'Estimated FPS (GPU limited)': (fps / ratio).toFixed(0), 'Pixel count': (a / 1000000).toFixed(2) + 'M to ' + (b / 1000000).toFixed(2) + 'M', 'Note': 'A rough upper bound: the processor or game can limit FPS too' };
    },
  },
  "cost-per-frame-calculator": {
    ...{"name":"Graphics card cost per frame calculator","inputs":[{"id":"p1","label":"Card A price","type":"number","placeholder":"45000","required":true},{"id":"f1","label":"Card A average FPS","type":"number","placeholder":"110","required":true},{"id":"p2","label":"Card B price (optional)","type":"number","placeholder":"60000","required":false},{"id":"f2","label":"Card B average FPS (optional)","type":"number","placeholder":"135","required":false}],"output":{"type":"key-value","summary":"Card A costs **{Card A per frame}** for each frame per second."}},
    calc(inputs) {
      const p1 = Number(inputs.p1), f1 = Number(inputs.f1), p2 = Number(inputs.p2) || 0, f2 = Number(inputs.f2) || 0; if (!(p1 > 0 && f1 > 0)) return { 'Error': 'Enter a price and an average FPS for card A.' }; const a = p1 / f1; const out = { 'Card A per frame': a.toFixed(0) }; if (p2 > 0 && f2 > 0) { const b = p2 / f2; out['Card B per frame'] = b.toFixed(0); out['Better value'] = a <= b ? 'Card A' : 'Card B'; out['Extra cost for the extra frames'] = ((p2 - p1) / (f2 - f1)).toFixed(0) + ' per extra FPS'; out['Performance gain'] = ((f2 / f1 - 1) * 100).toFixed(0) + '% for ' + ((p2 / p1 - 1) * 100).toFixed(0) + '% more money'; } return out;
    },
  },
  "lifetime-playtime-calculator": {
    ...{"name":"Lifetime playtime calculator","inputs":[{"id":"h","label":"Hours per day","type":"number","placeholder":"3","required":true},{"id":"years","label":"For how many years","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"That is **{Total hours}** hours over {Full days} full days."}},
    calc(inputs) {
      const h = Number(inputs.h), y = Number(inputs.years); if (!(h > 0 && y > 0) || h > 24) return { 'Error': 'Enter hours per day (up to 24) and a number of years.' }; const perYear = h * 365; const total = perYear * y; return { 'Hours per year': perYear.toFixed(0), 'Total hours': total.toFixed(0), 'Full days': (total / 24).toFixed(0), 'Full-time work weeks': (total / 40).toFixed(0), 'Share of your waking hours': (h / 16 * 100).toFixed(0) + '%' };
    },
  },
  "household-bandwidth-planner": {
    ...{"name":"Household gaming bandwidth planner","inputs":[{"id":"players","label":"People playing online at once","type":"number","placeholder":"2","required":true},{"id":"cloud","label":"Cloud gaming sessions","type":"number","placeholder":"1","required":true},{"id":"cloudMbps","label":"Mbps per cloud session","type":"number","placeholder":"25","required":false},{"id":"dl","label":"Downloads at the same time","type":"number","placeholder":"1","required":true},{"id":"video","label":"HD video streams","type":"number","placeholder":"2","required":true},{"id":"head","label":"Headroom","type":"number","placeholder":"25","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"Plan for about **{Plan to have}**."}},
    calc(inputs) {
      const p = Number(inputs.players) || 0, c = Number(inputs.cloud) || 0, cm = Number(inputs.cloudMbps) || 25, d = Number(inputs.dl) || 0, v = Number(inputs.video) || 0, head = Number(inputs.head); const h = isNaN(head) ? 25 : head; const parts = { 'Online play': p * 3, 'Cloud gaming': c * cm, 'Downloads': d * 50, 'Video streams': v * 8 }; const base = Object.values(parts).reduce((a, b) => a + b, 0); if (!(base > 0)) return { 'Error': 'Enter at least one activity.' }; const total = base * (1 + h / 100); const out = {}; Object.keys(parts).forEach((k) => { if (parts[k] > 0) out[k] = parts[k].toFixed(0) + ' Mbps'; }); out['Busiest moment'] = base.toFixed(0) + ' Mbps'; out['Plan to have'] = Math.ceil(total / 10) * 10 + ' Mbps'; return out;
    },
  },
  "mousepad-size-calculator": {
    ...{"name":"Mouse pad size calculator","inputs":[{"id":"cm","label":"Distance for a 360 turn","type":"number","placeholder":"35","required":true,"suffix":"cm"},{"id":"margin","label":"Spare room","type":"number","placeholder":"20","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"{Suggested pad}."}},
    calc(inputs) {
      const cm = Number(inputs.cm), m = (Number(inputs.margin) || 0) / 100; if (!(cm > 0)) return { 'Error': 'Enter your distance for a 360 turn.' }; const half = cm / 2 * (1 + m); const full = cm * (1 + m); const need = half; const pick = need <= 30 ? 'A small pad (about 30 cm wide) is enough' : (need <= 45 ? 'A medium to large pad (about 45 cm)' : (need <= 90 ? 'An extended pad or desk mat (about 90 cm)' : 'Lower your sensitivity: even a desk mat is too small')); return { 'Width for a 180 degree turn': half.toFixed(0) + ' cm', 'Width for a full 360': full.toFixed(0) + ' cm', 'Suggested pad': pick };
    },
  },
};
