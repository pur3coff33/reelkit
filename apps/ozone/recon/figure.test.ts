import { Matrix4, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { BONES, type Joints, boneMatrices, ends } from "./figure";

const origin = (m: Matrix4) => new Vector3().setFromMatrixPosition(m);
const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

describe("the jointed clay figure", () => {
  it("stands on the floor with its head at a person's height", () => {
    const e = ends({}, { y: 0.9, pitch: 0, roll: 0 });
    for (const f of [e.footL, e.footR]) {
      expect(f.y).toBeGreaterThanOrEqual(0);
      expect(f.y).toBeLessThanOrEqual(0.06);
    }
    expect(e.head.y).toBeGreaterThanOrEqual(1.55);
    expect(e.head.y).toBeLessThanOrEqual(1.62);
  });

  it("raises a hand above its head when the arm swings up", () => {
    const e = ends({ upperArmL: [0, 0, 2.9] }, { y: 0.86, pitch: 0, roll: 0 });
    expect(e.handL.y).toBeGreaterThan(e.head.y);
  });

  it("keeps every bone its length whatever the joints do", () => {
    const r = seeded(7), root = { y: 0.86, pitch: 0, roll: 0 };
    const lengths = (j: Joints) => {
      const m = boneMatrices(j, root, new Matrix4()), e = ends(j, root);
      return [
        origin(m.upperArmL).distanceTo(origin(m.lowerArmL)),
        origin(m.lowerArmL).distanceTo(e.handL),
        origin(m.thighR).distanceTo(origin(m.shinR)),
        origin(m.shinR).distanceTo(e.footR),
      ];
    };
    const rest = lengths({});
    for (let i = 0; i < 5; i++) {
      const j: Joints = {};
      for (const b of BONES) j[b.bone] = [r() * 3 - 1.5, r() * 3 - 1.5, r() * 3 - 1.5];
      lengths(j).forEach((l, k) => expect(l).toBeCloseTo(rest[k], 6));
    }
  });
});
