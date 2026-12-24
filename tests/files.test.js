import { describe, expect, it } from "vitest";
import { checksum, decryptFile, duplicates, editZip, encryptFile, fileType, gunzip, gzip, join, listZip, makeTar, mergeZips, partsOrder, readTar, renameFiles, safePath, splitBytes, splitZip, unpack, zipFiles } from "@/lib/qubit/files.js";

const text = (s) => new TextEncoder().encode(s);
const read = (b) => new TextDecoder().decode(b);
const two = [{ name: "a.txt", data: text("hello ".repeat(200)) }, { name: "b.txt", data: text("world") }];

describe("archives", () => {
  it("zips, lists and unpacks", async () => {
    const list = listZip(await zipFiles(two));
    expect(list.map((e) => [e.name, e.size, e.method])).toEqual([["a.txt", 1200, 8], ["b.txt", 5, 0]]);
    expect(read(await unpack(list[1]))).toBe("world");
  });
  it("adds, removes, merges and splits", async () => {
    const zip = await zipFiles(two);
    expect(listZip(await editZip(zip, { remove: new Set(["a.txt"]), add: [{ name: "c.txt", data: text("new") }] })).map((e) => e.name)).toEqual(["b.txt", "c.txt"]);
    expect(listZip(mergeZips([zip, zip])).map((e) => e.name)).toEqual(["a.txt", "b.txt", "a (2).txt", "b (2).txt"]);
    expect(splitZip(zip, 60)).toHaveLength(2);
    expect(splitZip(zip, 10000)).toHaveLength(1);
  });
  it("keeps names inside their folder and rejects damage", async () => {
    expect(safePath("../../etc/passwd")).toBe("etc/passwd");
    const list = listZip(await zipFiles(two));
    await expect(unpack({ ...list[0], size: 10 })).rejects.toThrow();
    expect(() => listZip(text("not a zip"))).toThrow();
  });
  it("reads GZIP and TAR", async () => {
    expect(read(await gunzip(await gzip(text("abc"))))).toBe("abc");
    const tar = makeTar(two);
    expect((await readTar(tar)).map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
    expect(read((await readTar(await gzip(tar)))[1].data)).toBe("world");
  });
});

describe("files", () => {
  it("encrypts and opens only with the right password", async () => {
    const sealed = await encryptFile("secret.txt", text("top"), "long password", 1000);
    const open = await decryptFile(sealed, "long password");
    expect([open.name, read(open.data)]).toEqual(["secret.txt", "top"]);
    await expect(decryptFile(sealed, "wrong password")).rejects.toThrow("Wrong password");
    sealed[sealed.length - 1] ^= 1;
    await expect(decryptFile(sealed, "long password")).rejects.toThrow();
    await expect(encryptFile("x", text("y"), "short")).rejects.toThrow();
  });
  it("splits into parts that join back", () => {
    const parts = splitBytes("v.bin", text("0123456789"), 4);
    const set = partsOrder([parts[2].name, parts[0].name, parts[1].name]);
    expect(set).toEqual({ name: "v.bin", order: [1, 2, 0] });
    expect(read(join(set.order.map((i) => [parts[2], parts[0], parts[1]][i].data)))).toBe("0123456789");
    expect(() => partsOrder(["v.bin.part002"])).toThrow();
  });
  it("finds duplicates, renames and names types", async () => {
    expect(await duplicates([...two, { name: "c", data: text("world") }])).toEqual([[1, 2]]);
    expect(renameFiles(["IMG 1.JPG", "IMG 2.JPG"], { pattern: "trip-{n}" })).toEqual(["trip-1.JPG", "trip-2.JPG"]);
    expect(renameFiles(["a.txt", "b.txt"], { pattern: "same" })).toEqual(["same.txt", "same (2).txt"]);
    expect(fileType("photo.txt", new Uint8Array([0xff, 0xd8, 0xff, 0]))).toMatchObject({ type: "JPEG picture", matches: false });
    expect(await checksum(text("abc"))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});
