/** Adds a calculator that works like another one in the same file, under its own name: with other starting values, starting
 *  units, and the answer it is named for first. calculators/second-names.txt lists them. */
export function like(all, id, base, { set = {}, units, order, solve } = {}) {
  const b = all[base];
  const start = (i) => (!(i.k in set) ? i : i.t === "pick" ? { ...i, o: [...i.o].sort((x, y) => (y[0] === set[i.k]) - (x[0] === set[i.k])) } : { ...i, d: set[i.k] });
  all[id] = {
    ...b, solve, units, in: b.in.map(start),
    out: order ? order.map((n) => b.out[n]) : b.out,
    calc: order ? (a, see) => { const r = b.calc(a, see); return order.map((n) => r[n]); } : b.calc,
  };
}
