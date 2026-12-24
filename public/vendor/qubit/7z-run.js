// Runs one 7-Zip job on files held in memory. Used by the worker next to it and by the tests.
(function (root) {
  function walk(FS, dir, base, out) {
    for (const name of FS.readdir(dir)) {
      if (name === "." || name === "..") continue;
      const path = `${dir}/${name}`, mode = FS.lstat(path).mode;
      if (FS.isDir(mode)) walk(FS, path, `${base}${name}/`, out);
      else if (FS.isFile(mode)) out.push({ name: base + name, data: FS.readFile(path) });
    }
    return out;
  }
  function makeDirs(FS, path) {
    let at = "";
    for (const part of path.split("/").filter(Boolean)) { at += `/${part}`; try { FS.mkdir(at); } catch { /* there already */ } }
  }
  /**
   * job: { op: "extract", archive: Uint8Array, password } -> [{ name, data }]
   *      { op: "create", files: [{ name, data }], format: "7z" | "zip", password } -> Uint8Array
   */
  async function run(SevenZip, job, options) {
    const log = [];
    const seven = await SevenZip({ ...options, print: (l) => log.push(l), printErr: (l) => log.push(l), stdin: () => null });
    const FS = seven.FS;
    const call = (args) => {
      let code;
      try { code = seven.callMain(args); } catch (e) { code = e && typeof e.status === "number" ? e.status : 2; }
      if (code && code !== 1) {
        const text = log.join("\n");
        if (/wrong password|encrypted archive|Data Error in encrypted/i.test(text)) throw new Error(job.password ? "Wrong password." : "This archive needs a password.");
        if (/Cannot open the file as|Is not archive/i.test(text)) throw new Error("This is not an archive that can be opened, or it is damaged.");
        throw new Error("7-Zip could not finish. The archive may be damaged or too big for this device.");
      }
    };
    // -p with nothing after it stops 7-Zip from waiting for a typed password.
    const pass = `-p${job.password || ""}`;
    if (job.op === "extract") {
      FS.writeFile("/in.bin", job.archive);
      FS.mkdir("/out");
      call(["x", "/in.bin", "-o/out", "-y", pass]);
      let files = walk(FS, "/out", "", []);
      // A .tar.gz or .tar.xz holds one .tar, which is opened too.
      if (files.length === 1 && files[0].data.length > 262 && String.fromCharCode(...files[0].data.subarray(257, 262)) === "ustar") {
        FS.writeFile("/in.tar", files[0].data);
        FS.mkdir("/tar");
        call(["x", "/in.tar", "-o/tar", "-y", pass]);
        files = walk(FS, "/tar", "", []);
      }
      if (!files.length) throw new Error("No files were found in this archive.");
      return files;
    }
    FS.mkdir("/src");
    for (const f of job.files) {
      const path = f.name.split("/").filter((p) => p && p !== "." && p !== "..").join("/") || "file";
      makeDirs(FS, `/src/${path}`.replace(/\/[^/]*$/, ""));
      FS.writeFile(`/src/${path}`, f.data);
    }
    FS.chdir("/src");
    const args = ["a", `-t${job.format}`, `/out.${job.format}`, ".", "-y"];
    if (job.password) args.push(pass, ...(job.format === "7z" ? ["-mhe=on"] : ["-mem=AES256"]));
    call(args);
    return FS.readFile(`/out.${job.format}`);
  }
  if (typeof module !== "undefined" && module.exports) module.exports = run;
  else root.run7z = run;
})(typeof self !== "undefined" ? self : globalThis);
