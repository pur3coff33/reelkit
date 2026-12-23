// What happens when: read by the picture (Reel.tsx) and the sound (sound.ts). Seconds, on the narrator's words (captions.ts).
import { SECONDS, VOICE_TRACKS } from "./layout.gen";

export { SECONDS };
export const VOICE = VOICE_TRACKS;
export const CUTS = {
  pump: 0, rocket: 1.8, fizzle: 3.95, manok: 5.0, jars: 7.8, tower: 11.45, press: 13.1, squeeze: 18.8, go: 25.45, early: 26.95, door: 33.85,
  book91: 38.15, drag: 41.5, finish: 45.9, wallet: 49.15, book95: 51.0, tight: 54.25, signs: 57.6, same: 60.5, additive: 63.3, scrub: 65.35, crud: 67.3,
  tank: 73.45, glass: 79.55, oa: 82.4, throttle: 86.4, tyre: 89.45, read: 91.7, steal: 95.6,
};
/** Moments inside the shots, shared with the sound. */
export const AT = {
  crow: 6.95, drop: 12.15, pop91: 16.65, pop95: 18.05, spark: 23.95, boom: 24.8, knocks: [29.75, 30.9, 32.05, 32.5, 32.95, 33.4],
  rap: [35.62, 35.87, 36.12], open: 36.5, line: 48.2, stamp: 61.75, deflate: 84.4, hop: 93.95, crowEnd: 98.0,
};
export type ShotId = keyof typeof CUTS;
const order = Object.entries(CUTS) as [ShotId, number][];
export function shotAt(t: number): { id: ShotId; from: number; to: number; k: number } {
  let i = 0; while (i + 1 < order.length && t >= order[i + 1][1] - 1e-6) i++;
  const from = order[i][1], to = order[i + 1]?.[1] ?? SECONDS;
  return { id: order[i][0], from, to, k: Math.min(1, Math.max(0, (t - from) / (to - from))) };
}
