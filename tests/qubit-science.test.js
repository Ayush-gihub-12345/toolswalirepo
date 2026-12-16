import { describe, expect, it } from "vitest";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { cleanSequence, codonToAmino, complement, baseStats, parseGenotype, punnett, reverseComplement, showAs, threeLetter, translate } from "@/lib/qubit/bio.js";
import { ELEMENTS, balanceEquation, molarMass, parseFormula, phConvert, prettyFormula } from "@/lib/qubit/chem.js";
import { emi, loanSchedule, num, percent } from "@/lib/qubit/calc.js";
import { checkIp, formatAddress, mergeCidrs, parseAddress, parseCidr, rangeBlocks } from "@/lib/qubit/ip-match.js";

const mass = (f) => molarMass(parseFormula(f).counts).total;

describe("registry", () => {
  it("lists the new tools in known categories", () => {
    const ids = ["percentage-calculator", "emi-calculator", "dna-sequence-tool", "punnett-square", "molar-mass-calculator", "ph-calculator", "equation-balancer", "ip-in-cidr", "cidr-merge"];
    for (const id of ids) expect(QUBIT_TOOLS.find((t) => t.id === id), id).toBeTruthy();
    expect(TOOL_CATEGORIES.map((c) => c.id)).toEqual(expect.arrayContaining(["calculators", "biology", "chemistry"]));
    expect(QUBIT_TOOLS.filter((t) => t.cat === "chemistry")).toHaveLength(3);
  });
});

describe("calculators", () => {
  it("works out percentages", () => {
    expect(percent("of", 20, 150).value).toBe(30);
    expect(percent("is", 30, 120).value).toBe(25);
    expect(percent("change", 50, 75).value).toBe(50);
    expect(percent("change", 80, 60).value).toBe(-25);
    expect(percent("plus", 10, 200).value).toBeCloseTo(220);
    expect(percent("minus", 10, 200).value).toBeCloseTo(180);
  });
  it("refuses a divide by zero and bad numbers", () => {
    expect(percent("is", 5, 0)).toBeNull();
    expect(percent("change", 0, 5)).toBeNull();
    expect(percent("of", NaN, 5)).toBeNull();
    expect(num("1,25,000")).toBe(125000);
    expect(num("")).toBeNaN();
  });
  it("calculates an EMI", () => {
    expect(emi(500000, 8.5, 240)).toBeCloseTo(4339.12, 2);
    expect(emi(120000, 0, 12)).toBe(10000);
    expect(emi(0, 8, 12)).toBeNaN();
    expect(emi(1000, -1, 12)).toBeNaN();
  });
  it("builds a schedule that pays the loan off", () => {
    const s = loanSchedule(500000, 8.5, 240);
    expect(s.rows).toHaveLength(240);
    expect(s.years).toHaveLength(20);
    expect(s.rows.at(-1).balance).toBeCloseTo(0, 6);
    expect(s.rows.reduce((t, r) => t + r.principal, 0)).toBeCloseTo(500000, 4);
    expect(s.totalPayment).toBeCloseTo(500000 + s.totalInterest, 6);
    expect(loanSchedule(1000, 5, 18).years).toHaveLength(2);
  });
});

