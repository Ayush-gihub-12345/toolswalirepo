"use client";

// The radio player, kept at the foot of every tools page so a station carries on while the visitor reads something
// else. It shows nothing at all until a station is playing, and the heavy part loads only then.
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { getQuiet, getState, subscribe } from "@/lib/qubit/radio-player.js";

const ui = () => import("./shared/kit_tools/radio-ui.jsx");
const Dock = dynamic(() => ui().then((m) => m.Dock), { ssr: false });
const FullPlayer = dynamic(() => ui().then((m) => m.FullPlayer), { ssr: false });

export default function RadioDock() {
  const player = useSyncExternalStore(subscribe, getState, getQuiet);
  const [full, setFull] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  if (!player.station) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3">
      <div className="pointer-events-auto mx-auto w-full max-w-5xl">
        <Dock player={player} onOpen={() => setFull(true)} />
        {/* The full-screen view goes straight onto the page body, so nothing above it can box it in. */}
        {full && ready && createPortal(<FullPlayer player={player} onClose={() => setFull(false)} />, document.body)}
      </div>
    </div>
  );
}
