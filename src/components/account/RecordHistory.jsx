"use client";

// Keeps the calculations made on a tool's page (see history-client.js), and fills the tool in when it was opened with
// "Use again". Only what the visitor changed themselves counts: a tool that was just opened, an example, or anything
// read from a file is not kept.
import { useEffect } from "react";
import { skipTool } from "@/lib/history/rules";
import { canKeep, fillInputs, isWork, pressWork, readAnswer, readInputs, waitsForButton } from "./panel-values";
import { flush, isPaused, keep, takeAgain } from "./history-client";

const SETTLE = 2000; // a calculation is finished when nothing has changed for this long
const FIXING = 15000; // a change made sooner than this corrects the last one instead of adding another
const SEND = 20000;

export default function RecordHistory({ id, name, cat }) {
  useEffect(() => {
    const panel = document.querySelector(".qt-panel");
    if (!panel) return undefined;
    const again = takeAgain(id);
    if (again) fillInputs(panel, again.in).then(() => pressWork(panel)).catch(() => {});
    if (skipTool(id)) return undefined;

    let touched = false, fromFile = false, last = { id: "", at: 0 }, timer = null, sender = null;
    const save = () => {
      clearTimeout(timer); timer = null;
      if (!touched || fromFile || isPaused() || !canKeep(panel)) return;
      const answer = readAnswer(panel);
      if (!answer) return;
      const now = Date.now();
      const kept = keep({ tool: id, in: readInputs(panel), ...answer, at: now }, { name, cat }, now - last.at < FIXING ? last.id : "");
      if (!kept) return;
      last = { id: kept, at: now };
      sender ||= setTimeout(() => { sender = null; flush(); }, SEND);
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(save, SETTLE); };
    const onChange = (e) => {
      if (!e.isTrusted || e.target.closest(".qt-out")) return;
      if (e.target.type === "file") { fromFile = true; return; }
      touched = true;
      // Until its button is pressed, such a tool still shows the answer to the values before.
      if (waitsForButton(panel)) { clearTimeout(timer); timer = null; } else soon();
    };
    const onDrop = (e) => { if (e.dataTransfer?.files?.length) fromFile = true; };
    // Many tools work the answer out when a button is pressed, and a choice can be a button too.
    const onClick = (e) => {
      const b = e.isTrusted && e.target.closest("button,[role=radio]");
      if (!b || b.closest(".qt-out")) return;
      if (b.matches("[role=radio],[aria-pressed]")) touched = true;
      if (/^(load example|clear|reset)/i.test(b.textContent.trim())) { touched = false; fromFile = false; clearTimeout(timer); timer = null; return; }
      if (touched && (isWork(b) || !waitsForButton(panel))) soon();
    };
    // Enter in the last box works the answer out too.
    const onGo = () => { if (touched) soon(); };
    const leave = () => { if (timer) save(); flush(); };
    const onHide = () => { if (document.visibilityState === "hidden") leave(); };
    panel.addEventListener("input", onChange); panel.addEventListener("change", onChange);
    panel.addEventListener("click", onClick); panel.addEventListener("drop", onDrop, true); panel.addEventListener("qt:go", onGo);
    document.addEventListener("visibilitychange", onHide); window.addEventListener("pagehide", leave);
    // Following a link takes the tool off the page before this is cleaned up, so the last answer is read at the click.
    const onLink = (e) => { if (timer && e.target.closest?.("a[href]")) save(); };
    document.addEventListener("click", onLink, true);
    return () => {
      clearTimeout(timer); clearTimeout(sender);
      panel.removeEventListener("input", onChange); panel.removeEventListener("change", onChange);
      panel.removeEventListener("click", onClick); panel.removeEventListener("drop", onDrop, true); panel.removeEventListener("qt:go", onGo);
      document.removeEventListener("visibilitychange", onHide); window.removeEventListener("pagehide", leave);
      document.removeEventListener("click", onLink, true);
      flush();
    };
  }, [id, name, cat]);
  return null;
}
