// The gaming-calculators-2 calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "aspect-ratio-calculator": {
    ...{"name":"Aspect ratio calculator","inputs":[{"id":"w","label":"Width","type":"number","placeholder":"2560","required":true,"suffix":"px"},{"id":"h","label":"Height","type":"number","placeholder":"1080","required":true,"suffix":"px"},{"id":"nw","label":"New width (optional)","type":"number","placeholder":"1920","required":false,"suffix":"px"}],"output":{"type":"key-value","summary":"This resolution is **{Aspect ratio}**."}},
    calc(inputs) {
      const w = Number(inputs.w), h = Number(inputs.h), nw = Number(inputs.nw) || 0; if (!(w > 0 && h > 0)) return { 'Error': 'Enter a width and a height.' }; const gcd = (a, b) => b ? gcd(b, a % b) : a; const k = gcd(w, h); const out = { 'Aspect ratio': (w / k) + ':' + (h / k), 'Decimal ratio': (w / h).toFixed(3) + ':1' }; if (nw > 0) { out['Height for new width'] = String(Math.round(nw * h / w)); out['New resolution'] = nw + ' x ' + Math.round(nw * h / w); } return out;
    },
  },
  "input-lag-budget-calculator": {
    ...{"name":"Input lag budget calculator","inputs":[{"id":"fps","label":"Frames per second","type":"number","placeholder":"144","required":true},{"id":"poll","label":"Mouse polling rate","type":"number","placeholder":"1000","required":true,"suffix":"Hz"},{"id":"display","label":"Display lag","type":"number","placeholder":"5","required":true,"suffix":"ms"},{"id":"other","label":"Other delay (network, wireless)","type":"number","placeholder":"0","required":false,"suffix":"ms"}],"output":{"type":"key-value","summary":"A click takes about **{Estimated total}** to show on screen."}},
    calc(inputs) {
      const fps = Number(inputs.fps), poll = Number(inputs.poll), d = Number(inputs.display) || 0, o = Number(inputs.other) || 0; if (!(fps > 0 && poll > 0)) return { 'Error': 'Enter FPS and a polling rate.' }; const frame = 1000 / fps; const pollMs = 1000 / poll / 2; const total = pollMs + frame + d + o; return { 'Frame time': frame.toFixed(1) + ' ms', 'Polling delay (average)': pollMs.toFixed(2) + ' ms', 'Display lag': d.toFixed(1) + ' ms', 'Estimated total': total.toFixed(1) + ' ms', 'Biggest part': frame >= d && frame >= o ? 'Frame time' : (d >= o ? 'Display lag' : 'Other delay') };
    },
  },
  "mouse-dpi-converter": {
    ...{"name":"Mouse DPI converter","inputs":[{"id":"dpi1","label":"Current DPI","type":"number","placeholder":"800","required":true},{"id":"sens1","label":"Current in-game sensitivity","type":"number","placeholder":"1.0","required":true},{"id":"dpi2","label":"New DPI","type":"number","placeholder":"1600","required":true}],"output":{"type":"key-value","summary":"Set your sensitivity to **{New in-game sensitivity}** at the new DPI."}},
    calc(inputs) {
      const d1 = Number(inputs.dpi1), s1 = Number(inputs.sens1), d2 = Number(inputs.dpi2); if (!(d1 > 0 && s1 > 0 && d2 > 0)) return { 'Error': 'Enter both DPI values and your sensitivity.' }; return { 'New in-game sensitivity': (s1 * d1 / d2).toFixed(3), 'eDPI (unchanged)': (d1 * s1).toFixed(0), 'Change': d2 > d1 ? 'Higher DPI needs a lower sensitivity' : 'Lower DPI needs a higher sensitivity' };
    },
  },
  "cross-game-sensitivity-converter": {
    ...{"name":"Cross-game sensitivity converter","inputs":[{"id":"from","label":"From","type":"select","required":true,"options":["Source-style engines (0.022)","Valorant (0.07)","Overwatch (0.0066)"]},{"id":"sens","label":"Sensitivity in that game","type":"number","placeholder":"1.2","required":true},{"id":"to","label":"To","type":"select","required":true,"options":["Valorant (0.07)","Source-style engines (0.022)","Overwatch (0.0066)"]}],"output":{"type":"key-value","summary":"Use **{Sensitivity in the new game}** in the new game."}},
    calc(inputs) {
      const yaw = (s) => s.indexOf('Valorant') === 0 ? 0.07 : (s.indexOf('Overwatch') === 0 ? 0.0066 : 0.022); const s = Number(inputs.sens); if (!(s > 0)) return { 'Error': 'Enter your sensitivity.' }; const a = yaw(inputs.from), b = yaw(inputs.to); return { 'Sensitivity in the new game': (s * a / b).toFixed(3), 'Turn rate from': String(a), 'Turn rate to': String(b), 'Result': 'Same distance for a full turn' };
    },
  },
  "tv-viewing-distance-calculator": {
    ...{"name":"Gaming screen viewing distance calculator","inputs":[{"id":"size","label":"Screen size (diagonal)","type":"number","placeholder":"55","required":true,"suffix":"in"},{"id":"res","label":"Resolution","type":"select","required":true,"options":["1080p","1440p","4K","8K"]}],"output":{"type":"key-value","summary":"Sit about **{Closest comfortable distance}** away or a little farther."}},
    calc(inputs) {
      const s = Number(inputs.size); const f = { '1080p': 1.6, '1440p': 1.3, '4K': 1.0, '8K': 0.7 }[inputs.res]; if (!(s > 0) || !f) return { 'Error': 'Enter a screen size and choose a resolution.' }; const d = s * f; return { 'Closest comfortable distance': d.toFixed(0) + ' in (' + (d * 2.54 / 100).toFixed(1) + ' m)', 'Relaxed distance': (d * 1.4).toFixed(0) + ' in (' + (d * 1.4 * 2.54 / 100).toFixed(1) + ' m)', 'Why': 'Closer than this and pixels become visible; farther and detail is lost' };
    },
  },
  "mbps-to-mbs-converter": {
    ...{"name":"Mbps to MB/s converter","inputs":[{"id":"v","label":"Value","type":"number","placeholder":"100","required":true},{"id":"dir","label":"Convert","type":"select","required":true,"options":["Mbps to MB/s","MB/s to Mbps"]}],"output":{"type":"key-value","summary":"That is **{Megabytes per second}**."}},
    calc(inputs) {
      const v = Number(inputs.v); if (!(v > 0)) return { 'Error': 'Enter a number above zero.' }; const mbs = inputs.dir === 'MB/s to Mbps' ? v : v / 8; const mbps = mbs * 8; const secPerGb = 1000 / mbs; return { 'Megabits per second': mbps.toFixed(1) + ' Mbps', 'Megabytes per second': mbs.toFixed(2) + ' MB/s', 'Time for 1 GB': secPerGb < 120 ? secPerGb.toFixed(0) + ' sec' : (secPerGb / 60).toFixed(1) + ' min', 'Per hour': (mbs * 3.6).toFixed(0) + ' GB' };
    },
  },
  "ping-to-frames-calculator": {
    ...{"name":"Ping to frames calculator","inputs":[{"id":"ping","label":"Ping","type":"number","placeholder":"40","required":true,"suffix":"ms"},{"id":"fps","label":"Frames per second","type":"number","placeholder":"144","required":true}],"output":{"type":"key-value","summary":"Your ping adds about **{Frames of delay at your FPS}** frames of delay."}},
    calc(inputs) {
      const p = Number(inputs.ping), f = Number(inputs.fps); if (!(p >= 0) || !(f > 0)) return { 'Error': 'Enter a ping and a frame rate.' }; const fr = (x) => (p / (1000 / x)).toFixed(1); return { 'Frames of delay at your FPS': (p / (1000 / f)).toFixed(1), 'At 60 FPS': fr(60) + ' frames', 'At 144 FPS': fr(144) + ' frames', 'At 240 FPS': fr(240) + ' frames', 'Feel': p < 30 ? 'Very responsive' : (p < 70 ? 'Good' : (p < 120 ? 'Noticeable' : 'Laggy')) };
    },
  },
  "server-tick-rate-calculator": {
    ...{"name":"Server tick rate calculator","inputs":[{"id":"tick","label":"Server tick rate","type":"number","placeholder":"64","required":true,"suffix":"Hz"},{"id":"interp","label":"Interpolation (ticks)","type":"number","placeholder":"2","required":false}],"output":{"type":"key-value","summary":"The server updates every **{Time between updates}**."}},
    calc(inputs) {
      const t = Number(inputs.tick), i = Number(inputs.interp) || 2; if (!(t > 0)) return { 'Error': 'Enter a tick rate.' }; return { 'Time between updates': (1000 / t).toFixed(2) + ' ms', 'Interpolation delay': (1000 / t * i).toFixed(1) + ' ms', 'Compared with 128 Hz': (1000 / t / (1000 / 128)).toFixed(1) + 'x slower updates', 'Compared with 30 Hz': (30 / t).toFixed(1) + 'x faster updates' };
    },
  },
  "monitor-response-time-check": {
    ...{"name":"Monitor response time check","inputs":[{"id":"hz","label":"Refresh rate","type":"number","placeholder":"144","required":true,"suffix":"Hz"},{"id":"gtg","label":"Grey-to-grey response time","type":"number","placeholder":"4","required":true,"suffix":"ms"}],"output":{"type":"key-value","summary":"**{Verdict}.**"}},
    calc(inputs) {
      const hz = Number(inputs.hz), g = Number(inputs.gtg); if (!(hz > 0 && g > 0)) return { 'Error': 'Enter a refresh rate and a response time.' }; const frame = 1000 / hz; const limit = frame * 0.8; return { 'Time per refresh': frame.toFixed(2) + ' ms', 'Response budget (80%)': limit.toFixed(2) + ' ms', 'Verdict': g <= limit ? 'Keeps up with the refresh rate' : 'Pixels may smear at this refresh rate', 'Fastest refresh it suits': Math.floor(1000 / (g / 0.8)) + ' Hz' };
    },
  },
  "cloud-gaming-data-calculator": {
    ...{"name":"Cloud gaming data usage calculator","inputs":[{"id":"mbps","label":"Stream bitrate","type":"number","placeholder":"25","required":true,"suffix":"Mbps"},{"id":"hours","label":"Hours per day","type":"number","placeholder":"2","required":true},{"id":"days","label":"Days per month","type":"number","placeholder":"20","required":true}],"output":{"type":"key-value","summary":"Cloud gaming uses about **{Data per month}** a month."}},
    calc(inputs) {
      const b = Number(inputs.mbps), h = Number(inputs.hours), d = Number(inputs.days); if (!(b > 0 && h > 0 && d > 0)) return { 'Error': 'Enter a bitrate, hours and days.' }; const perHour = b * 3600 / 8 / 1000; return { 'Data per hour': perHour.toFixed(1) + ' GB', 'Data per month': (perHour * h * d).toFixed(0) + ' GB', 'Data per day': (perHour * h).toFixed(1) + ' GB' };
    },
  },
  "controller-battery-life-calculator": {
    ...{"name":"Controller battery life calculator","inputs":[{"id":"mah","label":"Battery capacity","type":"number","placeholder":"1500","required":true,"suffix":"mAh"},{"id":"draw","label":"Average current draw","type":"number","placeholder":"150","required":true,"suffix":"mA"},{"id":"hours","label":"Hours you play per day","type":"number","placeholder":"3","required":false}],"output":{"type":"key-value","summary":"One charge lasts about **{Estimated battery life}**."}},
    calc(inputs) {
      const c = Number(inputs.mah), d = Number(inputs.draw), h = Number(inputs.hours) || 0; if (!(c > 0 && d > 0)) return { 'Error': 'Enter the capacity and the draw.' }; const life = c * 0.85 / d; const out = { 'Estimated battery life': life.toFixed(1) + ' hours' }; if (h > 0) { out['Charges per month'] = (h * 30 / life).toFixed(1); out['Days per charge'] = (life / h).toFixed(1) + ' days'; } return out;
    },
  },
  "gaming-break-planner": {
    ...{"name":"Gaming break planner","inputs":[{"id":"hours","label":"Total time set aside","type":"number","placeholder":"4","required":true,"suffix":"h"},{"id":"session","label":"Play for","type":"number","placeholder":"50","required":true,"suffix":"min"},{"id":"rest","label":"Then break for","type":"number","placeholder":"10","required":true,"suffix":"min"}],"output":{"type":"key-value","summary":"You get **{Breaks}** breaks and play for {Time playing}."}},
    calc(inputs) {
      const t = Number(inputs.hours) * 60, s = Number(inputs.session), r = Number(inputs.rest); if (!(t > 0 && s > 0 && r >= 0)) return { 'Error': 'Enter the time, a session length and a break length.' }; const cycle = s + r; const full = Math.floor(t / cycle); const left = t - full * cycle; const play = full * s + Math.min(left, s); const breaks = full + (left > s ? 1 : 0); return { 'Breaks': String(breaks), 'Time playing': (play / 60).toFixed(1) + ' h', 'Time resting': ((t - play) / 60).toFixed(1) + ' h', 'Schedule': 'Play ' + s + ', rest ' + r + ', repeat' };
    },
  },
  "prize-pool-split-calculator": {
    ...{"name":"Prize pool split calculator","inputs":[{"id":"pool","label":"Prize pool","type":"number","placeholder":"10000","required":true},{"id":"split","label":"Payout shape","type":"select","required":true,"options":["60 / 30 / 10","Winner takes all","50 / 30 / 15 / 5","Even split top 4"]},{"id":"players","label":"Players per team","type":"number","placeholder":"5","required":false}],"output":{"type":"key-value","summary":"First place wins **{Place 1}**."}},
    calc(inputs) {
      const pool = Number(inputs.pool), n = Math.max(1, Math.floor(Number(inputs.players)) || 1); if (!(pool > 0)) return { 'Error': 'Enter a prize pool.' }; const shapes = { '60 / 30 / 10': [60, 30, 10], 'Winner takes all': [100], '50 / 30 / 15 / 5': [50, 30, 15, 5], 'Even split top 4': [25, 25, 25, 25] }; const parts = shapes[inputs.split]; const out = {}; parts.forEach((p, i) => { out['Place ' + (i + 1)] = (pool * p / 100).toFixed(0) + ' (' + p + '%)'; }); out['Each player in 1st place'] = (pool * parts[0] / 100 / n).toFixed(0); return out;
    },
  },
  "elo-rating-calculator": {
    ...{"name":"Elo rating calculator","inputs":[{"id":"a","label":"Your rating","type":"number","placeholder":"1500","required":true},{"id":"b","label":"Opponent rating","type":"number","placeholder":"1600","required":true},{"id":"k","label":"K-factor (how fast ratings move)","type":"number","placeholder":"32","required":true},{"id":"res","label":"Result","type":"select","required":true,"options":["Win","Loss","Draw"]}],"output":{"type":"key-value","summary":"Your win chance is **{Your win chance}** and your rating moves **{Rating change}**."}},
    calc(inputs) {
      const a = Number(inputs.a), b = Number(inputs.b), k = Number(inputs.k); if (!(a > 0 && b > 0 && k > 0)) return { 'Error': 'Enter both ratings and a K-factor.' }; const e = 1 / (1 + Math.pow(10, (b - a) / 400)); const s = inputs.res === 'Win' ? 1 : (inputs.res === 'Draw' ? 0.5 : 0); const delta = k * (s - e); return { 'Your win chance': (e * 100).toFixed(1) + '%', 'Rating change': (delta >= 0 ? '+' : '') + delta.toFixed(1), 'New rating': (a + delta).toFixed(1), 'If you had won': '+' + (k * (1 - e)).toFixed(1), 'If you had lost': (k * (0 - e)).toFixed(1) };
    },
  },
  "rank-up-games-calculator": {
    ...{"name":"Rank-up games calculator","inputs":[{"id":"need","label":"Points needed to rank up","type":"number","placeholder":"350","required":true},{"id":"gain","label":"Points per win","type":"number","placeholder":"22","required":true},{"id":"loss","label":"Points lost per loss","type":"number","placeholder":"18","required":true},{"id":"wr","label":"Your win rate","type":"number","placeholder":"55","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"Expect about **{Games needed}** games."}},
    calc(inputs) {
      const need = Number(inputs.need), gain = Number(inputs.gain), loss = Number(inputs.loss), wr = Number(inputs.wr) / 100; if (!(need > 0 && gain > 0 && loss >= 0 && wr > 0 && wr < 1)) return { 'Error': 'Enter the points and a win rate between 0 and 100.' }; const net = wr * gain - (1 - wr) * loss; if (net <= 0) return { 'Net per game': net.toFixed(2), 'Result': 'At this win rate you are not gaining points. You need a higher win rate or bigger wins.' }; const games = Math.ceil(need / net); return { 'Net points per game': net.toFixed(2), 'Games needed': String(games), 'Wins in those games': String(Math.round(games * wr)), 'Break-even win rate': (loss / (gain + loss) * 100).toFixed(1) + '%' };
    },
  },
  "item-upgrade-cost-calculator": {
    ...{"name":"Item upgrade cost calculator","inputs":[{"id":"levels","label":"Levels to upgrade","type":"number","placeholder":"5","required":true},{"id":"p","label":"Success chance per attempt","type":"number","placeholder":"45","required":true,"suffix":"%"},{"id":"cost","label":"Cost per attempt","type":"number","placeholder":"2000","required":true}],"output":{"type":"key-value","summary":"On average this costs about **{Average total cost}**."}},
    calc(inputs) {
      const n = Math.floor(Number(inputs.levels)), p = Number(inputs.p) / 100, c = Number(inputs.cost); if (!(n >= 1 && p > 0 && p <= 1 && c >= 0)) return { 'Error': 'Enter levels, a success chance and a cost.' }; const per = 1 / p; return { 'Average attempts per level': per.toFixed(2), 'Average attempts in total': (per * n).toFixed(1), 'Average total cost': (per * n * c).toFixed(0), 'Chance to do it with no failures': (Math.pow(p, n) * 100).toFixed(2) + '%' };
    },
  },
  "dps-calculator": {
    ...{"name":"Damage per second (DPS) calculator","inputs":[{"id":"dmg","label":"Damage per hit","type":"number","placeholder":"120","required":true},{"id":"rate","label":"Hits per second","type":"number","placeholder":"2.5","required":true},{"id":"crit","label":"Crit chance","type":"number","placeholder":"25","required":false,"suffix":"%"},{"id":"mult","label":"Crit multiplier","type":"number","placeholder":"2","required":false,"suffix":"x"}],"output":{"type":"key-value","summary":"You deal about **{Damage per second}** damage per second."}},
    calc(inputs) {
      const d = Number(inputs.dmg), r = Number(inputs.rate), c = (Number(inputs.crit) || 0) / 100, m = Number(inputs.mult) || 1; if (!(d > 0 && r > 0) || c < 0 || c > 1) return { 'Error': 'Enter damage, hits per second and a crit chance between 0 and 100.' }; const avg = d * (1 + c * (m - 1)); return { 'Average damage per hit': avg.toFixed(1), 'Damage per second': (avg * r).toFixed(1), 'Damage per minute': (avg * r * 60).toFixed(0), 'Without crits': (d * r).toFixed(1) + ' per second' };
    },
  },
  "time-to-kill-calculator": {
    ...{"name":"Time to kill calculator","inputs":[{"id":"hp","label":"Target health","type":"number","placeholder":"100","required":true},{"id":"dmg","label":"Damage per shot","type":"number","placeholder":"27","required":true},{"id":"rpm","label":"Fire rate","type":"number","placeholder":"750","required":true,"suffix":"rpm"}],"output":{"type":"key-value","summary":"It takes **{Shots to kill}** shots, about {Time to kill}."}},
    calc(inputs) {
      const hp = Number(inputs.hp), d = Number(inputs.dmg), rpm = Number(inputs.rpm); if (!(hp > 0 && d > 0 && rpm > 0)) return { 'Error': 'Enter health, damage and a fire rate.' }; const shots = Math.ceil(hp / d); const gap = 60000 / rpm; return { 'Shots to kill': String(shots), 'Time to kill': Math.round((shots - 1) * gap) + ' ms', 'Time between shots': gap.toFixed(0) + ' ms', 'Damage per second': (d * rpm / 60).toFixed(0) };
    },
  },
  "gaming-data-usage-calculator": {
    ...{"name":"Gaming data usage calculator","inputs":[{"id":"mb","label":"Data used per hour of play","type":"number","placeholder":"100","required":true,"suffix":"MB"},{"id":"hours","label":"Hours per day","type":"number","placeholder":"3","required":true},{"id":"days","label":"Days per month","type":"number","placeholder":"30","required":true}],"output":{"type":"key-value","summary":"Online play uses about **{Data per month}** a month."}},
    calc(inputs) {
      const mb = Number(inputs.mb), h = Number(inputs.hours), d = Number(inputs.days); if (!(mb > 0 && h > 0 && d > 0)) return { 'Error': 'Enter MB per hour, hours and days.' }; const month = mb * h * d / 1000; return { 'Data per day': (mb * h).toFixed(0) + ' MB', 'Data per month': month.toFixed(1) + ' GB', 'Equal to': (month / 150).toFixed(2) + ' of a 150 GB game download' };
    },
  },
  "backlog-cost-calculator": {
    ...{"name":"Game backlog cost calculator","inputs":[{"id":"count","label":"Unplayed games","type":"number","placeholder":"42","required":true},{"id":"price","label":"Average price paid","type":"number","placeholder":"800","required":true},{"id":"pace","label":"Games you finish per month","type":"number","placeholder":"2","required":true}],"output":{"type":"key-value","summary":"You have about **{Money in unplayed games}** in unplayed games."}},
    calc(inputs) {
      const n = Number(inputs.count), p = Number(inputs.price), r = Number(inputs.pace); if (!(n >= 0 && p >= 0 && r > 0)) return { 'Error': 'Enter the number of games, the average price and your pace.' }; const months = n / r; return { 'Money in unplayed games': (n * p).toFixed(0), 'Months to clear': months.toFixed(1), 'Years to clear': (months / 12).toFixed(1), 'Tip': months > 24 ? 'Pause buying until the backlog is under two years' : 'A manageable backlog' };
    },
  },
};
