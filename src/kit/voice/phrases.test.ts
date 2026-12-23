import { describe, expect, it } from "vitest";
import { alignPhrases, chunksOf, phraseAt, speechRuns, spokenText } from "./phrases";

const RATE = 8000;
/** Speech as noise bursts at [from, to] seconds, silence between. */
function speech(runs: [number, number][], total: number) {
  const x = new Float32Array(Math.round(total * RATE));
  let seed = 1;
  for (const [a, b] of runs)
    for (let i = Math.round(a * RATE); i < Math.round(b * RATE); i++) {
      seed = (seed * 16807) % 2147483647;
      x[i] = 0.3 * (seed / 2147483647 - 0.5);
    }
  return x;
}

describe("spokenText and chunksOf", () => {
  it("reads [Name](/ipa/) as the name", () => expect(spokenText("near [Timog](/timˈoɡ/) Avenue")).toBe("near Timog Avenue"));
  it("splits after punctuation, keeping it with its chunk", () =>
    expect(chunksOf("Four years in prison, and a fine. The families… were to get it.")).toEqual(["Four years in prison,", "and a fine.", "The families…", "were to get it."]));
});

describe("speechRuns", () => {
  it("finds the bursts and bridges a stop consonant's short gap", () => {
    const runs = speechRuns(speech([[0.25, 1.0], [1.06, 1.6], [2.0, 2.8]], 3.2), RATE);
    expect(runs.length).toBe(2);
    expect(runs[0][0]).toBeCloseTo(0.25, 1);
    expect(runs[0][1]).toBeCloseTo(1.6, 1);
    expect(runs[1][0]).toBeCloseTo(2.0, 1);
  });

  it("hears a pause that isn't silent (Kokoro's sit about 24 dB under the speech)", () => {
    const x = speech([[0.25, 1.4], [1.9, 2.8]], 3.2);
    for (let i = Math.round(1.4 * RATE); i < Math.round(1.9 * RATE); i++) x[i] = 0.0075 * Math.sin(i * 0.37); // rms 0.0053 against the bursts' 0.087: −24 dB
    const runs = speechRuns(x, RATE);
    expect(runs.length).toBe(2);
    expect(runs[1][0]).toBeCloseTo(1.9, 1);
  });
});

describe("alignPhrases", () => {
  it("puts each sentence on its own run when the pauses fall at the stops", () => {
    const p = alignPhrases("Four years in prison. And a fine of more than twenty-five million pesos each.", [[0.3, 1.5], [1.9, 5.0]]);
    expect(p.map((x) => x.text)).toEqual(["Four years in prison.", "And a fine of more than twenty-five million pesos each."]);
    expect(p[1].at).toBeCloseTo(1.9, 5);
    expect(p[0].end).toBeCloseTo(1.5, 5);
  });

  it("ignores a breath inside a phrase and spreads phrases read without a pause", () => {
    // Three chunks; the reader paused mid-way through the first (at 1.0) and not at all at the comma.
    const p = alignPhrases("It belonged to a chain whose slogan is open, all day. Twenty-five hours.", [[0.2, 1.0], [1.1, 3.0], [3.5, 4.4]]);
    expect(p).toHaveLength(3);
    expect(p[2].at).toBeCloseTo(3.5, 5);
    expect(p[1].at).toBeGreaterThan(1.1);
    expect(p[1].at).toBeLessThan(3.0);
  });

  it("with one run (an estimate), spreads the phrases by their length", () => {
    const p = alignPhrases("One two three four. Five six seven eight.", [[0, 4]]);
    expect(p[1].at).toBeCloseTo(2, 0);
  });
});

describe("phraseAt", () => {
  const p = alignPhrases("The money was never there. Westwood, the company that ran the club, went bankrupt.", [[0.3, 2.0], [2.4, 3.4], [3.6, 5.2], [5.4, 6.4]]);
  it("finds a phrase at the start of its chunk", () => expect(phraseAt(p, "went bankrupt")).toBeCloseTo(5.4, 5));
  it("ignores case and punctuation", () => expect(phraseAt(p, "westwood the company")).toBeCloseTo(2.4, 5));
  it("interpolates inside a chunk", () => {
    const t = phraseAt(p, "never there");
    expect(t).toBeGreaterThan(0.9);
    expect(t).toBeLessThan(2.0);
  });
  it("throws when the words aren't in the line", () => expect(() => phraseAt(p, "not here")).toThrow(/not here/));
});
