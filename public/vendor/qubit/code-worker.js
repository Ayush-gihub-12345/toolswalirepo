/* QubitTools code runner. Runs inside a Web Worker, so a loop or a crash never freezes the page.
 * Engines are loaded from jsDelivr the first time a language is used, then kept for the life of the worker.
 * Only the code you type and the output it prints go through this worker. Nothing is sent to a server. */
"use strict";

const CDN = "https://cdn.jsdelivr.net/npm/";
const loaded = {};
const out = [];
const err = [];

// Capture anything the engines print through console.
console.log = (...a) => out.push(a.map((x) => (typeof x === "string" ? x : String(x))).join(" "));
console.info = console.log;
console.error = (...a) => err.push(a.map(String).join(" "));
console.warn = console.error;

const engine = (name, make) => (loaded[name] ||= make());

// Some browser builds expect a page. A worker has none, so give them a tiny stand-in that does nothing.
let shimmed = false;
function shimPage() {
  if (shimmed) return;
  shimmed = true;
  const stub = () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementsByTagName: () => [], innerHTML: "", childNodes: [] });
  self.window = self;
  self.document = { createElement: stub, querySelector: () => null, querySelectorAll: () => [], getElementsByTagName: () => [], getElementById: () => null, addEventListener() {}, body: stub(), head: stub(), documentElement: stub(), readyState: "complete", createTextNode: () => ({}) };
}
// Runs a classic script in the worker's global scope (importScripts is refused by some hosts for these files).
async function evalScript(url) {
  const text = await (await fetch(url)).text();
  (0, eval)(text);
}

const LOAD = {
  lua: async () => {
    await evalScript(CDN + "wasmoon@1.16.0/dist/index.js");
    return new wasmoon.LuaFactory(CDN + "wasmoon@1.16.0/dist/glue.wasm").createEngine();
  },
  sql: async () => {
    importScripts(CDN + "sql.js@1.17.0/dist/sql-wasm.js");
    return initSqlJs({ locateFile: (f) => CDN + "sql.js@1.17.0/dist/" + f });
  },
  scheme: async () => {
    shimPage();
    const m = await import(CDN + "biwascheme@0.8.3/release/biwascheme.mjs");
    const B = m.default || m;
    // Scheme printing normally goes to a page element. Send it to this worker's output instead.
    B.Port.current_output = new B.Port.CustomOutput((str) => out.push(str.replace(/\n$/, "")));
    B.Port.current_error = new B.Port.CustomOutput((str) => err.push(str.replace(/\n$/, "")));
    return B;
  },
  prolog: async () => {
    shimPage();
    await evalScript(CDN + "tau-prolog@0.3.4/modules/core.js");
    await evalScript(CDN + "tau-prolog@0.3.4/modules/lists.js");
    return pl;
  },
  wat: async () => {
    importScripts(CDN + "wabt@1.0.39/index.js");
    return WabtModule();
  },
};

const consultP = (s, prog) => new Promise((res, rej) => s.consult(prog, { success: res, error: (e) => rej(new Error(String(e))) }));
const queryP = (s, q) =>
  new Promise((res, rej) =>
    s.query(q, {
      success() {
        const answers = [];
        const next = () =>
          s.answer({
            success: (x) => { answers.push(s.format_answer(x)); next(); },
            fail: () => res([...answers, "false."]),
            error: (e) => res([...answers, "error: " + e]),
            limit: () => res(answers),
          });
        next();
      },
      error: (e) => rej(new Error(String(e))),
    })
  );

const RUN = {
  javascript: async (code) => {
    const result = new Function(code)();
    if (result !== undefined) out.push(String(result));
  },

  lua: async (code) => {
    const lua = await engine("lua", LOAD.lua);
    lua.global.set("print", (...a) => out.push(a.map(String).join("\t")));
    await lua.doString(code);
  },

  sql: async (code) => {
    const SQL = await engine("sql", LOAD.sql);
    const db = new SQL.Database();
    const results = db.exec(code);
    for (const r of results) {
      out.push(r.columns.join(" | "));
      for (const row of r.values) out.push(row.map((v) => (v === null ? "NULL" : String(v))).join(" | "));
      out.push("");
    }
    if (!results.length) out.push("OK. The statements ran, and SELECT would show rows here.");
  },

  scheme: async (code) => {
    const B = await engine("scheme", LOAD.scheme);
    const interp = new B.Interpreter((e) => err.push(String(e && e.message ? e.message : e)));
    interp.evaluate(code);
  },

  prolog: async (code) => {
    const p = await engine("prolog", LOAD.prolog);
    const s = p.create(100000);
    s.streams.user_output.stream.put = (t) => { out.push(t); return true; };
    await consultP(s, code);
    if (/(^|\n)\s*main\s*:-/.test(code)) {
      const answers = await queryP(s, "main.");
      // Show bindings such as "X = ann". A plain success adds nothing to what main already printed.
      const bindings = answers.filter((l) => l !== "true" && l !== "false." && !l.startsWith("error"));
      for (const line of bindings) out.push(line);
      if (answers.some((l) => l.startsWith("error"))) out.push(answers.find((l) => l.startsWith("error")));
      else if (answers.length === 1 && answers[0] === "false.") out.push("main failed.");
    } else {
      out.push("Rules loaded. Add a main :- ... rule and the runner will call main.");
    }
  },

  wat: async (code) => {
    const wabt = await engine("wat", LOAD.wat);
    const mod = wabt.parseWat("main.wat", code);
    const bytes = mod.toBinary({}).buffer;
    out.push(`Compiled to ${bytes.byteLength} bytes of WebAssembly.`);
    const { instance } = await WebAssembly.instantiate(bytes, {});
    const names = Object.keys(instance.exports);
    out.push("Exports: " + (names.join(", ") || "none"));
    const fn = instance.exports.main || instance.exports._start;
    if (typeof fn === "function") out.push(`main() returned ${fn()}`);
  },
};

self.onmessage = async (e) => {
  const { id, lang, code } = e.data;
  out.length = 0;
  err.length = 0;
  const t0 = performance.now();
  let error = "";
  try {
    const run = RUN[lang];
    if (!run) throw new Error("This language is not available yet.");
    await run(String(code ?? ""));
  } catch (x) {
    error = String((x && x.message) || x);
  }
  self.postMessage({ id, stdout: out.join("\n"), stderr: err.join("\n"), error, ms: Math.round(performance.now() - t0) });
};
