// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, lugaw: W.lugaw[0] - 0.12, upo: W.upo[0] - 0.12, caldo: W.caldo[0] - 0.12, mali: W.mali[0] - 0.12, sagot: W.sagot[0] - 0.12, ulit: W.ulit[0] - 0.12, wala: W.wala[0] - 0.12, scooter: W.scooter[0] - 0.12, dulo: W.follow[0] - 0.12 };
/** `una`, `ulit`, `tatlo`: when a hump passes under the middle of the bike. */
export const HUMPS = [0.5, 1.3, 2.1, 2.9], DAAN = [0.55, 1.65, 2.75, 3.85, 4.95].map((x) => W.sagot[0] + x);
export const AT = { mangkok: W.lugaw[0] + 0.8, takip: W.lugaw[2] + 0.15, una: W.upo[1] + 0.85, saklob: W.upo[1] + 1.55, caldo: W.caldo[1] + 0.1, tayo: W.mali[2] + 0.1, mali: W.mali[3] + 0.05, muelle: W.sagot[1], ulit: W.ulit[2] + 0.95, tuka: W.wala[0] + 0.55, angat: W.scooter[1], bagal: W.scooter[2], alis: W.follow[2] + 0.7 };
export { SECONDS };
