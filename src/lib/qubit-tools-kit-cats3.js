// The kinds of tools made by the third set of kits (lib/qubit-tools-kits3.js).
import { rows } from "./qubit-kits/make.js";

// id | label | what is in it | icon | colour
export const KIT_CATEGORIES3 = rows(`
city-times|World clock|The time in one city when it is a given time in another, with the hours you share|clock|#0369a1
sunrise-sunset|Sunrise and sunset|Sunrise, sunset, day length and the golden hour for cities around the world|star|#ea580c
city-guides|City time guides|Each city's time zone, summer time, working hours and how far it is from the rest|compass|#0d9488
cooking-weights|Cooking weights|What a cup, spoon or millilitre of each ingredient weighs|scale|#d97706
cooking-times|Cooking times|Air fryer, oven and pressure cooker times and temperatures for everyday food|flame|#dc2626
kitchen-swaps|Kitchen substitutes|What to use when you have run out of an ingredient|switch|#b45309
country-guides|Country guides|Plugs, sockets, voltage, dialling codes, money and driving side by country|globe|#15803d
file-types|File types|What each file extension is, what opens it, and whether it is safe|book|#4f46e5
characters|Characters and symbols|Every symbol with its HTML code, how to type it and what it means|hash|#7c3aed
command-reference|Command reference|Git, Linux, SQL, Docker and npm commands with worked examples|code|#334155
paper-sizes|Paper sizes|A, B and C paper, envelopes, photos and cards, in millimetres and inches|crop|#0891b2
screen-sizes|Screens and resolutions|Pixels, aspect ratio and pixel density for every common screen|monitor|#2563eb
`).map(([id, label, about, icon, tone]) => ({ id, label, about, icon, tone }));
