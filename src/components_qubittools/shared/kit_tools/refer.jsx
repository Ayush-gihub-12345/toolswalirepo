"use client";

import { useState } from "react";
import { CHARACTERS, COMMANDS, FILE_TYPES, PAPER, RESOLUTIONS } from "@/lib/qubit-kits/lookup.js";
import { COUNTRIES, PLUG_SHAPE, plugsOf, sosOf } from "@/lib/qubit/countries.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { CopyButton, Field, Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export function FileType({ p }) {
  const f = FILE_TYPES.find((x) => x.ext === p.ext) || FILE_TYPES[0];
  const same = FILE_TYPES.filter((x) => x.kind === f.kind && x.ext !== f.ext).slice(0, 12);
  return (
    <div className="grid gap-5">
      <Panel title={`.${f.ext}`} out>
        <Facts rows={[["What it is", f.what], ["Kind", f.kind], ["Opens with", f.opens], ["Safe to open?", f.safety || "Safe, as long as it came from somewhere you trust"]]} />
      </Panel>
      <Panel title="If it will not open">
        <Facts rows={[
          ["Check the real type", "rename a copy and open it in a text editor: the first few characters often say what it really is"],
          ["Wrong program", "right-click, Open with, and pick the program listed above"],
          ["Only part downloaded", "a file ending in .part or .crdownload is unfinished"],
          ["Needs converting", `search this site for ".${f.ext} to" and the format you want`],
        ]} />
      </Panel>
      {same.length > 0 && <Panel title={`Other ${f.kind.toLowerCase()} files`}><Facts rows={same.map((x) => [`.${x.ext}`, x.what])} /></Panel>}
    </div>
  );
}

export function Character({ p }) {
  const ch = CHARACTERS.find((x) => x.code === p.code) || CHARACTERS[0];
  const hex = ch.code.toString(16).toUpperCase().padStart(4, "0");
  return (
    <div className="grid gap-5">
      <Panel title={ch.name} out>
        <p className="text-center text-7xl leading-none" aria-label={ch.name}>{ch.char}</p>
        <div className="mt-4"><Facts rows={[["Character", ch.char], ["Name", ch.name], ["What it is for", ch.use || "A written symbol"], ["Unicode", `U+${hex}`], ["HTML entity", ch.entity], ["HTML number", `&#${ch.code};`], ["CSS", `\\${hex}`], ["JavaScript", `\\u${hex}`]]} /></div>
      </Panel>
      <Panel title="How to type it">
        <Facts rows={[
          ["Copy it", "press the button below: that is the surest way"],
          ["Windows", `hold Alt and type ${ch.code} on the number pad, or press Windows and full stop for the picker`],
          ["Mac", "press Control, Command and Space for the character viewer, then search the name"],
          ["Linux", `press Control, Shift and U, then type ${hex.toLowerCase()} and Enter`],
          ["Phone", "press and hold a nearby key, or paste it from here"],
        ]} />
        <div className="mt-3 flex flex-wrap gap-2"><CopyButton text={ch.char} label={`Copy ${ch.char}`} /><CopyButton text={ch.entity} label="Copy the HTML" /></div>
      </Panel>
      <Panel title="Nearby symbols"><ul className="flex flex-wrap gap-2">{CHARACTERS.filter((x) => x.code !== ch.code).slice(0, 36).map((x) => <li key={x.code} className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--line)] text-xl" title={x.name}>{x.char}</li>)}</ul></Panel>
    </div>
  );
}

