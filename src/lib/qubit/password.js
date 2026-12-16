const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};
const AMBIGUOUS = /[O0oIl1|]/g;

// Uniform random integer in [0, max) from crypto, without modulo bias.
export function randomInt(max, cryptoObj = globalThis.crypto) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    cryptoObj.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

export function makePassword(opts = {}, rand = randomInt) {
  const { length = 16, lower = true, upper = true, digits = true, symbols = true, avoidAmbiguous = false } = opts;
  const pools = [];
  for (const [key, on] of Object.entries({ lower, upper, digits, symbols })) {
    if (!on) continue;
    const chars = avoidAmbiguous ? SETS[key].replace(AMBIGUOUS, "") : SETS[key];
    if (chars) pools.push(chars);
  }
  if (!pools.length) throw new Error("Pick at least one kind of character");
  const len = Math.min(Math.max(Math.floor(length), pools.length), 128);
  const all = pools.join("");
  const out = pools.map((p) => p[rand(p.length)]); // one of each chosen kind, then fill, then shuffle
  while (out.length < len) out.push(all[rand(all.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = rand(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join("");
}

export function entropyBits(opts = {}) {
  const { length = 16, lower = true, upper = true, digits = true, symbols = true, avoidAmbiguous = false } = opts;
  let n = 0;
  for (const [key, on] of Object.entries({ lower, upper, digits, symbols })) if (on) n += (avoidAmbiguous ? SETS[key].replace(AMBIGUOUS, "") : SETS[key]).length;
  return n ? Math.round(length * Math.log2(n)) : 0;
}
export const strengthLabel = (bits) => (bits < 40 ? "Weak" : bits < 60 ? "Fair" : bits < 80 ? "Good" : bits < 110 ? "Strong" : "Excellent");
