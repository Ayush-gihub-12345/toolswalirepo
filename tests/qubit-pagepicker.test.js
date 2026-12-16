import { describe, it, expect } from "vitest";
import { parseRanges, formatRanges, toggleIndex } from "@/lib/qubit/ranges.js";

describe("page picker ranges", () => {
  it("writes zero-based indexes as sorted ranges", () => {
    expect(formatRanges([0, 1, 2, 4])).toBe("1-3, 5");
    expect(formatRanges([4, 0, 2, 1])).toBe("1-3, 5");
    expect(formatRanges([7])).toBe("8");
    expect(formatRanges([])).toBe("");
    expect(formatRanges([2, 2, 3])).toBe("3-4");
  });
  it("round-trips through parseRanges", () => {
    for (const text of ["1-3, 5", "2", "1, 3, 5, 7-9"]) expect(formatRanges(parseRanges(text, 10))).toBe(text);
  });
  it("switches one page on and off", () => {
    expect(toggleIndex([0, 2], 1)).toEqual([0, 2, 1]);
    expect(toggleIndex([0, 1, 2], 1)).toEqual([0, 2]);
    expect(formatRanges(toggleIndex(parseRanges("1-3", 5), 1))).toBe("1, 3");
    expect(formatRanges(toggleIndex([], 4))).toBe("5");
  });
});
