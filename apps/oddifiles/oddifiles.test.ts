import { describe, expect, it } from "vitest";
import { CASES, FRAME, INTRO, project } from "./cases";
import { cutClip } from "./clips";

describe("the cases on the map", () => {
  it("all sit inside the frame with room around them", () => {
    for (const c of CASES) {
      const [x, y] = project(c.lonLat);
      expect(x).toBeGreaterThanOrEqual(120);
      expect(x).toBeLessThanOrEqual(FRAME.w - 120);
      expect(y).toBeGreaterThanOrEqual(120);
      expect(y).toBeLessThanOrEqual(FRAME.h - 120);
    }
  });

  it("drop their pins on time: at least 0.6 s apart, the last by 3.8 s", () => {
    expect(INTRO.pins.length).toBe(CASES.length);
    INTRO.pins.slice(1).forEach((t, i) => expect(t - INTRO.pins[i]).toBeGreaterThanOrEqual(0.6));
    expect(INTRO.pins[INTRO.pins.length - 1]).toBeLessThanOrEqual(3.8);
  });
});

describe("cutting a case's clip", () => {
  it("says which film to render when its video is missing", async () => {
    const missing = { ...CASES[0], clip: { ...CASES[0].clip, video: "apps/nowhere/out/none.mp4" } };
    await expect(cutClip(missing)).rejects.toThrow(/Pinatubo.*render|render.*Pinatubo/);
  });
});
