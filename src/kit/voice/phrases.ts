// When each phrase of a narration line is said, from its WAV: the reader's pauses (`speechRuns`) are matched to the script's
// punctuation (`alignPhrases`), so a cue can be written as words ("went bankrupt") instead of seconds measured from one
// take, and follows any new take (Kokoro or the narrator) by itself. A pause may fall inside a phrase (a breath) and a
// comma may be read without one: the match weighs both. Inside a phrase, time is spread by its length.
//
// The layout step stores the phrases per line (parts' `Layout.phrases`); `phraseAt` finds the words in them.

export type Phrase = { text: string; at: number; end: number };

/** The words as said: `[Name](/ipa/)` markup read as the name. */
export const spokenText = (text: string) => text.replace(/\[([^\]]+)\]\(\/[^/]+\/\)/g, "$1").replace(/\s+/g, " ").trim();

/** The line in phrases: a break after , . ; : ? ! … or a dash, the punctuation kept with the phrase before it. */
export function chunksOf(text: string): string[] {
  return spokenText(text)
    .split(/(?<=[,.;:?!…—–”"])\s+/)
    .map((c) => c.trim())
    .filter((c) => /[\p{L}\p{N}]/u.test(c));
}

/** Where the reader is speaking: [start, end] seconds. 10 ms frames over a floor `db` under the speech's loud frames
 *  (98th percentile); gaps shorter than `minGap` (stop consonants) are bridged, runs shorter than `minRun` (clicks)
 *  dropped. Kokoro's pauses aren't silent (they sit 20–24 dB under the speech), hence −22 dB, not a silence gate. */
export function speechRuns(x: Float32Array, rate: number, { minGap = 0.14, minRun = 0.05, db = -22 } = {}): [number, number][] {
  const hop = Math.round(rate * 0.01), frames = Math.floor(x.length / hop), rms = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let s = 0;
    for (let i = f * hop; i < (f + 1) * hop; i++) s += x[i] * x[i];
    rms[f] = Math.sqrt(s / hop);
  }
  const loud = Float32Array.from(rms).sort()[Math.floor(frames * 0.98)] ?? 0;
  const floor = Math.max(0.002, loud * 10 ** (db / 20));
  const runs: [number, number][] = [];
  for (let f = 0; f < frames; f++) {
    if (rms[f] <= floor) continue;
    const t = (f * hop) / rate, last = runs[runs.length - 1];
    if (last && t - last[1] < minGap) last[1] = ((f + 1) * hop) / rate;
    else runs.push([t, ((f + 1) * hop) / rate]);
  }
  return runs.filter(([a, b]) => b - a >= minRun);
}

const weight = (c: string) => c.replace(/[^\p{L}\p{N}]/gu, "").length + 2;
/** How sure a break is to have a pause: a full stop more than a comma. */
const stopStrength = (c: string) => (/[.?!…;:]["”]?$/.test(c) ? 0.6 : 0.3);

/** Each phrase of `text` with when it starts and ends (seconds from the WAV's start), from the speech `runs`. */
export function alignPhrases(text: string, runs: [number, number][]): Phrase[] {
  const chunks = chunksOf(text);
  if (!chunks.length || !runs.length) throw new Error(`nothing to align: "${text.slice(0, 40)}"`);
  const n = chunks.length, m = runs.length;
  const w = chunks.map(weight), W = w.reduce((a, b) => a + b, 0);
  const cum = [0];
  for (const x of w) cum.push(cum[cum.length - 1] + x);
  const dur = runs.map(([a, b]) => b - a), T = dur.reduce((a, b) => a + b, 0);
  // Speech time (pauses left out) said before gap j (the gap after run j).
  const before: number[] = [];
  for (let j = 0, s = 0; j < m - 1; j++) before.push((s += dur[j]));
  const expect = (i: number) => (T * cum[i + 1]) / W; // speech time of the break after chunk i
  // dp[i][j]: cost with breaks < i placed and gaps < j used. Breaks: n - 1; gaps: m - 1.
  const B = n - 1, G = m - 1, INF = 1e9;
  const dp = Array.from({ length: B + 1 }, () => new Array<number>(G + 1).fill(INF));
  const how = Array.from({ length: B + 1 }, () => new Array<number>(G + 1).fill(0));
  dp[0][0] = 0;
  for (let i = 0; i <= B; i++)
    for (let j = 0; j <= G; j++) {
      const c = dp[i][j];
      if (c >= INF) continue;
      if (i < B && j < G) {
        const v = c + Math.abs(before[j] - expect(i));
        if (v < dp[i + 1][j + 1]) { dp[i + 1][j + 1] = v; how[i + 1][j + 1] = 1; }
      }
      if (i < B) {
        const v = c + stopStrength(chunks[i]);
        if (v < dp[i + 1][j]) { dp[i + 1][j] = v; how[i + 1][j] = 2; }
      }
      if (j < G) {
        const gap = runs[j + 1][0] - runs[j][1];
        const v = c + 0.15 + gap;
        if (v < dp[i][j + 1]) { dp[i][j + 1] = v; how[i][j + 1] = 3; }
      }
    }
  // Walk back: which gap (if any) each break took.
  const gapOf = new Array<number>(B).fill(-1);
  for (let i = B, j = G; i > 0 || j > 0; ) {
    const h = how[i][j];
    if (h === 1) { gapOf[i - 1] = j - 1; i--; j--; }
    else if (h === 2) i--;
    else j--;
  }
  // Each break in speech time: on its gap, or spread by length between the breaks that have one.
  const at = new Array<number>(B).fill(0);
  const anchors: { i: number; s: number }[] = [{ i: -1, s: 0 }];
  gapOf.forEach((g, i) => g >= 0 && anchors.push({ i, s: before[g] }));
  anchors.push({ i: B, s: T });
  for (let k = 0; k < anchors.length - 1; k++) {
    const a = anchors[k], b = anchors[k + 1];
    for (let i = a.i + 1; i < b.i; i++) at[i] = a.s + ((b.s - a.s) * (cum[i + 1] - cum[a.i + 1])) / (cum[b.i + 1] - cum[a.i + 1]);
    if (b.i < B) at[b.i] = b.s;
  }
  // Speech time → seconds in the WAV; at a gap, a phrase ends before it and the next starts after it.
  const real = (s: number, after: boolean) => {
    let acc = 0;
    for (let k = 0; k < m; k++) {
      const end = acc + dur[k];
      if (s < end - 1e-9 || (s <= end + 1e-9 && !after) || k === m - 1) return runs[k][0] + Math.min(dur[k], Math.max(0, s - acc));
      acc = end;
    }
    return runs[m - 1][1];
  };
  return chunks.map((text, i) => ({
    text,
    at: i === 0 ? runs[0][0] : gapOf[i - 1] >= 0 ? runs[gapOf[i - 1] + 1][0] : real(at[i - 1], true),
    end: i === n - 1 ? runs[m - 1][1] : gapOf[i] >= 0 ? runs[gapOf[i]][1] : real(at[i], false),
  }));
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

/** When `words` start, in seconds from the line's start: found in the phrases (case and punctuation ignored), spread by
 *  length inside its phrase. Throws if the line doesn't say them, so a changed script can't leave a cue behind. */
export function phraseAt(phrases: Phrase[], words: string): number {
  const want = norm(words);
  let full = "";
  const starts: number[] = [];
  for (const p of phrases) {
    starts.push(full.length ? full.length + 1 : 0);
    full += (full.length ? " " : "") + norm(p.text);
  }
  const idx = (" " + full + " ").indexOf(" " + want + " ") >= 0 ? (" " + full + " ").indexOf(" " + want + " ") : full.indexOf(want);
  if (idx < 0 || !want) throw new Error(`"${words}" isn't in the line: "${phrases.map((p) => p.text).join(" ")}"`);
  let k = 0;
  while (k + 1 < starts.length && starts[k + 1] <= idx) k++;
  const len = Math.max(1, norm(phrases[k].text).length);
  return phrases[k].at + ((idx - starts[k]) / len) * (phrases[k].end - phrases[k].at);
}
