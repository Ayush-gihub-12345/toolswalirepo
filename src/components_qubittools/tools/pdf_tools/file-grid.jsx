"use client";

// The chosen files, shown as their own first page rather than as a row of names, which is how the PDF sites people
// already know show them. Built from what iLovePDF's merge page does: covers in a grid, dragged to reorder, with a
// control to sort them by name and one to turn the covers off. Its colours and spacing are this site's own.
//
// Dragging is the quick way and not the only way: the arrows stay, because a pointer drag cannot be done from a
// keyboard and is awkward on a phone.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";
import { formatBytes } from "@/lib/qubit/image-math.js";

/** Moves the item at `from` to sit at `to`. */
export function moveTo(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const out = [...list];
  out.splice(to, 0, out.splice(from, 1)[0]);
  return out;
}

/** By name, the way a person reads numbers in a name: file-2 before file-10. */
export const byName = (list) =>
  [...list].sort((a, b) => a.file.name.localeCompare(b.file.name, "en", { numeric: true, sensitivity: "base" }));

/**
 * One file's pages, drawn down the side so a file can be looked through without leaving the list. Pages arrive one at a
 * time: on a long file the first is there at once rather than after the last.
 */
export function PagePanel({ file, name, at, count, eachPage, onClose, onMove, onRemove }) {
  const [pages, setPages] = useState([]);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);
  const [wide, setWide] = useState(false); // one page at a time, or two across
  const list = useRef(null);
  useEffect(() => {
    let open = true;
    setPages([]); setTotal(0); setFailed(false);
    const shown = (list.current?.clientWidth || 340) - 32;
    const dots = Math.min(2, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
    const width = Math.max(320, Math.min(1000, Math.round(shown * dots)));
    eachPage(file, (src, n, count) => {
      if (!open) return false; // stops the drawing when the panel is shut
      setTotal(count);
      setPages((l) => [...l, { n, src }]);
      return true;
    }, width).catch(() => { if (open) setFailed(true); });
    return () => { open = false; };
  }, [file, eachPage]);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);
  // A panel fixed to the window has to hang off the body: an ancestor with a transform or a filter would otherwise
  // become what "fixed" is measured against, and the panel would sit inside the page instead of beside it.
  return createPortal(
    <>
      <button type="button" className="qt-pdf-scrim" aria-label="Close the pages" onClick={onClose} />
      <aside className="qt-pdf-side" aria-label={`Pages of ${name}`}>
      <header>
        <span className="min-w-0">
          <b className="block truncate">{name}</b>
          <span className="text-muted text-xs">{total ? `${pages.length} of ${total} pages` : "Opening…"}</span>
        </span>
        <button type="button" className="btn-icon !h-9 !min-h-0 !w-9" aria-label="Close the pages" onClick={onClose}><Icon name="x" size={17} /></button>
      </header>
      <div className="qt-pdf-sideacts">
        {onMove && <button type="button" className="btn btn-soft btn-sm" disabled={at === 0} onClick={() => onMove(-1)}><Icon name="chevronUp" size={15} aria-hidden /> Earlier</button>}
        {onMove && <button type="button" className="btn btn-soft btn-sm" disabled={at === count - 1} onClick={() => onMove(1)}><Icon name="chevronDown" size={15} aria-hidden /> Later</button>}
        <button type="button" className="btn btn-soft btn-sm" aria-pressed={wide} onClick={() => setWide((w) => !w)} title="Show the pages larger or smaller"><Icon name="grid" size={15} aria-hidden /> {wide ? "Smaller" : "Larger"}</button>
        {onRemove && <button type="button" className="btn btn-soft btn-sm qt-pdf-drop" onClick={() => { onRemove(); onClose(); }}><Icon name="x" size={15} aria-hidden /> Remove</button>}
      </div>
      {onMove && <p className="text-muted px-4 pb-1 text-xs">Number {at + 1} of {count} in the merge.</p>}
      {failed ? <p className="text-muted p-4 text-sm">These pages could not be drawn. The file may be protected.</p> : (
        <ol ref={list} data-wide={wide ? "" : undefined}>
          {pages.map((p) => <li key={p.n}><img src={p.src} alt="" loading="lazy" /><span>{p.n}</span></li>)}
          {(!total || pages.length < total) && <li className="qt-pdf-sidewait">Drawing…</li>}
        </ol>
      )}
      </aside>
    </>,
    document.body,
  );
}

