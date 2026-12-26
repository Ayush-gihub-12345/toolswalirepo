// Adds up the orders of each town.
const orders = [{ town: 'Pune', total: 12.5 }, { town: 'Oslo', total: 40 }, { town: 'Pune', total: 7.5 }];

function totals(list) {
  const out = {};
  for (const { town, total } of list) out[town] = (out[town] ?? 0) + total;
  return out;
}

console.log(totals(orders)); // { Pune: 20, Oslo: 40 }
