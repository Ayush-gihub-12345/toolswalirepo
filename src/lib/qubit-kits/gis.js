// Maps and coordinates: UTM, MGRS, geohash, Plus Codes, distances, areas, map tiles and the usual file formats.
// Everything here works on WGS 84 and is pure, so it can be tested.
import { range, rows, trim } from "./make.js";

const { PI, sin, cos, tan, atan, atan2, asin, sqrt, abs, floor, log, exp, sinh, cosh, atanh } = Math;
const rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
export const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), R = 6371008.8;

/* ---------- writing a position down ---------- */
/** 12.3456 -> 12° 20' 44.16" */
export function toDms(value, axis) {
  const side = axis === "lat" ? (value < 0 ? "S" : "N") : value < 0 ? "W" : "E";
  const v = abs(value), d = floor(v), m = floor((v - d) * 60), s = (v - d - m / 60) * 3600;
  return { d, m, s, text: `${d}° ${m}' ${trim(s, 2)}" ${side}`, side };
}
export const fromDms = (d, m = 0, s = 0, side = "N") => (abs(d) + m / 60 + s / 3600) * (/[SW-]/i.test(String(side)) || d < 0 ? -1 : 1);

/* ---------- UTM ---------- */
export const utmZone = (lon, lat) => {
  let z = floor((lon + 180) / 6) + 1;
  if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) z = 32; // Norway
  if (lat >= 72 && lat < 84 && lon >= 0 && lon < 42) z = [31, 33, 35, 37][floor((lon + (lon < 9 ? 0 : lon < 21 ? 0 : 0)) / 9)] || (lon < 9 ? 31 : lon < 21 ? 33 : lon < 33 ? 35 : 37); // Svalbard
  return z;
};
const BAND = "CDEFGHJKLMNPQRSTUVWX";
export const utmBand = (lat) => BAND[floor((Math.min(84, Math.max(-80, lat)) + 80) / 8)] || "X";

/** Latitude and longitude to UTM, by the Krüger series (accurate to a few millimetres). */
export function toUtm(lat, lon, zone = utmZone(lon, lat)) {
  const k0 = 0.9996, lon0 = rad((zone - 1) * 6 - 180 + 3);
  const n = F / (2 - F), n2 = n * n, n3 = n2 * n, n4 = n3 * n;
  const Aa = (A / (1 + n)) * (1 + n2 / 4 + n4 / 64);
  const a = [n / 2 - (2 / 3) * n2 + (5 / 16) * n3, (13 / 48) * n2 - (3 / 5) * n3, (61 / 240) * n3];
  const phi = rad(lat), lam = rad(lon) - lon0;
  const t = sinh(atanh(sin(phi)) - ((2 * sqrt(n)) / (1 + n)) * atanh(((2 * sqrt(n)) / (1 + n)) * sin(phi)));
  const xi = atan2(t, cos(lam)), eta = atanh(sin(lam) / sqrt(1 + t * t));
  let x = eta, y = xi;
  a.forEach((c, j) => { const k = 2 * (j + 1); x += c * cos(k * xi) * sinh(k * eta); y += c * sin(k * xi) * cosh(k * eta); });
  const easting = k0 * Aa * x + 500000;
  let northing = k0 * Aa * y;
  if (lat < 0) northing += 10000000;
  return { zone, band: utmBand(lat), hemisphere: lat < 0 ? "S" : "N", easting, northing, text: `${zone}${utmBand(lat)} ${Math.round(easting)}E ${Math.round(northing)}N` };
}
/** UTM back to latitude and longitude. */
export function fromUtm(zone, hemisphere, easting, northing) {
  const k0 = 0.9996, lon0 = rad((zone - 1) * 6 - 180 + 3);
  const n = F / (2 - F), n2 = n * n, n3 = n2 * n, n4 = n3 * n;
  const Aa = (A / (1 + n)) * (1 + n2 / 4 + n4 / 64);
  const b = [n / 2 - (2 / 3) * n2 + (37 / 96) * n3, (1 / 48) * n2 + (1 / 15) * n3, (17 / 480) * n3];
  const y = (/^s/i.test(hemisphere) ? northing - 10000000 : northing) / (k0 * Aa), x = (easting - 500000) / (k0 * Aa);
  let xi = y, eta = x;
  b.forEach((c, j) => { const k = 2 * (j + 1); xi -= c * sin(k * y) * cosh(k * x); eta -= c * cos(k * y) * sinh(k * x); });
  const t = sinh(eta), c = cos(xi);
  const taup = sin(xi) / sqrt(t * t + c * c);
  // Newton's method for the latitude, as Karney sets it out: f(tau) = tau*sqrt(1+s²) - s*sqrt(1+tau²) - taup
  let tau = taup;
  for (let i = 0; i < 12; i++) {
    const s = sinh(sqrt(E2) * atanh((sqrt(E2) * tau) / sqrt(1 + tau * tau)));
    const f = tau * sqrt(1 + s * s) - s * sqrt(1 + tau * tau) - taup;
    const slope = ((sqrt((1 + s * s) * (1 + tau * tau)) - s * tau) * (1 - E2) * sqrt(1 + tau * tau)) / (1 + (1 - E2) * tau * tau);
    const step = -f / slope;
    tau += step;
    if (abs(step) < 1e-14) break;
  }
  return { lat: deg(atan(tau)), lon: deg(lon0 + atan2(t, c)) };
}

