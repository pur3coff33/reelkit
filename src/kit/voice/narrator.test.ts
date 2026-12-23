import { describe, expect, it } from "vitest";
import { toWav } from "./gemini";
import { parseGroups, speakLines } from "./narrator";

const RATE = 24000;
/** A fake Gemini: each line of the paragraph as a tone as long as its words, with long pauses between; past `most` lines it
 *  stops early (as a real reply cut short would), so the paragraph can't be cut into its lines. */
function fakeGemini(most: number) {
  const calls: number[] = [];
  const say = async (text: string) => {
    const lines = text.split(" <long pause> ");
    calls.push(lines.length);
    const kept = lines.slice(0, lines.length > most ? Math.ceil(lines.length / 3) : lines.length);
    const x: number[] = [];
    kept.forEach((l, i) => {
      if (i) for (let k = 0; k < 0.9 * RATE; k++) x.push(0);
      for (let k = 0; k < (l.split(" ").length / 2.5) * RATE; k++) x.push(0.3 * Math.sin(k / 3));
    });
    for (let k = 0; k < 0.2 * RATE; k++) x.push(0);
    const pcm = Buffer.alloc(x.length * 2);
    x.forEach((v, i) => pcm.writeInt16LE(Math.round(v * 32767), i * 2));
    return toWav([{ pcm, rate: RATE }]);
  };
  return { say, calls };
}

const texts = Array.from({ length: 8 }, (_, i) => `line ${i} has ${"some ".repeat(4 + (i % 3))}words here.`);

describe("reading a group of lines in one request", () => {
  it("cuts the reply back into its lines", async () => {
    const g = fakeGemini(99);
    const r = await speakLines(texts, undefined, g.say);
    expect(r.wavs).toHaveLength(8);
    expect(g.calls).toEqual([8]);
  });

  it("reports a reply it can't cut apart and spends nothing more (Claude decides what to do next)", async () => {
    const g = fakeGemini(4);
    const r = await speakLines(texts, undefined, g.say);
    expect(r.wavs).toBeNull();
    expect(r.why).toMatch(/8 lines/);
    expect(g.calls).toEqual([8]);
  });
});

describe("--groups: which lines go in each request", () => {
  const order = ["k1", "k2", "k3", "k4", "b0", "b1", "b2"];
  it("reads ranges in the film's order, across parts, and single lines", () => {
    expect(parseGroups("k1-k3; k4-b1 ;b2", order)).toEqual([["k1", "k2", "k3"], ["k4", "b0", "b1"], ["b2"]]);
  });
  it("refuses unknown lines, backwards ranges and a line in two groups", () => {
    expect(() => parseGroups("k1-x9", order)).toThrow(/x9/);
    expect(() => parseGroups("k3-k1", order)).toThrow(/backwards/);
    expect(() => parseGroups("k1-k3;k3-k4", order)).toThrow(/k3/);
  });
});
