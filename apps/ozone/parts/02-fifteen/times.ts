// When things happen in part 02-fifteen, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines, S = L.spoken, lead = L.lead;
  const lightsOut = l.f5 + S.f5 - 0.25; // as "…the lights went out" ends
  const silent = l.f12 + S.f12 + 0.3; // the second silence: from "…and the fire came with it" to Sherilyn's line
  const span = l.f13 - silent;
  return {
    in: 0.4, // the track inside the room, from under the chapter title
    sparks: said(L, "f1", "saw a spark on the ceiling"),
    micReach: l.f3 + 0.3,
    micDead: l.f4 + lead.f4 - 0.1, // "It had stopped working."
    smoke: Math.min(l.f2, lightsOut - 15), // "about fifteen seconds" of smoke before the power failed
    lightsOut,
    stuck: l.f9a, // "And the door would not open."
    why: l.f9b, // "But why didn't it open?": the music drops out
    inward: said(L, "f9c", "opened inward"),
    pulled: l.f9 + S.f9 - 0.45,
    guards: l.f10,
    opened: said(L, "f11", "when the doors finally opened"),
    rush: l.f12 + 0.15, // "and the fire came with it"
    silent,
    /** The silence's shots, as fractions of it: the corridor (backdraft), the jam, from above, the smoke filling, black. */
    beats: [0.05, 0.27, 0.45, 0.63, 0.86].map((k) => silent + k * span),
    hit: said(L, "f14", "was hit"),
    crawl: l.f15,
    jhunie: l.f16,
    pull: said(L, "f16", "and pulled"),
    burned: l.f17,
    foam: l.f18b,
    co: said(L, "f19", "carbon monoxide"),
    hcn: said(L, "f20", "hydrogen cyanide"),
    corridor: l.f21,
    end: L.seconds,
  };
}
