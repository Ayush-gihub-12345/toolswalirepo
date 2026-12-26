"use client";

import dynamic from "next/dynamic";

// The screen of a tool made by the second set of kits (lib/qubit-tools-kits2.js). Each kind loads only when opened.
const Loading = () => <div role="status" className="skeleton h-44 rounded-2xl"><span className="sr-only">Loading the tool...</span></div>;
const pick = (load, name = "default") => dynamic(() => load().then((m) => m[name]), { ssr: false, loading: Loading });
const form = () => import("./Formula.jsx"), jwl = () => import("./jewel.jsx"), gem = () => import("./gem.jsx"), map = () => import("./maps.jsx"), look = () => import("./look.jsx"), fit = () => import("./fit.jsx"), snd = () => import("./sound.jsx"), sgn = () => import("./esign.jsx");

const Formula = pick(form, "Formula");
const SCREENS = {
  // the small calculators and the reference pages, all driven by lib/qubit-kits/formulas.js
  jewelCalc: Formula, ringTool: Formula, hairTool: Formula, skinTool: Formula, beautyTool: Formula, geoTool: Formula, braTool: Formula,
  gemGuide: pick(form, "FormulaOrGuide"),
  // jewellery
  jewelWeight: pick(jwl, "JewelWeight"), karat: pick(jwl, "Karat"), karatCompare: pick(jwl, "KaratCompare"), metalValue: pick(jwl, "MetalValue"), hallmark: pick(jwl, "Hallmark"),
  metalWeight: pick(jwl, "MetalWeight"), casting: pick(jwl, "Casting"), alloy: pick(jwl, "Alloy"), plating: pick(jwl, "Plating"), setting: pick(jwl, "Setting"), gauge: pick(jwl, "Gauge"),
  chain: pick(jwl, "Chain"), chainLength: pick(jwl, "ChainLength"),
  ringConvert: pick(jwl, "RingConvert"), ringSize: pick(jwl, "RingSize"), ringMm: pick(jwl, "RingMm"), bangle: pick(jwl, "Bangle"),
  // gemstones
  gem: pick(gem, "Gem"), gemCare: pick(gem, "GemCare"), gemWeight: pick(gem, "GemWeightTool"), diamondSize: pick(gem, "DiamondSize"), diamondGrade: pick(gem, "DiamondGrade"),
  navratna: pick(gem, "Navratna"), gemRatti: pick(gem, "GemRatti"), signGem: pick(gem, "SignGem"), monthGem: pick(gem, "MonthGem"), nakGem: pick(gem, "NakGem"),
  // drawings, sound, reading and signing
  dxf: pick(() => import("./cad.jsx")), audio: pick(snd, "Audio"), audioBitrate: pick(snd, "AudioSetting"), audioRate: pick(snd, "AudioSetting"), audioTool: pick(snd, "AudioTool"),
  ocr: pick(() => import("./ocr.jsx")), sign: pick(sgn, "Sign"), formPhoto: pick(sgn, "FormPhoto"), photoSize: pick(sgn, "PhotoSize"),
  // maps
  coord: pick(map, "Coord"), geoFile: pick(map, "GeoFile"), tileLevel: pick(map, "TileLevel"), mapScale: pick(map, "MapScale"), utmZone: pick(map, "UtmZone"), epsgCode: pick(map, "EpsgCode"),
  // hair, skin and sizes
  hairLevel: pick(look, "HairLevel"), hairShade: pick(look, "HairShade"), developer: pick(look, "Developer"), active: pick(look, "Active"), nail: pick(look, "Nail"),
  shoeConvert: pick(fit, "ShoeConvert"), shoeSize: pick(fit, "ShoeSizePage"), shoeWidth: pick(fit, "ShoeWidth"), dressSize: pick(fit, "DressSize"), shirtSize: pick(fit, "ShirtSize"),
  kidSize: pick(fit, "KidSize"), sizeChart: pick(fit, "SizeChart"), braSize: pick(fit, "Bra"), tailorGuide: pick(fit, "TailorGuide"), cloth: pick(fit, "Cloth"),
};
export const KIT2_SCREENS = Object.keys(SCREENS);

export default function Kit2Screen({ id, kit, p }) {
  const Screen = SCREENS[kit];
  return Screen ? <Screen key={id} id={id} p={p} /> : null;
}
