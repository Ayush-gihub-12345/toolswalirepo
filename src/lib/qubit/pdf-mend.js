// For PDFs that were cut off or lost their list of parts: keeps every part that is whole and writes a new list for them.
/** Bytes of a damaged PDF -> bytes with only its whole objects, or null when there are none. */
export function mendPdf(bytes) {
  const text = new TextDecoder("latin1").decode(bytes), found = new Map(), start = /(?:^|[\r\n\s])(\d{1,8}) (\d{1,5}) obj\b/g;
  let m;
  while ((m = start.exec(text))) {
    const at = m.index + m[0].length - `${m[1]} ${m[2]} obj`.length, end = text.indexOf("endobj", start.lastIndex);
    if (end < 0) break;
    found.set(Number(m[1]), [at, end + 6, m[2]]); // a later copy of a part replaces an earlier one
    start.lastIndex = end + 6;
  }
  if (!found.size) return null;
  const enc = new TextEncoder(), out = [enc.encode("%PDF-1.7\n")], places = [];
  let size = out[0].length, root = "";
  for (const [n, [a, b, gen]] of found) {
    places.push([n, size, gen]);
    const part = bytes.slice(a, b), nl = enc.encode("\n");
    out.push(part, nl); size += part.length + 1;
    if (b - a < 20000 && /\/Type\s*\/Catalog\b/.test(text.slice(a, b))) root = `/Root ${n} ${gen} R `;
  }
  const list = places.map(([n, at, gen]) => `${n} 1\n${String(at).padStart(10, "0")} ${gen.padStart(5, "0")} n \n`).join("");
  out.push(enc.encode(`xref\n0 1\n0000000000 65535 f \n${list}trailer\n<< /Size ${Math.max(...found.keys()) + 1} ${root}>>\nstartxref\n${size}\n%%EOF\n`));
  const all = new Uint8Array(out.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of out) { all.set(p, at); at += p.length; }
  return all;
}
