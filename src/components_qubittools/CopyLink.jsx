"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

// Copies this page's address, for sending a tool to someone. The label says what happened, then goes back.
export default function CopyLink() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch { /* clipboard blocked: nothing to do */ }
  };
  return (
    <button type="button" onClick={copy} className="btn-ghost inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold" aria-live="polite">
      <Icon name={done ? "check" : "copy"} size={16} />{done ? "Link copied" : "Copy link"}
    </button>
  );
}
