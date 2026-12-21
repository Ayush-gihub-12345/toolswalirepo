import { describe, it, expect } from "vitest";
import { pageRoute } from "../src/lib/routing.js";
import { appHref } from "../src/lib/app-address.js";

describe("pageRoute", () => {
  it("shows the hub at /", () => expect(pageRoute("/")).toEqual({ lang: "en", rewrite: "/en/qubittools" }));
  it("serves English tool pages", () => expect(pageRoute("/en/qubittools/merge-pdf")).toEqual({ lang: "en" }));
  it("sends other languages to English", () => {
    expect(pageRoute("/zh/qubittools").redirectPath).toBe("/en/qubittools");
    expect(pageRoute("/hi/qubittools/merge-pdf").redirectPath).toBe("/en/qubittools/merge-pdf");
  });
  it("sends BookQubit pages back to www", () => expect(pageRoute("/en/books/dune").redirect).toBe("https://www.bookqubit.com/en/books/dune"));
});
describe("appHref", () => {
  it("live hub is the bare host", () => expect(appHref("en", "/qubittools", true)).toBe("https://qubittools.bookqubit.com/"));
  it("live tool keeps its path", () => expect(appHref("en", "/qubittools/qr", true)).toBe("https://qubittools.bookqubit.com/en/qubittools/qr"));
  it("local is relative", () => expect(appHref("en", "/qubittools/qr", false)).toBe("/en/qubittools/qr"));
});