/* ---------- MGRS ---------- */
const COL = ["ABCDEFGH", "JKLMNPQR", "STUVWXYZ"], ROW = ["ABCDEFGHJKLMNPQRSTUV", "FGHJKLMNPQRSTUVABCDE"];
/** A position as a military grid reference, to any number of digits. */
export function toMgrs(lat, lon, digits = 5) {
  const u = toUtm(lat, lon), set = (u.zone - 1) % 3, colLetters = COL[set];
  const col = colLetters[floor(u.easting / 100000) - 1];
  const row = ROW[(u.zone - 1) % 2][floor(u.northing / 100000) % 20];
  const cut = (v) => String(floor(v % 100000)).padStart(5, "0").slice(0, digits);
  return `${u.zone}${u.band}${col}${row}${cut(u.easting)}${cut(u.northing)}`;
}
export function fromMgrs(text) {
  const m = /^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z])([A-HJ-NP-V])((?:\d\d)+)$/i.exec(String(text).replace(/\s+/g, "").toUpperCase());
  if (!m) return null;
  const zone = Number(m[1]), band = m[2], digits = m[5].length / 2;
  const colIndex = COL[(zone - 1) % 3].indexOf(m[3]), rowIndex = ROW[(zone - 1) % 2].indexOf(m[4]);
  if (colIndex < 0 || rowIndex < 0) return null;
  const scale = 10 ** (5 - digits);
  const easting = (colIndex + 1) * 100000 + Number(m[5].slice(0, digits)) * scale;
  // Which 2,000 km band of northing the row letter belongs to is settled by the latitude band.
  const south = BAND.indexOf(band) * 8 - 80, base = toUtm(south, (zone - 1) * 6 - 180 + 3).northing;
  let northing = rowIndex * 100000;
  while (northing < base - 100000) northing += 2000000;
  northing += Number(m[5].slice(digits)) * scale;
  return { ...fromUtm(zone, band >= "N" ? "N" : "S", easting, northing), zone, band, easting, northing };
}

/* ---------- geohash and Plus Codes ---------- */
const GEO32 = "0123456789bcdefghjkmnpqrstuvwxyz";
export function toGeohash(lat, lon, length = 9) {
  let hash = "", bits = 0, bit = 0, even = true, latRange = [-90, 90], lonRange = [-180, 180];
  while (hash.length < length) {
    const range_ = even ? lonRange : latRange, value = even ? lon : lat, mid = (range_[0] + range_[1]) / 2;
    if (value > mid) { bits = (bits << 1) + 1; range_[0] = mid; } else { bits <<= 1; range_[1] = mid; }
    even = !even;
    if (++bit === 5) { hash += GEO32[bits]; bits = 0; bit = 0; }
  }
  return hash;
}
export function fromGeohash(hash) {
  let even = true, latRange = [-90, 90], lonRange = [-180, 180];
  for (const c of String(hash).toLowerCase()) {
    const at = GEO32.indexOf(c);
    if (at < 0) return null;
    for (let b = 4; b >= 0; b--) {
      const range_ = even ? lonRange : latRange, mid = (range_[0] + range_[1]) / 2;
      if ((at >> b) & 1) range_[0] = mid; else range_[1] = mid;
      even = !even;
    }
  }
  return { lat: (latRange[0] + latRange[1]) / 2, lon: (lonRange[0] + lonRange[1]) / 2, latRange, lonRange, height: latRange[1] - latRange[0], width: lonRange[1] - lonRange[0] };
}

