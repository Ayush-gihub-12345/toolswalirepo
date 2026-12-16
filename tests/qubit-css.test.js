import { describe, it, expect } from "vitest";
import { hexToRgb, withAlpha, gradientValue, gradientCss, shadowValue, shadowCss, radiusValue, radiusCss, clampValue, toPx, fromPx, convertAll, minifyCss, beautifyCss, flexCss, trim } from "@/lib/qubit/css.js";

describe("colour", () => {
  it("reads 3 and 6 digit hex and rejects junk", () => {
    expect(hexToRgb("#f80")).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb("0a0b0c")).toEqual({ r: 10, g: 11, b: 12 });
    expect(hexToRgb("#12")).toBeNull();
    expect(hexToRgb(null)).toBeNull();
  });
  it("adds alpha only when it is below 1", () => {
    expect(withAlpha("#ff0000", 1)).toBe("#ff0000");
    expect(withAlpha("#ff0000", 0.5)).toBe("rgba(255, 0, 0, 0.5)");
    expect(withAlpha("#000", 2)).toBe("#000000");
    expect(withAlpha("#000", -1)).toBe("rgba(0, 0, 0, 0)");
  });
  it("trims numbers", () => {
    expect(trim(12.0)).toBe("12");
    expect(trim(0.5)).toBe("0.5");
    expect(trim(-0.0001)).toBe("0");
  });
});

describe("gradient", () => {
  const stops = [{ color: "#0000ff", pos: 100 }, { color: "#ff0000", pos: 0 }];
  it("builds a linear gradient with the stops sorted", () => {
    expect(gradientValue({ type: "linear", angle: 135, stops })).toBe("linear-gradient(135deg, #ff0000 0%, #0000ff 100%)");
  });
  it("wraps negative and large angles", () => {
    expect(gradientValue({ angle: -90, stops })).toContain("linear-gradient(270deg,");
    expect(gradientValue({ angle: 450, stops })).toContain("linear-gradient(90deg,");
  });
  it("builds radial, conic and repeating gradients", () => {
    expect(gradientValue({ type: "radial", shape: "ellipse", position: "top left", stops })).toBe("radial-gradient(ellipse at top left, #ff0000 0%, #0000ff 100%)");
    expect(gradientValue({ type: "conic", angle: 45, stops })).toBe("conic-gradient(from 45deg at center, #ff0000 0%, #0000ff 100%)");
    expect(gradientValue({ type: "linear", angle: 90, repeating: true, stops })).toMatch(/^repeating-linear-gradient/);
  });
  it("keeps alpha on a stop and skips invalid colours", () => {
    const v = gradientValue({ stops: [{ color: "#000000", alpha: 0.25, pos: 0 }, { color: "nope", pos: 50 }, { color: "#ffffff", pos: 100 }] });
    expect(v).toBe("linear-gradient(90deg, rgba(0, 0, 0, 0.25) 0%, #ffffff 100%)");
  });
  it("writes a declaration", () => {
    expect(gradientCss({ stops })).toBe("background: linear-gradient(90deg, #ff0000 0%, #0000ff 100%);");
  });
});

describe("box shadow", () => {
  it("writes one layer with zero lengths unitless", () => {
    expect(shadowValue([{ x: 0, y: 4, blur: 12, spread: 0, color: "#000000", alpha: 0.25 }])).toBe("0 4px 12px 0 rgba(0, 0, 0, 0.25)");
  });
  it("joins layers, supports inset and skips switched-off layers", () => {
    const v = shadowValue([
      { x: 2, y: 2, blur: 4, spread: 1, color: "#112233", alpha: 1, inset: true },
      { on: false, x: 9, y: 9, blur: 9, spread: 9, color: "#000000" },
      { x: -3, y: 0, blur: 0, spread: 0, color: "#ff0000", alpha: 0.5 },
    ]);
    expect(v).toBe("inset 2px 2px 4px 1px #112233, -3px 0 0 0 rgba(255, 0, 0, 0.5)");
  });
  it("gives none when no layer is on and never writes a negative blur", () => {
    expect(shadowValue([])).toBe("none");
    expect(shadowValue([{ on: false }])).toBe("none");
    expect(shadowValue([{ x: 0, y: 0, blur: -5, spread: 0, color: "#000000" }])).toBe("0 0 0 0 #000000");
    expect(shadowCss([])).toBe("box-shadow: none;");
  });
});

describe("border radius", () => {
  it("collapses equal corners", () => {
    expect(radiusValue({ h: [8, 8, 8, 8] })).toBe("8px");
    expect(radiusValue({ h: [8, 16, 8, 16] })).toBe("8px 16px");
    expect(radiusValue({ h: [8, 16, 4, 16] })).toBe("8px 16px 4px");
    expect(radiusValue({ h: [1, 2, 3, 4] })).toBe("1px 2px 3px 4px");
  });
  it("writes the slash form for blob shapes and supports percent", () => {
    expect(radiusValue({ h: [30, 70, 70, 30], v: [30, 30, 70, 70], unit: "%" })).toBe("30% 70% 70% 30% / 30% 30% 70% 70%");
    expect(radiusValue({ h: [50, 50, 50, 50], unit: "%" })).toBe("50%");
    expect(radiusValue({ h: [0, 0, 0, 0] })).toBe("0");
    expect(radiusCss({ h: [4, 4, 4, 4] })).toBe("border-radius: 4px;");
  });
});

