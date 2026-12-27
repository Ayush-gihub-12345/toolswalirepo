"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

// Copies this page's address, for sending a tool to someone. The label says what happened, then goes back.
export default function CopyLink({ icon = false }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch { /* clipboard blocked: nothing to do */ }
  };
  return (
    <button type="button" onClick={copy} aria-live="polite"
      aria-label={done ? "Link copied" : "Copy a link to this tool"} title={done ? "Link copied" : "Copy link"}
      className={icon
        ? "btn-icon qt-head-btn"
        : "btn-ghost inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold"}>
      <Icon name={done ? "check" : "share"} size={16} />{icon ? null : (done ? "Link copied" : "Copy link")}
    </button>
  );
}