describe("biology", () => {
  it("cleans a sequence", () => {
    expect(cleanSequence(">x\nATG gcc\n12 TAA").seq).toBe("ATGGCCTAA");
    expect(cleanSequence("augc")).toMatchObject({ seq: "ATGC", rna: true });
    expect(cleanSequence("ATGX").error).toMatch(/X/);
    expect(cleanSequence("ATU").error).toMatch(/not both/);
    expect(cleanSequence("").seq).toBe("");
  });
  it("complements and reverses", () => {
    expect(complement("ATGC")).toBe("TACG");
    expect(reverseComplement("ATGC")).toBe("GCAT");
    expect(showAs("ATGC", true)).toBe("AUGC");
  });
  it("counts bases", () => {
    const s = baseStats("ATGCGC");
    expect(s.length).toBe(6);
    expect(s.gc).toBeCloseTo(66.67, 1);
    expect(s.tm).toBe(2 * 2 + 4 * 4);
    expect(baseStats("").tm).toBeNull();
  });
  it("translates with the standard code", () => {
    expect(codonToAmino("ATG")).toBe("M");
    expect(codonToAmino("UAA")).toBe("*");
    expect(codonToAmino("xyz")).toBe("?");
    expect(translate("ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG", 0)).toBe("MAIVMGR*KGAR*");
    expect(translate("ATGGCC", 1)).toBe("W");
    expect(translate("AT", 0)).toBe("");
    expect(translate("ATGTAAGGG", 0, true)).toBe("M*");
    expect(threeLetter("M*")).toBe("Met-Stop");
  });
  it("crosses one gene", () => {
    const p = punnett("Aa", "Aa");
    expect(p.total).toBe(4);
    expect(p.genotypes.map((g) => [g.name, g.count])).toEqual([["Aa", 2], ["AA", 1], ["aa", 1]]);
    expect(p.phenotypes.map((g) => g.count)).toEqual([3, 1]);
    expect(punnett("Aa", "aa").phenotypes.map((g) => g.count)).toEqual([2, 2]);
  });
  it("crosses two and three genes", () => {
    const d = punnett("AaBb", "AaBb");
    expect(d.total).toBe(16);
    expect(d.phenotypes.map((g) => g.count)).toEqual([9, 3, 3, 1]);
    expect(punnett("AaBbCc", "AaBbCc").total).toBe(64);
  });
  it("explains bad genotypes", () => {
    expect(parseGenotype("A").error).toBeTruthy();
    expect(parseGenotype("Ab").error).toMatch(/same letter/);
    expect(parseGenotype("AaAa").error).toMatch(/twice/);
    expect(parseGenotype("AaBbCcDd").error).toMatch(/three/);
    expect(punnett("Aa", "Bb").error).toMatch(/same genes/);
    expect(punnett("", "").error).toBe("");
  });
});

describe("chemistry", () => {
  it("knows 118 elements", () => {
    expect(ELEMENTS).toHaveLength(118);
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
    expect(ELEMENTS[0].symbol).toBe("H");
    expect(ELEMENTS[117].symbol).toBe("Og");
  });
  it("finds molar masses", () => {
    expect(mass("H2O")).toBeCloseTo(18.015, 3);
    expect(mass("C6H12O6")).toBeCloseTo(180.156, 3);
    expect(mass("Ca(OH)2")).toBeCloseTo(74.092, 3);
    expect(mass("Al2(SO4)3")).toBeCloseTo(342.132, 3);
    expect(mass("K4[Fe(CN)6]")).toBeCloseTo(368.345, 3);
    expect(mass("CuSO4.5H2O")).toBeCloseTo(249.677, 3);
    expect(mass("CuSO4·5H2O")).toBeCloseTo(249.677, 3);
  });
  it("tells Co from CO and rejects bad formulas", () => {
    expect(parseFormula("Co").counts).toEqual({ Co: 1 });
    expect(parseFormula("CO").counts).toEqual({ C: 1, O: 1 });
    expect(parseFormula("Xx2").error).toMatch(/not an element/);
    expect(parseFormula("Ca(OH").error).toMatch(/not closed/);
    expect(parseFormula("Ca(OH))").error).toMatch(/match/);
    expect(parseFormula("H2O!").error).toBeTruthy();
    expect(parseFormula("").error).toBe("");
  });
  it("gives mass percent that adds to 100", () => {
    const m = molarMass(parseFormula("NaCl").counts);
    expect(m.rows.reduce((t, r) => t + r.percent, 0)).toBeCloseTo(100, 6);
  });
  it("writes subscripts", () => {
    expect(prettyFormula("H2O")).toBe("H₂O");
    expect(prettyFormula("2 H2 + O2 → 2 H2O")).toBe("2 H₂ + O₂ → 2 H₂O");
    expect(prettyFormula("Ca(OH)2")).toBe("Ca(OH)₂");
  });
  it("converts pH", () => {
    expect(phConvert("pH", 7)).toMatchObject({ pH: 7, pOH: 7, kind: "Neutral" });
    expect(phConvert("H", 1e-3).pH).toBeCloseTo(3, 9);
    expect(phConvert("OH", 0.01).pH).toBeCloseTo(12, 9);
    expect(phConvert("pOH", 4).pH).toBe(10);
    expect(phConvert("pH", 2).kind).toBe("Acidic");
    expect(phConvert("pH", 11).kind).toMatch(/Basic/);
    expect(phConvert("H", 0).error).toBeTruthy();
    expect(phConvert("pH", NaN).error).toBe("");
    expect(phConvert("pH", 15).outside).toBe(true);
  });
  it("balances equations", () => {
    const t = (s) => balanceEquation(s).text;
    expect(t("H2 + O2 -> H2O")).toBe("2 H2 + O2 → 2 H2O");
    expect(t("Fe + O2 -> Fe2O3")).toBe("4 Fe + 3 O2 → 2 Fe2O3");
    expect(t("C3H8 + O2 -> CO2 + H2O")).toBe("C3H8 + 5 O2 → 3 CO2 + 4 H2O");
    expect(t("KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O")).toBe("2 KMnO4 + 16 HCl → 2 KCl + 2 MnCl2 + 5 Cl2 + 8 H2O");
    expect(t("Na + Cl2 = NaCl")).toBe("2 Na + Cl2 → 2 NaCl");
    expect(t("Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O")).toBe("3 Ca(OH)2 + 2 H3PO4 → Ca3(PO4)2 + 6 H2O");
  });
  it("explains equations that cannot be balanced", () => {
    expect(balanceEquation("CH4 + O2 -> CO2").error).toMatch(/only on one side/);
    expect(balanceEquation("H2O -> H2O2").error).toMatch(/cannot be balanced/);
    expect(balanceEquation("H2 O2").error).toMatch(/arrow/);
    expect(balanceEquation("Xx + O2 -> XxO").error).toMatch(/not an element/);
    expect(balanceEquation("").error).toBe("");
  });
});

