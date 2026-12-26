// Locks a PDF with a password: the standard security handler, revision 6 (AES-256, ISO 32000-2), with WebCrypto.
// `PDFLib` is the pdf-lib library. The result opens in Acrobat, Chrome, Edge, Firefox, Preview and phones.
const enc = new TextEncoder();
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const cat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of a) { out.set(x, at); at += x.length; } return out; };
const keyOf = (raw) => crypto.subtle.importKey("raw", raw, "AES-CBC", false, ["encrypt"]);
const cbc = async (key, iv, data) => new Uint8Array(await crypto.subtle.encrypt({ name: "AES-CBC", iv }, key, data));
/** WebCrypto always adds a block of padding; the password steps want none, so it is cut off again. */
const cbcBare = async (raw, iv, data) => (await cbc(await keyOf(raw), iv, data)).slice(0, data.length);
const sha = async (bits, data) => new Uint8Array(await crypto.subtle.digest(`SHA-${bits}`, data));

/** Algorithm 2.B: the slow hash that makes guessing passwords expensive. */
export async function slowHash(password, salt, user = new Uint8Array()) {
  let k = await sha(256, cat(password, salt, user));
  for (let i = 0; ; i++) {
    const one = cat(password, k, user), k1 = new Uint8Array(one.length * 64);
    for (let j = 0; j < 64; j++) k1.set(one, j * one.length);
    const e = await cbcBare(k.slice(0, 16), k.slice(16, 32), k1);
    const mod = e.slice(0, 16).reduce((n, b) => n + b, 0) % 3;
    k = await sha([256, 384, 512][mod], e);
    if (i >= 63 && e.at(-1) <= i - 31) return k.slice(0, 32);
  }
}

/** PDF bytes and a password -> locked PDF bytes. */
export async function lockPdf(PDFLib, bytes, password) {
  const { PDFDocument, PDFDict, PDFArray, PDFString, PDFHexString, PDFRawStream, PDFStream, PDFName, PDFNumber, PDFBool } = PDFLib;
  const pass = enc.encode(password.normalize("NFKC")).slice(0, 127);
  if (!pass.length) throw new Error("Type a password first.");
  // Written once without packed objects, so that every text and stream can be reached on its own.
  const plain = await (await PDFDocument.load(bytes)).save({ useObjectStreams: false });
  const doc = await PDFDocument.load(plain, { updateMetadata: false }), ctx = doc.context;
  const fileKey = rand(32), aes = await keyOf(fileKey), zero = new Uint8Array(16);
  const hex = (b) => PDFHexString.of([...b].map((x) => x.toString(16).padStart(2, "0")).join(""));
  const seal = async (data) => { const iv = rand(16); return cat(iv, await cbc(aes, iv, data)); };

  const walk = async (o) => {
    if (o instanceof PDFString || o instanceof PDFHexString) return hex(await seal(o.asBytes()));
    if (o instanceof PDFArray) { for (let i = 0; i < o.size(); i++) { const v = o.get(i), n = await walk(v); if (n !== v) o.set(i, n); } return o; }
    if (o instanceof PDFDict) { for (const [k, v] of o.entries()) { const n = await walk(v); if (n !== v) o.set(k, n); } return o; }
    if (o instanceof PDFStream) {
      await walk(o.dict);
      const data = await seal(o instanceof PDFRawStream ? o.contents : o.getContents());
      o.dict.set(PDFName.of("Length"), PDFNumber.of(data.length));
      return PDFRawStream.of(o.dict, data);
    }
    return o;
  };
  for (const [ref, o] of ctx.enumerateIndirectObjects()) { const n = await walk(o); if (n !== o) ctx.assign(ref, n); }

  // The user password opens the file; the owner password is random, as there is nothing separate to allow.
  const make = async (pw, user) => {
    const check = rand(8), salt = rand(8);
    return [cat(await slowHash(pw, check, user), check, salt), await cbcBare(await slowHash(pw, salt, user), zero, fileKey)];
  };
  const [u, ue] = await make(pass), [o, oe] = await make(enc.encode(btoa(String.fromCharCode(...rand(24)))), u);
  const perms = cat(new Uint8Array([0xfc, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]), enc.encode("Tadb"), rand(4));
  const N = PDFName.of, num = PDFNumber.of;
  const d = ctx.obj({});
  const put = (k, v) => d.set(N(k), v);
  put("Filter", N("Standard")); put("V", num(5)); put("R", num(6)); put("Length", num(256)); put("P", num(-4));
  put("U", hex(u)); put("UE", hex(ue)); put("O", hex(o)); put("OE", hex(oe)); put("Perms", hex(await cbcBare(fileKey, zero, perms)));
  put("StmF", N("StdCF")); put("StrF", N("StdCF")); put("EncryptMetadata", PDFBool.True);
  const cf = ctx.obj({}), std = ctx.obj({});
  std.set(N("CFM"), N("AESV3")); std.set(N("AuthEvent"), N("DocOpen")); std.set(N("Length"), num(32));
  cf.set(N("StdCF"), std); put("CF", cf);
  const id = hex(rand(16)), ids = PDFArray.withContext(ctx); ids.push(id); ids.push(id);
  ctx.trailerInfo.Encrypt = ctx.register(d);
  ctx.trailerInfo.ID = ids;
  return new Uint8Array(await doc.save({ useObjectStreams: false, updateFieldAppearances: false, addDefaultPage: false }));
}
