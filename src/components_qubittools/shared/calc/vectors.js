// Vector and matrix helpers for the algebra calculators. Only calculators that use them load this file.
import { need, num, sum, square, transpose, mmul, rref, charpoly, roots, round } from "./lib.js";

const near0 = (x) => (Math.abs(x) < 1e-12 ? 0 : x);
export const dot = (a, b) => { need(a.length === b.length, "Both vectors need the same number of values."); return sum(a.map((x, i) => x * b[i])); };
export const norm = (a) => Math.hypot(...a);
export const cross = (a, b) => { need(a.length === 3 && b.length === 3, "Give three numbers for each vector."); return [0, 1, 2].map((i) => a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]); };
export const vtext = (a, digits = 6) => `(${a.map((x) => num(near0(x), digits)).join(", ")})`;
/** [2, -1, 3] and ["x", "y", ""] as "2x − y + 3". */
export const linear = (values, names) => values.map((v, i) => [near0(v), names[i]]).filter((t) => t[0]).map(([v, n], i) => `${v < 0 ? (i ? " − " : "−") : i ? " + " : ""}${Math.abs(v) === 1 && n ? "" : num(Math.abs(v))}${n}`).join("") || "0";

/** Rows in order P of m equal L times U. */
export const lu = (m) => {
  const U = square(m).map((r) => [...r]), n = U.length, L = U.map(() => Array(n).fill(0)), P = U.map((_, i) => i);
  for (let c = 0; c < n; c++) {
    const p = U.findIndex((r, i) => i >= c && Math.abs(r[c]) > 1e-12);
    if (p > c) { for (const a of [U, L, P]) [a[c], a[p]] = [a[p], a[c]]; }
    if (p >= 0) for (let i = c + 1; i < n; i++) { L[i][c] = U[i][c] / U[c][c]; U[i] = U[i].map((x, j) => (j <= c ? 0 : x - L[i][c] * U[c][j])); }
    L[c][c] = 1;
  }
  return { L, U, P };
};
/** Gram–Schmidt on the columns: m = Q R. */
export const qr = (m) => {
  const cols = transpose(m), Q = [], R = cols.map(() => cols.map(() => 0));
  cols.forEach((a, j) => {
    let v = [...a];
    Q.forEach((q, i) => { R[i][j] = dot(q, v); v = v.map((x, k) => x - R[i][j] * q[k]); });
    R[j][j] = norm(v); need(R[j][j] > 1e-10, "The vectors must be independent."); Q.push(v.map((x) => x / R[j][j]));
  });
  return { Q: transpose(Q), R };
};
/** Eigenvalues, biggest first, and unit eigenvectors of a symmetric matrix (Jacobi rotations). */
const symmetric = (m) => {
  const A = m.map((r) => [...r]), n = A.length, V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let turn = 0; turn < 100; turn++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      off += Math.abs(A[p][q]); if (Math.abs(A[p][q]) < 1e-300) continue;
      const t0 = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (t0 < 0 ? -1 : 1) / (Math.abs(t0) + Math.hypot(t0, 1)), c = 1 / Math.hypot(t, 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
    }
    if (off < 1e-14) break;
  }
  return A.map((r, i) => ({ v: r[i], x: V.map((q) => q[i]) })).sort((a, b) => b.v - a.v);
};
/** m = U · S · Vᵀ, with only the singular values above 0. */
export const svd = (m) => {
  const E = symmetric(mmul(transpose(m), m)), top = Math.sqrt(Math.max(0, E[0].v)), kept = E.map((e) => [Math.sqrt(Math.max(0, e.v)), e.x]).filter((e) => e[0] > 1e-7 * top);
  need(kept.length > 0, "This matrix holds only zeros.");
  const U = kept.map(([s, x]) => m.map((r) => dot(r, x) / s));
  return { S: kept.map((e) => e[0]), U: transpose(U), V: transpose(kept.map((e) => e[1])) };
};
/** Every eigenvalue once, as v [real, imaginary], biggest first, with its eigenvectors x (none for a complex one). */
export const eigenpairs = (m) => {
  const groups = [];
  for (const z of roots(charpoly(square(m)))) { const g = groups.find((h) => Math.hypot(h[0][0] - z[0], h[0][1] - z[1]) < 1e-4); if (g) g.push(z); else groups.push([z]); }
  return groups.map((g) => [0, 1].map((k) => near0(round(sum(g.map((z) => z[k])) / g.length, 9)))).sort((a, b) => b[0] - a[0] || b[1] - a[1]).map((v) => {
    if (Math.abs(v[1]) > 1e-7) return { v, x: [] };
    const M = m.map((r, i) => r.map((x, j) => x - (i === j ? v[0] : 0))), n = m.length, size = Math.max(...m.flat().map(Math.abs));
    const { m: R } = rref(M, true, 1e-6 * size), pivots = R.map((r) => r.findIndex((x) => Math.abs(x) > 1e-5)).filter((c) => c >= 0);
    return { v, x: [...Array(n).keys()].filter((c) => !pivots.includes(c)).map((free) => { const x = Array(n).fill(0); x[free] = 1; pivots.forEach((c, i) => { x[c] = -R[i][free]; }); return x; }) };
  });
};
