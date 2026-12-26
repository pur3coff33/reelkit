// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, wala: W.wala[0] - 0.12, yuko: W.yuko[0] - 0.12, piso: W.piso[0] - 0.12, tirik: W.tirik[0] - 1.45, bigas: W.bigas[0] - 0.12, litro: W.sagot[0] - 0.12, sagot: W.sagot[2] - 0.12, gawin: W.gawin[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { yuko: W.yuko[0] + 0.15, pigil: W.yuko[2] + 0.1, bomba: W.piso[0] + 1.35, lampas: W.piso[2] - 0.15, patay: W.tirik[0] - 0.35, buga: W.tirik[0] + 0.85, silip: W.bigas[2] + 0.1, takal: W.bigas[3] + 0.35, litro: W.sagot[1] + 0.15, animnapu: W.sagot[2] + 0.75, trapik: W.sagot[3] + 0.1, kwarenta: W.sagot[4] + 0.7, tigil: W.gawin[1] + 0.35, bayad: W.gawin[2] + 0.35 };
/** The last bar blinks a little faster than once a second. */
export const kurap = (t: number) => ((t * 1.35) % 1 < 0.55 ? 1 : 0);
export { SECONDS };
