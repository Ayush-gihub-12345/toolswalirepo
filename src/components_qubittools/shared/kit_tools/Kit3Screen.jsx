"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by the third set of kits (lib/qubit-tools-kits3.js).
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const pick = (load, name = "default") => dynamic(() => load().then((m) => m[name]), { ssr: false, loading: Loading });
const clock = () => import("./clock.jsx"), cook = () => import("./cook.jsx"), refer = () => import("./refer.jsx");

const SCREENS = {
  clockPair: pick(clock, "ClockPair"), cityTime: pick(clock, "CityTime"), sunCity: pick(clock, "SunCity"),
  ingredient: pick(cook, "Ingredient"), measure: pick(cook, "Measure"), cookTime: pick(cook, "CookTime"), swap: pick(cook, "Swap"), tin: pick(cook, "Tin"),
  fileType: pick(refer, "FileType"), character: pick(refer, "Character"), command: pick(refer, "Command"), paperSize: pick(refer, "PaperSize"), resolution: pick(refer, "Resolution"), ppi: pick(refer, "Ppi"),
  countryPlug: pick(refer, "CountryPlug"), countryPhone: pick(refer, "CountryPhone"), countryFacts: pick(refer, "CountryFacts"),
};
export const KIT3_SCREENS = Object.keys(SCREENS);

export default function Kit3Screen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
