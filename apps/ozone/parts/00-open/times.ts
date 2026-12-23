// When things happen in the cold open (event first, 2026-12-04), from its layout: the picture (shots.tsx) and the sound
// (music.ts) both read these. The friends walk at 1.1 m/s; each shot sets where along Timog the lead is when it starts
// (a cut may move them on or back a little: the shots are cut for the walk, not for the map).
import type { Layout } from "../../parts";

export const WALK = 1.1;

export function events(L: Layout) {
  const l = L.lines, S = L.spoken;
  return {
    /** The opening line ("A dramatised reconstruction…"), over the empty street. */
    disclaimer: 6.5,
    /** Shot starts: the wide street, behind them, across the road (the date), beside them, ahead of them under the lamp,
     *  behind them nearing the club, the front ("Ozone."), in at the doors, the inner door, inside. */
    trail: 10, across: l.o0, beside: l.o1, ahead: l.o3, approach: l.o4, front: l.o5, doors: l.o6, swing: l.o7, inside: l.o8,
    above: l.o9, smoke: l.o10, cheer: l.o11, outside: l.o12,
    /** The lead's metres along Timog when each walking shot starts. */
    d: { wide: -9, trail: 0, across: 4, beside: 0, ahead: 13, approach: 21, front: 30 },
    /** The inner door: they pass it, then it swings to behind them (seconds into the swing shot). */
    shut: { from: 5.9, to: 7.2 },
    /** The club's track: through the walls from "they could already hear it", full once they're inside. */
    hear: l.o4 + 0.3, in: l.o7 + 1.6,
    /** "Some of them cheered." */
    cheered: l.o11 + S.o11 * 0.4,
  };
}
