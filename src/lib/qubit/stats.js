// src/lib/qubit/stats.js
// Statistics toolkit for the qubit tools. Pure functions: no DOM, no network.
// Everything runs in the browser, so nothing you paste or drop ever leaves the page.

export const MAX_PAIRS = 200000;

// ─── Shared formatting helpers ──────────────────────────────────────────

const csvCell = (v) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const fmtPct = (x) =>
  Number.isFinite(x) ? `${(x * 100).toFixed(2)}%` : "–";

export const fmtNum = (x, d = 3) =>
  Number.isFinite(x) ? String(Number(x.toFixed(d))) : "–";

export const fmtP = (p) => {
  if (!Number.isFinite(p)) return "–";
  if (p < 0.0001) return "< 0.0001";
  if (p > 0.9999) return "> 0.9999";
  return p.toFixed(4);
};

// ─── Accuracy calculator: pair parsing & reports ────────────────────────

// Parse a two-column table (actual, predicted). Delimiter auto-detected.
// First row is treated as a header when its first two cells are not numbers.
export function parsePairs(text) {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  if (!lines.length) {
    throw new Error(
      "Nothing to read. Paste two columns: the real answer and the predicted answer.",
    );
  }
  if (lines.length > MAX_PAIRS + 1) {
    throw new Error(`That is ${lines.length} lines. The limit is ${MAX_PAIRS} rows.`);
  }

  const first = lines[0];
  const delim = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
  const split = (line) => {
    const out = [];
    let cur = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          quoted = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === delim) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const rows = lines.map(split);
  const numeric = (v) => v !== "" && Number.isFinite(Number(v));
  const hasHeader = rows.length > 1 && !rows[0].slice(0, 2).every(numeric);
  const header = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;

  const pairs = [];
  for (const r of body) {
    if (r.length >= 2 && r[0] !== "" && r[1] !== "") pairs.push([r[0], r[1]]);
  }
  if (!pairs.length) {
    throw new Error(
      "No complete rows were found. Every line needs an actual value and a predicted value.",
    );
  }
  return { header: header || ["actual", "predicted"], pairs };
}

// Decide whether values look like labels (classification) or numbers (regression).
export function isClassification(actual, predicted) {
  const all = [];
  for (let i = 0; i < actual.length && all.length < 4000; i++) {
    all.push(actual[i], predicted[i]);
  }
  const nums = all.filter((v) => v !== "" && Number.isFinite(Number(v)));
  if (nums.length !== all.length) return true; // any non-number means labels
  const distinct = new Set(all.map((v) => Number(v)));
  if (distinct.size > 20) return false;
  const decimal = nums.some(
    (v) => Math.abs(Number(v) - Math.round(Number(v))) > 1e-9,
  );
  return !decimal;
}

// Full classification report from [actual, predicted] pairs.
export function classificationReport(pairs) {
  const labels = [];
  const seen = new Set();
  for (const [a, p] of pairs) {
    for (const v of [a, p]) {
      if (!seen.has(v)) {
        seen.add(v);
        labels.push(v);
      }
    }
  }
  if (labels.length > 500) {
    throw new Error(
      `Too many different labels (${labels.length}). Classification expects a limited set of classes. Use Regression for numeric outputs.`,
    );
  }

  const index = new Map(labels.map((l, i) => [l, i]));
  const k = labels.length;
  const matrix = Array.from({ length: k }, () => new Array(k).fill(0));
  let correct = 0;
  for (const [a, p] of pairs) {
    const i = index.get(a);
    const j = index.get(p);
    matrix[i][j]++;
    if (i === j) correct++;
  }
  const total = pairs.length;

  const perClass = labels.map((label, i) => {
    const tp = matrix[i][i];
    const support = matrix[i].reduce((s, v) => s + v, 0);
    const predicted = matrix.reduce((s, row) => s + row[i], 0);
    const precision = predicted ? tp / predicted : 0;
    const recall = support ? tp / support : 0;
    const f1 =
      precision + recall
        ? (2 * precision * recall) / (precision + recall)
        : 0;
    return {
      label,
      support,
      predicted,
      tp,
      fp: predicted - tp,
      fn: support - tp,
      precision,
      recall,
      f1,
    };
  });

  const macro = {
    precision: perClass.reduce((s, c) => s + c.precision, 0) / k,
    recall: perClass.reduce((s, c) => s + c.recall, 0) / k,
    f1: perClass.reduce((s, c) => s + c.f1, 0) / k,
  };
  const weighted = {
    precision: perClass.reduce((s, c) => s + c.precision * c.support, 0) / total,
    recall: perClass.reduce((s, c) => s + c.recall * c.support, 0) / total,
    f1: perClass.reduce((s, c) => s + c.f1 * c.support, 0) / total,
  };

  return {
    labels,
    matrix,
    total,
    correct,
    errors: total - correct,
    accuracy: total ? correct / total : 0,
    perClass,
    macro,
    weighted,
  };
}

