"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by the fifth set of kits: Photoshop files and GIFs.
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const SCREENS = {
  psd: dynamic(() => import("./psd.jsx"), { ssr: false, loading: Loading }),
  gif: dynamic(() => import("./gif.jsx"), { ssr: false, loading: Loading }),
};
export const KIT5_SCREENS = Object.keys(SCREENS);

export default function Kit5Screen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
