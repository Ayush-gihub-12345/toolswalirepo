// The gaming-calculators calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "fps-frame-time-calculator": {
    ...{"name":"FPS to frame time calculator","inputs":[{"id":"value","label":"Value","type":"number","placeholder":"144","required":true},{"id":"mode","label":"Convert","type":"select","required":true,"options":["FPS to frame time (ms)","Frame time (ms) to FPS"]}],"output":{"type":"key-value","summary":"Each frame takes about **{Frame time}**."}},
    calc(inputs) {
      const v = Number(inputs.value); if (!(v > 0)) return { 'Error': 'Enter a number above zero.' }; if (inputs.mode === 'Frame time (ms) to FPS') { return { 'Frames per second': (1000 / v).toFixed(1) + ' FPS', 'Frame time': v.toFixed(2) + ' ms' }; } return { 'Frame time': (1000 / v).toFixed(2) + ' ms', 'Frames per second': v.toFixed(1) + ' FPS', 'Budget at 60 FPS': (1000 / 60).toFixed(2) + ' ms', 'Budget at 144 FPS': (1000 / 144).toFixed(2) + ' ms' };
    },
  },
  "screen-ppi-calculator": {
    ...{"name":"Screen PPI calculator","inputs":[{"id":"w","label":"Horizontal resolution","type":"number","placeholder":"2560","required":true,"suffix":"px"},{"id":"h","label":"Vertical resolution","type":"number","placeholder":"1440","required":true,"suffix":"px"},{"id":"d","label":"Screen diagonal","type":"number","placeholder":"27","required":true,"suffix":"in"}],"output":{"type":"key-value","summary":"A {Screen size} panel at this resolution has **{Pixel density}**."}},
    calc(inputs) {
      const w = Number(inputs.w), h = Number(inputs.h), d = Number(inputs.d); if (!(w > 0 && h > 0 && d > 0)) return { 'Error': 'Enter resolution and diagonal size.' }; const diag = Math.sqrt(w * w + h * h); const ppi = diag / d; const wIn = d * w / diag, hIn = d * h / diag; return { 'Pixel density': ppi.toFixed(1) + ' PPI', 'Pixel size': (25.4 / ppi).toFixed(3) + ' mm', 'Screen size': wIn.toFixed(1) + ' x ' + hIn.toFixed(1) + ' in', 'Total pixels': (w * h / 1000000).toFixed(2) + ' million' };
    },
  },
  "game-resolution-scale-calculator": {
    ...{"name":"Game resolution scale calculator","inputs":[{"id":"w","label":"Native width","type":"number","placeholder":"3840","required":true,"suffix":"px"},{"id":"h","label":"Native height","type":"number","placeholder":"2160","required":true,"suffix":"px"},{"id":"s","label":"Resolution scale","type":"number","placeholder":"67","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"The game draws **{Render resolution}**, about {Load vs native} of the native pixel load."}},
    calc(inputs) {
      const w = Number(inputs.w), h = Number(inputs.h), s = Number(inputs.s); if (!(w > 0 && h > 0 && s > 0)) return { 'Error': 'Enter a resolution and a scale above zero.' }; const rw = Math.round(w * s / 100), rh = Math.round(h * s / 100); const gcd = (a, b) => b ? gcd(b, a % b) : a; const k = gcd(w, h); return { 'Render resolution': rw + ' x ' + rh, 'Aspect ratio': (w / k) + ':' + (h / k), 'Pixels drawn': (rw * rh / 1000000).toFixed(2) + ' million', 'Load vs native': (rw * rh / (w * h) * 100).toFixed(0) + '%' };
    },
  },
  "mouse-sensitivity-calculator": {
    ...{"name":"Mouse sensitivity (eDPI) calculator","inputs":[{"id":"dpi","label":"Mouse DPI","type":"number","placeholder":"800","required":true},{"id":"sens","label":"In-game sensitivity","type":"number","placeholder":"1.2","required":true},{"id":"yaw","label":"Game turn rate","type":"select","required":true,"options":["Source-style engines (0.022)","Valorant (0.07)","Overwatch (0.0066)","Custom"]},{"id":"custom","label":"Custom turn rate (only if custom)","type":"number","placeholder":"0.022","required":false}],"output":{"type":"key-value","summary":"You need about **{Distance for 360}** of mouse travel for a full turn."}},
    calc(inputs) {
      const dpi = Number(inputs.dpi), sens = Number(inputs.sens); let yaw = 0.022; if (inputs.yaw.indexOf('Valorant') === 0) yaw = 0.07; else if (inputs.yaw.indexOf('Overwatch') === 0) yaw = 0.0066; else if (inputs.yaw === 'Custom') yaw = Number(inputs.custom); if (!(dpi > 0 && sens > 0 && yaw > 0)) return { 'Error': 'Enter DPI, sensitivity and a turn rate.' }; const inches = 360 / (dpi * sens * yaw); return { 'eDPI': (dpi * sens).toFixed(0), 'Distance for 360': (inches * 2.54).toFixed(1) + ' cm', 'Distance in inches': inches.toFixed(1) + ' in', 'Turn rate used': String(yaw) };
    },
  },
  "gaming-pc-power-calculator": {
    ...{"name":"Gaming PC power supply calculator","inputs":[{"id":"cpu","label":"Processor power","type":"number","placeholder":"125","required":true,"suffix":"W"},{"id":"gpu","label":"Graphics card power","type":"number","placeholder":"285","required":true,"suffix":"W"},{"id":"other","label":"Drives, fans, board and the rest","type":"number","placeholder":"75","required":true,"suffix":"W"},{"id":"margin","label":"Headroom","type":"number","placeholder":"30","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"Choose a power supply of at least **{Recommended power supply}**."}},
    calc(inputs) {
      const cpu = Number(inputs.cpu) || 0, gpu = Number(inputs.gpu) || 0, other = Number(inputs.other) || 0, m = Number(inputs.margin) || 0; const load = cpu + gpu + other; if (load <= 0) return { 'Error': 'Enter the power draw of your parts.' }; const need = load * (1 + m / 100); const rec = Math.ceil(need / 50) * 50; return { 'Estimated peak load': load.toFixed(0) + ' W', 'With headroom': need.toFixed(0) + ' W', 'Recommended power supply': rec + ' W', 'Load on that supply': (load / rec * 100).toFixed(0) + '%' };
    },
  },
  "gaming-electricity-cost-calculator": {
    ...{"name":"Gaming electricity cost calculator","inputs":[{"id":"watts","label":"Power draw while gaming","type":"number","placeholder":"300","required":true,"suffix":"W"},{"id":"hours","label":"Hours per day","type":"number","placeholder":"3","required":true,"suffix":"h"},{"id":"rate","label":"Electricity price per unit (kWh)","type":"number","placeholder":"8","required":true}],"output":{"type":"key-value","summary":"Gaming costs about **{Cost per month}** a month in electricity."}},
    calc(inputs) {
      const w = Number(inputs.watts), h = Number(inputs.hours), r = Number(inputs.rate); if (!(w > 0 && h > 0 && r >= 0)) return { 'Error': 'Enter watts, hours and the price per unit.' }; const kwhDay = w * h / 1000; return { 'Energy per day': kwhDay.toFixed(2) + ' kWh', 'Cost per month': (kwhDay * 30 * r).toFixed(2), 'Cost per year': (kwhDay * 365 * r).toFixed(2), 'Energy per month': (kwhDay * 30).toFixed(1) + ' kWh' };
    },
  },
  "streaming-bitrate-calculator": {
    ...{"name":"Streaming bitrate calculator","inputs":[{"id":"res","label":"Resolution","type":"select","required":true,"options":["720p","900p","1080p","1440p","2160p"]},{"id":"fps","label":"Frame rate","type":"select","required":true,"options":["30 FPS","60 FPS"]}],"output":{"type":"key-value","summary":"Stream at about **{Suggested video bitrate}** and keep **{Upload speed needed}** of upload free."}},
    calc(inputs) {
      const base = { '720p': 3000, '900p': 4000, '1080p': 4500, '1440p': 8000, '2160p': 14000 }[inputs.res]; if (!base) return { 'Error': 'Choose a resolution.' }; const k = inputs.fps === '60 FPS' ? 1.5 : 1; const kbps = Math.round(base * k / 100) * 100; const upload = kbps * 1.25 / 1000; return { 'Suggested video bitrate': kbps + ' kbps', 'Upload speed needed': upload.toFixed(1) + ' Mbps', 'Data used per hour': (kbps * 3600 / 8 / 1000000).toFixed(2) + ' GB' };
    },
  },
  "game-recording-size-calculator": {
    ...{"name":"Gameplay recording size calculator","inputs":[{"id":"mbps","label":"Recording bitrate","type":"number","placeholder":"40","required":true,"suffix":"Mbps"},{"id":"min","label":"Length","type":"number","placeholder":"60","required":true,"suffix":"min"},{"id":"drive","label":"space left for recordings (optional)","type":"number","placeholder":"500","required":false,"suffix":"GB"}],"output":{"type":"key-value","summary":"This recording takes about **{File size}**."}},
    calc(inputs) {
      const b = Number(inputs.mbps), m = Number(inputs.min), d = Number(inputs.drive) || 0; if (!(b > 0 && m > 0)) return { 'Error': 'Enter a bitrate and a length.' }; const gb = b * m * 60 / 8 / 1000; const perHour = b * 3600 / 8 / 1000; const out = { 'File size': gb.toFixed(2) + ' GB', 'Per hour': perHour.toFixed(1) + ' GB' }; if (d > 0) out['Hours that fit'] = (d / perHour).toFixed(1) + ' h'; return out;
    },
  },
  "clip-bitrate-calculator": {
    ...{"name":"Clip size limit bitrate calculator","inputs":[{"id":"mb","label":"File size limit","type":"number","placeholder":"16","required":true,"suffix":"MB"},{"id":"sec","label":"Clip length","type":"number","placeholder":"45","required":true,"suffix":"sec"},{"id":"audio","label":"Audio bitrate","type":"number","placeholder":"128","required":true,"suffix":"kbps"}],"output":{"type":"key-value","summary":"Export the video at **{Video bitrate}** to stay under the limit."}},
    calc(inputs) {
      const mb = Number(inputs.mb), s = Number(inputs.sec), a = Number(inputs.audio) || 0; if (!(mb > 0 && s > 0)) return { 'Error': 'Enter a size limit and a clip length.' }; const total = mb * 8000 / s * 0.95; const video = total - a; if (video < 100) return { 'Error': 'That limit is too small for this length. Shorten the clip or raise the limit.' }; return { 'Video bitrate': Math.floor(video) + ' kbps', 'Total bitrate': Math.floor(total) + ' kbps', 'Quality': video < 800 ? 'Low: expect soft, blocky motion' : video < 2500 ? 'Fair: fine for a phone screen' : 'Good' };
    },
  },
  "game-sale-savings-calculator": {
    ...{"name":"Game sale savings calculator","inputs":[{"id":"price","label":"Full price","type":"number","placeholder":"3999","required":true},{"id":"off","label":"Discount","type":"number","placeholder":"40","required":true,"suffix":"%"},{"id":"hours","label":"Hours you expect to play","type":"number","placeholder":"30","required":false}],"output":{"type":"key-value","summary":"The sale price is **{Sale price}**."}},
    calc(inputs) {
      const p = Number(inputs.price), d = Number(inputs.off), h = Number(inputs.hours) || 0; if (!(p > 0) || d < 0 || d > 100) return { 'Error': 'Enter a price and a discount between 0 and 100.' }; const sale = p * (1 - d / 100); const out = { 'Sale price': sale.toFixed(2), 'You save': (p - sale).toFixed(2) }; if (h > 0) { out['Cost per hour'] = (sale / h).toFixed(2); out['Cost per hour at full price'] = (p / h).toFixed(2); } return out;
    },
  },
  "virtual-currency-value-calculator": {
    ...{"name":"Virtual currency pack value calculator","inputs":[{"id":"p1","label":"Pack A price","type":"number","placeholder":"99","required":true},{"id":"u1","label":"Pack A amount","type":"number","placeholder":"1000","required":true},{"id":"p2","label":"Pack B price","type":"number","placeholder":"499","required":true},{"id":"u2","label":"Pack B amount","type":"number","placeholder":"6500","required":true}],"output":{"type":"key-value","summary":"**{Better value}** is cheaper per unit, by {Cheaper by}."}},
    calc(inputs) {
      const p1 = Number(inputs.p1), u1 = Number(inputs.u1), p2 = Number(inputs.p2), u2 = Number(inputs.u2); if (!(p1 > 0 && u1 > 0 && p2 > 0 && u2 > 0)) return { 'Error': 'Enter a price and an amount for both packs.' }; const a = p1 / u1 * 100, b = p2 / u2 * 100; const best = a <= b ? 'Pack A' : 'Pack B'; const save = Math.abs(a - b) / Math.max(a, b) * 100; return { 'Pack A per 100': a.toFixed(2), 'Pack B per 100': b.toFixed(2), 'Better value': best, 'Cheaper by': save.toFixed(1) + '%' };
    },
  },
  "xp-grind-time-calculator": {
    ...{"name":"XP grind time calculator","inputs":[{"id":"cur","label":"Current XP","type":"number","placeholder":"12000","required":true},{"id":"tgt","label":"Target XP","type":"number","placeholder":"50000","required":true},{"id":"rate","label":"XP earned per hour","type":"number","placeholder":"4500","required":true},{"id":"day","label":"Hours you play per day","type":"number","placeholder":"2","required":false}],"output":{"type":"key-value","summary":"You need about **{Time needed}** of play."}},
    calc(inputs) {
      const c = Number(inputs.cur), t = Number(inputs.tgt), r = Number(inputs.rate), d = Number(inputs.day) || 0; if (!(r > 0)) return { 'Error': 'Enter how much XP you earn per hour.' }; if (t <= c) return { 'Already there': 'Your current XP meets the target.' }; const hours = (t - c) / r; const out = { 'XP still needed': (t - c).toLocaleString('en-US'), 'Time needed': hours.toFixed(1) + ' hours' }; if (d > 0) out['Days at your pace'] = Math.ceil(hours / d) + ' days'; return out;
    },
  },
  "kd-ratio-calculator": {
    ...{"name":"K/D and KDA ratio calculator","inputs":[{"id":"k","label":"Kills","type":"number","placeholder":"850","required":true},{"id":"d","label":"Deaths","type":"number","placeholder":"700","required":true},{"id":"a","label":"Assists","type":"number","placeholder":"300","required":false},{"id":"t","label":"Target K/D","type":"number","placeholder":"1.5","required":false}],"output":{"type":"key-value","summary":"Your K/D is **{K/D ratio}** and your KDA is {KDA}."}},
    calc(inputs) {
      const k = Number(inputs.k), d = Number(inputs.d), a = Number(inputs.a) || 0, t = Number(inputs.t) || 0; if (!(d > 0)) return { 'Error': 'Enter deaths above zero.' }; const out = { 'K/D ratio': (k / d).toFixed(2), 'KDA': ((k + a) / d).toFixed(2) }; if (t > 0) { const need = Math.max(0, Math.ceil(t * d - k)); out['Kills needed for ' + t + ' K/D'] = need === 0 ? 'Already there' : need + ' with no more deaths'; } return out;
    },
  },
  "win-rate-calculator": {
    ...{"name":"Win rate calculator","inputs":[{"id":"w","label":"Wins","type":"number","placeholder":"120","required":true},{"id":"l","label":"Losses","type":"number","placeholder":"100","required":true},{"id":"t","label":"Target win rate","type":"number","placeholder":"60","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"Your win rate is **{Win rate}** over {Games played} games."}},
    calc(inputs) {
      const w = Number(inputs.w), l = Number(inputs.l), t = Number(inputs.t) || 0; const n = w + l; if (!(n > 0)) return { 'Error': 'Enter your wins and losses.' }; const out = { 'Win rate': (w / n * 100).toFixed(1) + '%', 'Games played': String(n) }; if (t > 0 && t < 100) { const cur = w / n * 100; if (cur >= t) out['Wins in a row needed'] = 'Already at or above ' + t + '%'; else out['Wins in a row needed'] = Math.ceil((t / 100 * n - w) / (1 - t / 100)) + ' straight wins'; } else if (t >= 100) out['Wins in a row needed'] = 'A 100% rate is not reachable once you have a loss'; return out;
    },
  },
  "tournament-bracket-calculator": {
    ...{"name":"Tournament bracket calculator","inputs":[{"id":"n","label":"Teams or players","type":"number","placeholder":"12","required":true},{"id":"fmt","label":"Format","type":"select","required":true,"options":["Single elimination","Double elimination","Round robin"]}],"output":{"type":"key-value","summary":"This format needs **{Matches}** matches."}},
    calc(inputs) {
      const n = Math.floor(Number(inputs.n)); if (!(n >= 2)) return { 'Error': 'You need at least 2 teams.' }; if (inputs.fmt === 'Round robin') { return { 'Matches': String(n * (n - 1) / 2), 'Rounds': String(n % 2 === 0 ? n - 1 : n), 'Matches per team': String(n - 1) }; } let size = 1; while (size < n) size *= 2; const rounds = Math.log2(size); if (inputs.fmt === 'Double elimination') { return { 'Matches': (2 * n - 2) + ' to ' + (2 * n - 1), 'Bracket size': String(size), 'Byes in the first round': String(size - n), 'Note': 'The extra match is the grand final reset' }; } return { 'Matches': String(n - 1), 'Rounds': String(rounds), 'Bracket size': String(size), 'Byes in the first round': String(size - n) };
    },
  },
  "fov-converter": {
    ...{"name":"FOV converter","inputs":[{"id":"fov","label":"Field of view","type":"number","placeholder":"90","required":true,"suffix":"deg"},{"id":"from","label":"Measured at","type":"select","required":true,"options":["4:3","16:10","16:9","21:9","32:9"]},{"id":"to","label":"Convert to","type":"select","required":true,"options":["16:9","4:3","16:10","21:9","32:9"]},{"id":"kind","label":"The number is","type":"select","required":true,"options":["Horizontal FOV","Vertical FOV"]}],"output":{"type":"key-value","summary":"Use about **{Vertical FOV}** vertical to keep the same view."}},
    calc(inputs) {
      const r = { '4:3': 4 / 3, '16:10': 16 / 10, '16:9': 16 / 9, '21:9': 21 / 9, '32:9': 32 / 9 }; const f = Number(inputs.fov); if (!(f > 0 && f < 180)) return { 'Error': 'Enter a field of view between 1 and 179 degrees.' }; const rad = Math.PI / 180; const a = r[inputs.from], b = r[inputs.to]; const v = inputs.kind === 'Vertical FOV' ? f : 2 * Math.atan(Math.tan(f * rad / 2) / a) / rad; const h2 = 2 * Math.atan(Math.tan(v * rad / 2) * b) / rad; const out = { 'Vertical FOV': v.toFixed(1) + ' deg' }; out['Horizontal FOV at ' + inputs.to] = h2.toFixed(1) + ' deg'; return out;
    },
  },
  "drop-rate-probability-calculator": {
    ...{"name":"Drop rate probability calculator","inputs":[{"id":"p","label":"Drop chance per attempt","type":"number","placeholder":"1.5","required":true,"suffix":"%"},{"id":"n","label":"Attempts so far or planned","type":"number","placeholder":"100","required":true}],"output":{"type":"key-value","summary":"After {Expected attempts} attempts on average, you have a **{Chance of at least one drop}** chance after the attempts you entered."}},
    calc(inputs) {
      const p = Number(inputs.p) / 100, n = Math.floor(Number(inputs.n)); if (!(p > 0 && p < 1)) return { 'Error': 'Enter a drop chance between 0 and 100 percent.' }; if (!(n >= 1)) return { 'Error': 'Enter at least 1 attempt.' }; const at = (q) => Math.ceil(Math.log(1 - q) / Math.log(1 - p)); return { 'Chance of at least one drop': ((1 - Math.pow(1 - p, n)) * 100).toFixed(1) + '%', 'Expected attempts': (1 / p).toFixed(0), 'Attempts for 50% odds': String(at(0.5)), 'Attempts for 90% odds': String(at(0.9)), 'Attempts for 99% odds': String(at(0.99)) };
    },
  },
  "pull-cost-calculator": {
    ...{"name":"Loot box and pull cost calculator","inputs":[{"id":"p","label":"Base rate per pull","type":"number","placeholder":"0.6","required":true,"suffix":"%"},{"id":"pity","label":"Guaranteed by pull number","type":"number","placeholder":"90","required":true},{"id":"cost","label":"Cost per pull","type":"number","placeholder":"160","required":true},{"id":"budget","label":"Your budget (optional)","type":"number","placeholder":"20000","required":false}],"output":{"type":"key-value","summary":"On average this costs about **{Expected cost}**, and never more than {Worst case (guarantee)}."}},
    calc(inputs) {
      const p = Number(inputs.p) / 100, N = Math.floor(Number(inputs.pity)), c = Number(inputs.cost), b = Number(inputs.budget) || 0; if (!(p > 0 && p < 1 && N >= 1 && c > 0)) return { 'Error': 'Enter a base rate, a guarantee and a cost per pull.' }; const e = (1 - Math.pow(1 - p, N)) / p; const out = { 'Expected pulls': e.toFixed(1), 'Expected cost': (e * c).toFixed(0), 'Worst case (guarantee)': (N * c).toFixed(0) }; if (b > 0) { const pulls = Math.floor(b / c); out['Pulls your budget buys'] = String(pulls); out['Chance to get it'] = (pulls >= N ? 100 : (1 - Math.pow(1 - p, pulls)) * 100).toFixed(1) + '%'; } return out;
    },
  },
  "gaming-budget-planner": {
    ...{"name":"Gaming budget planner","inputs":[{"id":"subs","label":"Subscriptions per month","type":"number","placeholder":"599","required":false},{"id":"games","label":"New games per month","type":"number","placeholder":"1","required":false},{"id":"price","label":"Average game price","type":"number","placeholder":"2999","required":false},{"id":"hw","label":"Hardware and accessories per year","type":"number","placeholder":"15000","required":false},{"id":"iap","label":"In-game purchases per month","type":"number","placeholder":"0","required":false}],"output":{"type":"key-value","summary":"Gaming costs about **{Per month}** a month, or **{Per year}** a year."}},
    calc(inputs) {
      const s = Number(inputs.subs) || 0, n = Number(inputs.games) || 0, p = Number(inputs.price) || 0, h = Number(inputs.hw) || 0, i = Number(inputs.iap) || 0; const monthly = s + n * p + i + h / 12; if (monthly <= 0) return { 'Error': 'Enter at least one cost.' }; return { 'Per month': monthly.toFixed(0), 'Per year': (monthly * 12).toFixed(0), 'Per day': (monthly * 12 / 365).toFixed(0), 'Games share': (monthly > 0 ? (n * p / monthly * 100) : 0).toFixed(0) + '%' };
    },
  },
  "game-ssd-capacity-calculator": {
    ...{"name":"Game SSD capacity calculator","inputs":[{"id":"cap","label":"Drive size","type":"number","placeholder":"1","required":true,"suffix":"TB"},{"id":"avg","label":"Average game size","type":"number","placeholder":"60","required":true,"suffix":"GB"},{"id":"reserve","label":"Reserve for system and updates","type":"number","placeholder":"15","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"About **{Games that fit}** games of that size fit."}},
    calc(inputs) {
      const cap = Number(inputs.cap), avg = Number(inputs.avg), r = Number(inputs.reserve) || 0; if (!(cap > 0 && avg > 0)) return { 'Error': 'Enter a drive size and an average game size.' }; const raw = cap * 1000; const formatted = raw * 0.93; const usable = formatted * (1 - r / 100); return { 'Space after formatting': formatted.toFixed(0) + ' GB', 'Usable for games': usable.toFixed(0) + ' GB', 'Games that fit': String(Math.floor(usable / avg)), 'Games at 150 GB each': String(Math.floor(usable / 150)) };
    },
  },
};