// Regression error metrics from [actual, predicted] numeric pairs.
export function regressionReport(pairs) {
  const ys = [];
  const ps = [];
  for (const [a, p] of pairs) {
    const y = Number(a);
    const q = Number(p);
    if (!Number.isFinite(y)) {
      throw new Error(
        `"${a}" is not a number. Regression needs numeric actual values.`,
      );
    }
    if (!Number.isFinite(q)) {
      throw new Error(
        `"${p}" is not a number. Regression needs numeric predicted values.`,
      );
    }
    ys.push(y);
    ps.push(q);
  }
  const n = ys.length;
  const meanY = ys.reduce((s, v) => s + v, 0) / n;
  const meanP = ps.reduce((s, v) => s + v, 0) / n;

  let sse = 0;
  let sae = 0;
  let sst = 0;
  let maxErr = 0;
  let bias = 0;
  let cov = 0;
  let varY = 0;
  let varP = 0;

  for (let i = 0; i < n; i++) {
    const e = ps[i] - ys[i];
    sse += e * e;
    sae += Math.abs(e);
    bias += e;
    if (Math.abs(e) > maxErr) maxErr = Math.abs(e);
    const dy = ys[i] - meanY;
    const dp = ps[i] - meanP;
    sst += dy * dy;
    cov += dy * dp;
    varY += dy * dy;
    varP += dp * dp;
  }

  const rmse = Math.sqrt(sse / n);
  const mae = sae / n;
  const r2 = sst ? 1 - sse / sst : sse ? 0 : 1;
  const corr = varY && varP ? cov / Math.sqrt(varY * varP) : 0;

  return {
    n,
    mae,
    rmse,
    r2,
    bias: bias / n,
    maxErr,
    meanY,
    meanP,
    corr,
  };
}

export function reportToCsv(report, kind) {
  const lines = [];
  if (kind === "classification") {
    lines.push("Classification accuracy report");
    lines.push(`samples,${report.total}`);
    lines.push(`correct,${report.correct}`);
    lines.push(`accuracy,${report.accuracy.toFixed(6)}`);
    lines.push(`macro_precision,${report.macro.precision.toFixed(6)}`);
    lines.push(`macro_recall,${report.macro.recall.toFixed(6)}`);
    lines.push(`macro_f1,${report.macro.f1.toFixed(6)}`);
    lines.push(`weighted_precision,${report.weighted.precision.toFixed(6)}`);
    lines.push(`weighted_recall,${report.weighted.recall.toFixed(6)}`);
    lines.push(`weighted_f1,${report.weighted.f1.toFixed(6)}`);
    lines.push("");
    lines.push("label,support,predicted,true_pos,false_pos,false_neg,precision,recall,f1");
    for (const c of report.perClass) {
      lines.push(
        [
          csvCell(c.label),
          c.support,
          c.predicted,
          c.tp,
          c.fp,
          c.fn,
          c.precision.toFixed(6),
          c.recall.toFixed(6),
          c.f1.toFixed(6),
        ].join(","),
      );
    }
    lines.push("");
    lines.push("Confusion matrix (rows = actual, columns = predicted)");
    lines.push(["actual\\predicted"].concat(report.labels.map(csvCell)).join(","));
    report.labels.forEach((label, i) => {
      lines.push([csvCell(label)].concat(report.matrix[i].map(csvCell)).join(","));
    });
  } else {
    lines.push("Regression error report");
    lines.push(`samples,${report.n}`);
    lines.push(`mae,${report.mae}`);
    lines.push(`rmse,${report.rmse}`);
    lines.push(`r2,${report.r2}`);
    lines.push(`mean_error,${report.bias}`);
    lines.push(`max_error,${report.maxErr}`);
    lines.push(`mean_actual,${report.meanY}`);
    lines.push(`mean_predicted,${report.meanP}`);
    lines.push(`correlation,${report.corr}`);
  }
  return lines.join("\n");
}

