"use client";

// The page or picture being edited, with everything that was put on it. The parent owns the list of objects; this shows
// it, and turns pointer and key presses into changes of it.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FONTS, LINE, boxOf, dragCorner, drawObject, fitTo, fontOf, hitAt, keepsShape, moveBy, newId } from "./objects.js";

const STROKES = ["draw", "mark", "line", "arrow"], DROPS = ["tick", "cross"];
const norm = ([ax, ay], [bx, by]) => ({ x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) });

/** One new object of this kind, in the chosen style. */
export function make(type, style, at) {
  const id = newId(), { color, size, opacity, fill, fs, font, bold, italic } = style;
  if (type === "text") return { id, type, ...at, text: "", fs, font, bold, italic, color, opacity };
  if (type === "mark") return { id, type, ...at, color: style.mark, size: Math.max(size * 5, 10), opacity: 0.45 };
  if (STROKES.includes(type)) return { id, type, ...at, color, size, opacity };
  if (type === "cover") return { id, type, ...at, color: style.cover, opacity: 1 };
  return { id, type, ...at, color, size, opacity, fill };
}

/**
 * bg: canvas with the page; w, h: its size in units; objs, onChange(list): what is on it; tool, onTool: the tool in hand;
 * style; sel, onSel: the chosen object's id; words: lines of the page that can be replaced; crop, onCrop: the crop frame.
 */
