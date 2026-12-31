// Saves every page as a ready-made file, so Cloudflare sends it without running any code. The Free plan gives a Worker 10 ms
// a page and making one takes ten times that; files are not counted at all.
// Runs after the build (npm run build:cf): starts the finished site here, asks it for every address and writes the answers
// to .open-next/assets. The builder stops everything at 20 minutes, so this stops asking after LONGEST: the pages left over
// (calculators, the end of the list) are then still made by the Worker, as all were before. A page that does not come back whole stops the build, so the live site keeps the version it has.
//   node scripts/ready-pages.mjs [folder] [--only=300] [--servers=2]   --only makes an even sample, for trying it out
import { spawn } from "node:child_process";
import { appendFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { Agent, get } from "node:http";
import { availableParallelism } from "node:os";
import { join } from "node:path";

const OUT = process.argv.slice(2).find((a) => !a.startsWith("--")) || ".open-next/assets";
const ONLY = Number(process.argv.find((a) => a.startsWith("--only="))?.slice(7)) || 0;
const LONGEST = 11 * 60_000;
const MOST_FILES = 20_000; // a Worker on the Free plan
const SERVERS = Number(process.argv.find((a) => a.startsWith("--servers="))?.slice(10)) || Math.max(1, Math.min(4, availableParallelism())), PORT = 3310, started = Date.now();
const said = (t) => console.log(`[ready pages] ${t}`);

const agent = new Agent({ keepAlive: true });
const ask = (port, path) => new Promise((yes, no) => {
  get({ port, path, agent, host: "127.0.0.1", timeout: 60_000 }, (r) => {
    const parts = [];
    r.on("data", (d) => parts.push(d)).on("end", () => yes({ status: r.statusCode, type: r.headers["content-type"] || "", body: Buffer.concat(parts) })).on("error", no);
  }).on("error", no).on("timeout", function () { this.destroy(new Error("too slow")); });
});

const servers = Array.from({ length: SERVERS }, (_, i) =>
  spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT + i)], { env: { ...process.env, QT_READY: "1", NODE_ENV: "production" }, stdio: ["ignore", "ignore", "inherit"] }));
const stop = () => servers.forEach((s) => s.kill());
process.on("exit", stop);

async function ready(port) {
  for (let i = 0; i < 120; i++) {
    try { if ((await ask(port, "/robots.txt")).status === 200) return; } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("The site did not start.");
}

async function main() {
  await Promise.all(servers.map((_, i) => ready(PORT + i)));
  said(`${SERVERS} servers ready, ${Math.round((Date.now() - started) / 1000)} s`);
  const texts = ["/sitemap.xml", "/robots.txt", "/llms.txt", "/llms-full.txt"];
  const map = (await ask(PORT, "/sitemap.xml")).body.toString();
  // The sitemap leaves out pages that share another page's main address, so every tool is asked for by the list itself.
  const { pageNames } = await import("./page-names.mjs");
  let pages = ["/", ...(await pageNames()).map((n) => `/${n}`)];
  const missing = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname).filter((p) => !pages.includes(p));
  if (missing.length) throw new Error(`In the sitemap but not in the list of pages: ${missing.slice(0, 5)}`);
  if (ONLY && pages.length > ONLY) { const step = pages.length / ONLY; pages = Array.from({ length: ONLY }, (_, i) => pages[Math.floor(i * step)]); }

  await mkdir(OUT, { recursive: true });
  const todo = [...texts, ...pages].reverse(), total = todo.length;
  let asked = 0, done = 0, bytes = 0;
  const one = async (port) => {
    for (let path = todo.pop(); path && Date.now() - started < LONGEST; path = todo.pop()) {
      asked++;
      let r = await ask(port, path).catch(() => null);
      if (r?.status !== 200) r = await ask(port, path); // one more try
      const page = !texts.includes(path);
      if (r.status !== 200) throw new Error(`${path} answered ${r.status}`);
      if (page && !(r.type.startsWith("text/html") && r.body.includes("</html>") && r.body.includes('id="main-content"') !== (path === "/admin"))) throw new Error(`${path} did not come back whole`);
      await writeFile(join(OUT, page ? (path === "/" ? "index.html" : `${path.slice(1)}.html`) : path.slice(1)), r.body);
      bytes += r.body.length;
      if (++done % 2000 === 0) said(`${done} of ${total}, ${Math.round((Date.now() - started) / 1000)} s`);
    }
  };
  await Promise.all(servers.flatMap((_, i) => [one(PORT + i), one(PORT + i), one(PORT + i)]));

  if (asked < total) console.warn(`[ready pages] OUT OF TIME: ${total - asked} of ${total} pages were not saved, and the Worker makes them on each visit.`);

  // Files do not pass through next.config.mjs, so its headers are given to them here.
  const { default: config } = await import("../next.config.mjs");
  const rules = await config.headers();
  await appendFile(join(OUT, "_headers"), `\n/*\n${rules[0].headers.map((h) => `  ${h.key}: ${h.value}`).join("\n")}\n`);

  const files = (await readdir(OUT, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).length;
  if (files > MOST_FILES) throw new Error(`${files} files, and the Free plan takes ${MOST_FILES}.`);
  said(`${done} pages, ${Math.round(bytes / 1048576)} MB, ${files} files in all, ${Math.round((Date.now() - started) / 1000)} s`);
}

main().then(() => process.exit(0), (e) => { console.error(`[ready pages] ${e.message}`); process.exit(1); });