export function reportToJson(report, kind) {
  return JSON.stringify(
    { kind, generatedAt: new Date().toISOString(), ...report },
    null,
    2,
  );
}

// ─── General table parsing (ANOVA, Bertrand box) ────────────────────────

// Parse any delimited table. Returns { header, rows, width }.
// Header is auto-detected when the first two cells are not both numbers.
export function parseTable(text) {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  if (!lines.length) throw new Error("Nothing to read. Paste a table.");
  if (lines.length > MAX_PAIRS + 1) {
    throw new Error(`That is ${lines.length} lines. The limit is ${MAX_PAIRS} rows.`);
  }

  const first = lines[0];
  const delim = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
  const split = (line) => {
    const out = [];
    let cur = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          quoted = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === delim) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const rows = lines.map(split);
  const numeric = (v) => v !== "" && Number.isFinite(Number(v));
  const hasHeader = rows.length > 1 && !rows[0].slice(0, 2).every(numeric);
  const header = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;

  const width = Math.max(
    1,
    ...body.map((r) => r.length),
    header ? header.length : 0,
  );
  const colNames = [];
  for (let i = 0; i < width; i++) {
    colNames.push((header && header[i]) || `Column ${i + 1}`);
  }
  return { header: colNames, rows: body, width };
}

// Wide format: one column per group.
// Returns { header, columns: [{ name, values, index }] }.
export function parseWide(text) {
  const table = parseTable(text);
  if (table.header.length < 2) {
    throw new Error("Wide format needs at least two columns, one per group.");
  }
  const columns = [];
  for (let i = 0; i < table.width; i++) {
    const values = [];
    for (const r of table.rows) {
      const v = r[i];
      if (v !== undefined && v !== "" && Number.isFinite(Number(v))) {
        values.push(Number(v));
      }
    }
    if (values.length > 0) {
      columns.push({ name: table.header[i], values, index: i });
    }
  }
  if (columns.length < 2) {
    throw new Error("Wide format needs at least two columns with numeric values.");
  }
  return { header: table.header, columns };
}

// ─── Distribution math: incomplete beta, F and t p-values ───────────────

const LG_C = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

function logGamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = LG_C[0];
  for (let i = 1; i < 9; i++) x += LG_C[i] / (z + i);
  const t = z + 7.5;
  return (
    0.5 * Math.log(2 * Math.PI) +
    (z + 0.5) * Math.log(t) -
    t +
    Math.log(x)
  );
}

function betaCF(x, a, b) {
  const MAXIT = 200;
  const EPS = 3e-12;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

// Regularized incomplete beta I_x(a, b).
function incompleteBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) -
      logGamma(a) -
      logGamma(b) +
      a * Math.log(x) +
      b * Math.log(1 - x),
  );
  if (x < (a + 1) / (a + b + 2)) return (bt * betaCF(x, a, b)) / a;
  return 1 - (bt * betaCF(1 - x, b, a)) / b;
}

// Upper-tail p-value for the F distribution with df1 and df2 degrees of freedom.
export function fDistributionPValue(F, df1, df2) {
  if (F <= 0) return 1;
  if (!Number.isFinite(F)) return 0;
  return incompleteBeta(df2 / (df2 + df1 * F), df2 / 2, df1 / 2);
}

// Two-tailed p-value for Student's t with df degrees of freedom.
export function tDistributionTwoTailedPValue(t, df) {
  if (t === 0) return 1;
  if (!Number.isFinite(t)) return 0;
  return incompleteBeta(df / (df + t * t), df / 2, 0.5);
}

// ─── One-way ANOVA ──────────────────────────────────────────────────────

