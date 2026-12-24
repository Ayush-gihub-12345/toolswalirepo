import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { makeRar } from "@/lib/qubit/rar-sample.js";

const require = createRequire(import.meta.url);
const SevenZip = require("../public/vendor/qubit/7zz.umd.js");
const run = require("../public/vendor/qubit/7z-run.js");
const options = { wasmBinary: readFileSync("public/vendor/qubit/7zz.wasm") };
const text = (s) => new TextEncoder().encode(s);
const files = [{ name: "a.txt", data: text("hello ".repeat(100)) }, { name: "sub/b.txt", data: text("world") }];
const plain = (list) => list.map((f) => [f.name, new TextDecoder().decode(f.data)]).sort();

describe("7-Zip", () => {
  it("creates and extracts 7z and zip", async () => {
    for (const format of ["7z", "zip"]) {
      const archive = await run(SevenZip, { op: "create", files, format }, options);
      expect(plain(await run(SevenZip, { op: "extract", archive }, options))).toEqual(plain(files));
    }
  }, 30000);
  it("locks with a password", async () => {
    const archive = await run(SevenZip, { op: "create", files, format: "7z", password: "secret pass" }, options);
    await expect(run(SevenZip, { op: "extract", archive }, options)).rejects.toThrow(/password/i);
    await expect(run(SevenZip, { op: "extract", archive, password: "nope" }, options)).rejects.toThrow(/password/i);
    expect(await run(SevenZip, { op: "extract", archive, password: "secret pass" }, options)).toHaveLength(2);
  }, 30000);
  it("opens the sample RAR", async () => {
    expect(plain(await run(SevenZip, { op: "extract", archive: makeRar(files) }, options))).toEqual(plain(files));
  }, 30000);
  it("says when something is not an archive", async () => {
    await expect(run(SevenZip, { op: "extract", archive: text("just words") }, options)).rejects.toThrow(/not an archive/);
  }, 30000);
});
