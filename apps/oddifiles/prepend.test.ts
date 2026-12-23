import { describe, expect, it } from "vitest";
import { insertPlan } from "./prepend";

const wide = { seconds: 100, width: 1920, height: 1080, fps: 30, channels: 2 };

describe("insertPlan", () => {
  it("keeps the insert point inside the video", () => {
    expect(insertPlan(wide, -5, 6).at).toBe(0);
    expect(insertPlan(wide, 250, 6).at).toBe(100);
    expect(insertPlan(wide, 44, 6).at).toBe(44);
  });

  it("fits the 16:9 intro inside a vertical 25 fps mono video, matching its rate and channels", () => {
    const p = insertPlan({ seconds: 60, width: 1080, height: 1920, fps: 25, channels: 1 }, 3, 6);
    expect(p.scale).toBe("1080:1920:force_original_aspect_ratio=decrease");
    expect(p.pad).toBe("1080:1920:(ow-iw)/2:(oh-ih)/2:black");
    expect(p.fps).toBe(25);
    expect(p.channels).toBe(1);
  });

  it("adds the intro's length to the total", () => {
    expect(insertPlan(wide, 44, 6).total).toBe(106);
  });
});
