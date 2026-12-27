import { describe, expect, it } from "vitest";
import { ANALYTICS_TAG } from "@/lib/analytics-tag";
import { readCookie } from "@/lib/consent";

describe("counting visits", () => {
  const run = (cookie, hostname = "www.qubittools.bookqubit.com") => {
    const on = {}, head = [], window = {};
    new Function("location", "document", "window", "addEventListener", ANALYTICS_TAG)({ hostname }, { cookie, createElement: () => ({}), head: { appendChild: (x) => head.push(x) } }, window, (n, f) => { on[n] = f; });
    return { head, window, choose: (detail) => on["qt-consent"]?.({ detail }) };
  };
  it("waits for a yes", () => {
    const a = run("theme=light");
    expect(a.head.length).toBe(0);
    a.choose("no"); expect(a.head.length).toBe(0);
    a.choose("yes"); a.choose("yes"); expect(a.head.length).toBe(1);
    a.choose("no"); expect(a.window["ga-disable-G-42XWW9D7JK"]).toBe(true);
    a.choose("yes"); expect(a.window["ga-disable-G-42XWW9D7JK"]).toBe(false);
  });
  it("remembers the answer, and stays off other addresses", () => {
    expect(run("a=1; qt_ok=yes; b=2").head.length).toBe(1);
    expect(run("qt_ok=no").head.length).toBe(0);
    expect(run("qt_ok=yes", "localhost").head.length).toBe(0);
    expect(readCookie("qt_ok", "xqt_ok=no; qt_ok=yes")).toBe("yes");
  });
});
