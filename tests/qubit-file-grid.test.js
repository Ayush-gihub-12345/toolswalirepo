// Ordering the files of a merge: the two things a person can do to the list, kept apart from the screen so they can be
// checked on their own.
import { describe, expect, it } from "vitest";
import { byName, moveTo } from "@/components_qubittools/tools/pdf_tools/file-grid.jsx";

const of = (...names) => names.map((n, i) => ({ id: `i${i}`, file: { name: n, size: 10 } }));
const names = (l) => l.map((x) => x.file.name);

describe("putting the files in order", () => {
  it("moves a file to where it was dropped", () => {
    const l = of("a", "b", "c", "d");
    expect(names(moveTo(l, 0, 2))).toEqual(["b", "c", "a", "d"]); // dragged down
    expect(names(moveTo(l, 3, 1))).toEqual(["a", "d", "b", "c"]); // dragged up
    expect(names(moveTo(l, 0, 3))).toEqual(["b", "c", "d", "a"]); // to the end
  });

  it("leaves the list alone when the move goes nowhere or off the end", () => {
    const l = of("a", "b", "c");
    expect(moveTo(l, 1, 1)).toBe(l);
    expect(moveTo(l, -1, 1)).toBe(l);
    expect(moveTo(l, 0, 3)).toBe(l);
    expect(moveTo(l, 5, 0)).toBe(l);
  });

  it("never loses or repeats a file, wherever it is dropped", () => {
    const l = of("a", "b", "c", "d", "e");
    for (let from = 0; from < 5; from += 1) {
      for (let to = 0; to < 5; to += 1) {
        const out = moveTo(l, from, to);
        expect(out, `${from}->${to}`).toHaveLength(5);
        expect(new Set(names(out)).size, `${from}->${to}`).toBe(5);
      }
    }
  });

  it("orders by name the way a person reads numbers", () => {
    // Plain text sorting puts file-10 before file-2, which is not what anyone means.
    expect(names(byName(of("file-10.pdf", "file-2.pdf", "file-1.pdf")))).toEqual(["file-1.pdf", "file-2.pdf", "file-10.pdf"]);
    expect(names(byName(of("B.pdf", "a.pdf", "C.pdf")))).toEqual(["a.pdf", "B.pdf", "C.pdf"]);
  });

  it("does not change the list it was given", () => {
    const l = of("b", "a");
    const sorted = byName(l);
    expect(names(l)).toEqual(["b", "a"]);
    expect(names(sorted)).toEqual(["a", "b"]);
  });
});