export function Command({ p }) {
  const c = COMMANDS.find((x) => x.tool === p.tool && x.command === p.command) || COMMANDS[0];
  const same = COMMANDS.filter((x) => x.tool === c.tool && x.command !== c.command).slice(0, 15);
  return (
    <div className="grid gap-5">
      <Panel title={c.command} out>
        <p>{c.what}.</p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-[var(--surface-2)] p-3 font-mono text-sm">{c.example}</pre>
        <div className="mt-2"><CopyButton text={c.example} label="Copy the example" /></div>
      </Panel>
      <Panel title="Before you run it">
        <Facts rows={[
          ["Check what it does", /rm |reset|DELETE|DROP|prune|clean/i.test(c.command + c.example) ? "this one can destroy work: read it twice and take a backup" : "safe to try"],
          ["See the manual", c.tool === "linux" ? `man ${c.command.split(" ")[0]}` : c.tool === "git" ? `git help ${c.command.replace("git ", "")}` : `${c.tool} ${c.command.split(" ").slice(1).join(" ")} --help`],
          ["Where to run it", c.tool === "linux" ? "a terminal on Linux or Mac, or WSL on Windows" : "any terminal with the tool installed"],
        ]} />
      </Panel>
      {same.length > 0 && <Panel title={`Other ${c.tool} commands`}><Facts rows={same.map((x) => [x.command, x.what])} /></Panel>}
    </div>
  );
}

export function PaperSize({ p }) {
  const paper = PAPER.find((x) => x.name === p.name) || PAPER[0];
  const [dpi, setDpi] = useState(String(p.dpi || 300));
  const d = Number(dpi) || 300;
  const px = (mm) => Math.round((mm / 25.4) * d);
  const bytes = px(paper.w) * px(paper.h) * 3;
  return (
    <div className="grid gap-5">
      <Panel title={`${paper.name}: ${paper.w} × ${paper.h} mm`} out>
        <Facts rows={[
          ["Millimetres", `${paper.w} × ${paper.h} mm`],
          ["Centimetres", `${trim(paper.w / 10, 2)} × ${trim(paper.h / 10, 2)} cm`],
          ["Inches", `${trim(paper.w / 25.4, 2)} × ${trim(paper.h / 25.4, 2)} in`],
          ["Points (for print)", `${Math.round((paper.w / 25.4) * 72)} × ${Math.round((paper.h / 25.4) * 72)} pt`],
          [`Pixels at ${d} dpi`, `${px(paper.w)} × ${px(paper.h)}`],
          ["Aspect ratio", trim(paper.h / paper.w, 4)],
          ["Area", `${trim((paper.w * paper.h) / 1e6, 4)} m²`],
          ["Used for", paper.use],
        ]} />
      </Panel>
      <div className="max-w-xs"><Num label="Resolution (dpi)" value={dpi} onChange={setDpi} /></div>
      <Facts rows={[["File size, uncompressed", `${trim(bytes / 1048576, 1)} MB at ${d} dpi`], ["Printing at home", "300 dpi for photographs, 150 dpi for text and charts"], ["On screen only", "72 or 96 dpi is enough"]]} />
      <Panel title={`Other ${paper.series} sizes`}><Facts rows={PAPER.filter((x) => x.series === paper.series).map((x) => [x.name, `${x.w} × ${x.h} mm`])} /></Panel>
      <p className="text-muted text-xs">Each A size is the one above cut in half, which is why they all share the same shape. Print at 100%, not &ldquo;fit to page&rdquo;, if the size on paper matters.</p>
    </div>
  );
}

