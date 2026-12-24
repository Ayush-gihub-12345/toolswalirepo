import { describe, expect, it } from "vitest";
import { caseChanges, withChanges } from "@/lib/qubit/case-change.js";

const at = ({ r, c }) => `${r},${c}`;
const text = (v) => ({ t: "s", v });
const sheet = {
  "0,0": text("name"), "0,1": text("city"),
  "1,0": text("ravi KUMAR"), "1,1": text("new delhi"),
  "2,0": text("asha verma"), "2,1": { t: "n", v: 42 },
  "3,0": { t: "s", v: "from a formula", f: "A2" }, "3,1": text("pune"),
};
const run = (o) => [...caseChanges(sheet, at, { cols: new Set([0, 1]), from: 2, to: 4, mode: "upper", ...o })];

describe("changing the case of chosen cells", () => {
  it("changes only text in the chosen columns and rows, never numbers or formulas", () => {
    expect(run({})).toEqual([["1:0", "RAVI KUMAR"], ["1:1", "NEW DELHI"], ["2:0", "ASHA VERMA"], ["3:1", "PUNE"]]);
    expect(run({ cols: new Set([1]), from: 2, to: 2, mode: "title" })).toEqual([["1:1", "New Delhi"]]);
    expect(run({ cols: new Set() })).toEqual([]);
  });
  it("leaves the column names in row 1 alone even if asked from row 1", () => {
    expect(run({ from: 1, to: 2, mode: "name" })).toEqual([["1:0", "Ravi Kumar"], ["1:1", "New Delhi"]]);
  });
  it("writes the changes into a copy of the sheet", () => {
    const out = withChanges(sheet, at, new Map([["1:0", "RAVI KUMAR"]]));
    expect(out["1,0"].v).toBe("RAVI KUMAR");
    expect(sheet["1,0"].v).toBe("ravi KUMAR");
    expect(out["2,1"]).toBe(sheet["2,1"]);
  });
});
