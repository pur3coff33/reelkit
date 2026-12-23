import { describe, expect, it } from "vitest";
import { joinedText, splitTake } from "./split";

const RATE = 24000;
/** Speech-like audio: bursts of tone for each line (its parts separated by short pauses), long gaps between lines. */
function fake(lines: number[][], between: number, within = 0.25) {
  const parts: number[] = [];
  const tone = (s: number) => { for (let i = 0; i < s * RATE; i++) parts.push(0.3 * Math.sin(i / 3)); };
  const quiet = (s: number) => { for (let i = 0; i < s * RATE; i++) parts.push(0); };
  quiet(0.1);
  const truth: [number, number][] = [];
  lines.forEach((bursts, k) => {
    if (k) quiet(between);
    const from = parts.length;
    bursts.forEach((b, j) => { if (j) quiet(within); tone(b); });
    truth.push([from / RATE, parts.length / RATE]);
  });
  quiet(0.3);
  return { x: Float32Array.from(parts), truth };
}

describe("reading several lines in one request", () => {
  it("cuts a paragraph back into its lines at the long pauses", () => {
    const { x, truth } = fake([[1.6], [0.9, 1.1], [0.7], [2.0]], 0.9);
    const cut = splitTake(x, RATE, [8, 9, 4, 10]);
    expect(cut).not.toBeNull();
    cut!.forEach((c, i) => {
      expect(c.from / RATE).toBeLessThanOrEqual(truth[i][0] + 0.01);
      expect(c.to / RATE).toBeGreaterThanOrEqual(truth[i][1] - 0.01);
      if (truth[i + 1]) expect(c.to / RATE).toBeLessThan(truth[i + 1][0]);
    });
  });

  it("uses the lines' word counts when a pause inside a line is as long as the pauses between lines", () => {
    // Line 2 has a 0.8 s pause inside it; the gaps between lines are 0.7 s. Word counts say where the lines really end.
    const { x, truth } = fake([[1.5], [1.2, 1.3], [1.4]], 0.7, 0.8);
    const cut = splitTake(x, RATE, [7, 12, 7]);
    expect(cut).not.toBeNull();
    expect(cut![1].from / RATE).toBeLessThanOrEqual(truth[1][0] + 0.01);
    expect(cut![1].to / RATE).toBeGreaterThanOrEqual(truth[1][1] - 0.01);
  });

  it("gives up (null) when the audio can't hold that many lines", () => {
    const { x } = fake([[3.0]], 0.9);
    expect(splitTake(x, RATE, [5, 5, 5])).toBeNull();
  });

  it("joins a paragraph's lines with a long pause between them", () => {
    expect(joinedText(["One.", "Two <short pause> three."])).toBe("One. <long pause> Two <short pause> three.");
  });
});