// groups = [{ name, values: number[] }]
export function anovaReport(groups) {
  const valid = (groups || []).filter((g) => g.values && g.values.length > 0);
  if (valid.length < 2) {
    throw new Error("ANOVA needs at least two groups with at least one value each.");
  }
  const k = valid.length;
  const N = valid.reduce((s, g) => s + g.values.length, 0);
  if (N < k + 1) {
    throw new Error(
      "Not enough observations to estimate within-group variance. Each group needs at least 2 values.",
    );
  }

  const grandSum = valid.reduce(
    (s, g) => s + g.values.reduce((a, v) => a + v, 0),
    0,
  );
  const grandMean = grandSum / N;

  const perGroup = valid.map((g) => {
    const values = g.values;
    const n = values.length;
    const mean = values.reduce((a, v) => a + v, 0) / n;
    const ss = values.reduce((a, v) => a + (v - mean) ** 2, 0);
    const variance = n > 1 ? ss / (n - 1) : 0;
    return {
      name: g.name,
      n,
      mean,
      ss,
      variance,
      sd: Math.sqrt(variance),
      min: Math.min(...values),
      max: Math.max(...values),
    };
  });

  const ssBetween = perGroup.reduce((s, g) => s + g.n * (g.mean - grandMean) ** 2, 0);
  const ssWithin = perGroup.reduce((s, g) => s + g.ss, 0);
  const ssTotal = ssBetween + ssWithin;
  const dfBetween = k - 1;
  const dfWithin = N - k;
  if (dfWithin <= 0) {
    throw new Error(
      "No degrees of freedom left for within-group variance. Every group has only one value.",
    );
  }

  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / dfWithin;
  const F = msWithin > 0 ? msBetween / msWithin : msBetween > 0 ? Infinity : 0;
  const p = fDistributionPValue(F, dfBetween, dfWithin);
  const etaSquared = ssTotal > 0 ? ssBetween / ssTotal : 0;
  const omegaSquared =
    ssTotal + msWithin > 0
      ? (ssBetween - dfBetween * msWithin) / (ssTotal + msWithin)
      : 0;

  return {
    k,
    N,
    grandMean,
    perGroup,
    ssBetween,
    ssWithin,
    ssTotal,
    dfBetween,
    dfWithin,
    msBetween,
    msWithin,
    F,
    p,
    etaSquared,
    omegaSquared,
    significant: p < 0.05,
  };
}

// Pairwise t-tests with Bonferroni correction using the pooled within-group variance.
export function pairwiseComparisons(perGroup, msWithin, dfWithin) {
  const k = perGroup.length;
  const numPairs = (k * (k - 1)) / 2;
  const out = [];
  for (let i = 0; i < k; i++) {
    for (let j = i + 1; j < k; j++) {
      const a = perGroup[i];
      const b = perGroup[j];
      const diff = a.mean - b.mean;
      const se = Math.sqrt(msWithin * (1 / a.n + 1 / b.n));
      const t = se > 0 ? diff / se : 0;
      const p = tDistributionTwoTailedPValue(t, dfWithin);
      out.push({
        groupA: a.name,
        groupB: b.name,
        diff,
        se,
        t,
        p,
        pAdj: Math.min(1, p * numPairs),
      });
    }
  }
  return out;
}

export function anovaToCsv(report, posthoc) {
  const lines = [];
  lines.push("One-way ANOVA report");
  lines.push(`groups,${report.k}`);
  lines.push(`samples,${report.N}`);
  lines.push(`grand_mean,${report.grandMean.toFixed(6)}`);
  lines.push(`F,${report.F}`);
  lines.push(`df_between,${report.dfBetween}`);
  lines.push(`df_within,${report.dfWithin}`);
  lines.push(`p,${report.p}`);
  lines.push(`eta_squared,${report.etaSquared.toFixed(6)}`);
  lines.push(`omega_squared,${report.omegaSquared.toFixed(6)}`);
  lines.push(`significant_0.05,${report.significant}`);
  lines.push("");
  lines.push("ANOVA table");
  lines.push("source,SS,df,MS,F,p");
  lines.push(
    `Between,${report.ssBetween.toFixed(6)},${report.dfBetween},${report.msBetween.toFixed(6)},${report.F},${report.p}`,
  );
  lines.push(
    `Within,${report.ssWithin.toFixed(6)},${report.dfWithin},${report.msWithin.toFixed(6)},,`,
  );
  lines.push(
    `Total,${report.ssTotal.toFixed(6)},${report.dfBetween + report.dfWithin},,,`,
  );
  lines.push("");
  lines.push("Group summary");
  lines.push("group,n,mean,sd,min,max");
  for (const g of report.perGroup) {
    lines.push(
      [
        csvCell(g.name),
        g.n,
        g.mean.toFixed(6),
        g.sd.toFixed(6),
        g.min.toFixed(6),
        g.max.toFixed(6),
      ].join(","),
    );
  }
  if (posthoc && posthoc.length) {
    lines.push("");
    lines.push("Pairwise comparisons (t-tests, Bonferroni corrected)");
    lines.push("group_A,group_B,mean_diff,SE,t,p,p_bonferroni,significant_0.05");
    for (const c of posthoc) {
      lines.push(
        [
          csvCell(c.groupA),
          csvCell(c.groupB),
          c.diff.toFixed(6),
          c.se.toFixed(6),
          c.t.toFixed(6),
          c.p,
          c.pAdj,
          c.pAdj < 0.05,
        ].join(","),
      );
    }
  }
  return lines.join("\n");
}

