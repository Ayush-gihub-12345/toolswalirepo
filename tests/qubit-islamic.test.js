import { describe, it, expect } from "vitest";
import { prayerTimes, qibla, compassPoint, zakat, PRAYER_METHODS, NISAB_SILVER_GRAMS, NISAB_GOLD_GRAMS } from "@/lib/qubit/islamic.js";
import { PLACES, sunTimes, gregToJdn } from "@/lib/qubit/calendars.js";
import { sunLongitude } from "@/lib/qubit/astro.js";

const place = (id) => PLACES.find((p) => p.id === id);
const delhi = place("delhi");
const hm = (d, tz) => d.toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
const mins = (d, tz) => { const [h, m] = hm(d, tz).split(":").map(Number); return h * 60 + m; };

// An independent check: the Sun's altitude at an instant, from the Sun's longitude and sidereal time.
function altitude(date, lat, lon) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const D = jd - 2451545;
  const L = sunLongitude(date);
  const eps = 23.439 - 0.00000036 * D;
  const RA = (Math.atan2(Math.cos(eps * Math.PI / 180) * Math.sin(L * Math.PI / 180), Math.cos(L * Math.PI / 180)) * 180) / Math.PI;
  const dec = Math.asin(Math.sin(eps * Math.PI / 180) * Math.sin(L * Math.PI / 180)) * 180 / Math.PI;
  const gmst = (280.46061837 + 360.98564736629 * D) % 360;
  const H = (((gmst + lon - RA) % 360) + 540) % 360 - 180;
  const r = Math.PI / 180;
  return Math.asin(Math.sin(lat * r) * Math.sin(dec * r) + Math.cos(lat * r) * Math.cos(dec * r) * Math.cos(H * r)) / r;
}

describe("prayer times", () => {
  it("puts the prayers in order through the day", () => {
    const t = prayerTimes(2025, 3, 20, delhi);
    const order = [t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].map((d) => d.getTime());
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(t.lastThird.getTime()).toBeGreaterThan(t.midnight.getTime());
  });
  it("agrees with the independent sunrise and sunset calculation", () => {
    const t = prayerTimes(2024, 4, 9, delhi);
    const s = sunTimes(2024, 4, 9, delhi.lat, delhi.lon);
    expect(Math.abs(t.sunrise - s.sunrise)).toBeLessThan(2 * 60000);
    expect(Math.abs(t.maghrib - s.sunset)).toBeLessThan(2 * 60000);
    expect(Math.abs(t.dhuhr - s.noon)).toBeLessThan(2 * 60000);
  });
  it("hits the right Sun altitude at Fajr, Isha and Asr", () => {
    for (const [pl, y, m, d] of [[delhi, 2025, 1, 10], [place("london"), 2025, 3, 20], [place("sydney"), 2025, 12, 21]]) {
      const t = prayerTimes(y, m, d, pl, { method: "mwl" });
      expect(altitude(t.fajr, pl.lat, pl.lon)).toBeCloseTo(-18, 0);
      expect(altitude(t.isha, pl.lat, pl.lon)).toBeCloseTo(-17, 0);
      // Asr: shadow equals the object's height plus its noon shadow
      const noonAlt = altitude(t.dhuhr, pl.lat, pl.lon);
      const expected = (Math.atan(1 / (1 + 1 / Math.tan(noonAlt * Math.PI / 180))) * 180) / Math.PI;
      expect(altitude(t.asr, pl.lat, pl.lon)).toBeCloseTo(expected, 0);
    }
  });
  it("makes Asr later for the Hanafi school", () => {
    const a = prayerTimes(2025, 3, 20, delhi, { school: "standard" });
    const b = prayerTimes(2025, 3, 20, delhi, { school: "hanafi" });
    expect(b.asr.getTime()).toBeGreaterThan(a.asr.getTime() + 30 * 60000);
    expect(b.fajr.getTime()).toBe(a.fajr.getTime());
  });
  it("uses minutes after Maghrib for Umm al-Qura, and more in Ramadan", () => {
    const mk = place("makkah");
    const t = prayerTimes(2025, 3, 5, mk, { method: "makkah" });
    expect(Math.round((t.isha - t.maghrib) / 60000)).toBe(90);
    expect(Math.round((prayerTimes(2025, 3, 5, mk, { method: "makkah", ramadan: true }).isha - t.maghrib) / 60000)).toBe(120);
  });
  it("lands in sensible clock times in Makkah", () => {
    const mk = place("makkah");
    const t = prayerTimes(2025, 6, 21, mk, { method: "makkah" });
    expect(mins(t.dhuhr, mk.tz)).toBeGreaterThanOrEqual(12 * 60 + 15);
    expect(mins(t.dhuhr, mk.tz)).toBeLessThanOrEqual(12 * 60 + 30);
    expect(mins(t.fajr, mk.tz)).toBeLessThan(5 * 60);
  });
  it("still gives Fajr and Isha at high latitudes in summer", () => {
    const t = prayerTimes(2025, 6, 21, { lat: 60.17, lon: 24.94, tz: "Europe/Helsinki" });
    expect(t).not.toBeNull();
    expect(t.fajr.getTime()).toBeLessThan(t.sunrise.getTime());
    expect(t.isha.getTime()).toBeGreaterThan(t.maghrib.getTime());
  });
  it("returns null where the Sun never sets", () => {
    expect(prayerTimes(2025, 6, 21, { lat: 78.2, lon: 15.6, tz: "Arctic/Longyearbyen" })).toBeNull();
  });
  it("offers several methods", () => {
    expect(PRAYER_METHODS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(PRAYER_METHODS.map((m) => m.id)).size).toBe(PRAYER_METHODS.length);
  });
});

