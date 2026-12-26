import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import * as S from "@/components_qubittools/tools/simulator_tools/sim-tools.jsx";
import { SIM_TOOLS } from "@/lib/qubit-tools-sim.js";

// The screens only need the two helpers below from utils.js, whose other half loads a browser-only PDF file.
vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));

// The components are written for Next's automatic JSX; here they need React in scope.
vi.stubGlobal("React", React);

const SHOWN = {
  "random-walk-simulator": "RandomWalkSimulator", "game-of-life-simulator": "GameOfLife", "pi-monte-carlo-simulator": "PiSimulator",
  "queue-simulator": "QueueSimulator", "projectile-motion-simulator": "ProjectileSimulator", "pendulum-simulator": "PendulumSimulator",
  "orbit-simulator": "OrbitSimulator", "collision-simulator": "CollisionSimulator", "sip-monte-carlo-simulator": "SipSimulator",
  "debt-snowball-vs-avalanche-simulator": "DebtSimulator", "stock-price-path-simulator": "PricePathSimulator",
  "cpu-scheduling-simulator": "CpuSchedulingSimulator", "page-replacement-simulator": "PageReplacementSimulator",
  "disk-scheduling-simulator": "DiskSchedulingSimulator", "sorting-algorithm-visualizer": "SortingVisualizer",
};

describe("simulator screens", () => {
  it("has a screen for every simulator in the registry", () => {
    expect(SIM_TOOLS.map((t) => t.id).sort()).toEqual(Object.keys(SHOWN).sort());
    for (const name of Object.values(SHOWN)) expect(typeof S[name], name).toBe("function");
  });
  for (const [id, name] of Object.entries(SHOWN)) {
    it(`${id} draws its first result without NaN, undefined or an error note`, () => {
      const html = renderToString(React.createElement(S[name]));
      expect(html.length, id).toBeGreaterThan(500);
      expect(html, id).not.toMatch(/NaN|undefined|Infinity/);
      expect(html, id).not.toMatch(/role="alert"/);
    });
  }
});
