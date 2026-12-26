"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by the sixth set of kits: internet radio and sample files.
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const radio = () => import("./radio.jsx");
const samples = () => import("./samples.jsx");
const SCREENS = {
  radioList: dynamic(() => radio().then((m) => m.RadioList), { ssr: false, loading: Loading }),
  sampleFile: dynamic(() => samples().then((m) => m.SampleFile), { ssr: false, loading: Loading }),
  samplePack: dynamic(() => samples().then((m) => m.SamplePack), { ssr: false, loading: Loading }),
  sampleEdge: dynamic(() => samples().then((m) => m.SampleEdge), { ssr: false, loading: Loading }),
};
export const KIT6_SCREENS = Object.keys(SCREENS);

export default function Kit6Screen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
