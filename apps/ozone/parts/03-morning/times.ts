// When things happen in part 03-morning, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
import type { Layout } from "../../parts";

export function events(L: Layout) {
  const l = L.lines, S = L.spoken;
  const silent = l.m14 + S.m14 + 0.4, span = l.m15 - silent;
  return {
    /** The third silence: dawn down the corridor, then the table from above, then one pair of shoes. */
    silent,
    table: silent + 0.45 * span,
    alone: silent + 0.75 * span,
    vigil: l.m15,
  };
}