const OLC = "23456789CFGHJMPQRV+W";
/** A Plus Code (Open Location Code), as Google Maps shows. */
export function toPlusCode(lat, lon, length = 10) {
  const CODE = "23456789CFGHJMPQRV";
  let latV = Math.min(lat, 89.999999) + 90, lonV = ((lon + 180) % 360 + 360) % 360;
  let code = "";
  for (let i = 0; i < 5; i++) {
    const size = 20 / 20 ** i;
    const latAt = floor(latV / size), lonAt = floor(lonV / size);
    code += CODE[latAt] + CODE[lonAt];
    latV -= latAt * size; lonV -= lonAt * size;
  }
  return `${code.slice(0, 8)}+${code.slice(8, Math.max(9, length - 1))}`;
}
void OLC;

/* ---------- distance, bearing and area ---------- */
export function haversine(lat1, lon1, lat2, lon2) {
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = sin(dLat / 2) ** 2 + cos(rad(lat1)) * cos(rad(lat2)) * sin(dLon / 2) ** 2;
  return 2 * R * asin(Math.min(1, sqrt(a)));
}
/** Vincenty's distance on the ellipsoid, to the millimetre. Returns null if it does not settle. */
export function vincenty(lat1, lon1, lat2, lon2) {
  const b = A * (1 - F), L = rad(lon2 - lon1);
  const U1 = atan((1 - F) * tan(rad(lat1))), U2 = atan((1 - F) * tan(rad(lat2)));
  const sU1 = sin(U1), cU1 = cos(U1), sU2 = sin(U2), cU2 = cos(U2);
  let lam = L, last, sS, cS, sigma, sA2, c2sm, i = 0;
  do {
    const sL = sin(lam), cL = cos(lam);
    sS = sqrt((cU2 * sL) ** 2 + (cU1 * sU2 - sU1 * cU2 * cL) ** 2);
    if (sS === 0) return { metres: 0, bearing: 0, reverse: 0 };
    cS = sU1 * sU2 + cU1 * cU2 * cL;
    sigma = atan2(sS, cS);
    const sAlpha = (cU1 * cU2 * sL) / sS;
    sA2 = 1 - sAlpha * sAlpha;
    c2sm = sA2 === 0 ? 0 : cS - (2 * sU1 * sU2) / sA2;
    const C = (F / 16) * sA2 * (4 + F * (4 - 3 * sA2));
    last = lam;
    lam = L + (1 - C) * F * sAlpha * (sigma + C * sS * (c2sm + C * cS * (-1 + 2 * c2sm * c2sm)));
  } while (abs(lam - last) > 1e-12 && ++i < 200);
  if (i >= 200) return null;
  const uSq = (sA2 * (A * A - b * b)) / (b * b);
  const Aa = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
  const dS = B * sS * (c2sm + (B / 4) * (cS * (-1 + 2 * c2sm * c2sm) - (B / 6) * c2sm * (-3 + 4 * sS * sS) * (-3 + 4 * c2sm * c2sm)));
  const sL = sin(lam), cL = cos(lam);
  return {
    metres: b * Aa * (sigma - dS),
    bearing: (deg(atan2(cU2 * sL, cU1 * sU2 - sU1 * cU2 * cL)) + 360) % 360,
    reverse: (deg(atan2(cU1 * sL, -sU1 * cU2 + cU1 * sU2 * cL)) + 180) % 360,
  };
}
export function bearing(lat1, lon1, lat2, lon2) {
  const dLon = rad(lon2 - lon1);
  return (deg(atan2(sin(dLon) * cos(rad(lat2)), cos(rad(lat1)) * sin(rad(lat2)) - sin(rad(lat1)) * cos(rad(lat2)) * cos(dLon))) + 360) % 360;
}
/** Where you end up going a distance on a bearing. */
export function destination(lat, lon, metres, heading) {
  const d = metres / R, b = rad(heading), p1 = rad(lat);
  const p2 = asin(sin(p1) * cos(d) + cos(p1) * sin(d) * cos(b));
  return { lat: deg(p2), lon: deg(rad(lon) + atan2(sin(b) * sin(d) * cos(p1), cos(d) - sin(p1) * sin(p2))) };
}
export const midpoint = (lat1, lon1, lat2, lon2) => {
  const dLon = rad(lon2 - lon1), bx = cos(rad(lat2)) * cos(dLon), by = cos(rad(lat2)) * sin(dLon);
  const lat = atan2(sin(rad(lat1)) + sin(rad(lat2)), sqrt((cos(rad(lat1)) + bx) ** 2 + by ** 2));
  return { lat: deg(lat), lon: deg(rad(lon1) + atan2(by, cos(rad(lat1)) + bx)) };
};
/** The area inside a ring of points, in square metres. */
export function ringArea(points) {
  if (points.length < 3) return 0;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const [lon1, lat1] = points[i], [lon2, lat2] = points[(i + 1) % points.length];
    total += rad(lon2 - lon1) * (2 + sin(rad(lat1)) + sin(rad(lat2)));
  }
  return abs((total * R * R) / 2);
}
export const ringLength = (points, close = false) => points.reduce((sum, p, i) => (i ? sum + haversine(points[i - 1][1], points[i - 1][0], p[1], p[0]) : 0), 0) + (close && points.length > 2 ? haversine(points.at(-1)[1], points.at(-1)[0], points[0][1], points[0][0]) : 0);

