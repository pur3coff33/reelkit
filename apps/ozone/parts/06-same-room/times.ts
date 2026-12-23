// When things happen in part 06-same-room, from its layout: the picture (shots.tsx) and the sound (music.ts) both read
// these. Cues inside lines are found by their words in the take (`said`, from the layout's phrases).
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines;
  return {
    bar: said(L, "z1", "a basement bar called"),
    raised: said(L, "z2", "staff held up"),
    reached: said(L, "z2", "the sparks reached"),
    foam: l.z3,
    burning: l.z4,
    counts: l.z5,
    blocked: said(L, "z5", "one emergency exit"),
    stairs: said(L, "z6", "up a staircase"),
    door: said(L, "z6", "and through the only open door"),
    inward: l.z7,
    died: l.z8,
    same: l.z10,
    /** The rows of the two rooms, as each is said. */
    rows: [said(L, "z10", "young people celebrating"), said(L, "z10", "more of them"), said(L, "z11", "a ceiling"), said(L, "z11", "a fire exit"), said(L, "z11", "and one door")],
    plaque: l.y7,
    honors: said(L, "y7", "its plaque honors"),
    marker: l.y8,
    officers: said(L, "y15", "almost all our officers"),
    left: l.y16,
    outward: l.r1,
    inspected: l.r2,
    look: said(L, "z22", "and look at which way"),
    home: l.z23,
    memory: l.z23 + L.spoken.z23 + 1.2,
    end: L.seconds,
  };
}
