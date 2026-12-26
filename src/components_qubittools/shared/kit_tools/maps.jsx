"use client";

import { useState } from "react";
import { EPSG, GIS_FORMATS, UTM_ZONES, bbox, fromDms, fromGeohash, fromMgrs, fromUtm, pointsOf, readGeo, resolution, toDms, toGeohash, toMgrs, toPlusCode, toUtm, writeGeo } from "@/lib/qubit-kits/gis.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { CopyButton, Dropzone, ErrorNote, Field, Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";
import { saveText } from "./output.js";

const six = (v) => trim(v, 6);

/** Every way of writing one position. */
function Everything({ lat, lon }) {
  const utm = toUtm(lat, lon);
  return (
    <Facts rows={[
      ["Decimal degrees", `${six(lat)}, ${six(lon)}`],
      ["Degrees, minutes, seconds", `${toDms(lat, "lat").text}, ${toDms(lon, "lon").text}`],
      ["UTM", utm.text],
      ["MGRS", toMgrs(lat, lon)],
      ["Geohash", toGeohash(lat, lon)],
      ["Plus Code", toPlusCode(lat, lon)],
      ["Zone and band", `${utm.zone}${utm.band}`],
    ]} />
  );
}

const PARSERS = {
  dd: { label: "Decimal degrees", fields: [["lat", "Latitude", "28.6139"], ["lon", "Longitude", "77.2090"]], read: (v) => ({ lat: Number(v.lat), lon: Number(v.lon) }) },
  dms: { label: "Degrees, minutes and seconds", fields: [["lat", "Latitude, as 28 36 50 N", "28 36 50 N"], ["lon", "Longitude, as 77 12 32 E", "77 12 32 E"]], read: (v) => { const one = (s) => { const parts = String(s).match(/-?\d+(?:\.\d+)?|[NSEW]/gi) || []; const side = parts.find((x) => /[NSEW]/i.test(x)) || "N"; const [d, m, sec] = parts.filter((x) => !/[NSEW]/i.test(x)).map(Number); return fromDms(d || 0, m || 0, sec || 0, side); }; return { lat: one(v.lat), lon: one(v.lon) }; } },
  utm: { label: "UTM", fields: [["zone", "Zone number", "43"], ["hemisphere", "N or S", "N"], ["easting", "Easting", "721132"], ["northing", "Northing", "3169177"]], read: (v) => fromUtm(Number(v.zone), v.hemisphere, Number(v.easting), Number(v.northing)) },
  mgrs: { label: "MGRS", fields: [["text", "Grid reference", "43RGN2113269177"]], read: (v) => fromMgrs(v.text) },
  geohash: { label: "Geohash", fields: [["text", "Geohash", "ttnfv2u8x"]], read: (v) => fromGeohash(v.text) },
  pluscode: { label: "Plus Code", fields: [["text", "Plus Code", "7JWVJCRJ+RX"]], read: () => null },
};

export function Coord({ p }) {
  const from = PARSERS[p.from], to = PARSERS[p.to];
  const [v, setV] = useState(() => Object.fromEntries(from.fields.map((f) => [f[0], f[2]])));
  let point = null, error = "";
  try { point = from.read(v); } catch { point = null; }
  if (point && (!Number.isFinite(point.lat) || !Number.isFinite(point.lon))) point = null;
  if (!point) error = p.from === "pluscode" ? "Plus Codes can be read on this page only when written in full; type the position another way to convert it." : `That is not a position this page can read as ${from.label.toLowerCase()}.`;
  return (
    <div className="grid gap-5">
      <Panel title={`Your position in ${from.label.toLowerCase()}`}>
        <div className="grid gap-3 sm:grid-cols-2">
          {from.fields.map(([k, l]) => <Field key={k} label={l}><input className="input" value={v[k]} onChange={(e) => setV((old) => ({ ...old, [k]: e.target.value }))} /></Field>)}
        </div>
      </Panel>
      {point ? (
        <>
          <Panel title={`In ${to.label.toLowerCase()}`} out>
            <p className="font-mono text-lg font-bold break-all">{p.to === "dd" ? `${six(point.lat)}, ${six(point.lon)}` : p.to === "dms" ? `${toDms(point.lat, "lat").text}, ${toDms(point.lon, "lon").text}` : p.to === "utm" ? toUtm(point.lat, point.lon).text : p.to === "mgrs" ? toMgrs(point.lat, point.lon) : p.to === "geohash" ? toGeohash(point.lat, point.lon) : toPlusCode(point.lat, point.lon)}</p>
            <div className="mt-3"><CopyButton text={p.to === "dd" ? `${six(point.lat)}, ${six(point.lon)}` : p.to === "dms" ? `${toDms(point.lat, "lat").text}, ${toDms(point.lon, "lon").text}` : p.to === "utm" ? toUtm(point.lat, point.lon).text : p.to === "mgrs" ? toMgrs(point.lat, point.lon) : p.to === "geohash" ? toGeohash(point.lat, point.lon) : toPlusCode(point.lat, point.lon)} /></div>
          </Panel>
          <Panel title="Every other way of writing it"><Everything lat={point.lat} lon={point.lon} /></Panel>
        </>
      ) : <ErrorNote>{error}</ErrorNote>}
      <p className="text-muted text-xs">Positions are on WGS 84, the datum GPS uses. UTM and MGRS are worked out to a few millimetres by the Krüger series.</p>
    </div>
  );
}

