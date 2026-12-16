import { describe, it, expect } from "vitest";
import {
  baseConvert, toRoman, fromRoman, numberToWords, wholeToWords, rgbToHex, rgbToHsl, hslToRgb, rgbToCmyk, parseColor, contrastRatio,
  fuelConvert, cookConvert, cToF, fToC, zoneOffset, wallToInstant, offsetLabel,
} from "@/lib/qubit/convert.js";

describe("number bases", () => {
  it("converts between bases", () => {
    expect(baseConvert("255", 10, 16).value).toBe("ff");
    expect(baseConvert("0xFF", 16, 2).value).toBe("11111111");
    expect(baseConvert("1010", 2, 10).value).toBe("10");
    expect(baseConvert("-zz", 36, 10).value).toBe("-1295");
    expect(baseConvert("0", 10, 2).value).toBe("0");
  });
  it("handles very large numbers exactly", () => {
    expect(baseConvert("123456789012345678901234567890", 10, 16).value).toBe("18ee90ff6c373e0ee4e3f0ad2");
  });
  it("rejects bad digits and bad bases", () => {
    expect(baseConvert("12", 2, 10).ok).toBe(false);
    expect(baseConvert("1", 1, 10).ok).toBe(false);
    expect(baseConvert("", 10, 2).ok).toBe(false);
  });
});

describe("roman numerals", () => {
  it("writes and reads them", () => {
    expect(toRoman(1994)).toBe("MCMXCIV");
    expect(toRoman(3999)).toBe("MMMCMXCIX");
    expect(toRoman(0)).toBeNull();
    expect(toRoman(4000)).toBeNull();
    expect(fromRoman("mcmxciv")).toBe(1994);
    expect(fromRoman("XLII")).toBe(42);
  });
  it("refuses non-standard forms", () => {
    for (const bad of ["IIII", "VX", "IC", "ABC", ""]) expect(fromRoman(bad), bad).toBeNull();
  });
  it("round-trips 1 to 3999", () => {
    for (let n = 1; n <= 3999; n++) if (fromRoman(toRoman(n)) !== n) throw new Error(`roman ${n}`);
  });
});

describe("number to words", () => {
  it("uses international grouping", () => {
    expect(numberToWords("1234567").text).toBe("One million two hundred thirty-four thousand five hundred sixty-seven");
    expect(numberToWords("0").text).toBe("Zero");
    expect(numberToWords("1,000").text).toBe("One thousand");
    expect(numberToWords("-5").text).toBe("Minus five");
    expect(numberToWords("3.14").text).toBe("Three point one four");
  });
  it("uses lakh and crore", () => {
    expect(numberToWords("1234567", { system: "indian" }).text).toBe("Twelve lakh thirty-four thousand five hundred sixty-seven");
    expect(numberToWords("25000000", { system: "indian" }).text).toBe("Two crore fifty lakh");
    expect(wholeToWords(100000000000n, "indian")).toBe("ten thousand crore");
  });
  it("writes cheque style amounts", () => {
    expect(numberToWords("1250.5", { system: "indian", currency: "inr" }).text).toBe("One thousand two hundred fifty rupees and fifty paise only");
    expect(numberToWords("1", { currency: "usd" }).text).toBe("One dollar only");
  });
  it("rejects bad input", () => {
    expect(numberToWords("12a").ok).toBe(false);
    expect(numberToWords("1.2.3").ok).toBe(false);
    expect(numberToWords("9".repeat(25)).ok).toBe(false);
  });
});

describe("colours", () => {
  it("converts between formats", () => {
    expect(rgbToHex({ r: 255, g: 99, b: 71 })).toBe("#FF6347");
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
    expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    expect(rgbToCmyk({ r: 0, g: 0, b: 0 })).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(rgbToCmyk({ r: 255, g: 0, b: 0 })).toEqual({ c: 0, m: 100, y: 100, k: 0 });
  });
  it("parses typed colours", () => {
    expect(parseColor("#f60")).toEqual({ r: 255, g: 102, b: 0 });
    expect(parseColor("1e90ff")).toEqual({ r: 30, g: 144, b: 255 });
    expect(parseColor("rgb(10, 20, 30)")).toEqual({ r: 10, g: 20, b: 30 });
    expect(parseColor("hsl(240, 100%, 50%)")).toEqual({ r: 0, g: 0, b: 255 });
    expect(parseColor("rgb(300,0,0)")).toBeNull();
    expect(parseColor("nope")).toBeNull();
  });
  it("measures contrast", () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 1);
    expect(contrastRatio({ r: 255, g: 255, b: 255 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
  });
});

describe("fuel economy", () => {
  it("converts both ways", () => {
    expect(fuelConvert(20, "kmpl", "l100")).toBeCloseTo(5, 6);
    expect(fuelConvert(8, "l100", "mpgus")).toBeCloseTo(29.4, 1);
    expect(fuelConvert(30, "mpgus", "mpguk")).toBeCloseTo(36.03, 1);
    expect(fuelConvert(15, "kmpl", "kmpl")).toBeCloseTo(15, 9);
    expect(fuelConvert(0, "kmpl", "l100")).toBeNull();
  });
});

describe("cooking", () => {
  it("converts volumes and weights directly", () => {
    expect(cookConvert(1, "cup", "tbsp")).toBeCloseTo(16, 1);
    expect(cookConvert(1, "tbsp", "tsp")).toBeCloseTo(3, 1);
    expect(cookConvert(1, "lb", "g")).toBeCloseTo(453.592, 3);
  });
  it("needs an ingredient to go between volume and weight", () => {
    expect(cookConvert(1, "cup", "g")).toBeNull();
    expect(cookConvert(1, "cup", "g", "flour")).toBeCloseTo(125, 6);
    expect(cookConvert(200, "g", "cup", "sugar")).toBeCloseTo(1, 6);
  });
  it("converts oven temperatures", () => {
    expect(cToF(180)).toBe(356);
    expect(fToC(350)).toBeCloseTo(176.67, 1);
  });
});

describe("time zones", () => {
  it("knows offsets, including half hours and daylight saving", () => {
    expect(zoneOffset(new Date(Date.UTC(2025, 0, 15)), "Asia/Kolkata")).toBe(330);
    expect(zoneOffset(new Date(Date.UTC(2025, 0, 15)), "America/New_York")).toBe(-300);
    expect(zoneOffset(new Date(Date.UTC(2025, 6, 1)), "America/New_York")).toBe(-240);
    expect(offsetLabel(330)).toBe("UTC+05:30");
    expect(offsetLabel(-210)).toBe("UTC-03:30");
  });
  it("turns a wall clock time into the right instant", () => {
    expect(wallToInstant(2025, 1, 15, 10, 0, "Asia/Kolkata").toISOString()).toBe("2025-01-15T04:30:00.000Z");
    expect(wallToInstant(2025, 7, 1, 12, 0, "America/New_York").toISOString()).toBe("2025-07-01T16:00:00.000Z");
    expect(wallToInstant(2025, 3, 1, 0, 0, "UTC").toISOString()).toBe("2025-03-01T00:00:00.000Z");
  });
});
