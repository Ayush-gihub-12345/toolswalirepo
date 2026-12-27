import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { friendship, nameMatch } from "../src/lib/qubit/name-match.js";
vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
globalThis.React = React;
const { NamePair } = await import("../src/components_qubittools/tools/love_tools/name-match.jsx");
const { FlamesGame } = await import("../src/components_qubittools/tools/love_tools/flames.jsx");
const { DateCalculator } = await import("../src/components_qubittools/tools/date_tools/date-calculator.jsx");

describe("games with two names", () => {
  it("do not care about the order of the names", () => {
    for (const [a, b] of [["Asha", "Rohan"], ["Zoë", "Max"], ["A", "B"]]) for (const f of [friendship, nameMatch]) { const s = f(a, b).score; expect(s).toBe(f(b, a).score); expect(s).toBeGreaterThan(0); expect(s).toBeLessThanOrEqual(100); }
    expect(friendship("", "x")).toBeNull(); expect(nameMatch("१", "x")).toBeNull();
  });
  it("draw with no blanks, and so does the date calculator", () => {
    for (const [C, id] of [[NamePair, "friendship-calculator"], [NamePair, "name-compatibility-calculator"], [FlamesGame], [DateCalculator]]) { const h = renderToString(React.createElement(C, { id })); expect(h.length).toBeGreaterThan(600); expect(h).not.toMatch(/NaN|undefined|\[object|>null|Invalid/); }
  });
});
