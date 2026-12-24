// Ready made sheets. Every formula carries the value it gives, so the preview shows it before Excel works it out.
import { LOOK as L, colName } from "./xlsx-write.js";

const sum = (list) => list.reduce((a, b) => a + b, 0);
const head = (...names) => names.map((v) => ({ v, s: L.head }));
const box = (v) => ({ v, s: L.box });
const money = (v) => ({ v, s: L.money });
const calc = (f, v, s = L.money) => ({ f, v, s });
const total = (f, v) => ({ f, v, s: L.total });
const word = (v) => ({ v, s: L.total });
const title = (v) => [{ v, s: L.title }];
const note = (label, v) => [{ v: label, s: L.bold }, v];
/** =SUM(C5:C9) over column c, rows from..to as Excel numbers them. */
const down = (c, from, to) => `SUM(${colName(c)}${from}:${colName(c)}${to})`;

function invoice() {
  const items = [["Design work", 10, 100], ["Printing", 4, 150], ["Delivery", 1, 400], ["", "", ""], ["", "", ""]];
  const rows = [title("INVOICE"), note("From", "Your company name"), note("To", "Customer name"), note("Invoice no.", "INV-001"), [], head("Item", "Qty", "Rate", "Amount")];
  const first = rows.length + 1;
  for (const [name, q, r] of items) { const n = rows.length + 1; rows.push([box(name), box(q), money(r), calc(`IF(B${n}="","",B${n}*C${n})`, q === "" ? "" : q * r)]); }
  const last = rows.length, sub = sum(items.map(([, q, r]) => (q === "" ? 0 : q * r)));
  rows.push([null, null, word("Subtotal"), total(down(3, first, last), sub)]);
  rows.push([null, null, box("GST 18%"), calc(`D${last + 1}*0.18`, sub * 0.18)]);
  rows.push([null, null, word("Total"), total(`D${last + 1}+D${last + 2}`, sub * 1.18)]);
  return { name: "Invoice", widths: [36, 10, 14, 16], rows };
}
function budget() {
  const items = [["Salary", 50000, 50000], ["Rent", -12000, -12000], ["Food", -8000, -9200], ["Travel", -3000, -2500], ["Bills", -4000, -4300], ["Savings", -10000, -10000]];
  const rows = [title("Monthly budget"), note("Month", "January"), [], head("Item", "Planned", "Actual", "Difference")];
  const first = rows.length + 1;
  for (const [name, p, a] of items) { const n = rows.length + 1; rows.push([box(name), money(p), money(a), calc(`C${n}-B${n}`, a - p)]); }
  const last = rows.length, p = sum(items.map((x) => x[1])), a = sum(items.map((x) => x[2]));
  rows.push([word("Left over"), total(down(1, first, last), p), total(down(2, first, last), a), total(down(3, first, last), a - p)]);
  return { name: "Budget", widths: [28, 16, 16, 16], rows };
}
function attendance() {
  const days = 31, people = ["Asha Verma", "Ravi Kumar", "Meera Nair", "", "", ""];
  const rows = [title("Attendance"), note("Month", "January"), [null, { v: "P = present, A = absent, L = leave" }], head("Name", ...Array.from({ length: days }, (_, i) => String(i + 1)), "P", "A", "L")];
  for (const name of people) {
    const n = rows.length + 1, range = `B${n}:${colName(days)}${n}`;
    rows.push([box(name), ...Array.from({ length: days }, (_, i) => box(name && i < 3 ? "P" : "")), ...["P", "A", "L"].map((k) => calc(`COUNTIF(${range},"${k}")`, name && k === "P" ? 3 : 0, L.total))]);
  }
  return { name: "Attendance", widths: [20, ...Array(days).fill(3.5), 6, 6, 6], rows };
}
function salarySlip() {
  const earn = [["Basic pay", 30000], ["House rent allowance", 12000], ["Other allowances", 5000]], cut = [["Provident fund", 3600], ["Professional tax", 200], ["Income tax", 1500]];
  const rows = [title("Salary slip"), note("Employee", "Asha Verma"), note("Month", "January"), [], head("Earnings", "Amount", "Deductions", "Amount")];
  const first = rows.length + 1;
  earn.forEach(([name, v], i) => rows.push([box(name), money(v), box(cut[i][0]), money(cut[i][1])]));
  const last = rows.length, e = sum(earn.map((x) => x[1])), d = sum(cut.map((x) => x[1]));
  rows.push([word("Total earnings"), total(down(1, first, last), e), word("Total deductions"), total(down(3, first, last), d)]);
  rows.push([word("Net pay"), total(`B${last + 1}-D${last + 1}`, e - d)]);
  return { name: "Salary slip", widths: [26, 16, 26, 16], rows };
}
function stockList() {
  const items = [["P-01", "Steel bottle", 40, 10, 450], ["P-02", "Cotton bag", 8, 20, 120], ["P-03", "Desk lamp", 15, 5, 899]];
  const rows = [title("Stock list"), [], head("Code", "Item", "In stock", "Reorder at", "Price", "Stock value", "Status")];
  const first = rows.length + 1;
  for (const [code, name, q, min, price] of items) { const n = rows.length + 1; rows.push([box(code), box(name), box(q), box(min), money(price), calc(`C${n}*E${n}`, q * price), calc(`IF(C${n}<=D${n},"Reorder","OK")`, q <= min ? "Reorder" : "OK", L.box)]); }
  const last = rows.length;
  rows.push([word("Total"), word(""), total(down(2, first, last), sum(items.map((x) => x[2]))), word(""), word(""), total(down(5, first, last), sum(items.map((x) => x[2] * x[4]))), word("")]);
  return { name: "Stock", widths: [10, 26, 11, 12, 12, 16, 12], rows };
}
function salesReport() {
  const items = [["North", 42000, 45000, 48000], ["South", 38000, 36000, 41000], ["East", 29000, 31000, 33000], ["West", 51000, 49000, 56000]];
  const rows = [title("Quarterly sales report"), [], head("Region", "Month 1", "Month 2", "Month 3", "Total", "Share")];
  const first = rows.length + 1, end = first + items.length, all = sum(items.map((x) => x[1] + x[2] + x[3]));
  for (const [name, a, b, c] of items) { const n = rows.length + 1; rows.push([box(name), money(a), money(b), money(c), calc(`SUM(B${n}:D${n})`, a + b + c), calc(`E${n}/E${end}`, (a + b + c) / all, L.percent)]); }
  const last = rows.length;
  rows.push([word("Total"), ...[1, 2, 3].map((c) => total(down(c, first, last), sum(items.map((x) => x[c])))), total(down(4, first, last), all), calc(down(5, first, last), 1, L.percent)]);
  return { name: "Sales report", widths: [18, 14, 14, 14, 16, 10], rows };
}
function todo() {
  const items = [["Send the invoice", "Asha", "High", "Done"], ["Call the supplier", "Ravi", "Medium", "Open"], ["Update the stock list", "Meera", "Low", "Open"]];
  const rows = [title("To-do list"), [], head("Task", "Owner", "Priority", "Status")];
  const first = rows.length + 1;
  for (const item of [...items, ["", "", "", ""], ["", "", "", ""]]) rows.push(item.map(box));
  rows.push([word("Open tasks"), calc(`COUNTIF(D${first}:D${rows.length},"Open")`, 2, L.total)]);
  return { name: "To-do", widths: [40, 16, 12, 12], rows };
}

export const TEMPLATES = [
  ["invoice", invoice()], ["budget", budget()], ["attendance", attendance()], ["salary-slip", salarySlip()], ["stock-list", stockList()], ["sales-report", salesReport()], ["todo-list", todo()],
].map(([id, sheet]) => ({ id, sheet }));