export function anovaToJson(report, posthoc) {
  return JSON.stringify(
    {
      kind: "anova",
      generatedAt: new Date().toISOString(),
      report,
      posthoc: posthoc || [],
    },
    null,
    2,
  );
}

// ─── Bayes' theorem ─────────────────────────────────────────────────────

function clamp01(x) {
  const n = Number(x);
  if (!Number.isFinite(n)) {
    throw new Error("Probabilities must be numbers between 0 and 1.");
  }
  if (n < 0 || n > 1) {
    throw new Error("Probabilities must be between 0 and 1.");
  }
  return n;
}

// Binary Bayes: P(A), P(B|A), P(B|¬A) → full posterior + counts.
export function bayesBinary(prior, sensitivity, fpr) {
  const pA = clamp01(prior);
  const s = clamp01(sensitivity);
  const f = clamp01(fpr);
  const priorNot = 1 - pA;
  const pEvidence = pA * s + priorNot * f;
  const pNoEvidence = 1 - pEvidence;
  const posterior = pEvidence > 0 ? (pA * s) / pEvidence : 0;
  const posteriorNot = 1 - posterior;
  const pA_given_notB = pNoEvidence > 0 ? (pA * (1 - s)) / pNoEvidence : 0;
  const bayesFactor = f > 0 ? s / f : s > 0 ? Infinity : 1;
  const priorOdds = pA >= 1 ? Infinity : pA / (1 - pA);
  const posteriorOdds =
    bayesFactor === Infinity
      ? pA > 0
        ? Infinity
        : 0
      : pA < 1
        ? posterior / (1 - posterior)
        : Infinity;
  const base = 10000;
  const counts = {
    haveA: pA * base,
    notA: priorNot * base,
    truePos: pA * s * base,
    falseNeg: pA * (1 - s) * base,
    falsePos: priorNot * f * base,
    trueNeg: priorNot * (1 - f) * base,
    testPos: pEvidence * base,
    testNeg: pNoEvidence * base,
  };
  return {
    prior: pA,
    priorNot,
    sensitivity: s,
    specificity: 1 - f,
    fpr: f,
    pEvidence,
    pNoEvidence,
    posterior,
    posteriorNot,
    pA_given_notB,
    bayesFactor,
    priorOdds,
    posteriorOdds,
    counts,
    base,
  };
}

// Multi-hypothesis Bayes. Each item is { name, prior, likelihood } in [0, 1].
export function bayesMulti(hypotheses) {
  if (!Array.isArray(hypotheses) || hypotheses.length < 2) {
    throw new Error(
      "Add at least two hypotheses with a prior and a likelihood each.",
    );
  }
  const hs = hypotheses.map((h, i) => {
    const name = String(h.name || `H${i + 1}`);
    const prior = Number(h.prior);
    const likelihood = Number(h.likelihood);
    if (!Number.isFinite(prior) || prior < 0 || prior > 1) {
      throw new Error(`Prior for ${name} must be between 0 and 1.`);
    }
    if (!Number.isFinite(likelihood) || likelihood < 0 || likelihood > 1) {
      throw new Error(`Likelihood for ${name} must be between 0 and 1.`);
    }
    return { name, prior, likelihood };
  });
  const priorSum = hs.reduce((s, h) => s + h.prior, 0);
  const totalEvidence = hs.reduce((s, h) => s + h.prior * h.likelihood, 0);
  const withJoint = hs.map((h) => ({
    ...h,
    joint: h.prior * h.likelihood,
    posterior: totalEvidence > 0 ? (h.prior * h.likelihood) / totalEvidence : 0,
  }));
  return {
    hypotheses: withJoint,
    totalEvidence,
    priorSum,
    priorsBalanced: Math.abs(priorSum - 1) < 0.01,
  };
}