export default function FileGrid({ items, setItems, covers, setCovers, onRemove, onClear, note, eachPage, onFiles, accept = "application/pdf,.pdf" }) {
  // A phone has room for two covers and little else, so it starts as a list. Decided once, after the first paint, and
  // never again: a visitor who turns the covers on has said what they want.
  const chose = useRef(false);
  useEffect(() => {
    if (chose.current) return;
    chose.current = true;
    if (window.matchMedia("(max-width: 520px)").matches) setCovers(false);
  }, [setCovers]);
  const [seeingId, setSeeingId] = useState(null);
  const [sure, setSure] = useState(false); // "remove all" asks once before it does it
  const pick = useRef(null);
  useEffect(() => {
    if (!sure) return undefined;
    const t = setTimeout(() => setSure(false), 4000); // thought better of it
    return () => clearTimeout(t);
  }, [sure]);
  const [drag, setDrag] = useState(-1);
  const [over, setOver] = useState(-1);
  const touched = useRef(false);

  const drop = (to) => {
    if (drag >= 0 && to >= 0) setItems((l) => moveTo(l, drag, to));
    setDrag(-1);
    setOver(-1);
  };
  const move = (i, by) => setItems((l) => moveTo(l, i, i + by));

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-muted me-auto text-sm">{items.length} {items.length === 1 ? "file" : "files"}{note ? ` · ${note}` : ""}</p>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => setItems((l) => byName(l))}>
          <Icon name="list" size={15} aria-hidden /> Order by name
        </button>
        <button type="button" className="btn btn-soft btn-sm" aria-pressed={covers} onClick={() => setCovers((c) => !c)}>
          <Icon name={covers ? "eyeOff" : "eye"} size={15} aria-hidden /> {covers ? "Hide covers" : "Show covers"}
        </button>
        {onClear && items.length > 1 && (
          <button type="button" className={`btn btn-sm ${sure ? "btn-primary" : "btn-soft"}`}
            onClick={() => { if (sure) { onClear(); setSure(false); } else setSure(true); }}>
            <Icon name="x" size={15} aria-hidden /> {sure ? "Tap again to remove all" : "Remove all"}
          </button>
        )}
      </div>

      <ul className={covers ? "qt-pdf-grid" : "grid gap-2"}>
        {items.map((it, i) => (
          <li
            key={it.id}
            draggable
            onDragStart={() => { touched.current = true; setDrag(i); }}
            onDragOver={(e) => { e.preventDefault(); setOver(i); }}
            onDragEnd={() => drop(over)}
            onDrop={(e) => { e.preventDefault(); drop(i); }}
            data-dragging={drag === i || undefined}
            data-over={over === i && drag !== i ? "" : undefined}
            className={covers ? "qt-pdf-card" : "card flex items-center gap-3 p-3"}
          >
            {covers ? (
              <>
                <span className="qt-pdf-cover">
                  {it.thumb
                    ? <img src={it.thumb} alt="" />
                    : <span className="qt-pdf-wait" aria-hidden><Icon name="book" size={22} /></span>}
                  <b aria-hidden>{i + 1}</b>
                </span>
                <p className="qt-pdf-name" title={it.file.name}>{it.file.name}</p>
                <p className="text-muted text-xs">{formatBytes(it.file.size)}{it.extra ? ` · ${it.extra}` : ""}</p>
              </>
            ) : (
              <>
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: "var(--tool)" }}>{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{it.file.name}</span>
                  <span className="text-muted block text-xs">{formatBytes(it.file.size)}{it.extra ? ` · ${it.extra}` : ""}</span>
                </span>
              </>
            )}
            <div className="qt-pdf-acts">
              {eachPage && (
                <button type="button" className="btn-icon qt-pdf-btn" aria-label={`Look through ${it.file.name}`} title="Look through the pages" onClick={() => setSeeingId(it.id)}><Icon name="eye" size={15} /></button>
              )}
              <button type="button" className="btn-icon qt-pdf-btn" aria-label={`Move ${it.file.name} earlier`} disabled={i === 0} onClick={() => move(i, -1)}><Icon name="chevronUp" size={15} /></button>
              <button type="button" className="btn-icon qt-pdf-btn" aria-label={`Move ${it.file.name} later`} disabled={i === items.length - 1} onClick={() => move(i, 1)}><Icon name="chevronDown" size={15} /></button>
              <button type="button" className="btn-icon qt-pdf-btn" aria-label={`Remove ${it.file.name}`} onClick={() => onRemove(i)}><Icon name="x" size={15} /></button>
            </div>
          </li>
        ))}
        {covers && onFiles && (
          <li className="qt-pdf-add">
            <button type="button" onClick={() => pick.current?.click()}>
              <Icon name="plus" size={22} aria-hidden />
              Add PDF
            </button>
          </li>
        )}
      </ul>
      {onFiles && (
        <input ref={pick} type="file" accept={accept} multiple className="sr-only" tabIndex={-1} aria-hidden
          onChange={(e) => { const f = [...e.target.files]; e.target.value = ""; if (f.length) onFiles(f); }} />
      )}
      <p className="text-muted text-sm">Files are joined from top to bottom. Drag a file to move it, or use the arrows.</p>
      {seeingId && items.some((x) => x.id === seeingId) && (() => {
        // Found by id, so moving or removing a file keeps the panel on the right one.
        const at = items.findIndex((x) => x.id === seeingId);
        return (
          <PagePanel file={items[at].file} name={items[at].file.name} at={at} count={items.length} eachPage={eachPage}
            onMove={(by) => setItems((l) => moveTo(l, at, at + by))}
            onRemove={() => onRemove(at)}
            onClose={() => setSeeingId(null)} />
        );
      })()}
    </div>
  );
}
