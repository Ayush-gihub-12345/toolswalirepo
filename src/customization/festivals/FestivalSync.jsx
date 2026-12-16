"use client";

import { useEffect, useSyncExternalStore } from "react";
import { festivalState } from "@/lib/festival-state";
import FestivalPopup from "./FestivalPopup";
import FestivalSecret from "./FestivalSecret";

// Festival theme choice, saved under its own key (not bq-customize-v1). See src/lib/festival-state.js.
export const FESTIVAL_KEY = "bq-festival-v1";
export const FESTIVAL_EVENT = "bq:festival";

const read = () => {
  try { return localStorage.getItem(FESTIVAL_KEY) || ""; } catch { return ""; }
};
const subscribe = (cb) => {
  window.addEventListener(FESTIVAL_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(FESTIVAL_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

// Save the visitor's tile choice (auto, off, or a festival id) for this device.
export function setFestivalMode(mode) {
  try { localStorage.setItem(FESTIVAL_KEY, JSON.stringify({ mode })); } catch { /* private mode: nothing to save */ }
  window.dispatchEvent(new Event(FESTIVAL_EVENT));
}

// The toggle in Preferences: turn the current festival look on or off. Off remembers this one festival's window only.
export function setFestivalOn(state, on) {
  const value = on || !state.key ? { mode: state.mode } : { mode: state.mode, dismissed: state.key };
  try { localStorage.setItem(FESTIVAL_KEY, JSON.stringify(value)); } catch { /* private mode: nothing to save */ }
  window.dispatchEvent(new Event(FESTIVAL_EVENT));
}

// The current choice and what is showing, for the Preferences panel.
export function useFestival() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return festivalState(raw);
}

// The 3D choice the visitor saved in customize prefs (bq-customize-v1), read directly.
const savedMode3d = () => {
  try { return JSON.parse(localStorage.getItem("bq-customize-v1") || "{}")?.mode3d === true; } catch { return false; }
};

// Mounted once in the layout. Sets <html data-festival> only while a festival look is showing.
export default function FestivalSync() {
  const { festival, showing } = useFestival();
  useEffect(() => {
    const root = document.documentElement;
    if (showing && festival) {
      root.dataset.festival = festival.id;
      root.dataset.mode3d = "false"; // a festival is its own theme: 3D is off while it shows
    } else {
      delete root.dataset.festival;
      root.dataset.mode3d = savedMode3d() ? "true" : "false"; // back to the visitor's own 3D choice
    }
  }, [festival, showing]);
  return (
    <>
    <div aria-hidden="true" className="bq-festival-layer">
      <span className="bq-fx bq-fx-a" />
      <span className="bq-fx bq-fx-b" />
      <span className="bq-fx bq-fx-c" />
      <span className="bq-fx bq-fx-d" />
      <span className="bq-burst bq-burst-1" />
      <span className="bq-burst bq-burst-2" />
      <span className="bq-burst bq-burst-3" />
    </div>
    <FestivalPopup festival={festival} showing={showing} />
    <FestivalSecret />
    </>
  );
}