export function bayesToCsv(result, mode) {
  const lines = [];
  if (mode === "binary") {
    const d = result;
    lines.push("Bayes theorem (binary)");
    lines.push(`prior,${d.prior}`);
    lines.push(`sensitivity_P(B|A),${d.sensitivity}`);
    lines.push(`false_positive_rate_P(B|not_A),${d.fpr}`);
    lines.push(`specificity_P(not_B|not_A),${d.specificity}`);
    lines.push(`P(B),${d.pEvidence}`);
    lines.push(`P(A|B),${d.posterior}`);
    lines.push(`P(not_A|B),${d.posteriorNot}`);
    lines.push(`P(A|not_B),${d.pA_given_notB}`);
    lines.push(`bayes_factor,${d.bayesFactor}`);
    lines.push(`prior_odds,${d.priorOdds}`);
    lines.push(`posterior_odds,${d.posteriorOdds}`);
    lines.push("");
    lines.push(`2x2 counts (base ${d.base})`);
    lines.push(",,evidence,no_evidence,total");
    lines.push(
      `,A,${d.counts.truePos},${d.counts.falseNeg},${d.counts.haveA}`,
    );
    lines.push(
      `,not_A,${d.counts.falsePos},${d.counts.trueNeg},${d.counts.notA}`,
    );
    lines.push(
      `,total,${d.counts.testPos},${d.counts.testNeg},${d.base}`,
    );
  } else {
    lines.push("Bayes theorem (multi-hypothesis)");
    lines.push(`total_evidence,${result.totalEvidence}`);
    lines.push(`prior_sum,${result.priorSum}`);
    lines.push(`priors_balanced,${result.priorsBalanced}`);
    lines.push("");
    lines.push("hypothesis,prior,likelihood,joint,posterior");
    for (const h of result.hypotheses) {
      lines.push([h.name, h.prior, h.likelihood, h.joint, h.posterior].join(","));
    }
  }
  return lines.join("\n");
}

export function bayesToJson(result, mode) {
  return JSON.stringify(
    { kind: "bayes", mode, generatedAt: new Date().toISOString(), ...result },
    null,
    2,
  );
}

// ─── Bertrand's box paradox ─────────────────────────────────────────────

// boxes = [{ name, gold, silver }], drawnType = "gold" | "silver".
export function bertrandReport(boxes, drawnType) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    throw new Error("Add at least one box with coins.");
  }
  if (drawnType !== "gold" && drawnType !== "silver") {
    throw new Error("drawnType must be 'gold' or 'silver'.");
  }
  const n = boxes.length;
  const clean = boxes.map((b, i) => ({
    name: String(b.name || `Box ${i + 1}`),
    gold: Math.max(0, Math.round(Number(b.gold) || 0)),
    silver: Math.max(0, Math.round(Number(b.silver) || 0)),
  }));

  let totalDrawProb = 0;
  const perBox = clean.map((b) => {
    const total = b.gold + b.silver;
    if (total === 0) {
      return {
        ...b,
        total: 0,
        drawnCount: 0,
        drawProb: 0,
        priorWeight: 0,
        posterior: 0,
        qualifies: false,
      };
    }
    const drawnCount = drawnType === "gold" ? b.gold : b.silver;
    const drawProb = drawnCount / total;
    const priorWeight = (1 / n) * drawProb;
    const qualifies =
      drawnType === "gold"
        ? b.silver === 0 && b.gold >= 2
        : b.gold === 0 && b.silver >= 2;
    totalDrawProb += priorWeight;
    return {
      ...b,
      total,
      drawnCount,
      drawProb,
      priorWeight,
      posterior: 0,
      qualifies,
    };
  });

  if (totalDrawProb <= 0) {
    throw new Error(
      `No ${drawnType} coins in any box. Nothing to condition on.`,
    );
  }

  const posteriorQualify =
    perBox
      .filter((b) => b.qualifies)
      .reduce((s, b) => s + b.priorWeight, 0) / totalDrawProb;
  const withPosterior = perBox.map((b) => ({
    ...b,
    posterior: b.priorWeight / totalDrawProb,
  }));

  const equalSize = clean.every(
    (b) =>
      b.gold + b.silver === clean[0].gold + clean[0].silver &&
      b.gold + b.silver > 0,
  );
  const coinCount = clean[0].gold + clean[0].silver;
  const totalDrawnCoins = clean.reduce(
    (s, b) => s + (drawnType === "gold" ? b.gold : b.silver),
    0,
  );
  const goodDrawnCoins = clean
    .filter((b) =>
      drawnType === "gold"
        ? b.silver === 0 && b.gold >= 2
        : b.gold === 0 && b.silver >= 2,
    )
    .reduce((s, b) => s + (drawnType === "gold" ? b.gold : b.silver), 0);

  return {
    drawnType,
    perBox: withPosterior,
    totalDrawProb,
    posteriorQualify,
    equalSize,
    coinCount,
    totalDrawnCoins,
    goodDrawnCoins,
  };
}

