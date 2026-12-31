import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { PAGES } from "../src/lib/routing.js";
import { readPublic } from "../src/lib/admin/public.js";
import { forBrowser, clean } from "../src/lib/admin/site.js";
import { SYSTEM_THEME_SCRIPT } from "../src/lib/theme-script.js";

const db = (rows) => ({ prepare: () => ({ all: async () => { if (rows instanceof Error) throw rows; return { results: rows }; } }) });

describe("ready-made pages", () => {
  it("fit in what the Free plan takes, with room for the built files", () => expect(PAGES.size).toBeLessThan(18_000));
  it("have names that are safe as file names and clash with nothing in public", () => {
    for (const p of PAGES) expect(p).toMatch(/^[a-z0-9-]+$/);
    for (const p of ["icons", "samples", "vendor", "index", "admin"]) expect(PAGES.has(p)).toBe(false);
  });
  it("do not decide anything from the visit: no cookies or saved settings in the shared frame and the tool pages", () => {
    for (const f of ["src/app/layout.jsx", "src/components/section/SectionShell.jsx", "src/app/[lang]/qubittools/page.jsx", "src/app/[lang]/qubittools/[tool]/page.jsx", "src/components_qubittools/CategoryView.jsx"]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/cookies\(|siteSettings|searchParams|getTheme\(/);
    }
  });
  it("use plain links: a ready-made file has no page data for Next's own", () => {
    for (const f of ["src/components/section/ToolsHeader.jsx", "src/components_qubittools/ToolCard.jsx", "src/components_qubittools/CategoryView.jsx"]) expect(readFileSync(f, "utf8")).not.toMatch(/next\/link/);
  });
});

describe("the settings every page asks for", () => {
  it("are the saved text as it is", async () => expect(await readPublic(db([{ name: "site", value: "{}" }, { name: "browser", value: '{"off":[]}' }]))).toBe('{"off":[]}'));
  it("are empty when nothing was ever changed", async () => {
    expect(await readPublic(db([]))).toBe("{}");
    expect(await readPublic(db(new Error("no such table: qt_settings")))).toBe("{}");
  });
  it("are made afresh from settings saved before this existed", async () => expect(await readPublic(db([{ name: "site", value: "{}" }]))).toBe(null));
  it("hold what a page needs", () => {
    const b = forBrowser(clean({ off: ["merge-pdf"], announcement: { on: true, text: "Hello" }, maintenance: { on: true, text: "Soon" } }));
    expect(b.off).toEqual(["merge-pdf"]);
    expect(b.announcement.text).toBe("Hello");
    expect(b.noteId).toBeTruthy();
    expect(b.maintenance.on).toBe(true);
  });
});

describe("the theme script in the head", () => {
  const run = (cookie, store = {}, dark = false) => {
    const set = {}, d = { dataset: { theme: "bq" }, style: { setProperty: (k, v) => { set[k] = v; } } };
    new Function("document", "localStorage", "location", "matchMedia", SYSTEM_THEME_SCRIPT)({ documentElement: d, cookie }, { getItem: (k) => store[k] ?? null }, { hostname: "localhost" }, () => ({ matches: dark, addEventListener() {} }));
    return { theme: d.dataset.theme, set };
  };
  it("puts on the visitor's theme", () => {
    expect(run("").theme).toBe("bq");
    expect(run("a=1; theme=dark").theme).toBe("dark");
    expect(run("", { "bq:theme": "dark" }).theme).toBe("dark");
    expect(run("", { "qt:start-theme": "dark" }).theme).toBe("dark");
    expect(run("theme=system", {}, true).theme).toBe("dark");
    expect(run("theme=system", {}, false).theme).toBe("light");
  });
  it("puts on the visitor's own colours", () => expect(run("theme=custom", { "bq:custom-vars": '{"--bg":"#003322"}' })).toEqual({ theme: "custom", set: { "--bg": "#003322" } }));
});

describe("the Worker's entry", async () => {
  const r = await build({ entryPoints: ["worker.js"], bundle: true, write: false, format: "esm", logLevel: "error", plugins: [{ name: "stand-in", setup(b) {
    b.onResolve({ filter: /\.open-next/ }, () => ({ path: "site", namespace: "stand-in" }));
    b.onLoad({ filter: /.*/, namespace: "stand-in" }, () => ({ contents: 'export default { fetch: async (q) => new Response("site " + new URL(q.url).pathname) }' }));
  } }] });
  const { default: worker } = await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
  const ask = async (path, env, init) => (await worker.fetch(new Request(`https://x.test${path}`, init), env, {})).text();
  const DB = db([{ name: "browser", value: '{"off":["pdf"]}' }]);
  it("answers the settings itself", async () => expect(await ask("/api/qubit/site", { DB })).toBe('{"off":["pdf"]}'));
  it("falls back to the defaults when the database fails", async () => expect(await ask("/api/qubit/site", { DB: db(new Error("down")) })).toBe("{}"));
  it("hands everything else to the site", async () => {
    expect(await ask("/merge-pdf", { DB })).toBe("site /merge-pdf");
    expect(await ask("/api/qubit/count", { DB }, { method: "POST" })).toBe("site /api/qubit/count");
    expect(await ask("/api/qubit/site", {})).toBe("site /api/qubit/site");
    expect(await ask("/api/qubit/site", { DB: db([{ name: "site", value: "{}" }]) })).toBe("site /api/qubit/site");
  });
});
