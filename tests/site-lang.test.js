import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { ANALYTICS_TAG } from "@/lib/analytics-tag";
import { readCookie } from "@/lib/consent";
import { KEYS, say, SITE_LANGS, wordsOf } from "@/lib/site-lang";

describe("languages of the site", () => {
  it("have a word for everything", async () => {
    for (const [code] of SITE_LANGS.slice(1)) {
      const w = await wordsOf(code);
      expect(w.size, code).toBe(KEYS.length);
      for (const [k, v] of w) { expect(v?.trim(), `${code} ${k}`).toBeTruthy(); expect(v, `${code} ${k}`).not.toBe(k); expect(v.includes("{x}"), `${code} ${k}`).toBe(k.includes("{x}")); }
    }
    expect((await wordsOf("en")).size).toBe(0);
    expect((await wordsOf("constructor")).size).toBe(0);
  });
  it("are only ever chosen by the visitor: English until then", () => {
    const card = fs.readFileSync("src/components/section/Welcome.jsx", "utf8");
    expect(card).toContain('[lang, setLang] = useState("en")');
    expect(card.match(/setLang\([^)]*\)/g)).toEqual(["setLang(kept)"]); // the cookie of an earlier choice
    expect(card).toContain("onPick={setLang}");
  });
  it("change whole phrases only", async () => {
    const w = await wordsOf("hi");
    expect(say(w, " Calculate ")).toBe(" गणना करें ");
    expect(say(w, "How to use BMI calculator")).toBe("BMI calculator का उपयोग कैसे करें");
    expect(say(w, "Calculate the area")).toBeNull();
    expect(say(w, "constructor")).toBeNull();
  });
});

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
