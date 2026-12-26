"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by the fourth set of kits (lib/qubit-tools-kits4.js): Faith and stars.
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const pick = (name) => dynamic(() => import("./faith.jsx").then((m) => m[name]), { ssr: false, loading: Loading });

const SCREENS = { festivalDate: pick("FestivalDate"), faithYear: pick("FaithYear"), rudraksha: pick("Rudraksha"), prayerCity: pick("PrayerCity") };
export const KIT4_SCREENS = Object.keys(SCREENS);

export default function Kit4Screen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