/* ---------- map tiles ---------- */
export const tileOf = (lat, lon, z) => ({ x: floor(((lon + 180) / 360) * 2 ** z), y: floor(((1 - log(tan(rad(lat)) + 1 / cos(rad(lat))) / PI) / 2) * 2 ** z), z });
export const tileBounds = (x, y, z) => {
  const lon = (i) => (i / 2 ** z) * 360 - 180, lat = (j) => deg(atan(sinh(PI * (1 - (2 * j) / 2 ** z))));
  return { west: lon(x), east: lon(x + 1), north: lat(y), south: lat(y + 1) };
};
/** How many metres one screen pixel covers at a zoom level. */
export const resolution = (z, lat = 0) => (156543.03392804097 * cos(rad(lat))) / 2 ** z;
export const SCALES = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000, 2000000, 5000000, 10000000];

/** Ground sample distance for a drone or aerial photograph, in centimetres per pixel. */
export const gsd = ({ sensorWidth, focal, height, pixels }) => (sensorWidth * height * 100) / (focal * pixels);

/* ---------- files ---------- */
export const GIS_FORMATS = rows(`
geojson|GeoJSON|The usual format for web maps, written as JSON
kml|KML|Google Earth and Google Maps
gpx|GPX|GPS devices, walks, rides and waypoints
wkt|WKT|Well-known text, used inside databases
csv|CSV|A plain table of latitude and longitude
topojson|TopoJSON|GeoJSON that shares borders between shapes, so it is smaller
`).map(([id, name, about]) => ({ id, name, about }));

