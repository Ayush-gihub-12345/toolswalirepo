"use client";

// What the owner switched on or off for a tool's page, decided in the browser because the page is a ready-made file.
import { useEffect } from "react";
import Icon from "@/components/Icon";
import { useSite } from "./site-context";

/** The whole page of a tool, or a short message when the owner has switched that tool off. */
export function ToolOn({ id, name, cat, label, children }) {
  const off = useSite().off.includes(id);
  useEffect(() => {
    if (!off) return undefined;
    const m = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex, follow" });
    document.head.appendChild(m);
    return () => m.remove();
  }, [off]);
  if (!off) return children;
  return (
    <div className="container-bq py-20 text-center sm:py-28">
      <h1 className="text-3xl font-extrabold tracking-tight">{name} is switched off for now</h1>
      <p className="text-muted mt-2">{label ? `The other ${label} tools are still here.` : "The other tools are still here."}</p>
      <a href={cat ? `/${cat}` : "/"} className="qt-chip mt-6">{label ? `See ${label}` : "See all tools"}</a>
    </div>
  );
}

/** Shown unless the owner has paused the tools. With `say`, a message takes its place. */
export function WhenRunning({ say = false, children }) {
  const { maintenance } = useSite();
  if (!maintenance.on) return children;
  return say ? (
    <div className="py-10 text-center">
      <Icon name="clock" size={30} className="text-[var(--qt-accent)]" />
      <p className="mt-3 text-xl font-bold">Back soon</p>
      <p className="text-muted mx-auto mt-1 max-w-md">{maintenance.text || "We are doing some maintenance. Please try again in a little while."}</p>
    </div>
  ) : null;
}