// Monte Carlo: pick a box uniformly, pick a coin uniformly from it.
// Discards trials where the drawn coin is not the target type, so the result is
// the conditional probability P(remaining all target | drew target).
export function simulateBertrand(boxes, drawnType, trials = 100000) {
  const clean = boxes.map((b) => ({
    gold: Math.max(0, Math.round(Number(b.gold) || 0)),
    silver: Math.max(0, Math.round(Number(b.silver) || 0)),
  }));
  const n = clean.length;
  if (!n) return { trials, drawn: 0, qualify: 0, estimate: null };
  const qualifies = clean.map((b) =>
    drawnType === "gold"
      ? b.silver === 0 && b.gold >= 2
      : b.gold === 0 && b.silver >= 2,
  );
  let drawn = 0;
  let qualify = 0;
  for (let i = 0; i < trials; i++) {
    const bi = Math.floor(Math.random() * n);
    const b = clean[bi];
    const total = b.gold + b.silver;
    if (total === 0) continue;
    const pos = Math.floor(Math.random() * total);
    const isDrawnType = drawnType === "gold" ? pos < b.gold : pos < b.silver;
    if (!isDrawnType) continue;
    drawn++;
    if (qualifies[bi]) qualify++;
  }
  return { trials, drawn, qualify, estimate: drawn > 0 ? qualify / drawn : null };
}

export function bertrandToCsv(report, boxes) {
  const lines = [];
  lines.push("Bertrand's box paradox report");
  lines.push(`drawn_type,${report.drawnType}`);
  lines.push(`num_boxes,${boxes.length}`);
  lines.push(`total_draw_probability,${report.totalDrawProb}`);
  lines.push(`posterior_probability,${report.posteriorQualify}`);
  lines.push(`equal_box_sizes,${report.equalSize}`);
  lines.push("");
  lines.push("Per box");
  lines.push(
    "name,gold,silver,total,drawn_count,P(draw|box),P(box|draw),qualifies",
  );
  for (const b of report.perBox) {
    lines.push(
      [
        csvCell(b.name),
        b.gold,
        b.silver,
        b.total,
        b.drawnCount,
        b.drawProb,
        b.posterior,
        b.qualifies,
      ].join(","),
    );
  }
  if (report.equalSize) {
    lines.push("");
    lines.push("Counting argument");
    lines.push(`coins_per_box,${report.coinCount}`);
    lines.push(`total_drawn_coins,${report.totalDrawnCoins}`);
    lines.push(`good_drawn_coins,${report.goodDrawnCoins}`);
    lines.push(`ratio,${report.posteriorQualify}`);
  }
  return lines.join("\n");
}

export function bertrandToJson(report, boxes) {
  return JSON.stringify(
    {
      kind: "bertrand_box",
      generatedAt: new Date().toISOString(),
      boxes,
      ...report,
    },
    null,
    2,
  );
}

// ─── Bertrand's chord paradox ───────────────────────────────────────────

