import { describe, it, expect } from "vitest";
import { visitor, sameOrigin, clientKey } from "../src/lib/qubit-server.js";

const req = (h, url = "https://qubittools-prod.toolsqubit.workers.dev/api/qubit/ip") => new Request(url, { headers: h });
const fwd = { ip: "203.0.113.9", country: "IN", city: "Pune" };

describe("visitor", () => {
  it("uses the forwarded visitor when the key matches", () => {
    const r = req({ "cf-connecting-ip": "2a06:98c0::1", "x-qt-key": "s3cret", "x-qt-visitor": JSON.stringify(fwd) });
    expect(visitor(r, { country: "US" }, { QT_PROXY_KEY: "s3cret" })).toMatchObject({ ip: "203.0.113.9", country: "IN", city: "Pune" });
  });
  it("ignores forwarded data with a wrong or missing key", () => {
    const r = req({ "cf-connecting-ip": "198.51.100.1", "x-qt-key": "nope", "x-qt-visitor": JSON.stringify(fwd) });
    expect(visitor(r, { country: "US" }, { QT_PROXY_KEY: "s3cret" })).toMatchObject({ ip: "198.51.100.1", country: "US" });
    expect(visitor(r, { country: "US" }, {})).toMatchObject({ ip: "198.51.100.1" });
  });
  it("clientKey follows the trusted visitor", () => {
    const r = req({ "cf-connecting-ip": "2a06:98c0::1", "x-qt-key": "k", "x-qt-visitor": JSON.stringify(fwd) });
    expect(clientKey(r, { QT_PROXY_KEY: "k" })).toBe("203.0.113.9");
  });
});

describe("sameOrigin", () => {
  it("accepts the public address when served through the forward", () => {
    expect(sameOrigin(req({ origin: "https://qubittools.bookqubit.com", "sec-fetch-site": "same-origin" }))).toBe(true);
  });
  it("rejects other sites", () => {
    expect(sameOrigin(req({ origin: "https://evil.example", "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(sameOrigin(req({ origin: "https://evil.example" }))).toBe(false);
  });
});