describe("ip lists", () => {
  it("parses addresses and blocks", () => {
    expect(parseAddress("10.0.0.1")).toMatchObject({ v: 4, value: 167772161n });
    expect(parseAddress("2001:db8::1").v).toBe(6);
    expect(parseAddress("999.1.1.1")).toBeNull();
    expect(formatAddress(6, parseAddress("2001:0db8:0000:0000:0000:0000:0000:0001").value)).toBe("2001:db8::1");
    const c = parseCidr("10.1.2.3/8");
    expect(c.start).toBe(167772160n); // host bits cleared
    expect(parseCidr("10.0.0.0/33")).toBeNull();
    expect(parseCidr("1.2.3.4")).toMatchObject({ prefix: 32 });
  });
  it("checks membership across both families", () => {
    const r = checkIp("10.1.2.3", "10.0.0.0/8\n192.168.0.0/16 # home\n2001:db8::/32 junk");
    expect(r.matches).toBe(1);
    expect(r.results.map((x) => x.match)).toEqual([true, false, false, false]);
    expect(r.results[3].valid).toBe(false);
    expect(checkIp("2001:db8::5", "2001:db8::/32").matches).toBe(1);
    expect(checkIp("10.0.0.1", "2001:db8::/32").matches).toBe(0); // an IPv4 address never matches an IPv6 block
    expect(checkIp("nope", "10.0.0.0/8").error).toBeTruthy();
    expect(checkIp("", "10.0.0.0/8").error).toBe("");
    expect(checkIp("10.0.0.0", "10.0.0.0/8").matches).toBe(1);
    expect(checkIp("10.255.255.255", "10.0.0.0/8").matches).toBe(1);
    expect(checkIp("11.0.0.0", "10.0.0.0/8").matches).toBe(0);
  });
  it("splits a range into blocks", () => {
    const blocks = rangeBlocks(4, 32, parseAddress("10.0.0.5").value, parseAddress("10.0.0.10").value);
    expect(blocks.map((b) => `${formatAddress(4, b.start)}/${b.prefix}`)).toEqual(["10.0.0.5/32", "10.0.0.6/31", "10.0.0.8/31", "10.0.0.10/32"]);
    expect(rangeBlocks(4, 32, 0n, 0xffffffffn)).toHaveLength(1);
  });
  it("merges blocks", () => {
    const r = mergeCidrs("10.0.0.0/25 10.0.0.128/25 10.0.1.0/24 192.168.1.5 192.168.1.4 2001:db8::/33 2001:db8:8000::/33 junk");
    expect(r.blocks).toEqual(["10.0.0.0/23", "192.168.1.4/31", "2001:db8::/32"]);
    expect(r.bad).toEqual(["junk"]);
    expect(r.after).toBe(3);
    expect(r.addresses4).toBe(514n);
    expect(mergeCidrs("10.0.0.0/8 10.1.0.0/16").blocks).toEqual(["10.0.0.0/8"]);
    expect(mergeCidrs("").after).toBe(0);
  });
});
