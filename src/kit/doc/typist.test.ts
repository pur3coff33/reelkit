import { describe, expect, it } from "vitest";
import { typedCount, typist } from "./typist";

describe("typist", () => {
  const text = "There can never be a slapdash approval. Of a building permit, and certificate.";

  it("puts one time on every character, first at 0 and last at the length asked", () => {
    const t = typist(text, 6);
    expect(t).toHaveLength(text.length);
    expect(t[0]).toBe(0);
    expect(t.at(-1)).toBeCloseTo(6, 9);
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThan(t[i - 1]);
  });

  it("is the same every run for a seed, and differs between seeds", () => {
    expect(typist(text, 6, 3)).toEqual(typist(text, 6, 3));
    expect(typist(text, 6, 3)).not.toEqual(typist(text, 6, 4));
  });

  it("waits longer after a full stop than inside a word", () => {
    const t = typist(text, 6);
    const gap = (i: number) => t[i + 1] - t[i];
    const stop = text.indexOf(".");
    const inWord = Array.from({ length: 5 }, (_, k) => gap(1 + k)).reduce((a, b) => a + b) / 5;
    expect(gap(stop)).toBeGreaterThan(inWord * 2);
  });

  it("counts what's on screen at a time", () => {
    const t = typist("abc", 1);
    expect(typedCount(t, -0.1)).toBe(0);
    expect(typedCount(t, 0)).toBe(1);
    expect(typedCount(t, 1)).toBe(3);
  });
});
