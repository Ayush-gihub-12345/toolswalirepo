import { describe, expect, it } from "vitest";
import { changeCells, clean, dateOrder, guessKind, phone, plainNumber, properName, readDate, standardRows, writeDate } from "@/lib/qubit/table-clean.js";

describe("cleaning up a table", () => {
  it("writes names properly", () => {
    for (const [a, b] of [["ravi KUMAR", "Ravi Kumar"], ["  meera   o'neil ", "Meera O'Neil"], ["anne-MARIE mcdonald", "Anne-Marie McDonald"], ["a.k. rao", "A.K. Rao"], ["john VAN DER berg iii", "John van der Berg III"], ["josé ñáñez", "José Ñáñez"], ["रवि कुमार", "रवि कुमार"], ["d'souza", "D'Souza"], ["dr. asha", "Dr. Asha"]]) expect(properName(a), a).toBe(b);
  });
  it("brings phones to one form and leaves what is not a phone", () => {
    expect(phone("98765-43210", "+91")).toBe("+919876543210"); expect(phone("098765 43210", "91")).toBe("+919876543210"); expect(phone("919876543210", "91")).toBe("+919876543210");
    expect(phone("+44 20 7946 0958", "91")).toBe("+442079460958"); expect(phone("98765 43210")).toBe("9876543210"); expect(phone("9123456789", "91")).toBe("+919123456789");
    for (const x of ["n/a", "12", "call Ravi 9876543210"]) expect(phone(x, "91")).toBe(x);
  });
  it("reads dates, and never makes one up", () => {
    for (const [a, b] of [["12/3/2024", "2024-03-12"], ["2024-1-5", "2024-01-05"], ["7 Aug 2022", "2022-08-07"], ["March 3rd, 2021", "2021-03-03"], ["25-11-23", "2023-11-25"]]) expect(writeDate(readDate(a)), a).toBe(b);
    for (const x of ["31/02/2024", "hello", "12", "40/40/2024", "7 Foo 2022", ""]) expect(readDate(x), x).toBeNull();
    expect(dateOrder(["1/2/2024", "3/25/2024"])).toBe("mdy"); expect(dateOrder(["1/2/2024"])).toBe("dmy"); expect(clean("3/4/2024", "date", { order: "mdy", format: "text" })).toBe("4 Mar 2024");
  });
  it("strips numbers only when it is sure", () => {
    for (const [a, b] of [["₹1,20,000", "120000"], ["$ 2,300.50", "2300.50"], ["(450)", "-450"], ["Rs. 99", "99"], ["1.234,56", "1.234,56"], ["12 kg", "12 kg"], ["007", "007"]]) expect(plainNumber(a), a).toBe(b);
  });
  it("runs the other rules", () => {
    expect(clean(" a \u00a0 b ", "spaces")).toBe("a b"); expect(clean("José", "accents")).toBe("Jose"); expect(clean("रवि", "accents")).toBe("रवि"); expect(clean("y", "yesno")).toBe("Yes"); expect(clean("maybe", "yesno")).toBe("maybe");
    expect(clean("Verma, Asha", "flip")).toBe("Asha Verma"); expect(clean("a.b a.b", "replace", { find: ".", to: "$&" })).toBe("a$&b a$&b"); expect(clean("", "fill", { text: "x" })).toBe("x"); expect(clean("", "before", { text: "x" })).toBe("");
    const d = new Date(2024, 2, 12); expect(clean(d, "upper")).toBe(d); expect(clean(5, "name")).toBe(5); expect(clean(d, "date", { format: "dmy" })).toBe("12/03/2024");
  });
  it("changes only the chosen cells", () => {
    const rows = [["a", "b"], ["c", "D"]], r = changeCells(rows, (i, c) => c === 1, (v) => clean(v, "upper"));
    expect(r.rows).toEqual([["a", "B"], ["c", "D"]]); expect([...r.changed]).toEqual(["0:1"]); expect(r.rows[1]).toBe(rows[1]); expect(rows[0][1]).toBe("b");
  });
  it("knows what the columns hold and makes them standard", () => {
    const head = ["Full name", "E-mail", "Mobile", "City", "Joined", "Amount", "Paid", "PIN", "Notes", "Username"], rows = [["ravi KUMAR", "R@X.COM", "98765 43210", "pune", "12/3/2024", "₹1,200", "y", "041001", "came  late", "RaviK"], ["asha", "a@x.com", "9123456789", "DELHI", "25/12/2023", "50", "no", "110001", "Fine", "Asha_1"]];
    const kinds = head.map((h, c) => guessKind(h, rows.map((r) => r[c])));
    expect(kinds).toEqual(["name", "email", "phone", "title", "date", "number", "yesno", "spaces", "spaces", ""]);
    expect(standardRows(rows, kinds, { code: "91", format: "ymd" }).rows[0]).toEqual(["Ravi Kumar", "r@x.com", "+919876543210", "Pune", "2024-03-12", "1200", "Yes", "041001", "came late", "RaviK"]);
    expect(guessKind("Product name", ["iPhone 15"])).toBe("spaces"); expect(guessKind("x", [])).toBe("");
  });
});
