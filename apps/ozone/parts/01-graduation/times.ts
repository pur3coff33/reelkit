// When things happen in part 01-graduation, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines, S = L.spoken;
  return {
    /** Following Sherilyn in (R.followIn), she passes the inner door about 10.7 s into the shot: the track opens into the room. */
    inside: Math.min(l.g5 + 10.7, l.g5b),
    /** "…a new building had gone up next door": it rises against the fire exit; "…and blocked it." */
    rises: said(L, "p5", "a new building had gone up next door"),
    blocked: said(L, "p5", "and blocked it"),
    /** The count (g9–g10): a pulse quickening to "thirty-five". */
    count: { from: l.g9, to: l.g10 + S.g10 },
    /** The first silence: the party at its height, from the end of g10 to the part's end. */
    silent: l.g10 + S.g10 + 0.6,
  };
}
