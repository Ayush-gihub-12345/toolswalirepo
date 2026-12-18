// Runs a regular expression test away from the page, so a pattern that backtracks forever cannot freeze the tab.
// Same logic as runRegex() in src/lib/qubit/data-formats.js (a test keeps the two in step).
onmessage = function (e) {
  var d = e.data;
  postMessage(runRegex(d));
};
function runRegex(o) {
  var pattern = o.pattern, flags = o.flags == null ? "g" : o.flags, text = o.text == null ? "" : o.text;
  var replacement = o.replacement == null ? null : o.replacement, limit = o.limit == null ? 1000 : o.limit;
  var f = String(flags).replace(/[^dgimsuvy]/g, "");
  f = Array.from(new Set(f)).join("");
  if (f.indexOf("g") < 0) f += "g";
  var re;
  try { re = new RegExp(pattern, f); } catch (err) { return { ok: false, error: String(err.message || err).replace(/^Invalid regular expression: /, "") }; }
  var matches = [];
  var truncated = false;
  var all = String(text).matchAll(re);
  for (var it = all.next(); !it.done; it = all.next()) {
    var m = it.value;
    if (matches.length >= limit) { truncated = true; break; }
    matches.push({ index: m.index, text: m[0], groups: m.slice(1).map(function (g) { return g === undefined ? null : g; }), named: m.groups ? Object.assign({}, m.groups) : {} });
  }
  var out = { ok: true, flags: f, matches: matches, truncated: truncated };
  if (replacement !== null) out.replaced = String(text).replace(re, replacement);
  return out;
}
