// Word timing for captions, kept apart from Captions.tsx so Node scripts (doc/film.ts → Ozone's srt.ts, run by join.ts
// under tsx) can use it without loading React and the kit's font files.

/** When each word starts within a line, spread by length (longer words take longer to say). */
export function wordTimes(words: string[], seconds: number): number[] {
  const weights = words.map((w) => w.replace(/[*…,.]/g, "").length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return weights.map((w) => {
    const at = t;
    t += (w / total) * seconds * 0.9;
    return at;
  });
}
