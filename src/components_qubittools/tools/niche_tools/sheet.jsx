"use client";

// A sheet to print. What is on screen is copied into a hidden frame with the same styles, so only the sheet is printed
// and it can run over as many pages as it needs.
import { useRef } from "react";
import Icon from "@/components/Icon";

export const SHEET_CSS = `
.sh{box-sizing:border-box;color:#111;background:#fff;font:14px/1.45 system-ui,"Segoe UI",Arial,sans-serif}
.sh *{box-sizing:border-box}
.sh h3{margin:0 0 10px;font-size:20px;font-weight:800;text-align:center}
.sh table{width:100%;border-collapse:collapse}
.sh td,.sh th{border:1px solid #444;padding:6px 8px;text-align:left}
.sh th{background:#eef0f4;font-weight:700}
.sh svg{display:block;width:100%;height:auto}
.sh .page{break-after:page;page-break-after:always}
.sh .page:last-child{break-after:auto;page-break-after:auto}
.sh .page+.page{margin-top:28px}
.sh .cols{display:grid;gap:14px}
.sh .keep{break-inside:avoid;page-break-inside:avoid}
.sh .bingo{table-layout:fixed;text-align:center}
.sh .bingo td{height:52px;padding:2px;text-align:center;font-size:17px;font-weight:700;overflow-wrap:anywhere;line-height:1.1}
.sh .bingo.words td{font-size:11.5px}
.sh .bingo th{text-align:center;font-size:20px}
.sh .ws{width:auto;margin:0 auto 14px}
.sh .ws td{border:1px solid #ddd;padding:0;width:25px;height:25px;text-align:center;font-weight:600}
.sh .ws td.hit{background:#fde68a;font-weight:800}
.sh .muted{color:#555;font-size:12px}
@media print{.sh .page+.page{margin-top:0}.sh *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;

export function printNode(node, { page = "A4", margin = "12mm" } = {}) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, { position: "fixed", width: "210mm", height: "297mm", left: "-9999px", border: "0" });
  frame.srcdoc = `<!doctype html><title>${document.title.replace(/[<&]/g, " ")}</title><style>@page{size:${page};margin:${margin}}html,body{margin:0;background:#fff}${SHEET_CSS}</style><div class="sh">${node.innerHTML}</div>`;
  frame.onload = () => { const w = frame.contentWindow; w.onafterprint = () => setTimeout(() => frame.remove(), 500); w.focus(); w.print(); };
  document.body.appendChild(frame);
}

/** The preview with its Print button. `full` is for drawings that fill the page to the edge at true size. */
export default function Sheet({ children, page, full = false, extra }) {
  const ref = useRef(null);
  return (
    <div className="nx-sheet">
      <div className="nx-actions">
        <button type="button" className="btn btn-primary" onClick={() => printNode(ref.current, { page, margin: full ? "0" : "12mm" })}><Icon name="receipt" size={16} /> Print or save as PDF</button>
        {extra}
      </div>
      <style>{SHEET_CSS}</style>
      <div className="nx-paper"><div className="sh" ref={ref} style={full ? undefined : { padding: 20 }}>{children}</div></div>
    </div>
  );
}
