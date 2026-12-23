// When things happen in part 04-why, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines;
  return {
    /** The questions (w1–w3) over the plan filling: 35, then everyone. */
    questions: { from: 0, to: l.w4 },
    /** The two permits slide in as the line names when they were signed ("built", "renovated"), so the stack is never
     *  empty under the voice (stills 2026-12-04: ~5 s of bare board before the first stamp). */
    arrive: [said(L, "p2", "When it was built"), said(L, "p2", "again when it was renovated")],
    /** Each paper stamped as it's named (p2). */
    stamps: [said(L, "p2", "two building permits"), said(L, "p2", "two building permits") + 0.55, said(L, "p2", "certificate of occupancy")],
    /** "Inward." */
    inward: said(L, "p7", "inward"),
    /** The 1995 certificate stamped. */
    stamp1995: said(L, "p11", "certificate of annual inspection"),
  };
}