export function GeoFile({ p }) {
  const from = GIS_FORMATS.find((f) => f.id === p.from), to = GIS_FORMATS.find((f) => f.id === p.to);
  const [out, setOut] = useState("");
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const take = async ([file]) => {
    setError(""); setOut(""); setInfo(null);
    try {
      const text = await file.text();
      const { features } = readGeo(text, from.id);
      if (!features.length) throw new Error(`No shapes were found in that ${from.name} file.`);
      if (to.id === "topojson") throw new Error("Writing TopoJSON needs the shapes to be joined up, which this tool does not do. Save as GeoJSON instead.");
      const result = writeGeo(features, to.id);
      setOut(result);
      const points = pointsOf(features), box = bbox(features);
      setInfo({ name: file.name, features: features.length, points: points.length, box, kinds: [...new Set(features.map((f) => f.geometry.type))].join(", ") });
    } catch (e) { setError(e.message || `That file could not be read as ${from.name}.`); }
  };
  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept={`.${from.id === "wkt" ? "txt,.wkt" : from.id}`} onFiles={take} title={`Drop a ${from.name} file`} hint={`${from.about}. It is read here in your browser.`} icon="globe" />
      {info && (
        <Panel title="What is in it" out>
          <Facts rows={[["File", info.name], ["Shapes", String(info.features)], ["Kinds", info.kinds], ["Points", String(info.points)], ...(info.box ? [["West to east", `${six(info.box.west)} to ${six(info.box.east)}`], ["South to north", `${six(info.box.south)} to ${six(info.box.north)}`]] : [])]} />
        </Panel>
      )}
      {out && (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => saveText(out, `converted.${to.id === "wkt" ? "txt" : to.id}`, to.id === "geojson" ? "application/geo+json" : "text/plain")}>Download {to.name}</button>
            <CopyButton text={out} label={`Copy ${to.name}`} />
          </div>
          <Panel title={`As ${to.name}`}><pre className="max-h-80 overflow-auto rounded-xl bg-[var(--surface-2)] p-3 font-mono text-xs whitespace-pre-wrap break-all">{out.slice(0, 20000)}{out.length > 20000 ? "\n…" : ""}</pre></Panel>
        </>
      )}
      <ErrorNote>{error}</ErrorNote>
      <p className="text-muted text-xs">Positions are passed through unchanged, on WGS 84. Styling, times and anything the other format cannot hold are dropped.</p>
    </div>
  );
}

export function TileLevel({ p }) {
  const z = p.z, tiles = 4 ** z;
  const [lat, setLat] = useState("0");
  const res = resolution(z, Number(lat) || 0);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label="At latitude" value={lat} onChange={setLat} /></div>
      <Panel title={`Zoom level ${z}`} out>
        <Facts rows={[["Tiles across the world", `${(2 ** z).toLocaleString("en-US")} × ${(2 ** z).toLocaleString("en-US")}`], ["Tiles in all", tiles.toLocaleString("en-US")], ["Metres a pixel at the equator", `${trim(resolution(z, 0), 4)} m`], ["Metres a pixel here", `${trim(res, 4)} m`], ["One tile covers", `${trim((res * 256) / 1000, 3)} km`], ["Scale, roughly", `1:${Math.round(res * 3779.5).toLocaleString("en-US")}`], ["What you can see", z <= 2 ? "the whole world" : z <= 5 ? "a continent" : z <= 8 ? "a country" : z <= 11 ? "a city" : z <= 14 ? "streets" : z <= 17 ? "buildings" : "individual cars and trees"]]} />
      </Panel>
      <p className="text-muted text-xs">Web maps double the number of tiles at each level. A pixel at zoom {z} covers {trim(res, 3)} m where you are, and less as you go towards the poles.</p>
    </div>
  );
}