export default function Stage({ bg, w, h, objs, onChange, tool, onTool, style, sel, onSel, words, crop, onCrop, zoom = 1, label }) {
  const frame = useRef(null), canvas = useRef(null), input = useRef(null);
  const [room, setRoom] = useState(0), [live, setLive] = useState(null), [typing, setTyping] = useState(null);
  const drag = useRef(null);
  useLayoutEffect(() => {
    const look = () => setRoom(frame.current?.clientWidth || 0);
    look(); const watch = new ResizeObserver(look); watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);
  const tall = typeof window === "undefined" ? 700 : Math.max(420, window.innerHeight * 0.78);
  const fit = room ? Math.min(room / w, Math.max(tall / h, Math.min(room, 420) / w)) : 0, scale = fit * zoom; // screen pixels per unit
  const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };

  // The list as it looks right now: with the object being dragged, drawn or typed.
  const shown = live ? (objs.some((o) => o.id === live.id) ? objs.map((o) => (o.id === live.id ? live : o)) : [...objs, live]) : objs;
  useEffect(() => {
    const c = canvas.current; if (!c || !scale) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = scale * dpr;
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(bg, 0, 0, c.width, c.height);
    for (const o of shown) drawObject(g, typing?.id === o.id ? { ...o, text: "" } : o, k, bg, w);
  });

  const put = (o) => onChange(objs.some((x) => x.id === o.id) ? objs.map((x) => (x.id === o.id ? o : x)) : [...objs, o]);
  const type = (o) => { onSel(o.id); setTyping({ ...o, isNew: !objs.some((x) => x.id === o.id) }); };
  const endTyping = () => {
    if (!typing) return;
    const { isNew, ...o } = typing; setTyping(null);
    if (!o.text.trim() && !o.hide) { if (!isNew) onChange(objs.filter((x) => x.id !== o.id)); onSel(null); return; }
    if (isNew || objs.find((x) => x.id === o.id)?.text !== o.text) put(o);
  };
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, [typing?.id]);

  const down = (e) => {
    if (e.button || typing) return;
    const p = at(e), hold = () => { try { canvas.current.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } };
    if (tool === "crop") { hold(); drag.current = { kind: "crop", from: p }; onCrop({ x: p[0], y: p[1], w: 0, h: 0 }); return; }
    if (tool === "words") {
      const l = words?.find((x) => p[0] >= x.x - 2 && p[0] <= x.x + x.w + 2 && p[1] >= x.y - 1 && p[1] <= x.y + x.h + 1);
      const mine = hitAt(objs, p[0], p[1], 2);
      e.preventDefault();
      if (mine?.type === "text") type(mine); else if (l) type({ id: newId(), ...l.make() });
      return;
    }
    if (tool === "select") {
      const o = hitAt(objs, p[0], p[1], (e.pointerType === "mouse" ? 4 : 12) / scale);
      onSel(o?.id || null);
      if (o && e.pointerType === "mouse") { hold(); drag.current = { kind: "move", from: p, o }; }
      return;
    }
    e.preventDefault(); onSel(null);
    if (tool === "text") { type(make("text", style, { x: p[0], y: p[1] - style.fs * 0.6 })); return; }
    if (DROPS.includes(tool)) { const s = Math.max(14, style.fs * 1.2); const o = make(tool, style, { x: p[0] - s / 2, y: p[1] - s / 2, w: s, h: s }); put(o); return; }
    hold();
    if (STROKES.includes(tool)) { const o = make(tool, style, { pts: [p] }); drag.current = { kind: "stroke", o }; setLive(o); return; }
    drag.current = { kind: "box", from: p, o: make(tool, style, { x: p[0], y: p[1], w: 0, h: 0 }) };
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const p = at(e), dx = d.from ? p[0] - d.from[0] : 0, dy = d.from ? p[1] - d.from[1] : 0;
    if (d.kind === "crop") { const c = norm(d.from, p), x = Math.max(0, c.x), y = Math.max(0, c.y); onCrop({ x, y, w: Math.min(w, c.x + c.w) - x, h: Math.min(h, c.y + c.h) - y }); }
    if (d.kind === "stroke") {
      const line = d.o.type === "line" || d.o.type === "arrow", more = line ? [] : (e.nativeEvent.getCoalescedEvents?.() || []).map(at);
      let q = p; if (line && e.shiftKey) q = Math.abs(p[0] - d.o.pts[0][0]) > Math.abs(p[1] - d.o.pts[0][1]) ? [p[0], d.o.pts[0][1]] : [d.o.pts[0][0], p[1]];
      if (d.o.type === "mark") q = [p[0], Math.abs(p[1] - d.o.pts[0][1]) < d.o.size ? d.o.pts[0][1] : p[1]];
      d.o = { ...d.o, pts: line ? [d.o.pts[0], q] : d.o.type === "mark" ? [...d.o.pts, q] : [...d.o.pts, ...(more.length ? more : [p])] }; setLive(d.o);
    }
    if (d.kind === "box") { const b = norm(d.from, p); if (e.shiftKey) b.w = b.h = Math.max(b.w, b.h); d.live = { ...d.o, ...b }; setLive(d.live); }
    if (d.kind === "move" && (d.live || Math.hypot(dx, dy) * scale > 3)) { d.live = moveBy(d.o, dx, dy); setLive(d.live); }
    if (d.kind === "size") { const from = boxOf(d.o); d.live = fitTo(d.o, from, dragCorner(from, d.corner, dx, dy, keepsShape(d.o), 4 / scale)); setLive(d.live); }
  };
  const up = () => {
    const d = drag.current; drag.current = null; setLive(null); if (!d) return;
    if (d.kind === "stroke" && (d.o.pts.length > 1 || d.o.type === "draw")) put(d.o);
    if (d.kind === "box" && d.live && d.live.w * scale > 4 && d.live.h * scale > 4) { put(d.live); onSel(d.live.id); onTool("select"); }
    if ((d.kind === "move" || d.kind === "size") && d.live) put(d.live);
  };
  const stop = () => { drag.current = null; setLive(null); };

  const chosen = !typing && shown.find((o) => o.id === sel), b = chosen && boxOf(chosen);
  const grab = (kind, corner) => (e) => { e.stopPropagation(); if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { kind, corner, from: at(e), o: chosen }; };
  const keys = (e) => {
    if (!chosen) return;
    const step = (e.shiftKey ? 10 : 1) * Math.max(1, w / 1000), go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (go) { e.preventDefault(); put(moveBy(chosen, ...go)); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); onChange(objs.filter((o) => o.id !== chosen.id)); onSel(null); }
    if (e.key === "Enter" && chosen.type === "text") { e.preventDefault(); type(chosen); }
    if (e.key === "Escape") onSel(null);
  };
  const px = (v) => v * scale, drawing = tool !== "select";

  return (
    <div ref={frame} className="ed-room">
      <div className="ed-stage" style={{ width: px(w) || "100%", height: px(h) || 300 }}>
        <canvas ref={canvas} role="img" aria-label={label} style={{ width: px(w), height: px(h), touchAction: drawing && !["text", "words", ...DROPS].includes(tool) ? "none" : "manipulation", cursor: { select: "default", text: "text", words: "pointer" }[tool] || "crosshair" }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={stop} onDoubleClick={(e) => { const o = hitAt(objs, ...at(e), 2); if (tool === "select" && o?.type === "text") type(o); }} />
        {tool === "words" && !typing && words?.map((l, i) => <span key={i} className="ed-word" style={{ left: px(l.x), top: px(l.y), width: px(l.w), height: px(l.h) }} />)}
        {crop && <span className="ed-crop" style={{ left: px(crop.x), top: px(crop.y), width: px(crop.w), height: px(crop.h) }} />}
        {b && (
          <div className="ed-sel" tabIndex={0} role="group" aria-label={`${chosen.type}, selected. Arrow keys move it, Delete removes it.`} onKeyDown={keys} style={{ left: px(b.x) - 5, top: px(b.y) - 5, width: px(b.w) + 10, height: px(b.h) + 10 }}
            onPointerDown={grab("move")} onPointerMove={move} onPointerUp={up} onPointerCancel={stop} onDoubleClick={() => chosen.type === "text" && type(chosen)}>
            {["nw", "ne", "sw", "se"].map((c) => <i key={c} data-at={c} onPointerDown={grab("size", c)} onPointerMove={move} onPointerUp={up} onPointerCancel={stop} />)}
          </div>
        )}
        {typing && (
          <textarea ref={input} aria-label="Text" spellCheck={false} className="ed-type" value={typing.text} onChange={(e) => setTyping({ ...typing, text: e.target.value })} onBlur={endTyping}
            onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.blur(); }}
            style={{ left: px(typing.x), top: px(typing.y), width: Math.max(60, px(boxOf(typing).w) + px(typing.fs)), height: px(boxOf(typing).h) + 4, font: fontOf(typing, scale), fontFamily: FONTS[typing.font], lineHeight: LINE, color: typing.color, background: typing.hide?.fill }} />
        )}
      </div>
    </div>
  );
}
