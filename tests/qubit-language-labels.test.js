import { describe, expect, it } from "vitest";
import { LANGUAGES } from "../src/lib/languages.js";
import { countryOptions } from "../src/customization/regions/countries.js";
import { countryLabels, languageOptions } from "../src/lib/language-labels.js";

const by = (list, v) => list.find((o) => o.value === v);

describe("language labels", () => {
  it("shows the own-script name, then the name in the page language", () => {
    const en = languageOptions(LANGUAGES, "en");
    expect(by(en, "hi").label).toBe("हिंदी (Hindi)");
    expect(by(en, "ur").label).toBe("اردو (Urdu)");
    expect(by(en, "en").label).toBe("English");
  });
  it("switches to the page language when it changes", () => {
    const hi = languageOptions(LANGUAGES, "hi");
    expect(by(hi, "en").label).toMatch(/^English \(.+\)$/);
    expect(by(hi, "en").label).not.toBe("English (English)");
    expect(by(hi, "ur").label).toMatch(/^اردو \(.*उर्दू.*\)$/);
    expect(by(hi, "hi").label).toBe("हिंदी");
  });
  it("finds a language by code, own name or English name from any page language", () => {
    const hi = languageOptions(LANGUAGES, "hi");
    expect(by(hi, "ur").keywords).toMatch(/\bur\b.*\bUrdu\b/);
    expect(by(hi, "ja").keywords).toContain("Japanese");
  });
});

describe("country labels", () => {
  it("shows the plain name on an English page and adds the English name elsewhere", () => {
    expect(by(countryLabels(countryOptions("en"), "en"), "IN").label).toBe("India");
    const hi = by(countryLabels(countryOptions("hi"), "hi"), "IN");
    expect(hi.label).toBe("भारत (India)");
    expect(hi.keywords).toContain("India");
  });
});
