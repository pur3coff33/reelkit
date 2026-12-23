// When each character of a typed quote lands, the way a person types: quick inside a word, a small wait at each space,
// longer after a comma, a breath after a full stop, a touch slower on shifted keys (capitals, quote marks). The picture
// shows the characters whose time has come and the sound strikes a key on each time (music/typewriter.ts), so the two
// can't drift. Browser-safe: no Node imports, so shots can use it.

/** Random numbers in 0…1, the same every run (the same generator as studio.ts's `seeded`). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const PAIRS = new Set(["th", "he", "in", "er", "an", "re", "on", "at", "en", "nd", "ti", "es", "or", "te", "of", "ed", "is", "it", "al", "ar", "st", "to", "nt", "ng", "se", "ha", "ou"]);

/** Seconds from the first key to each character's key: the first is 0, the last is `seconds`. */
export function typist(text: string, seconds: number, seed = 1): number[] {
  const rnd = seeded(seed * 7919 + text.length);
  const chars = [...text];
  if (chars.length !== text.length) throw new Error("typist: the text has characters outside the basic plane; times would not line up with string indices");
  const waits: number[] = [];
  for (let i = 1; i < chars.length; i++) {
    const prev = chars[i - 1], c = chars[i];
    let w = 0.75 + rnd() * 0.5;
    if (/[.!?]/.test(prev) && c === " ") w *= 3.2;
    else if (/[,;:…—]/.test(prev)) w *= 2.0;
    else if (prev === " ") w *= 1.35;
    else if (PAIRS.has((prev + c).toLowerCase())) w *= 0.72;
    if (/[A-Z“”"'‘’(]/.test(c)) w *= 1.25;
    waits.push(w);
  }
  const total = waits.reduce((a, b) => a + b, 0) || 1;
  const times = [0];
  for (const w of waits) times.push(times[times.length - 1] + (w / total) * seconds);
  return times;
}

/** How many characters are on screen `t` seconds after the first key. */
export function typedCount(times: number[], t: number) {
  let n = 0;
  while (n < times.length && times[n] <= t) n++;
  return n;
}
