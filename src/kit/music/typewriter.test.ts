import { describe, expect, it } from "vitest";
import { SR } from "./synth";
import { cutKeystrokes, typeOn, type Typewriter } from "./typewriter";

/** A fake recording: for each time, a quiet click 30 ms early and a loud impact. */
function recording(times: number[], seconds: number) {
  const x = new Float32Array(Math.round(seconds * SR));
  const hit = (at: number, level: number) => {
    const s = Math.round(at * SR);
    for (let i = 0; i < 0.03 * SR; i++) x[s + i] += level * Math.exp(-i / (0.004 * SR)) * Math.sin(i * 0.9);
  };
  for (const t of times) {
    hit(t - 0.03, 0.08);
    hit(t, 0.9);
  }
  return x;
}

describe("typewriter", () => {
  it("cuts the clean keystrokes and skips impacts too close together", () => {
    // 0.5 and 1.0 are clean; 1.6 and 1.66 are a double strike; 2.4 is clean.
    const keys = cutKeystrokes(recording([0.5, 1.0, 1.6, 1.66, 2.4], 3), SR);
    expect(keys).toHaveLength(3);
    for (const k of keys) {
      expect(k.length).toBe(Math.round(0.06 * SR) + Math.round(0.17 * SR));
      expect(k.every(Number.isFinite)).toBe(true);
    }
  });

  it("keeps the clutch click ahead of the impact, with the impact at the lead", () => {
    const [k] = cutKeystrokes(recording([0.5, 1.0], 1.5), SR);
    const lead = Math.round(0.06 * SR);
    const peakAt = k.reduce((best, v, i) => (Math.abs(v) > Math.abs(k[best]) ? i : best), 0);
    expect(Math.abs(peakAt - lead)).toBeLessThan(0.004 * SR);
    const click = k.slice(lead - Math.round(0.035 * SR), lead - Math.round(0.02 * SR)).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(click).toBeGreaterThan(0.01);
  });

  it("strikes once per character, the impact on each time, spaces lighter", () => {
    const key = new Float32Array(100).fill(1), tw: Typewriter = { keys: [key, key], spaces: [key, key], lead: 0.06 };
    const hits: { at: number; gain: number }[] = [];
    typeOn({ add: (_s, at, gain = 1) => hits.push({ at, gain }) }, tw, "a b", [0, 0.1, 0.2], 2);
    expect(hits.map((h) => +h.at.toFixed(3))).toEqual([1.94, 2.04, 2.14]);
    expect(hits[1].gain).toBeLessThan(Math.min(hits[0].gain, hits[2].gain));
    expect(() => typeOn({ add: () => {} }, tw, "ab", [0], 0)).toThrow();
  });
});