describe("clamp", () => {
  const r = clampValue({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 1280 });
  it("matches the well known fluid type formula", () => {
    // slope 16/960 px per px; intercept 16 - 320*slope = 10.6667px = 0.6667rem; slope = 1.6667vw
    expect(r.css).toBe("clamp(1rem, 0.6667rem + 1.6667vw, 2rem)");
  });
  it("hits the min and max at the two screen widths and stays flat outside", () => {
    expect(r.at(320)).toBeCloseTo(16, 6);
    expect(r.at(1280)).toBeCloseTo(32, 6);
    expect(r.at(800)).toBeCloseTo(24, 6);
    expect(r.at(100)).toBe(16);
    expect(r.at(3000)).toBe(32);
  });
  it("copes with a shrinking size and a different root size", () => {
    const s = clampValue({ minPx: 40, maxPx: 20, minVw: 400, maxVw: 1200, rootPx: 20 });
    expect(s.at(400)).toBeCloseTo(40, 6);
    expect(s.at(1200)).toBeCloseTo(20, 6);
    expect(s.css.startsWith("clamp(1rem,")).toBe(true); // lowest first: 20px / 20 = 1rem
  });
  it("rejects bad input", () => {
    expect(clampValue({ minPx: 16, maxPx: 32, minVw: 800, maxVw: 800 }).error).toBeTruthy();
    expect(clampValue({ minPx: -1, maxPx: 32, minVw: 320, maxVw: 800 }).error).toBeTruthy();
    expect(clampValue({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 800, rootPx: 0 }).error).toBeTruthy();
  });
});

describe("units", () => {
  const ctx = { root: 16, parent: 20, vw: 1000, vh: 800 };
  it("converts to pixels", () => {
    expect(toPx(2, "rem", ctx)).toBe(32);
    expect(toPx(2, "em", ctx)).toBe(40);
    expect(toPx(12, "pt", ctx)).toBe(16);
    expect(toPx(10, "vw", ctx)).toBe(100);
    expect(toPx(50, "vh", ctx)).toBe(400);
    expect(toPx(50, "%", ctx)).toBe(10);
    expect(toPx(1, "in", ctx)).toBe(96);
    expect(toPx(2.54, "cm", ctx)).toBeCloseTo(96, 9);
    expect(toPx(25.4, "mm", ctx)).toBeCloseTo(96, 9);
    expect(toPx("x", "px", ctx)).toBeNaN();
    expect(toPx(1, "furlong", ctx)).toBeNaN();
  });
  it("round-trips through every unit", () => {
    const all = convertAll(24, "px", ctx);
    expect(all.rem).toBe(1.5);
    expect(all.pt).toBe(18);
    for (const u of Object.keys(all)) expect(toPx(all[u], u, ctx)).toBeCloseTo(24, 9);
    expect(fromPx(96, "in", ctx)).toBe(1);
  });
});

describe("minify and beautify", () => {
  const src = `
    /* header */
    .a , .b > .c {
      color : red ;
      margin: 0 auto;
    }
    a :hover { color: #fff; }
    .empty { }
    @media (min-width: 600px) and (max-width: 900px) {
      .x { padding: calc(1px + 2px); background: url( "a b.png" ) ; }
    }
  `;
  it("minifies and keeps what must stay", () => {
    const m = minifyCss(src);
    expect(m).toBe('.a,.b>.c{color:red;margin:0 auto}a :hover{color:#fff}@media (min-width:600px) and (max-width:900px){.x{padding:calc(1px + 2px);background:url("a b.png")}}');
    expect(m).not.toContain("/*");
    expect(m).not.toContain(".empty");
    expect(m).toContain("calc(1px + 2px)");
    expect(m).toContain("a :hover");
    expect(m).toContain("and (max-width");
  });
  it("leaves strings and urls untouched", () => {
    const m = minifyCss('a::before { content: "  a ; b { c }  "; background: url(data:image/png;base64,AAA=); }');
    expect(m).toContain('"  a ; b { c }  "');
    expect(m).toContain("url(data:image/png;base64,AAA=)");
  });
  it("handles empty input", () => {
    expect(minifyCss("")).toBe("");
    expect(minifyCss(null)).toBe("");
    expect(beautifyCss("")).toBe("");
  });
  it("beautifies with one declaration per line", () => {
    const b = beautifyCss(".a,.b>.c{color:red;margin:0 auto}@media (min-width:600px){.x{padding:calc(1px + 2px)}}");
    expect(b).toBe(`.a,
.b>.c {
  color: red;
  margin: 0 auto;
}

@media (min-width:600px) {
  .x {
    padding: calc(1px + 2px);
  }
}`);
  });
  it("round-trips: minify(beautify(x)) equals minify(x)", () => {
    expect(minifyCss(beautifyCss(src))).toBe(minifyCss(src));
    const tricky = 'a{background:url(data:image/svg+xml;utf8,<svg a="1;2"/>);content:"x;y"}b{margin:-1px}';
    expect(minifyCss(beautifyCss(tricky))).toBe(minifyCss(tricky));
  });
  it("supports tab indent", () => {
    expect(beautifyCss("a{b:c}", "tab")).toBe("a {\n\tb: c;\n}");
  });
});

describe("flexbox", () => {
  it("lists only what differs from the defaults", () => {
    expect(flexCss({})).toBe("display: flex;");
    expect(flexCss({ direction: "column", justify: "space-between", align: "center", gap: 12 })).toBe("display: flex;\nflex-direction: column;\njustify-content: space-between;\nalign-items: center;\ngap: 12px;");
  });
  it("includes align-content only when items can wrap", () => {
    expect(flexCss({ wrap: "nowrap", alignContent: "center" })).toBe("display: flex;");
    expect(flexCss({ wrap: "wrap", alignContent: "center" })).toBe("display: flex;\nflex-wrap: wrap;\nalign-content: center;");
  });
});
