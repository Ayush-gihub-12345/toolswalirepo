// Reads what someone filled in on a tool, and puts it back later. It works on the page's own boxes, so it covers every
// tool. Files are never read, and nothing in the answer counts as an input.
const BOX = "input:not([type=hidden]):not([type=file]):not([type=search]):not([type=password]):not([type=submit]):not([type=button]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled),select:not(:disabled)";
const CHOICE = "[role=radio],button[aria-pressed]";
const asked = (el) => !el.closest(".qt-out");
const squash = (s) => (s || "").replace(/\s+/g, " ").trim();
const on = (b) => b.getAttribute("aria-checked") === "true" || b.getAttribute("aria-pressed") === "true";
const tick = (b) => b.type === "checkbox" || b.type === "radio";

export function labelOf(b) {
  const l = b.labels?.[0];
  if (l) { const c = l.cloneNode(true); c.querySelectorAll("input,textarea,select,button").forEach((x) => x.remove()); const t = squash(c.textContent); if (t) return t; }
  const by = b.getAttribute("aria-labelledby");
  const said = squash(b.getAttribute("aria-label") || (by && document.getElementById(by.split(" ")[0])?.textContent));
  if (said) return said;
  // A label that only stands above its box, without being tied to it.
  for (let el = b, i = 0; i < 3 && el && !el.matches(".qt-panel"); el = el.parentElement, i++) {
    const near = el.previousElementSibling;
    if (near?.matches("label") && !near.control) return squash(near.textContent);
  }
  return /[a-z]{2}/i.test(b.placeholder || "") ? squash(b.placeholder) : "";
}
const boxes = (panel) => [...panel.querySelectorAll(BOX)].filter(asked);
const choices = (panel) => [...panel.querySelectorAll(CHOICE)].filter(asked);
const nameOf = (b) => squash(b.getAttribute("aria-label") || b.textContent);
const valueOf = (b) => (tick(b) ? (b.checked ? "on" : "off") : b.value);

export function readInputs(panel) {
  return [
    ...choices(panel).filter(on).map((b) => ({ k: "b", l: nameOf(b), v: "on" })),
    ...boxes(panel).map((b) => {
      const f = { l: labelOf(b), v: valueOf(b) };
      if (b.tagName === "SELECT") { const s = squash(b.selectedOptions[0]?.textContent); if (s && s !== f.v) f.s = s; }
      const unit = b.type === "number" && b.parentElement.querySelector(":scope > span.pointer-events-none");
      if (unit) f.u = squash(unit.textContent);
      return f;
    }),
  ];
}

// The answer's own number or sentence, largest first. Some tools set it in a .qt-lead block, others straight in the sheet.
const BIG = [".text-6xl", ".text-5xl", ".text-4xl", ".text-3xl", ".text-2xl", ".qt-lead .text-lg"];
const short = (t) => (t.length > 160 ? `${t.slice(0, 160)}…` : t);

/** { ol: "Your BMI", out: "22.9" }, or null while there is no answer yet. */
export function readAnswer(panel) {
  if (panel.dataset.gate === "closed") return null; // its button has not been pressed (CalcGate)
  const counts = [...panel.querySelectorAll("[data-stat]")].slice(0, 3).map((el) => squash(el.innerText));
  if (counts.length) return { ol: "", out: counts.join(", ") };
  const sheet = panel.querySelector(".qt-out");
  if (!sheet) return panel.querySelector(".qt-wait") ? null : { ol: "", out: "" };
  const lead = sheet.querySelector(".qt-lead") || sheet;
  const big = BIG.map((c) => sheet.querySelector(c)).find((el) => squash(el?.innerText));
  if (big) {
    const text = squash(big.innerText), label = squash((lead.contains(big) ? lead : sheet).querySelector("p,dt,span")?.innerText);
    return { out: short(text), ol: label && label !== text && label.length < 80 ? label : "" };
  }
  const body = sheet.querySelector(".qt-out-body") || sheet;
  if (body.childElementCount === 1 && body.firstElementChild.matches("p.text-muted,.qt-wait")) return null; // "Enter details and press Calculate."
  const part = (lead !== sheet && lead) || body.querySelector(".qt-stats,.qt-facts,.qt-fact,.qt-text,.qt-code,.qt-lines,textarea,pre,table") || body;
  const text = squash(part.tagName === "TEXTAREA" ? part.value : part.innerText);
  // "Fill in Weight to see the answer" and error lines are not answers.
  if (!text || (part === body && (/^(fill in|enter|type|add|choose|pick|paste|select)\b/i.test(text) || sheet.querySelector("[role=alert],[class*='dc2626']")))) return null;
  return { ol: "", out: short(text) };
}

/** The button that works the answer out, in tools that wait for it. */
const WORK = /^(calculat|convert|compute|work|find|check|generate|solve|run|draw|show|simulate|roll|make|get|compare|analy[sz]e|look|estimat|evaluat|test)/i;
export const isWork = (b) => b.matches(".btn-primary,[type=submit]") && WORK.test(squash(b.textContent));
export const waitsForButton = (panel) => [...panel.querySelectorAll("button.btn-primary,button[type=submit]")].some((b) => asked(b) && isWork(b));

/** Whether this tool works on what is typed or picked. Tools for files, and any with a password box, do not count. */
export const canKeep = (panel) => !panel.querySelector("[data-editor]") && !panel.querySelector("input[type=password]") && !(panel.querySelector("input[type=file]") && !panel.querySelector("textarea")) && (boxes(panel).length > 0 || choices(panel).length > 0);

/** Works the answer out after the boxes were filled in. Only sums: a button that fetches or sends something is left to the visitor. */
export function pressWork(panel) {
  const b = panel.querySelector("[data-go]") || [...panel.querySelectorAll("button")].find((x) => asked(x) && !x.disabled && isWork(x) && /^(calculat|convert|comput|work|solve|estimat|evaluat)/i.test(squash(x.textContent)));
  if (b) b.click();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Writes into a box the way typing does, so React hears it. */
export function put(b, v) {
  if (tick(b)) { b.click(); return; }
  const kind = b.tagName === "TEXTAREA" ? HTMLTextAreaElement : b.tagName === "SELECT" ? HTMLSelectElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(kind.prototype, "value").set.call(b, v);
  if (b.tagName !== "SELECT") b.dispatchEvent(new Event("input", { bubbles: true }));
  b.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Puts saved inputs back. One choice can add boxes or convert others, so it goes round until everything matches. */
export async function fillInputs(panel, fields) {
  panel.dataset.filled = ""; // CalcGate leaves these values in
  for (let i = 0; i < 100 && !boxes(panel).length && !choices(panel).length; i++) await wait(80); // the tool is still loading
  for (let round = 0; round < 6; round++) {
    let changed = false;
    const seen = new Map();
    for (const f of fields) {
      if (f.k === "b") {
        const b = choices(panel).find((x) => nameOf(x) === f.l);
        if (b && !on(b)) { b.click(); changed = true; await wait(30); }
        continue;
      }
      const nth = seen.get(f.l) || 0;
      seen.set(f.l, nth + 1);
      const b = boxes(panel).filter((x) => labelOf(x) === f.l)[nth];
      if (!b || f.cut || valueOf(b) === f.v) continue;
      if (b.type === "radio" && f.v === "off") continue;
      if (b.tagName === "SELECT" && ![...b.options].some((o) => o.value === f.v)) continue;
      put(b, f.v); changed = true; await wait(30);
    }
    if (!changed) return;
    await wait(60);
  }
}