describe("qibla", () => {
  it("gives the known directions", () => {
    expect(qibla(28.6139, 77.209).bearing).toBeGreaterThan(264);
    expect(qibla(28.6139, 77.209).bearing).toBeLessThan(268);
    expect(qibla(51.5074, -0.1278).bearing).toBeGreaterThan(118);
    expect(qibla(51.5074, -0.1278).bearing).toBeLessThan(120);
    expect(qibla(40.7128, -74.006).bearing).toBeGreaterThan(57);
    expect(qibla(40.7128, -74.006).bearing).toBeLessThan(60);
    expect(qibla(-6.2088, 106.8456).bearing).toBeGreaterThan(293);
    expect(qibla(-6.2088, 106.8456).bearing).toBeLessThan(296);
  });
  it("measures the distance", () => {
    const k = qibla(28.6139, 77.209).km;
    expect(k).toBeGreaterThan(3750);
    expect(k).toBeLessThan(3900);
    expect(qibla(21.422487, 39.826206).km).toBeLessThan(0.1);
  });
  it("names compass points", () => {
    expect(compassPoint(0)).toBe("N");
    expect(compassPoint(266)).toBe("W");
    expect(compassPoint(119)).toBe("ESE");
    expect(compassPoint(359)).toBe("N");
  });
});

describe("zakat", () => {
  it("charges 2.5% above the nisab", () => {
    const z = zakat({ cash: 500000, bank: 300000, silverPrice: 100, goldPrice: 7000 });
    expect(z.net).toBe(800000);
    expect(z.nisab).toBeCloseTo(NISAB_SILVER_GRAMS * 100, 6);
    expect(z.aboveNisab).toBe(true);
    expect(z.due).toBeCloseTo(20000, 6);
  });
  it("charges nothing below the nisab", () => {
    const z = zakat({ cash: 10000, silverPrice: 100 });
    expect(z.aboveNisab).toBe(false);
    expect(z.due).toBe(0);
  });
  it("values gold and silver and takes off debts", () => {
    const z = zakat({ gold: 120, silver: 0, goldPrice: 6000, debts: 100000, basis: "gold" });
    expect(z.goldValue).toBe(720000);
    expect(z.net).toBe(620000);
    expect(z.nisab).toBeCloseTo(NISAB_GOLD_GRAMS * 6000, 6);
    expect(z.due).toBeCloseTo(15500, 6);
  });
  it("does not go negative or accept junk, and asks for a price", () => {
    expect(zakat({ cash: 100, debts: 500, silverPrice: 1 }).net).toBe(0);
    expect(zakat({ cash: NaN, bank: -5, silverPrice: 1 }).assets).toBe(0);
    expect(zakat({ cash: 1e9 }).nisabKnown).toBe(false);
    expect(zakat({ cash: 1e9 }).due).toBe(0);
  });
});
