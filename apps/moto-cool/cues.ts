// What happens when: read by the picture (Reel.tsx) and the sound (sound.ts). Seconds, on the narrator's words (captions.ts).
import { SECONDS, VOICE_TRACKS } from "./layout.gen";

export { SECONDS };
export const VOICE = VOICE_TRACKS;
export const CUTS = {
  volcano: 0, melt: 3.78, who: 6.78, air: 12.52, fins: 17.4, jam: 23.8, pan: 25.9, mio: 28.6, fan: 31.85, gix: 36.12, oil: 39.8, bros: 45.72, snip: 49.95, loop: 53.8,
  rust: 58.62, boil: 61.55, cap: 65.25, fly: 70.0, best: 72.75, check: 80.85, fry: 83.55, egg: 87.5,
};
/** Moments inside the shots, shared with the sound. */
export const AT = { sag: 4.35, back: 6.12, cards: [9.2, 9.76, 10.4], ghost: 29.6, spin: 32.6, meet: [46.0, 47.2], aerox: 53.1, kettle: 63.0, pecks: [66.0, 66.9, 67.75], pop: 68.68, rise: [74.8, 79.55, 77.4], land: 86.75, stare: 88.95, crow: 90.05 };
export type ShotId = keyof typeof CUTS;
const order = Object.entries(CUTS) as [ShotId, number][];
export function shotAt(t: number): { id: ShotId; from: number; to: number; k: number } {
  let i = 0; while (i + 1 < order.length && t >= order[i + 1][1] - 1e-6) i++;
  const from = order[i][1], to = order[i + 1]?.[1] ?? SECONDS;
  return { id: order[i][0], from, to, k: Math.min(1, Math.max(0, (t - from) / (to - from))) };
}
