import { describe, expect, it } from "vitest";
import { FRAME, lookAt, type Look } from "./look";

const wide = { w: 976, h: 549 };
const base: Look = { from: { x: 0.45, y: 0.5, zoom: 1.4 }, to: { x: 0.55, y: 0.5, zoom: 1.6 }, parallax: 30 };

/** The photo-pixel window the frame shows, widened by the largest parallax shift (half of `parallax`, in frame px). */
function window(u: ReturnType<typeof lookAt>, photo: { w: number; h: number }, parallax: number) {
  const hw = (FRAME.w / 2 + parallax / 2) / u.scale, hh = (FRAME.h / 2 + parallax / 2) / u.scale;
  const cx = u.center[0] * photo.w, cy = u.center[1] * photo.h;
  return { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh };
}

describe("lookAt", () => {
  it("starts on `from` and ends on `to`", () => {
    const a = lookAt(base, 0, 0, wide), b = lookAt(base, 1, 0, wide);
    expect(a.center[0]).toBeCloseTo(0.45, 3);
    expect(b.center[0]).toBeCloseTo(0.55, 3);
    expect(b.scale / a.scale).toBeCloseTo(1.6 / 1.4, 3);
  });

  it("never shows the photo's edge, even on a portrait photo pushed to its corner", () => {
    const photo = { w: 600, h: 800 }, look: Look = { from: { x: 0, y: 0, zoom: 1 }, to: { x: 1, y: 1, zoom: 1 }, parallax: 40 };
    for (const k of [0, 0.5, 1]) {
      const win = window(lookAt(look, k, 0, photo), photo, 40);
      expect(win.x0).toBeGreaterThanOrEqual(-1e-6);
      expect(win.y0).toBeGreaterThanOrEqual(-1e-6);
      expect(win.x1).toBeLessThanOrEqual(photo.w + 1e-6);
      expect(win.y1).toBeLessThanOrEqual(photo.h + 1e-6);
    }
  });

  it("flickers the same on the same frame and differently on the next", () => {
    const look = { ...base, archive: 1 };
    expect(lookAt(look, 0.3, 40, wide).flicker).toBe(lookAt(look, 0.3, 40, wide).flicker);
    expect(lookAt(look, 0.3, 41, wide).flicker).not.toBe(lookAt(look, 0.3, 40, wide).flicker);
    expect(lookAt(base, 0.3, 40, wide).flicker).toBe(1);
  });

  it("has no blur without a focus", () => {
    expect(lookAt(base, 0.5, 0, wide).focus[1]).toBe(0);
  });

  it("racks the focus from `from` to `at` over the shot", () => {
    const look: Look = { ...base, focus: { from: 0.1, at: 0.9, amount: 12 } };
    expect(lookAt(look, 0, 0, wide).focus[0]).toBeCloseTo(0.1, 5);
    expect(lookAt(look, 1, 0, wide).focus[0]).toBeCloseTo(0.9, 5);
    expect(lookAt({ ...base, focus: { at: 0.6, amount: 12 } }, 0, 0, wide).focus[0]).toBeCloseTo(0.6, 5);
  });
});
