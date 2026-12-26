import Result from "../../../Result.jsx";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, X } from "../icons.jsx";
import { canvasToFile, downloadBlob, loadImageFile, makeSampleCanvas } from '../lib/image-canvas.js';
import { formatBytes } from '../lib/image-ops.js';
import { Dropzone as SiteDropzone, ErrorNote } from '../../../kit.jsx';

/**
 * Loaded pictures for a tool. `items` are { id, file, url, img, width, height, name, size, type }.
 * Drop, pick, paste or load the built-in sample. Object URLs are released when pictures are removed or the tool closes.
 */
export function useImages({ multiple = false, max = 24 } = {}) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const live = useRef([]);
  const counter = useRef(0);

  useEffect(() => {
    live.current = items;
  }, [items]);
  useEffect(() => () => live.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const add = useCallback(async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    setError('');
    setBusy(true);
    const loaded = [];
    const problems = [];
    for (const file of files.slice(0, multiple ? max : 1)) {
      if (file.type && !file.type.startsWith('image/')) {
        problems.push(`${file.name} is not an image.`);
        continue;
      }
      try {
        const item = await loadImageFile(file);
        loaded.push({ ...item, id: ++counter.current });
      } catch {
        problems.push(`${file.name || 'This file'} could not be opened. Browsers cannot read every format (HEIC, for example).`);
      }
    }
    setItems((prev) => {
      if (!multiple) prev.forEach((i) => URL.revokeObjectURL(i.url));
      return multiple ? [...prev, ...loaded].slice(0, max) : loaded.length ? loaded : prev;
    });
    if (problems.length) setError(problems.join(' '));
    setBusy(false);
  }, [multiple, max]);

  const addSample = useCallback(async (options) => {
    const file = await canvasToFile(makeSampleCanvas(options), 'sample.png', 'image/png');
    await add([file]);
  }, [add]);

  const remove = useCallback((id) => {
    setItems((prev) => {
      prev.filter((i) => i.id === id).forEach((i) => URL.revokeObjectURL(i.url));
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    setItems((prev) => {
      prev.forEach((i) => URL.revokeObjectURL(i.url));
      return [];
    });
    setError('');
  }, []);

  // Pasting a screenshot or copied image works anywhere on the page.
  useEffect(() => {
    const onPaste = (event) => {
      const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type.startsWith('image/'));
      if (files.length) add(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [add]);

  return { items, item: items[0] || null, error, busy, add, addSample, remove, clear, setError };
}

/** Object URL for a Blob that is released when the blob changes. */
export function useBlobUrl(blob) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!blob) {
      setUrl('');
      return undefined;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url;
}

/** Recompute `fn` (async, returns a value) when `deps` change, ignoring stale runs. */
export function useAsyncValue(fn, deps, { delay = 120 } = {}) {
  const [state, setState] = useState({ value: null, loading: false, error: '' });
  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    const timer = setTimeout(async () => {
      try {
        const value = await fn();
        if (!cancelled) setState({ value, loading: false, error: '' });
      } catch (error) {
        if (!cancelled) setState({ value: null, loading: false, error: error?.message || 'Something went wrong.' });
      }
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, deps);
  return state;
}

export function SampleButton({ onClick, label = 'Try a sample image' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn btn-soft"
    >
{label}
    </button>
  );
}

/** The site's drop area for pictures, with a sample to try. */
export function Dropzone({ onFiles, onSample, multiple = false, accept = 'image/*', busy = false, error = '', hint, sampleLabel }) {
  return (
    <div className="grid gap-3">
      <SiteDropzone accept={accept} multiple={multiple} onFiles={onFiles} icon="image" title={busy ? 'Opening…' : multiple ? 'Drop your pictures here' : 'Drop your picture here'} hint={hint || 'You can paste one too.'} />
      {onSample && <div><SampleButton onClick={onSample} label={sampleLabel} /></div>}
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}

export function Panel({ title, children, className = '', out = false }) {
  if (out) return <Result title={title} className={className}>{children}</Result>;
  return (
    <section className={`card p-5 ${className}`}>
      {title && <h2 className="mb-3 text-lg font-bold">{title}</h2>}
      {children}
    </section>
  );
}

const inputClass = 'input';

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold text-[var(--fg)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Num({ label, value, onChange, min, max, step = 1, hint, suffix, className }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <span className="relative block">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          className={inputClass}
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted">{suffix}</span>}
      </span>
    </Field>
  );
}

export function Text({ label, value, onChange, placeholder, hint, className }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </Field>
  );
}

export function Select({ label, value, onChange, options, hint, className }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    </Field>
  );
}

export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, suffix = '', className }) {
  return (
    <label className={`block ${className || ''}`}>
      <span className="mb-1.5 flex items-center justify-between text-sm font-semibold text-[var(--fg)]">
        {label}
        <span className="tabular-nums text-xs text-muted">{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--tool)]" />
    </label>
  );
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--fg)]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--tool)]" />
      {label}
    </label>
  );
}

