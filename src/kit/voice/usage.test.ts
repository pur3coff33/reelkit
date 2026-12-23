import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { addUse, knownLimit, learnLimit, markSpent, pacificDay, used, usedOn } from "./usage";

describe("Gemini's daily quota, counted on this machine", () => {
  it("counts days in Pacific time, when Google resets the quota", () => {
    expect(pacificDay(new Date("2026-12-02T07:59:00Z"))).toBe("2026-12-01");
    expect(pacificDay(new Date("2026-12-02T08:01:00Z"))).toBe("2026-12-02");
  });

  it("counts requests per model and day, and notes when Google said the day's quota was spent", () => {
    const file = join(mkdtempSync(join(tmpdir(), "usage-")), "u.json");
    const day = "2026-12-02";
    expect(used(file, "m", day)).toBe(0);
    addUse(file, "m", 3, day);
    addUse(file, "m", 1, day);
    addUse(file, "other", 5, day);
    expect(used(file, "m", day)).toBe(4);
    expect(used(file, "m", "2026-12-03")).toBe(0);
    markSpent(file, "m", 100, day);
    expect(used(file, "m", day)).toBe(100);
  });

  it("remembers each model's daily limit once Google has said it, and today's count for every model", () => {
    const file = join(mkdtempSync(join(tmpdir(), "usage-")), "u.json");
    expect(knownLimit(file, "lite")).toBeUndefined();
    learnLimit(file, "lite", 50);
    expect(knownLimit(file, "lite")).toBe(50);
    addUse(file, "a", 2, "2026-12-02");
    addUse(file, "b", 7, "2026-12-02");
    addUse(file, "a", 9, "2026-12-01");
    expect(usedOn(file, "2026-12-02")).toEqual({ a: 2, b: 7 });
  });
});