const num = (v) => Number(String(v).trim());
/** Any of the formats above to a list of GeoJSON features. Returns { features, note }. */
export function readGeo(text, format) {
  const t = String(text).trim();
  if (format === "geojson" || format === "topojson") {
    const data = JSON.parse(t);
    if (data.type === "Topology") {
      const out = [];
      for (const name of Object.keys(data.objects || {})) {
        const o = data.objects[name];
        for (const g of o.type === "GeometryCollection" ? o.geometries : [o]) out.push({ type: "Feature", properties: g.properties || {}, geometry: topoGeometry(g, data) });
      }
      return { features: out };
    }
    const list = data.type === "FeatureCollection" ? data.features : data.type === "Feature" ? [data] : [{ type: "Feature", properties: {}, geometry: data }];
    return { features: list.filter((f) => f && f.geometry) };
  }
  if (format === "wkt") return { features: t.split(/\n+/).map((line) => ({ type: "Feature", properties: {}, geometry: wktGeometry(line) })).filter((f) => f.geometry) };
  if (format === "csv") {
    const lines = t.split(/\r?\n/).filter(Boolean), head = lines[0].split(/[,;\t]/).map((h) => h.trim().toLowerCase());
    const latAt = head.findIndex((h) => /^(lat|latitude|y)$/.test(h)), lonAt = head.findIndex((h) => /^(lon|lng|long|longitude|x)$/.test(h));
    if (latAt < 0 || lonAt < 0) throw new Error("The first row must name a latitude and a longitude column.");
    return { features: lines.slice(1).map((line) => { const cells = line.split(/[,;\t]/); return { type: "Feature", properties: Object.fromEntries(head.map((h, i) => [h, cells[i]]).filter(([h]) => h && h !== head[latAt] && h !== head[lonAt])), geometry: { type: "Point", coordinates: [num(cells[lonAt]), num(cells[latAt])] } }; }).filter((f) => Number.isFinite(f.geometry.coordinates[0]) && Number.isFinite(f.geometry.coordinates[1])) };
  }
  const doc = new DOMParser().parseFromString(t, "text/xml");
  if (doc.querySelector("parsererror")) throw new Error("That file is not valid XML.");
  const features = [];
  if (format === "kml") {
    for (const place of doc.getElementsByTagName("Placemark")) {
      const name = place.getElementsByTagName("name")[0]?.textContent?.trim();
      for (const [tag, type] of [["Point", "Point"], ["LineString", "LineString"], ["Polygon", "Polygon"]]) {
        for (const node of place.getElementsByTagName(tag)) {
          const parts = [...node.getElementsByTagName("coordinates")].map((c) => c.textContent.trim().split(/\s+/).map((p) => p.split(",").slice(0, 2).map(num)).filter((p) => p.length === 2 && p.every(Number.isFinite)));
          if (!parts.length || !parts[0].length) continue;
          features.push({ type: "Feature", properties: name ? { name } : {}, geometry: { type, coordinates: type === "Point" ? parts[0][0] : type === "Polygon" ? parts : parts[0] } });
        }
      }
    }
  } else {
    for (const point of doc.getElementsByTagName("wpt")) features.push({ type: "Feature", properties: { name: point.getElementsByTagName("name")[0]?.textContent || "" }, geometry: { type: "Point", coordinates: [num(point.getAttribute("lon")), num(point.getAttribute("lat"))] } });
    for (const tag of ["trkseg", "rte"]) for (const seg of doc.getElementsByTagName(tag)) {
      const pts = [...seg.getElementsByTagName(tag === "rte" ? "rtept" : "trkpt")].map((p) => [num(p.getAttribute("lon")), num(p.getAttribute("lat"))]).filter((p) => p.every(Number.isFinite));
      if (pts.length > 1) features.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: pts } });
    }
  }
  return { features };
}
function topoGeometry(g, topo) {
  const { scale = [1, 1], translate = [0, 0] } = topo.transform || {};
  const line = (indexes) => {
    const out = [];
    for (const raw of indexes) {
      const reverse = raw < 0, arc = topo.arcs[reverse ? ~raw : raw];
      let x = 0, y = 0;
      const points = arc.map(([dx, dy]) => { x += dx; y += dy; return topo.transform ? [x * scale[0] + translate[0], y * scale[1] + translate[1]] : [dx, dy]; });
      out.push(...(reverse ? points.reverse() : points));
    }
    return out;
  };
  if (g.type === "Point") return { type: "Point", coordinates: g.coordinates };
  if (g.type === "LineString") return { type: "LineString", coordinates: line(g.arcs) };
  if (g.type === "Polygon") return { type: "Polygon", coordinates: g.arcs.map(line) };
  if (g.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: g.arcs.map((p) => p.map(line)) };
  return null;
}
function wktGeometry(text) {
  const m = /^\s*(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON)\s*(Z|M|ZM)?\s*\((.*)\)\s*$/is.exec(text);
  if (!m) return null;
  const type = m[1].toUpperCase(), body = m[3];
  const pair = (s) => s.trim().split(/\s+/).slice(0, 2).map(num);
  const list = (s) => s.split(",").map(pair).filter((p) => p.length === 2 && p.every(Number.isFinite));
  const rings = (s) => [...s.matchAll(/\(([^()]*)\)/g)].map((r) => list(r[1]));
  if (type === "POINT") return { type: "Point", coordinates: pair(body) };
  if (type === "LINESTRING") return { type: "LineString", coordinates: list(body) };
  if (type === "POLYGON") return { type: "Polygon", coordinates: rings(body) };
  if (type === "MULTIPOINT") return { type: "MultiPoint", coordinates: /\(/.test(body) ? rings(body).flat() : list(body) };
  if (type === "MULTILINESTRING") return { type: "MultiLineString", coordinates: rings(body) };
  return { type: "MultiPolygon", coordinates: [...body.matchAll(/\(\s*(\(.*?\))\s*\)/gs)].map((p) => rings(p[1])) };
}

const xml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
const six = (n) => trim(n, 6);
/** A list of features written out in any of the formats above. */
export function writeGeo(features, format) {
  const each = (f) => f.geometry;
  if (format === "geojson") return JSON.stringify({ type: "FeatureCollection", features }, null, 2);
  if (format === "wkt") return features.map((f) => {
    const g = each(f), p = (c) => `${six(c[0])} ${six(c[1])}`;
    if (g.type === "Point") return `POINT (${p(g.coordinates)})`;
    if (g.type === "LineString") return `LINESTRING (${g.coordinates.map(p).join(", ")})`;
    if (g.type === "Polygon") return `POLYGON (${g.coordinates.map((r) => `(${r.map(p).join(", ")})`).join(", ")})`;
    if (g.type === "MultiPoint") return `MULTIPOINT (${g.coordinates.map(p).join(", ")})`;
    if (g.type === "MultiLineString") return `MULTILINESTRING (${g.coordinates.map((r) => `(${r.map(p).join(", ")})`).join(", ")})`;
    return `MULTIPOLYGON (${g.coordinates.map((poly) => `(${poly.map((r) => `(${r.map(p).join(", ")})`).join(", ")})`).join(", ")})`;
  }).join("\n");
  if (format === "csv") {
    const keys = [...new Set(features.flatMap((f) => Object.keys(f.properties || {})))];
    const point = (g) => (g.type === "Point" ? g.coordinates : g.type === "Polygon" ? g.coordinates[0][0] : g.coordinates.flat(3).length ? [g.coordinates.flat(Infinity)[0], g.coordinates.flat(Infinity)[1]] : [0, 0]);
    const cell = (v) => (/[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ""));
    return ["latitude,longitude" + (keys.length ? `,${keys.map(cell).join(",")}` : ""), ...features.map((f) => { const [lon, lat] = point(each(f)); return [six(lat), six(lon), ...keys.map((k) => cell(f.properties?.[k]))].join(","); })].join("\n");
  }
  if (format === "kml") {
    const coords = (list) => list.map((c) => `${six(c[0])},${six(c[1])}`).join(" ");
    const shape = (g) => {
      if (g.type === "Point") return `<Point><coordinates>${six(g.coordinates[0])},${six(g.coordinates[1])}</coordinates></Point>`;
      if (g.type === "LineString") return `<LineString><coordinates>${coords(g.coordinates)}</coordinates></LineString>`;
      if (g.type === "Polygon") return `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coords(g.coordinates[0])}</coordinates></LinearRing></outerBoundaryIs>${g.coordinates.slice(1).map((r) => `<innerBoundaryIs><LinearRing><coordinates>${coords(r)}</coordinates></LinearRing></innerBoundaryIs>`).join("")}</Polygon>`;
      if (g.type === "MultiPolygon") return `<MultiGeometry>${g.coordinates.map((poly) => shape({ type: "Polygon", coordinates: poly })).join("")}</MultiGeometry>`;
      if (g.type === "MultiLineString") return `<MultiGeometry>${g.coordinates.map((r) => shape({ type: "LineString", coordinates: r })).join("")}</MultiGeometry>`;
      return `<MultiGeometry>${g.coordinates.map((c) => shape({ type: "Point", coordinates: c })).join("")}</MultiGeometry>`;
    };
    return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n${features.map((f) => `<Placemark>${f.properties?.name ? `<name>${xml(f.properties.name)}</name>` : ""}${Object.keys(f.properties || {}).length ? `<ExtendedData>${Object.entries(f.properties).map(([k, v]) => `<Data name="${xml(k)}"><value>${xml(v)}</value></Data>`).join("")}</ExtendedData>` : ""}${shape(each(f))}</Placemark>`).join("\n")}\n</Document></kml>`;
  }
  const points = features.filter((f) => each(f).type === "Point"), lines = features.filter((f) => /LineString|Polygon/.test(each(f).type));
  const track = (list) => `<trk><trkseg>${list.map((c) => `<trkpt lat="${six(c[1])}" lon="${six(c[0])}"></trkpt>`).join("")}</trkseg></trk>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="QubitTools" xmlns="http://www.topografix.com/GPX/1/1">\n${points.map((f) => `<wpt lat="${six(each(f).coordinates[1])}" lon="${six(each(f).coordinates[0])}">${f.properties?.name ? `<name>${xml(f.properties.name)}</name>` : ""}</wpt>`).join("\n")}\n${lines.map((f) => { const g = each(f); return track(g.type === "Polygon" ? g.coordinates[0] : g.type === "LineString" ? g.coordinates : g.coordinates.flat(1)); }).join("\n")}\n</gpx>`;
}
/** Every point of a feature list, for measuring and for the bounding box. */
export const pointsOf = (features) => features.flatMap((f) => { const c = f.geometry?.coordinates; return c ? (typeof c[0] === "number" ? [c] : c.flat(3).length ? c.flat(Infinity).reduce((out, v, i, all) => (i % 2 === 0 ? [...out, [v, all[i + 1]]] : out), []) : []) : []; });
export function bbox(features) {
  const pts = pointsOf(features);
  if (!pts.length) return null;
  const lons = pts.map((p) => p[0]), lats = pts.map((p) => p[1]);
  return { west: Math.min(...lons), east: Math.max(...lons), south: Math.min(...lats), north: Math.max(...lats) };
}

/* ---------- reference ---------- */
// code | name | what it is for
export const EPSG = rows(`
4326|WGS 84|Latitude and longitude as GPS and GeoJSON give them
3857|WGS 84 / Pseudo-Mercator|The projection of Google, Bing and OpenStreetMap tiles
4269|NAD83|The usual latitude and longitude for North American data
4258|ETRS89|The usual latitude and longitude for European data
27700|OSGB36 / British National Grid|Ordnance Survey maps of Great Britain
2157|IRENET95 / Irish Transverse Mercator|Maps of Ireland
25832|ETRS89 / UTM zone 32N|Germany, Denmark and the Netherlands
25833|ETRS89 / UTM zone 33N|Norway, Sweden and Poland
3035|ETRS89 / LAEA Europe|Europe-wide statistics and area maps
2154|RGF93 / Lambert-93|Official maps of France
25830|ETRS89 / UTM zone 30N|Spain and Portugal
32643|WGS 84 / UTM zone 43N|Western and central India
32644|WGS 84 / UTM zone 44N|Central and eastern India
24378|Kalianpur 1975 / India zone I|Older survey maps of northern India
7755|WGS 84 / India NSF LCC|The national grid for India
3826|TWD97 / TM2 zone 121|Taiwan
4490|China Geodetic Coordinate System 2000|Official Chinese mapping
4612|JGD2000|Japanese mapping
6668|JGD2011|Japanese mapping after the 2011 earthquake
5179|Korea 2000 / Unified CS|South Korean mapping
28355|GDA94 / MGA zone 55|Melbourne and Sydney
7856|GDA2020 / MGA zone 56|Eastern Australia on the current Australian datum
2193|NZGD2000 / New Zealand Transverse Mercator|New Zealand
22195|POSGAR 94 / Argentina zone 5|Argentina
31983|SIRGAS 2000 / UTM zone 23S|South-eastern Brazil
32733|WGS 84 / UTM zone 33S|Southern Africa
2056|CH1903+ / LV95|Switzerland
31370|Belge 1972 / Belgian Lambert 72|Belgium
28992|Amersfoort / RD New|The Netherlands
3301|Estonian Coordinate System of 1997|Estonia
3067|ETRS89 / TM35FIN|Finland
3006|SWEREF99 TM|Sweden
102100|WGS 84 / Pseudo-Mercator (Esri)|The Esri number for the web map projection
5070|NAD83 / Conus Albers|Area maps of the United States
26910|NAD83 / UTM zone 10N|Western Canada and Washington state
32188|NAD83 / MTM zone 8|Quebec
3978|NAD83 / Canada Atlas Lambert|Canada-wide maps
4120|Greek Geodetic Reference System 1987|Greece
2100|GGRS87 / Greek Grid|Greek national mapping
32636|WGS 84 / UTM zone 36N|Egypt, Turkey and East Africa
3414|SVY21 / Singapore TM|Singapore
24547|Kertau 1968 / UTM zone 47N|Malaysia
32748|WGS 84 / UTM zone 48S|Indonesia and Java
32647|WGS 84 / UTM zone 47N|Thailand and Vietnam
`).map(([code, name, use]) => ({ code: Number(code), name, use }));

export const UTM_ZONES = range(1, 60).flatMap((z) => ["N", "S"].map((h) => ({ zone: z, hemisphere: h, central: (z - 1) * 6 - 180 + 3, west: (z - 1) * 6 - 180, east: z * 6 - 180, epsg: (h === "N" ? 32600 : 32700) + z })));
