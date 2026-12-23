import { describe, expect, it } from "vitest";
import { rasterDepth } from "./depth";

const at = (r: Uint8ClampedArray, w: number, x: number, y: number) => r[y * w + x];

describe("rasterDepth", () => {
  it("fills an empty recipe with its base", () => {
    const r = rasterDepth({ base: 0.2, shapes: [] }, 8, 6);
    expect(r.length).toBe(48);
    expect([...r].every((v) => v === 51)).toBe(true);
  });

  it("runs a ramp from far at y0 to near at y1, monotonic", () => {
    const w = 4, h = 101;
    const r = rasterDepth({ base: 0, shapes: [{ kind: "ramp", y0: 0.4, y1: 1, near: 0.9, far: 0.1 }] }, w, h);
    // 0.1 and 0.9 of 255 are halves (25.5, 229.5): floating point lands either side, so allow ±1.
    expect(Math.abs(at(r, w, 0, 0) - 26)).toBeLessThanOrEqual(1);
    expect(Math.abs(at(r, w, 0, h - 1) - 230)).toBeLessThanOrEqual(1);
    for (let y = 1; y < h; y++) expect(at(r, w, 2, y)).toBeGreaterThanOrEqual(at(r, w, 2, y - 1));
  });

  it("paints a hard polygon at its depth over the base", () => {
    const w = 100, h = 100;
    const sq: [number, number][] = [[0.3, 0.3], [0.7, 0.3], [0.7, 0.7], [0.3, 0.7]];
    const r = rasterDepth({ base: 0, shapes: [{ kind: "poly", pts: sq, depth: 1, feather: 0 }] }, w, h);
    expect(at(r, w, 50, 50)).toBe(255);
    expect(at(r, w, 10, 10)).toBe(0);
    expect(at(r, w, 90, 50)).toBe(0);
  });

  it("feathers a polygon's edge through the middle value", () => {
    const w = 200, h = 200;
    const sq: [number, number][] = [[0.3, 0.3], [0.7, 0.3], [0.7, 0.7], [0.3, 0.7]];
    const r = rasterDepth({ base: 0, shapes: [{ kind: "poly", pts: sq, depth: 1, feather: 0.05 }] }, w, h);
    const edge = at(r, w, 140, 100); // x = 0.7, on the right edge
    expect(edge).toBeGreaterThan(100);
    expect(edge).toBeLessThan(156);
    expect(at(r, w, 100, 100)).toBe(255);
    expect(at(r, w, 170, 100)).toBe(0);
  });
});
