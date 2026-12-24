"use client";

// "Share result" on a tool's page, and the line shown to whoever opens such a link.
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useToast } from "@/components/Toast";
import { skipTool } from "@/lib/history/rules";
import { MARK, pack, unpack } from "@/lib/history/share-link";
import { canKeep, fillInputs, pressWork, readAnswer, readInputs } from "./panel-values";

const panelOf = () => document.querySelector(".qt-panel");

/** Hands the link to the phone's share sheet, or copies it. Resolves to what to tell the visitor ("" = nothing). */
export async function shareLink(tool, name, entry) {
  const hash = await pack(entry);
  if (!hash) throw new Error("This is too long to share as a link.");
  const url = `${window.location.origin}/${tool}${hash}`;
  if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: name, url }); return ""; } catch (e) { if (e?.name === "AbortError") return ""; }
  }
  try { await navigator.clipboard.writeText(url); } catch { throw new Error("The link could not be copied. Allow copying for this site and try again."); }
  return "Link copied";
}

export default function ShareResult({ id, name }) {
  const [on, setOn] = useState(false), [said, setSaid] = useState(""), toast = useToast();
  useEffect(() => {
    const p = panelOf(); if (!p || skipTool(id)) return undefined;
    let frame = 0;
    const look = () => { frame = 0; setOn(canKeep(p)); };
    look();
    const watch = new MutationObserver(() => { frame ||= requestAnimationFrame(look); });
    watch.observe(p, { childList: true, subtree: true });
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [id]);
  if (!on) return null;
  const share = async () => {
    const p = panelOf(), answer = readAnswer(p);
    if (!answer) { toast("Get an answer first, then share it.", "info"); return; }
    try { setSaid(await shareLink(id, name, { in: readInputs(p), ...answer })); setTimeout(() => setSaid(""), 1800); } catch (e) { toast(e.message, "error"); }
  };
  return (
    <button type="button" onClick={share} className="btn-ghost inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold" aria-live="polite">
      <Icon name={said ? "check" : "share"} size={16} />{said || "Share result"}
    </button>
  );
}

/** Fills the tool in from a shared link and says what the sender got. */
export function SharedNote({ id }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    if (skipTool(id)) return undefined;
    const open = async () => {
      if (!window.location.hash.startsWith(MARK)) return;
      const shared = await unpack(window.location.hash), p = panelOf();
      // The values are in the tool now; the address goes back to the tool's own, so "Copy link" copies just the tool.
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      if (!shared || !p) { setGot({ bad: true }); return; }
      setGot(shared);
      await fillInputs(p, shared.in); pressWork(p);
    };
    open().catch(() => {});
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [id]);
  if (!got) return null;
  return (
    <p role="status" className="qa-shared"><Icon name="share" size={18} />
      {got.bad ? <span>This shared link is not complete. Ask for it again, or fill the tool in yourself.</span>
        : <span>Someone shared this result with you{got.out ? <>: {got.ol && `${got.ol} `}<b>{got.out}</b></> : ""}. Change any value to work out your own.</span>}
    </p>
  );
}