// Three ways to pick a "random chord" in a circle of radius R.
// Each gives a different probability that the chord is longer than the side
// of the inscribed equilateral triangle (side = R√3, equivalently midpoint
// distance < R/2). All three are mathematically valid.
export const BERTRAND_CHORD_METHODS = [
  {
    id: "endpoints",
    label: "Random endpoints",
    fraction: "1/3",
    theoretical: 1 / 3,
    description:
      "Pick two points independently and uniformly on the circle. Draw the chord between them.",
  },
  {
    id: "radius",
    label: "Random midpoint on a radius",
    fraction: "1/2",
    theoretical: 1 / 2,
    description:
      "Pick a random direction, then a point uniformly along the radius. Draw the chord through it perpendicular to the radius.",
  },
  {
    id: "disc",
    label: "Random midpoint in the disc",
    fraction: "1/4",
    theoretical: 1 / 4,
    description:
      "Pick a point uniformly inside the whole disc. Draw the chord through it perpendicular to the radius.",
  },
];

function chordFromEndpoints(a1, a2, R) {
  const x1 = R * Math.cos(a1);
  const y1 = R * Math.sin(a1);
  const x2 = R * Math.cos(a2);
  const y2 = R * Math.sin(a2);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const d = Math.hypot(mx, my);
  const length = Math.hypot(x2 - x1, y2 - y1);
  return {
    x1,
    y1,
    x2,
    y2,
    mx,
    my,
    d,
    length,
    isLong: length > R * Math.sqrt(3),
  };
}

function chordFromMidpoint(x, y, R) {
  const d = Math.hypot(x, y);
  if (d >= R) return null;
  const halfLen = Math.sqrt(R * R - d * d);
  let ux;
  let uy;
  if (d < 1e-12) {
    ux = 1;
    uy = 0;
  } else {
    ux = -y / d;
    uy = x / d;
  }
  const x1 = x + halfLen * ux;
  const y1 = y + halfLen * uy;
  const x2 = x - halfLen * ux;
  const y2 = y - halfLen * uy;
  const length = 2 * halfLen;
  return {
    x1,
    y1,
    x2,
    y2,
    mx: x,
    my: y,
    d,
    length,
    isLong: length > R * Math.sqrt(3),
  };
}

function bertrandChordMake(method, R) {
  if (method === "endpoints") {
    return chordFromEndpoints(
      Math.random() * 2 * Math.PI,
      Math.random() * 2 * Math.PI,
      R,
    );
  }
  if (method === "radius") {
    const theta = Math.random() * 2 * Math.PI;
    const d = Math.random() * R;
    return chordFromMidpoint(d * Math.cos(theta), d * Math.sin(theta), R);
  }
  if (method === "disc") {
    // Uniform point in the disc: polar with radius = R√u.
    const r = Math.sqrt(Math.random()) * R;
    const theta = Math.random() * 2 * Math.PI;
    return chordFromMidpoint(r * Math.cos(theta), r * Math.sin(theta), R);
  }
  throw new Error(`Unknown Bertrand method: ${method}`);
}

// Small sample for drawing.
export function bertrandChordSample(method, count, R = 1) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const c = bertrandChordMake(method, R);
    if (c) out.push(c);
  }
  return out;
}

// Large simulation: count long chords and report the empirical probability.
export function bertrandChordStats(method, trials, R = 1) {
  let long = 0;
  for (let i = 0; i < trials; i++) {
    const c = bertrandChordMake(method, R);
    if (c && c.isLong) long++;
  }
  return {
    trials,
    long,
    short: trials - long,
    ratio: trials > 0 ? long / trials : 0,
  };
}

export function bertrandChordToCsv(payload) {
  const lines = ["Bertrand's paradox (random chord) report", ""];
  lines.push("method,label,fraction,theoretical,empirical,long_count,trials");
  for (const s of payload.simulations) {
    lines.push(
      [
        s.method,
        csvCell(s.label),
        s.fraction,
        s.theoretical,
        s.empirical,
        s.longCount,
        s.trials,
      ].join(","),
    );
  }
  lines.push("");
  lines.push(`visual_sample_size,${payload.visualSampleSize}`);
  return lines.join("\n");
}

export function bertrandChordToJson(payload) {
  return JSON.stringify(
    {
      kind: "bertrand_chord",
      generatedAt: new Date().toISOString(),
      ...payload,
    },
    null,
    2,
  );
}