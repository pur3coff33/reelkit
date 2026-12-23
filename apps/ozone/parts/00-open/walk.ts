// Part 00-open: the friends' walk, shot by shot, from the wide street to the inner door. The picture (shots.tsx) draws
// these poses and the sound (music.ts) hears them (recon/hear.ts): every footfall, laugh and the lighter land where the
// picture shows them. Node-safe (no JSX).
import type { Layout } from "../../parts";
import type { HeardShot } from "../../recon/hear";
import { R, ease } from "../../recon/poses";
import { WALK, events } from "./times";

export function walkShots(L: Layout) {
  const e = events(L), d = e.d;
  const walk = (start: number) => (t: number) => start + WALK * t;
  return {
    wide: { from: 0, to: e.trail, pose: (t, len) => R.timogWide(t, len, walk(d.wide)(t)) },
    trail: { from: e.trail, to: e.across, pose: (t, len) => R.trail(t, len, walk(d.trail)(t)) },
    across: { from: e.across, to: e.beside, pose: (t, len) => R.across(t, len, walk(d.across)(t)) },
    beside: { from: e.beside, to: e.ahead, pose: (t, len) => R.beside(t, len, walk(d.beside)(t)) },
    ahead: { from: e.ahead, to: e.approach, pose: (t, len) => R.ahead(t, len, walk(d.ahead)(t)) },
    approach: { from: e.approach, to: e.front, pose: (t, len) => R.approach(t, len, walk(d.approach)(t)) },
    front: { from: e.front, to: e.doors, pose: (t, len) => R.front(t, len, walk(d.front)(t)) },
    doors: { from: e.doors, to: e.swing, pose: (t, len) => R.friendsIn(t, len) },
    swing: { from: e.swing, to: e.inside, pose: (t, len) => R.swing(t, len, 1.15 - 0.95 * ease((t - e.shut.from) / (e.shut.to - e.shut.from))) },
  } satisfies Record<string, HeardShot>;
}
