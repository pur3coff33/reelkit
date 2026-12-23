// Quotes typed on screen with a typewriter heard on every key. A part's times.ts makes each one with `typed()`: the
// words, when the first key goes down (seconds into the part) and how long the typing takes. shots.tsx shows it
// (QuoteBoard / NewsClip `typing`) and music.ts strikes it (`typeOn` from src/kit/music/typewriter), so every
// character appears on its own keystroke.
import { typist } from "../../src/kit/doc/typist";

export type Quote = { before: string; mark: string; after: string };
export type Typed = Quote & { start: number; seconds: number; times: number[]; text: string };

export function typed(q: Quote, start: number, seconds: number, seed = 1): Typed {
  const text = q.before + q.mark + q.after;
  const cps = text.length / seconds;
  if (cps > 20) throw new Error(`"${text.slice(0, 30)}…" types at ${cps.toFixed(1)} characters a second: faster than anyone types (give it longer)`);
  return { ...q, start, seconds, text, times: typist(text, seconds, seed) };
}

/** The board's `typing` prop for a shot that began at `from` (seconds into the part), `t` seconds in. */
export const typingAt = (q: Typed, from: number, t: number) => ({ times: q.times, at: from + t - q.start });
