"use client";

import { useCallback, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { copyText, saveBlob } from "./utils.js";
import Result from "./Result.jsx";

// Small building blocks shared by every tool: drop area, file list, busy/error handling, result card.

export function Dropzone({ accept, multiple = true, onFiles, filter, title, hint, icon = "arrowRight", compact = false }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const take = useCallback((list) => {
    const all = Array.from(list || []);
    const ok = filter ? all.filter(filter) : all;
    setNote(ok.length < all.length ? `${all.length - ok.length} file${all.length - ok.length === 1 ? " was" : "s were"} skipped: wrong type.` : "");
    if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
  }, [filter, multiple, onFiles]);
  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
        className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed text-center transition-colors ${compact ? "gap-2 px-4 py-6" : "gap-4 px-6 py-14 sm:py-16"} ${over ? "border-[var(--tool)] bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]" : "border-[var(--line-strong)] bg-[var(--surface)]"}`}
      >
        {!compact && (
          <span aria-hidden className="grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg" style={{ background: "var(--tool)" }}>
            <Icon name={icon} size={30} />
          </span>
        )}
        <div>
          <p className={`font-bold ${compact ? "text-base" : "text-xl sm:text-2xl"}`}>{title || (multiple ? "Drop your files here" : "Drop your file here")}</p>
          {hint && <p className="text-muted mt-1 text-sm">{hint}</p>}
        </div>
        <button type="button" className="btn btn-primary btn-lg" onClick={() => input.current?.click()}>
          {multiple ? "Select files" : "Select file"}
        </button>
        <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      </div>
      {note && <p className="mt-2 text-sm text-[#b45309]" role="status">{note}</p>}
    </div>
  );
}

export function FileList({ items, onMove, onRemove, thumbs }) {
  return (
    <ul className="grid gap-2">
      {items.map((it, i) => (
        <li key={it.id} className="card flex items-center gap-3 p-3">
          {thumbs && it.thumb ? (
            // A page is shown whole, on white, in the shape it really is; a photo is cropped square.
            <img src={it.thumb} alt="" className={thumbs === "page"
              ? "h-16 w-12 shrink-0 rounded-md border border-[var(--line)] bg-white object-contain"
              : "h-12 w-12 shrink-0 rounded-lg object-cover"} />
          ) : (
            <span aria-hidden className={`grid shrink-0 place-items-center text-white ${thumbs === "page" ? "h-16 w-12 rounded-md" : "h-12 w-12 rounded-lg"}`} style={{ background: "var(--tool)" }}><Icon name="book" size={20} /></span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{it.file.name}</p>
            <p className="text-muted text-xs">{formatBytes(it.file.size)}{it.extra ? ` · ${it.extra}` : ""}</p>
          </div>
          {onMove && items.length > 1 && (
            <div className="flex">
              <button type="button" className="btn-icon !h-9 !min-h-0 !w-9" aria-label="Move up" disabled={i === 0} onClick={() => onMove(i, -1)}><Icon name="chevronUp" size={16} /></button>
              <button type="button" className="btn-icon !h-9 !min-h-0 !w-9" aria-label="Move down" disabled={i === items.length - 1} onClick={() => onMove(i, 1)}><Icon name="chevronDown" size={16} /></button>
            </div>
          )}
          <button type="button" className="btn-icon !h-9 !min-h-0 !w-9" aria-label={`Remove ${it.file.name}`} onClick={() => onRemove(i)}><Icon name="x" size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

export function moveItem(list, i, d) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = list.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

// run(fn): fn(setProgress) -> result. Handles busy, error and progress for the common "press a button, wait, get a file" flow.
export function useJob() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const run = useCallback(async (fn) => {
    setBusy(true);
    setError("");
    setProgress(null);
    try { return await fn(setProgress); }
    catch (e) { setError(String((e && e.message) || e)); return undefined; }
    finally { setBusy(false); setProgress(null); }
  }, []);
  return { busy, error, setError, progress, run };
}

/** A titled box. With out, it is the sheet the answer goes on. */
export function Panel({ title, children, className = "", out = false }) {
  if (out) return <Result title={title} className={className}>{children}</Result>;
  return (
    <section className={`card p-5 ${className}`}>
      {title && <h2 className="mb-3 text-base font-bold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-muted text-xs">{hint}</span>}
    </label>
  );
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} data-active={value === o.value} onClick={() => onChange(o.value)} className="pill">
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ value, onChange, min, max, step = 1, format }) {
  return (
    <div className="flex items-center gap-3">
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--tool)]" />
      <span className="min-w-[3.5rem] text-right text-sm font-semibold tabular-nums">{format ? format(value) : value}</span>
    </div>
  );
}

export function Toggle({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--tool)]" />
      <span>{children}</span>
    </label>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-3 text-sm font-medium text-[#b42318] dark:text-[#ff8a8a]">{children}</p>;
}

export function ActionBar({ onClick, busy, disabled, children, progress, secondary }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="btn btn-primary btn-lg min-w-[12rem]" onClick={onClick} disabled={busy || disabled}>
        {busy ? (progress != null ? `Working… ${Math.round(progress * 100)}%` : "Working…") : children}
      </button>
      {secondary}
      {busy && progress != null && (
        <span className="h-2 w-40 overflow-hidden rounded-full bg-[var(--surface-3)]" aria-hidden>
          <span className="block h-full rounded-full transition-[width]" style={{ width: `${Math.round(progress * 100)}%`, background: "var(--tool)" }} />
        </span>
      )}
    </div>
  );
}

/**
 * The finished file, and the ways on from it. `onBack` goes back to what was chosen, with it all still chosen: someone
 * who left a file out should not have to pick the others again. `onReset` clears everything and starts over.
 */
export function ResultCard({ title = "Your file is ready", files, note, onReset, onBack, backLabel = "Back to my files", onPreview }) {
  // files: [{ blob, name }]
  return (
    <Result title={<span className="flex items-center gap-2"><Icon name="check" size={20} className="text-[#15803d] dark:text-[#4ade80]" />{title}</span>} actions={(onBack || onReset) && (
      <span className="flex flex-wrap gap-2">
        {onPreview && <button type="button" className="btn btn-soft btn-sm" onClick={onPreview}><Icon name="eye" size={15} aria-hidden /> Preview</button>}
        {onBack && <button type="button" className="btn btn-soft btn-sm" onClick={onBack}>{backLabel}</button>}
        {onReset && <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>Start new</button>}
      </span>
    )}>
      {note && <p className="text-muted mb-3 text-sm">{note}</p>}
      <ul className="grid divide-y divide-[var(--line)]">
        {files.map((f) => (
          <li key={f.name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            {f.preview && <img src={f.preview} alt="" className="h-10 w-10 rounded-md object-cover" />}
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{f.name}</span><span className="text-muted text-xs">{formatBytes(f.blob.size)}{f.extra ? ` · ${f.extra}` : ""}</span></span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => saveBlob(f.blob, f.name)}>Download</button>
          </li>
        ))}
      </ul>
    </Result>
  );
}

export function CopyButton({ text, label = "Copy", disabled }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn btn-soft btn-sm" disabled={disabled || !text} onClick={async () => { if (await copyText(text)) { setDone(true); setTimeout(() => setDone(false), 1600); } }}>
      <Icon name={done ? "check" : "copy"} size={15} /> {done ? "Copied" : label}
    </button>
  );
}

export const textareaCls = "input min-h-[220px] w-full resize-y font-mono text-sm leading-relaxed";