export function Resolution({ p }) {
  const r = RESOLUTIONS.find((x) => x.name === p.name) || RESOLUTIONS[0];
  const g = gcd(r.w, r.h);
  const [inches, setInches] = useState("24");
  const diagonal = Math.hypot(r.w, r.h);
  const ppi = diagonal / (Number(inches) || 24);
  return (
    <div className="grid gap-5">
      <Panel title={`${r.name}: ${r.w} × ${r.h}`} out>
        <Facts rows={[
          ["Pixels across", r.w.toLocaleString("en-US")],
          ["Pixels down", r.h.toLocaleString("en-US")],
          ["Total pixels", `${(r.w * r.h).toLocaleString("en-US")} (${trim((r.w * r.h) / 1e6, 2)} megapixels)`],
          ["Aspect ratio", `${r.w / g}:${r.h / g}`],
          ["Also written", trim(r.w / r.h, 3)],
          ...(r.note ? [["Where you see it", r.note]] : []),
        ]} />
      </Panel>
      <Panel title="On a screen of your size">
        <div className="max-w-xs"><Num label="Screen diagonal (inches)" value={inches} onChange={setInches} /></div>
        <div className="mt-3"><Facts rows={[["Pixel density", `${trim(ppi, 1)} pixels per inch`], ["How it looks", ppi > 200 ? "very sharp: pixels are invisible" : ppi > 140 ? "sharp at a normal distance" : ppi > 90 ? "fine for a desk" : "pixels show unless you sit back"], ["Sit at least", `${trim(3438 / ppi / 60, 2)} m away for pixels to disappear`], ["Width and height", `${trim((Number(inches) || 24) * (r.w / diagonal), 1)} × ${trim((Number(inches) || 24) * (r.h / diagonal), 1)} inches`]]} /></div>
      </Panel>
      <Panel title="Other resolutions"><Facts rows={RESOLUTIONS.filter((x) => x.name !== r.name).slice(0, 16).map((x) => [x.name, `${x.w} × ${x.h}`])} /></Panel>
    </div>
  );
}

