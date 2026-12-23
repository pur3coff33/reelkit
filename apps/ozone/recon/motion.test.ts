import { describe, expect, it } from "vitest";
import { BONES, ends } from "./figure";
import { type Motion, blend, cadence, pose } from "./motion";

const MOTIONS: Motion[] = ["idle", "walk", "dance", "push", "fall", "crawl", "lie", "carry", "kneel", "dj"];
const near = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 6));
// A bone left out of `joints` is at rest, the same as [0, 0, 0].
const flat = (p: ReturnType<typeof pose>) => [p.root.y, p.root.pitch, p.root.roll, ...BONES.flatMap((b) => p.joints[b.bone] ?? [0, 0, 0])];
const endsOf = (p: ReturnType<typeof pose>) => ends(p.joints, p.root);

describe("motions", () => {
  it("walks in a cycle, feet taking turns on the floor", () => {
    const seed = 3, T = 1 / cadence(seed);
    for (const t of [0.13, 0.71, 2.4]) near(flat(pose({ motion: "walk", t, seed })), flat(pose({ motion: "walk", t: t + T, seed })));
    let left = 0;
    const n = 40;
    for (let i = 0; i < n; i++) {
      const e = endsOf(pose({ motion: "walk", t: (i + 0.5) * (T / n), seed }));
      if (e.footL.y < e.footR.y) left++;
    }
    expect(left).toBeGreaterThan(n * 0.3);
    expect(left).toBeLessThan(n * 0.7);
    const a = pose({ motion: "walk", t: 0, seed }).advance;
    expect(a).toBeGreaterThanOrEqual(1.0);
    expect(a).toBeLessThanOrEqual(1.5);
  });

  // The cold open's friends on Timog (2026-12-04, "walking to the bar smoking, laughing"): 1 smokes as he walks, the
  // cigarette now and then at his mouth; 2 laughs, head thrown back now and then.
  it("walks smoking: the right hand at the mouth now and then, low the rest of the time", () => {
    const seed = 6, hand = (t: number) => { const e = endsOf(pose({ motion: "walk", t, seed, variant: 1 })); return Math.hypot(e.handR.x - e.head.x, e.handR.y - (e.head.y - 0.06), e.handR.z - (e.head.z + 0.1)); }; // to the mouth
    const d = Array.from({ length: 120 }, (_, i) => hand(i * 0.1));
    expect(Math.min(...d)).toBeLessThan(0.12);
    expect(d.filter((x) => x > 0.3).length).toBeGreaterThan(d.length / 2);
  });

  it("walks laughing: the head thrown back now and then", () => {
    const seed = 6, tilt = (t: number) => { const e = endsOf(pose({ motion: "walk", t, seed, variant: 2 })); return e.head.z - e.pelvis.z; };
    const z = Array.from({ length: 120 }, (_, i) => tilt(i * 0.1)), plain = Array.from({ length: 120 }, (_, i) => { const e = endsOf(pose({ motion: "walk", t: i * 0.1, seed })); return e.head.z - e.pelvis.z; });
    expect(Math.min(...z)).toBeLessThan(Math.min(...plain) - 0.04);
  });

  it("falls from the push to the floor", () => {
    const end = pose({ motion: "fall", t: 1.3, seed: 5, k: 1 });
    expect(end.root.y).toBeLessThan(0.3);
    expect(end.advance).toBe(0);
    near(flat(pose({ motion: "fall", t: 1.3, seed: 5, k: 0 })), flat(pose({ motion: "push", t: 1.3, seed: 5 })));
  });

  it("crawls on hands and knees, each hand finding the floor", () => {
    const seed = 2, p0 = pose({ motion: "crawl", t: 0, seed });
    expect(p0.root.pitch).toBeGreaterThan(1.2);
    expect(p0.root.pitch).toBeLessThan(1.7);
    expect(p0.advance).toBeGreaterThanOrEqual(0.2);
    expect(p0.advance).toBeLessThanOrEqual(0.5);
    const T = 1 / cadence(seed, "crawl");
    let minL = Infinity, minR = Infinity;
    for (let i = 0; i < 40; i++) {
      const e = endsOf(pose({ motion: "crawl", t: (i / 40) * T, seed }));
      minL = Math.min(minL, e.handL.y);
      minR = Math.min(minR, e.handR.y);
    }
    expect(minL).toBeLessThan(0.05);
    expect(minR).toBeLessThan(0.05);
  });

  it("lies still and low", () => {
    const e = endsOf(pose({ motion: "lie", t: 4, seed: 9 }));
    for (const v of [e.head, e.handL, e.handR, e.footL, e.footR]) expect(v.y).toBeLessThan(0.35);
  });

  it("is the same person for the same seed, and a different one for another", () => {
    near(flat(pose({ motion: "dance", t: 1.7, seed: 4 })), flat(pose({ motion: "dance", t: 1.7, seed: 4 })));
    expect(flat(pose({ motion: "idle", t: 0, seed: 1 }))).not.toEqual(flat(pose({ motion: "idle", t: 0, seed: 2 })));
  });

  it("stays finite and above the floor whatever it's asked", () => {
    for (const motion of MOTIONS)
      for (const t of [-3, 0, 1e4])
        for (const k of [-1, 0, 2]) {
          const p = pose({ motion, t, seed: 11, k });
          for (const v of flat(p)) expect(Number.isFinite(v), `${motion} t=${t} k=${k}`).toBe(true);
          const e = endsOf(p);
          for (const f of [e.footL, e.footR, e.handL, e.handR, e.head]) expect(f.y, `${motion} t=${t} k=${k}`).toBeGreaterThanOrEqual(-0.01);
        }
  });

  it("blends two motions, ending on each", () => {
    const a = { motion: "walk" as const, t: 0.4, seed: 6 }, b = { motion: "idle" as const, t: 0.4, seed: 6 };
    near(flat(blend(a, b, 0)), flat(pose(a)));
    near(flat(blend(a, b, 1)), flat(pose(b)));
  });
});
