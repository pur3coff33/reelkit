import { describe, expect, it } from "vitest";
import { CORRIDOR_IN, CRAWL_OUT, TIMOG_QUEUE, queue } from "./paths";

/** Distance from a point to a polyline. */
function off(p: [number, number], path: [number, number][]) {
  let best = Infinity;
  for (let i = 0; i + 1 < path.length; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1], dx = bx - ax, dz = bz - az;
    const k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(p[0] - (ax + k * dx), p[1] - (az + k * dz)));
  }
  return best;
}

describe("people walking a path", () => {
  const o = { speed: 1.2, spacing: 0.8, seed: 4, enter: 0 };

  it("keeps people apart and on the path, in single file", () => {
    for (const path of [CORRIDOR_IN, TIMOG_QUEUE, CRAWL_OUT])
      for (const t of [0, 5, 30]) {
        const q = queue(20, path, t, o);
        for (const p of q) expect(off(p.at, path)).toBeLessThan(0.05);
        for (let i = 0; i < q.length; i++)
          for (let j = i + 1; j < q.length; j++) expect(Math.hypot(q[i].at[0] - q[j].at[0], q[i].at[1] - q[j].at[1])).toBeGreaterThanOrEqual(o.spacing - 0.01);
      }
  });

  it("stops the line at the end of the path, and keeps whoever doesn't fit waiting off it", () => {
    expect(queue(40, CORRIDOR_IN, 300, o).length).toBeLessThan(40);
    const q = queue(12, CORRIDOR_IN, 300, o);
    expect(q.length).toBe(12);
    expect(q.every((p) => !p.walking)).toBe(true);
    const end = CORRIDOR_IN[CORRIDOR_IN.length - 1];
    expect(Math.hypot(q[0].at[0] - end[0], q[0].at[1] - end[1])).toBeLessThan(0.05);
  });

  it("lets nobody in before they enter", () => {
    expect(queue(20, CORRIDOR_IN, 0, { ...o, enter: 2 })).toEqual([]);
    const q = queue(20, CORRIDOR_IN, 3, { ...o, enter: 2 });
    expect(q.length).toBeGreaterThan(0);
    expect(q.every((p) => p.walking)).toBe(true);
  });

  it("faces the way it walks", () => {
    const [p] = queue(1, CORRIDOR_IN, 1, o);
    expect(Math.abs(Math.cos(p.face))).toBeGreaterThan(0.9); // down the corridor, +z
    expect(Math.cos(p.face)).toBeGreaterThan(0);
  });
});
