// The name of every page of the site, read from the routing itself.
import { build } from "esbuild";

export async function pageNames() {
  const r = await build({ stdin: { contents: 'export { PAGES } from "./src/lib/routing.js";', resolveDir: process.cwd() }, bundle: true, write: false, format: "esm", alias: { "@": "./src" }, logLevel: "error" });
  const { PAGES } = await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
  return [...PAGES, "admin"];
}
