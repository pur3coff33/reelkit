import { describe, expect, it } from "vitest";
import { chapters, stamp } from "./chapters";

const parts = [
  { title: "Cold open", seconds: 54.6 },
  { title: "Birdland", seconds: 124.8 },
  { title: "The Paper", seconds: 97.0 },
  { title: "Graduation Night", seconds: 68.3 },
];

describe("chapters", () => {
  it("starts at 0:00 with the first part", () => expect(chapters(parts, { after: 1, seconds: 6 })[0]).toBe("0:00 Cold open"));

  it("moves every chapter after the intro by its length", () => {
    const without = chapters(parts, { after: 1, seconds: 0 }), withIntro = chapters(parts, { after: 1, seconds: 6 });
    expect(without[1]).toBe("0:55 Birdland");
    expect(withIntro[1]).toBe("1:01 Birdland");
    expect(withIntro[3]).toBe(`${stamp(54.6 + 6 + 124.8 + 97.0)} Graduation Night`);
  });

  it("starts each chapter earlier by the dissolves before it", () => {
    const d = chapters(parts, { after: 1, seconds: 6 }, 1);
    expect(d[1]).toBe(`${stamp(54.6 + 6 - 2)} Birdland`);
    expect(d[3]).toBe(`${stamp(54.6 + 6 + 124.8 + 97.0 - 4)} Graduation Night`);
  });

  it("refuses a chapter under 10 seconds (YouTube ignores the list)", () =>
    expect(() => chapters([...parts, { title: "Too short", seconds: 8 }], { after: 1, seconds: 6 })).toThrow(/Too short/));

  it("needs at least three chapters", () => expect(() => chapters(parts.slice(0, 2), { after: 1, seconds: 6 })).toThrow(/three/));

  it("writes hours as h:mm:ss", () => {
    expect(stamp(59.4)).toBe("0:59");
    expect(stamp(3725)).toBe("1:02:05");
  });
});
