// What happens when: read by the picture (Reel.tsx) and the sound (sound.ts). Seconds, from the narrator's own timing.
import { SECONDS, VOICE_TRACKS } from "./layout.gen";

export { SECONDS };
const T = Object.fromEntries(VOICE_TRACKS.map((v) => [v.id, v])) as Record<(typeof VOICE_TRACKS)[number]["id"], (typeof VOICE_TRACKS)[number]>;
export const VOICE = VOICE_TRACKS;

/** The belt parts right after "mapuputol". */
export const SNAP = T.snap.voiceAt + T.snap.voiceDur + 0.06;
export const CUTS = {
  ride: 0, stop: 2.55, ghost: T.belt.from, studio: T.belt.from + 3.5, grip: T.cvt.from, rollers: T.cvt.from + 1.55, climb: T.cvt.from + 4.1,
  heat: T.wear.from, cracks: T.wear.from + 3.3, rush: T.snap.from, before: T.snap.from + 2.7, dead: T.dead.from, squeeze: T.dead.from + 3.6,
  worn: T.fix.from, swap: T.fix.from + 3.1, push: T.push.from,
};
export type ShotId = keyof typeof CUTS;
const order = Object.entries(CUTS) as [ShotId, number][];
export function shotAt(t: number): { id: ShotId; from: number; to: number; k: number } {
  let i = 0; while (i + 1 < order.length && t >= order[i + 1][1] - 1e-6) i++;
  const from = order[i][1], to = order[i + 1]?.[1] ?? SECONDS;
  return { id: order[i][0], from, to, k: Math.min(1, Math.max(0, (t - from) / (to - from))) };
}