export function Ppi({ p }) {
  const [res, setRes] = useState("1920x1080");
  const [w, h] = res.split("x").map(Number);
  const diagonal = Math.hypot(w, h);
  const ppi = diagonal / p.inches;
  const g = gcd(w, h);
  const widthIn = p.inches * (w / diagonal), heightIn = p.inches * (h / diagonal);
  if (p.dims) {
    return (
      <div className="grid gap-5">
        <Field label="Aspect ratio"><select className="input max-w-xs" value={res} onChange={(e) => setRes(e.target.value)}>{["1920x1080", "2560x1440", "3840x2160", "1920x1200", "2560x1080", "3440x1440", "2048x1536", "1280x800"].map((x) => <option key={x}>{x} ({gcd(...x.split("x").map(Number)) ? `${Number(x.split("x")[0]) / gcd(...x.split("x").map(Number))}:${Number(x.split("x")[1]) / gcd(...x.split("x").map(Number))}` : ""})</option>)}</select></Field>
        <Panel title={`A ${p.inches} inch screen at ${w / g}:${h / g}`} out>
          <Facts rows={[["Width", `${trim(widthIn, 2)} inches, ${trim(widthIn * 2.54, 1)} cm`], ["Height", `${trim(heightIn, 2)} inches, ${trim(heightIn * 2.54, 1)} cm`], ["Diagonal", `${p.inches} inches, ${trim(p.inches * 2.54, 1)} cm`], ["Screen area", `${trim(widthIn * heightIn, 1)} square inches, ${trim(widthIn * heightIn * 6.4516, 0)} cm²`]]} />
        </Panel>
        <p className="text-muted text-xs">A screen is measured corner to corner, so two screens of the same inches can be quite different shapes. A 16:9 screen is wider and shorter than a 4:3 one of the same diagonal.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      <Field label="Resolution"><select className="input max-w-xs" value={res} onChange={(e) => setRes(e.target.value)}>{["1280x720", "1366x768", "1920x1080", "2560x1440", "3840x2160", "2880x1800", "3200x1800", "5120x2880"].map((x) => <option key={x}>{x}</option>)}</select></Field>
      <Panel title={`${p.inches} inches at ${res}`} out>
        <Facts rows={[["Pixel density", `${trim(ppi, 1)} ppi`], ["Dot pitch", `${trim(25.4 / ppi, 4)} mm`], ["How it looks", ppi > 200 ? "very sharp, like print" : ppi > 140 ? "sharp" : ppi > 90 ? "normal for a desk screen" : "pixels are visible close up"], ["Pixels disappear at", `${trim(3438 / ppi / 39.37, 2)} m`], ["Width × height", `${trim(widthIn * 2.54, 1)} × ${trim(heightIn * 2.54, 1)} cm`]]} />
      </Panel>
      <Panel title="This size at every resolution"><Facts rows={["1280x720", "1920x1080", "2560x1440", "3840x2160"].map((x) => { const [a, b] = x.split("x").map(Number); return [x, `${trim(Math.hypot(a, b) / p.inches, 1)} ppi`]; })} /></Panel>
    </div>
  );
}

/* ---------- countries ---------- */
const countryOf = (code) => COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
const sosText = (code) => { const s = sosOf(code); return s ? Object.entries(s).map(([k, v]) => `${k}: ${v}`).join(" · ") : "112 in many countries"; };
export function CountryPlug({ p }) {
  const c = countryOf(p.code);
  const plugs = plugsOf(c.code);
  const volts = Number(plugs?.volts) || 0;
  return (
    <div className="grid gap-5">
      <Panel title={`Plugs and power in ${c.name}`} out>
        <Facts rows={[
          ["Plug types", plugs?.types?.length ? plugs.types.join(", ") : "not recorded"],
          ["Voltage", plugs?.volts ? `${plugs.volts} V` : "not recorded"],
          ["Frequency", plugs?.hertz ? `${plugs.hertz} Hz` : "not recorded"],
          ...(plugs?.types || []).map((t) => [`Type ${t}`, PLUG_SHAPE[t] || "see a plug chart"]),
        ]} />
      </Panel>
      <Panel title="Travelling there">
        <Facts rows={[
          ["Adaptor", "an adaptor changes the shape of the pins only, never the voltage"],
          ["Converter", volts >= 200 ? "needed for anything made for 110 V alone, such as some US hair dryers" : "needed for anything made for 220 to 240 V alone"],
          ["Most chargers", "phone and laptop chargers take 100 to 240 V, so an adaptor is enough: the small print on the brick says which"],
          ["What burns out", "hair dryers, straighteners, kettles and shavers made for the other voltage"],
          ["Emergency numbers", sosText(c.code)],
        ]} />
      </Panel>
      <p className="text-muted text-xs">Hotels in big cities often have sockets of more than one shape, but do not count on it. Where two voltages are listed, older buildings may still carry the lower one.</p>
    </div>
  );
}

export function CountryPhone({ p }) {
  const c = countryOf(p.code);
  const code = (c.phone || [])[0] || "";
  const digits = code.replace("+", "");
  return (
    <div className="grid gap-5">
      <Panel title={`Calling ${c.name}`} out>
        <Facts rows={[
          ["Country code", code],
          ["From abroad", `+${digits} then the number without its leading zero`],
          ["Written in full", `${code} XX XXXX XXXX`],
          ["From the United States", `011 ${digits} then the number`],
          ["From the UK, India or the EU", `00 ${digits} then the number`],
          ["In the number's own country", "drop the country code and dial the local number"],
        ]} />
      </Panel>
      <Facts rows={[["Capital", c.capital || "—"], ["Continent", c.continent || "—"], ["Internet ending", c.tld || "—"], ["Money", c.money || "—"], ["Emergency numbers", sosText(c.code)]]} />
      <p className="text-muted text-xs">A plus sign works from any mobile and saves remembering the exit code of the country you are standing in.</p>
    </div>
  );
}

export function CountryFacts({ p }) {
  const c = countryOf(p.code);
  return (
    <div className="grid gap-5">
      <Panel title={c.name} out>
        <Facts rows={[
          ["Name in its own language", c.own || c.name],
          ["Capital", c.capital || "—"],
          ["Continent", c.continent || "—"],
          ["Money", c.money || "—"],
          ["Languages", c.langs || "—"],
          ["Dialling code", (c.phone || []).join(", ") || "—"],
          ["Internet ending", c.tld || "—"],
          ["Drives on the", c.left ? "left" : "right"],
          ["Country code", c.code],
        ]} />
      </Panel>
      <Panel title="If you are going">
        <Facts rows={[
          ["Plugs and voltage", `see the plugs page for ${c.name}`],
          ["Calling home", `dial out of ${c.name}, then your own country code`],
          ["Emergency numbers", sosText(c.code)],
          ["Driving", c.left ? "keep left, and remember roundabouts turn the other way" : "keep right"],
        ]} />
      </Panel>
    </div>
  );
}
