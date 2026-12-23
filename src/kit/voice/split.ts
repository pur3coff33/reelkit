// Cutting one Gemini reply back into its lines. When several lines go in one request (Claude decides which: see
// src/kit/voice/CLAUDE.md), they are joined with a <long pause> between them, and the audio is cut at the silences that
// best fit each line's share of the words. If no cut fits (a line would come out more than 2.5× longer or shorter than its
// share), splitTake returns null and nothing is guessed.

const FRAME = 0.01, QUIET = 0.01, MIN_GAP = 0.18;

/** A line's place in the reply's audio, in samples (a little room kept either side; trim it after). */
export type Cut = { from: number; to: number };

/** The request's text: the lines with a long pause between them. */
export const joinedText = (texts: string[]) => texts.join(" <long pause> ");

/** Where each of `words.length` lines lies in a paragraph's audio, or null when no cut fits. */
export function splitTake(x: Float32Array, rate: number, words: number[]): Cut[] | null {
  const n = words.length, hop = Math.round(rate * FRAME), F = Math.floor(x.length / hop);
  const loud: boolean[] = [];
  for (let f = 0; f < F; f++) {
    let m = 0;
    for (let i = f * hop; i < (f + 1) * hop; i++) m = Math.max(m, Math.abs(x[i]));
    loud.push(m >= QUIET);
  }
  const first = loud.indexOf(true), last = loud.lastIndexOf(true);
  if (first < 0) return null;
  const toSamples = (f: number) => Math.max(0, Math.min(x.length, f * hop));
  if (n === 1) return [{ from: toSamples(first - 5), to: toSamples(last + 16) }];

  // The silences inside the speech, long enough to be a break.
  const gaps: { a: number; b: number }[] = [];
  for (let f = first; f <= last; ) {
    if (loud[f]) { f++; continue; }
    let g = f;
    while (g <= last && !loud[g]) g++;
    if ((g - f) * FRAME >= MIN_GAP) gaps.push({ a: f, b: g });
    f = g;
  }
  const k = n - 1, C = gaps.length;
  if (C < k) return null;

  // Each line's expected length: its share of the words, of the time left after the k longest gaps.
  const total = words.reduce((a, b) => a + b, 0);
  const longest = gaps.map((g) => g.b - g.a).sort((a, b) => b - a).slice(0, k).reduce((a, b) => a + b, 0);
  const speech = last + 1 - first - longest;
  const expected = words.map((w) => Math.max(1, (speech * w) / total));
  const fit = (from: number, to: number, i: number) => Math.log(Math.max(1, to - from) / expected[i]) ** 2;
  const bonus = (g: { a: number; b: number }) => 0.6 * Math.log(((g.b - g.a) * FRAME) / MIN_GAP);

  // Pick k gaps in order: best[i][j] is the cost with line i ending at gap j.
  const best = Array.from({ length: k }, () => new Array<number>(C).fill(Infinity));
  const prev = Array.from({ length: k }, () => new Array<number>(C).fill(-1));
  for (let j = 0; j < C; j++) best[0][j] = fit(first, gaps[j].a, 0) - bonus(gaps[j]);
  for (let i = 1; i < k; i++)
    for (let j = i; j < C; j++)
      for (let p = i - 1; p < j; p++) {
        const c = best[i - 1][p] + fit(gaps[p].b, gaps[j].a, i) - bonus(gaps[j]);
        if (c < best[i][j]) { best[i][j] = c; prev[i][j] = p; }
      }
  let end = -1, cost = Infinity;
  for (let j = k - 1; j < C; j++) {
    const c = best[k - 1][j] + fit(gaps[j].b, last + 1, k);
    if (c < cost) { cost = c; end = j; }
  }
  if (end < 0) return null;
  const chosen: number[] = [];
  for (let i = k - 1, j = end; i >= 0; j = prev[i][j], i--) chosen.unshift(j);

  const cuts: Cut[] = [];
  for (let i = 0; i < n; i++) {
    const s = i ? gaps[chosen[i - 1]].b : first, e = i < k ? gaps[chosen[i]].a : last + 1;
    if (Math.abs(Math.log((e - s) / expected[i])) > Math.log(2.5)) return null;
    const lo = i ? Math.floor((gaps[chosen[i - 1]].a + gaps[chosen[i - 1]].b) / 2) : 0;
    const hi = i < k ? Math.ceil((gaps[chosen[i]].a + gaps[chosen[i]].b) / 2) : F;
    cuts.push({ from: toSamples(Math.max(lo, s - 5)), to: toSamples(Math.min(hi, e + 16)) });
  }
  return cuts;
}
