// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, lima: W.lima[0] - 0.12, ulit: W.ulit[0] - 0.12, ayan: W.ayan[0] - 0.12, pagsubok: W.pagsubok[0] - 0.12, mata: W.mata[0] - 0.12, payat: W.payat[0] - 0.12, sagot: W.sagot[0] - 0.12, gawin: W.gawin[0] - 0.12, kotse: W.kotse[0] - 0.12, dulo: W.follow[0] - 0.12 };
/** When the middle of each jeepney passes x = 0 in the count. */
export const DYIP = [1.25, 2.75, 4.95, 6.35];
export const AT = { apat: W.lima[0] + 0.05, motor: W.motor[1] - 0.1, silip: W.motor[1] + 0.55, ilaw: W.ulit[0] + 1.0, lampas: W.payat[4] + 0.75, tingin: W.sagot[1] + 0.1, labas: W.sagot[2] - 0.1, preno: W.sagot[2] + 0.1, wala: W.gawin[1] + 0.1, balik: W.gawin[2] + 0.05, una: W.kotse[1] - 0.75, dalawa: W.kotse[1] + 0.35, baboy: W.follow[2] - 0.3 };
/** The motorcycle in the count goes the other way behind the jeepneys: metres along the road at `t`. */
export const motor = (t: number) => 4.4 + 3 * (t - 3.85);
/** The eye's jumps: when it lands on each of the four things. */
export const TALON = [W.mata[0] + 0.3, W.mata[1] + 0.25, W.mata[1] + 0.75, W.mata[2] + 0.3, W.mata[3] + 0.15, W.mata[3] + 1.1];
export { SECONDS };
