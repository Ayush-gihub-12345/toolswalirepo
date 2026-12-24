// One 7-Zip job per message, off the page's own thread.
importScripts("7zz.umd.js", "7z-run.js");
self.onmessage = async (e) => {
  try { self.postMessage({ ok: true, out: await self.run7z(self.SevenZip, e.data, { locateFile: (name) => `/vendor/qubit/${name}` }) }); }
  catch (err) { self.postMessage({ ok: false, error: String((err && err.message) || err) }); }
};
