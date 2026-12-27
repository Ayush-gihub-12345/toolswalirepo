import { describe, it, expect } from "vitest";
import { pageRoute } from "../src/lib/routing.js";
import { allTools } from "../src/lib/qubit-tools-all.js";
import { astroAddress } from "../src/lib/qubit-tools-astro-moved.js";
const ALL_TOOLS_ = allTools();
import { TOOL_CATEGORIES } from "../src/lib/qubit-tools.js";
import { appHref } from "../src/lib/app-address.js";

describe("pageRoute", () => {
  it("shows the hub at /", () => expect(pageRoute("/")).toEqual({ lang: "en", rewrite: "/en/qubittools" }));
  it("gives every page a short address", () => {
    for (const id of ["about", ...TOOL_CATEGORIES.map((c) => c.id), ...ALL_TOOLS_.map((t) => t.id)]) expect(pageRoute(`/${id}`), id).toEqual({ lang: "en", rewrite: `/en/qubittools/${id}` });
  });
  it("moves the long addresses to the short ones", () => {
    expect(pageRoute("/en/qubittools").redirectPath).toBe("/");
    expect(pageRoute("/en/qubittools/").redirectPath).toBe("/");
    expect(pageRoute("/en/qubittools/merge-pdf").redirectPath).toBe("/merge-pdf");
    expect(pageRoute("/merge-pdf/").redirectPath).toBe("/merge-pdf");
  });
  it("sends the Astro pages to AstroQubit, name for name", () => {
    const at = "https://astroqubit.bookqubit.com";
    for (const id of ["panchang", "daily-horoscope", "diwali-2027", "prayer-times", "ruby-for-sun", "gemstone-finder", "gem-astrology"]) for (const from of [`/${id}`, `/en/qubittools/${id}`, `/${id}/`]) expect(pageRoute(from), from).toEqual({ lang: "en", redirect: `${at}/${id}` });
    expect(pageRoute("/astro").redirect).toBe(`${at}/`);
    expect(ALL_TOOLS_.filter((t) => astroAddress(t.id)).map((t) => t.id)).toEqual([]);
  });
  it("keeps the date and name tools that are not about the stars", () => { for (const id of ["date-calculator", "leap-year-checker", "travel-time-calculator", "flames-calculator", "friendship-calculator"]) expect(pageRoute(`/${id}`).rewrite, id).toBe(`/en/qubittools/${id}`); });
  it("moves another name of a tool straight to that tool", () => {
    for (const from of ["/margin-discount", "/margin-discount-calculator", "/en/qubittools/margin-discount", "/zh/qubittools/margin-discount"]) if (pageRoute(from).redirectPath) expect(pageRoute(from).redirectPath, from).toBe("/margin-and-discount-calculator");
    expect(pageRoute("/en/qubittools/margin-discount").redirectPath).toBe("/margin-and-discount-calculator");
  });
  it("shows the site's own page for a tool that does not exist", () => {
    expect(pageRoute("/en/qubittools/no-such-tool")).toEqual({ lang: "en" });
    expect(pageRoute("/zh/qubittools/no-such-tool").redirectPath).toBe("/en/qubittools/no-such-tool");
  });
  it("sends other languages to English", () => {
    expect(pageRoute("/zh/qubittools").redirectPath).toBe("/");
    expect(pageRoute("/hi/qubittools/merge-pdf").redirectPath).toBe("/merge-pdf");
  });
  it("sends BookQubit pages back to www", () => expect(pageRoute("/en/books/dune").redirect).toBe("https://www.bookqubit.com/en/books/dune"));
});
describe("appHref", () => {
  it("live hub is the bare host", () => expect(appHref("en", "/qubittools", true)).toBe("https://qubittools.bookqubit.com/"));
  it("live tool keeps its path", () => expect(appHref("en", "/qubittools/qr", true)).toBe("https://qubittools.bookqubit.com/en/qubittools/qr"));
  it("local is relative", () => expect(appHref("en", "/qubittools/qr", false)).toBe("/en/qubittools/qr"));
});