export function Btn({ children, onClick, variant = 'primary', disabled, icon: Icon, className = '', type = 'button', ...rest }) {
  const styles = { primary: 'btn-primary', outline: 'btn-ghost', ghost: 'btn-soft' };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn ${styles[variant]} ${className}`}
      {...rest}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function DownloadButton({ blob, name, label = 'Download', disabled }) {
  return (
    <Btn icon={Download} disabled={disabled || !blob} onClick={() => blob && downloadBlob(blob, name)}>
      {label}
    </Btn>
  );
}

/** Size comparison line: "1.2 MB to 340 KB (72% smaller)". */
export function SizeDelta({ before, after }) {
  if (!before || !after) return null;
  const change = Math.round((1 - after / before) * 100);
  return (
    <p className="tabular-nums text-sm text-muted" data-testid="size-delta">
      {formatBytes(before)} to <strong className="text-[var(--fg)]">{formatBytes(after)}</strong>
      {' '}({change >= 0 ? `${change}% smaller` : `${Math.abs(change)}% larger`})
    </p>
  );
}

/** Output picture with its details and a download button. */
export function ResultCard({ blob, name, width, height, beforeBytes, children, checker = false }) {
  const url = useBlobUrl(blob);
  if (!blob) return null;
  return (
    <Panel title="Result" out className="mt-5">
      <div className={`flex max-h-[28rem] items-center justify-center overflow-auto rounded-xl border border-[var(--line)] p-2 ${checker ? 'bg-[length:16px_16px] bg-[linear-gradient(45deg,var(--surface-2)_25%,transparent_25%,transparent_75%,var(--surface-2)_75%),linear-gradient(45deg,var(--surface-2)_25%,transparent_25%,transparent_75%,var(--surface-2)_75%)] [background-position:0_0,8px_8px]' : 'bg-[var(--surface-2)]'}`}>
        <img src={url} alt="Result preview" className="max-h-[26rem] max-w-full object-contain" />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          {width && height && <p className="tabular-nums text-sm text-muted">{width} x {height} px</p>}
          {beforeBytes ? <SizeDelta before={beforeBytes} after={blob.size} /> : <p className="tabular-nums text-sm text-[var(--fg)]">{formatBytes(blob.size)}</p>}
        </div>
        <div className="flex flex-wrap gap-2">{children}<DownloadButton blob={blob} name={name} /></div>
      </div>
    </Panel>
  );
}

/** Row showing the loaded source picture with a clear button. */
export function SourceBar({ item, onClear, extra }) {
  if (!item) return null;
  return (
    <div className="card mb-5 flex flex-wrap items-center gap-3 p-3">
      <img src={item.url} alt="" className="h-14 w-14 rounded-lg border border-[var(--line)] object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--fg)]" data-testid="source-name">{item.name}</p>
        <p className="tabular-nums text-xs text-muted" data-testid="source-info">{item.width} x {item.height} px · {formatBytes(item.size)}{item.type ? ` · ${item.type.replace('image/', '').toUpperCase()}` : ''}</p>
      </div>
      {extra}
      <Btn variant="outline" icon={X} onClick={onClear}>Change image</Btn>
    </div>
  );
}

/** Several outputs at once: [{ id, name, blob, beforeBytes, width, height }] with thumbnails, per-file and bulk download. */
export function ResultList({ results, loading, error, checker = false }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const made = (results || []).map((r) => URL.createObjectURL(r.blob));
    setUrls(made);
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, [results]);

  const all = async () => {
    for (const r of results) {
      downloadBlob(r.blob, r.name);
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  };

  if (error) return <p role="alert" className="mt-5 flex items-center gap-2 text-sm font-medium text-[#dc2626]"><AlertCircle className="h-4 w-4" aria-hidden="true" /> {error}</p>;
  if (!results?.length) return loading ? <p className="mt-5 flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Working...</p> : null;
  const total = results.reduce((n, r) => n + r.blob.size, 0);
  return (
    <Panel title={results.length > 1 ? `Results (${results.length})` : 'Result'} out className="mt-5">
      <ul className="grid gap-3" data-testid="result-list">
        {results.map((r, i) => (
          <li key={r.id ?? i} className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] p-2">
            <span className={`flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--line)] ${checker ? 'bg-[var(--surface-2)]' : 'bg-[var(--surface-2)]'}`}>
              {urls[i] && <img src={urls[i]} alt="" className="max-h-full max-w-full object-contain" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[var(--fg)]" data-testid="result-name">{r.name}</span>
              <span className="block tabular-nums text-xs text-muted">
                {r.width && r.height ? `${r.width} x ${r.height} px · ` : ''}{r.beforeBytes ? <SizeDelta before={r.beforeBytes} after={r.blob.size} /> : formatBytes(r.blob.size)}
              </span>
              {r.note && <span className="block text-xs text-muted">{r.note}</span>}
            </span>
            <DownloadButton blob={r.blob} name={r.name} />
          </li>
        ))}
      </ul>
      {results.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="tabular-nums text-sm text-muted">Total {formatBytes(total)}</p>
          <Btn icon={Download} onClick={all}>Download all</Btn>
        </div>
      )}
    </Panel>
  );
}
