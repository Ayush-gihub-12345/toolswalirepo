"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by a kit. Each kind of screen is loaded only when its page is opened.
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const pick = (load, name = "default") => dynamic(() => load().then((m) => m[name]), { ssr: false, loading: Loading });
const drw = () => import("./drawing.jsx"), elc = () => import("./electronic.jsx"), bio = () => import("./biotech.jsx"), sec = () => import("./security.jsx"), art = () => import("./paint.jsx"), sht = () => import("./sheets.jsx"), gen = () => import("./generate.jsx");

const SCREENS = {
  folder: pick(() => import("../../tools/share_tools/folder-share.jsx")),
  drawing: pick(drw, "Drawing"), fit: pick(drw, "Fit"),
  resistor: pick(elc, "Resistor"), capacitor: pick(elc, "Capacitor"), inductor: pick(elc, "Inductor"),
  enzyme: pick(bio, "Enzyme"), recipe: pick(bio, "Recipe"), vessel: pick(bio, "Vessel"), antibiotic: pick(bio, "Antibiotic"), codon: pick(bio, "Codon"), amino: pick(bio, "Amino"), sequence: pick(bio, "SequenceTool"),
  port: pick(sec, "Port"), event: pick(sec, "WinEvent"), cwe: pick(sec, "Cwe"), owasp: pick(sec, "Owasp"), header: pick(sec, "Header"), cidr: pick(sec, "Cidr"), password: pick(sec, "Password"), checksum: pick(sec, "Checksum"),
  paint: pick(art, "Paint"), pixel: pick(art, "Pixel"), mandala: pick(art, "Mandala"), colour: pick(art, "Colour"),
  paper: pick(sht, "Paper"), worksheet: pick(sht, "Worksheet"), tracing: pick(sht, "Tracing"), calendar: pick(sht, "Calendar"), template: pick(sht, "Template"),
  pick: pick(gen, "Pick"), fake: pick(gen, "Fake"), pattern: pick(gen, "Pattern"), barcode: pick(gen, "Barcode"),
};
export const KIT_SCREENS = Object.keys(SCREENS);

export default function KitScreen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
