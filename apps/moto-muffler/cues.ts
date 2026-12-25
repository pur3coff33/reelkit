// What happens when: read by the picture (Reel.tsx) and the sound (sound.ts). Seconds, on the narrator's words (captions.ts).
import { SECONDS, VOICE_TRACKS } from "./layout.gen";

export { SECONDS };
export const VOICE = VOICE_TRACKS;
export const CUTS = {
  horn: 0, pulse: 7.45, inside: 13.0, openpipe: 17.95, baryo: 19.95, daw: 22.85, romania: 27.4, incar: 32.5, ikaw: 37.5, timer: 41.2, ha: 45.95,
  lto: 49.35, meter: 54.15, fine: 59.1, roll: 62.85, tuyo: 67.05, rev: 68.95, hot: 71.7, alt: 76.1, bed: 81.5,
};
/** Moments inside the shots, shared with the sound. */
export const AT = { blasts: [0.12, 1.3, 5.5], launch: 5.5, bang: [7.5, 0.62], meet: 16.17, pop: 18.7, ikaw: 40.2, ring: 45.0, ha: 46.13, shout: 47.11, boom: 52.7, stop: 50.4, off: 57.0, bills: [59.35, 0.2], hook: 60.95, revs: [69.0, 69.6, 70.2, 70.8, 71.35], ghost: 72.0, toot: [78.05, 79.35], wake: 85.45, crow: 86.45 };
export type ShotId = keyof typeof CUTS;
const order = Object.entries(CUTS) as [ShotId, number][];
export function shotAt(t: number): { id: ShotId; from: number; to: number; k: number } {
  let i = 0; while (i + 1 < order.length && t >= order[i + 1][1] - 1e-6) i++;
  const from = order[i][1], to = order[i + 1]?.[1] ?? SECONDS;
  return { id: order[i][0], from, to, k: Math.min(1, Math.max(0, (t - from) / (to - from))) };
}
