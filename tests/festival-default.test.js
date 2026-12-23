import { describe, expect, it } from "vitest";
import { festivalState } from "@/lib/festival-state";

const xmas = new Date("2026-12-24T12:00:00Z");
describe("festival looks", () => {
  it("never start by themselves", () => {
    for (const saved of ["", "{}", "nonsense", null, '{"off":true}']) expect(festivalState(saved, xmas).showing, String(saved)).toBe(false);
  });
  it("can still be turned on in Preferences on their days", () => {
    expect(festivalState("", xmas).today).toEqual({ id: "christmas", name: "Christmas" });
    expect(festivalState('{"mode":"auto"}', xmas).festival?.id).toBe("christmas");
    expect(festivalState('{"mode":"auto"}', new Date("2026-09-01T00:00:00Z")).showing).toBe(false);
  });
});
