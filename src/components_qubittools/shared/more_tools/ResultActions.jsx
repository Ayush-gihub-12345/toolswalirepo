import { useState } from "react";
import { Check, Copy, Download } from "./icons.jsx";
import { saveBlob } from "../../utils";
import { sentence } from "./sentence";

const HIDE = new Set(["table", "series", "breakdown"]);
export const resultText = (result) => Object.entries(result || {}).filter(([k, v]) => !HIDE.has(k) && typeof v !== "object").map(([k, v]) => `${sentence(k)}: ${v}`).join("\n");

const button = "btn btn-soft btn-sm";

/** Copy the answer, or save it as a text file. */
export default function ResultActions({ result, name }) {
  const [copied, setCopied] = useState(false);
  const text = resultText(result);
  if (!text) return null;
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* the browser said no: Save still works */ } };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={button}>{copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}<span aria-live="polite">{copied ? "Copied" : "Copy result"}</span></button>
      <button type="button" onClick={() => saveBlob(new Blob([text], { type: "text/plain" }), `${name}.txt`)} className={button}><Download className="h-4 w-4" aria-hidden /> Save as text</button>
    </div>
  );
}