export function MapScale({ p }) {
  const s = p.scale;
  return (
    <div className="grid gap-5">
      <Panel title={`1:${s.toLocaleString("en-US")}`} out>
        <Facts rows={[["One centimetre is", s < 100000 ? `${trim(s / 100, 0)} m` : `${trim(s / 100000, 2)} km`], ["One inch is", `${trim(s / 63360, 3)} miles`], ["One kilometre on the ground is", `${trim(100000 / s, 2)} cm on the map`], ["A4 sheet covers", `${trim((21 * s) / 100000, 2)} × ${trim((29.7 * s) / 100000, 2)} km`], ["Used for", s <= 2500 ? "site plans and property deeds" : s <= 10000 ? "town plans" : s <= 25000 ? "walking and military maps" : s <= 50000 ? "walking and cycling maps" : s <= 250000 ? "road maps" : s <= 1000000 ? "regional maps" : "country and world maps"]]} />
      </Panel>
      <p className="text-muted text-xs">A bigger second number means a smaller scale and less detail. The scale printed on a map is only right if the map is printed at its true size.</p>
    </div>
  );
}

export function UtmZone({ p }) {
  const z = UTM_ZONES.find((x) => x.zone === p.zone && x.hemisphere === p.hemisphere);
  const bands = p.hemisphere === "N" ? "N to X" : "C to M";
  return (
    <div className="grid gap-5">
      <Panel title={`UTM zone ${z.zone}${z.hemisphere}`} out>
        <Facts rows={[["Longitude covered", `${z.west}° to ${z.east}°`], ["Central meridian", `${z.central}°`], ["Latitude bands", bands], ["EPSG code", `EPSG:${z.epsg}`], ["False easting", "500,000 m"], ["False northing", z.hemisphere === "S" ? "10,000,000 m" : "0 m"], ["Scale at the central meridian", "0.9996"]]} />
      </Panel>
      <Panel title="Where it falls">
        <Facts rows={[["Middle of the zone", `${six(z.central)}°`], ["At the equator the zone is", "668 km wide"], ["Proj string", `+proj=utm +zone=${z.zone}${z.hemisphere === "S" ? " +south" : ""} +datum=WGS84 +units=m +no_defs`]]} />
        <div className="mt-2"><CopyButton text={`+proj=utm +zone=${z.zone}${z.hemisphere === "S" ? " +south" : ""} +datum=WGS84 +units=m +no_defs`} label="Copy proj string" /></div>
      </Panel>
      <p className="text-muted text-xs">UTM cuts the world into 60 zones six degrees wide, each with its own flat grid in metres. Work inside one zone: coordinates do not line up across a zone boundary.</p>
    </div>
  );
}

export function EpsgCode({ p }) {
  const e = EPSG.find((x) => x.code === p.code);
  const utm = UTM_ZONES.find((z) => z.epsg === e.code);
  return (
    <div className="grid gap-5">
      <Panel title={`EPSG:${e.code}`} out>
        <Facts rows={[["Name", e.name], ["Used for", e.use], ["Units", /4326|4269|4258|4490|4612|6668|4120/.test(String(e.code)) ? "degrees of latitude and longitude" : "metres"], ["Kind", /4326|4269|4258|4490|4612|6668|4120/.test(String(e.code)) ? "geographic (a datum, not a projection)" : "projected"], ...(utm ? [["UTM zone", `${utm.zone}${utm.hemisphere}`], ["Central meridian", `${utm.central}°`]] : [])]} />
      </Panel>
      <Panel title="How to write it">
        <Facts rows={[["In GDAL and QGIS", `EPSG:${e.code}`], ["In PostGIS", `ST_SetSRID(geom, ${e.code})`], ["In a GeoJSON file", e.code === 4326 ? "nothing: GeoJSON is always 4326" : "GeoJSON must be 4326, so reproject first"]]} />
        <div className="mt-2"><CopyButton text={`EPSG:${e.code}`} label="Copy code" /></div>
      </Panel>
      <p className="text-muted text-xs">EPSG codes name a coordinate system exactly, which is why every mapping program asks for one. Mixing two of them is the usual reason data lands in the sea off Africa.</p>
    </div>
  );
}
