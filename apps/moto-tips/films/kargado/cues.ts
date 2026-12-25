// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  fly: 0, congrats: W.hook[1] - 0.12, bisyo: W.hook[2] - 0.1, gym: W.gym[0] - 0.12, butas: W.gym[2] - 0.12, flex: W.gym[4] - 0.12, small: W.math[0] - 0.12, big: W.math[2] - 0.12, higop: W.kain[0] - 0.12, malakas: W.kain[1] - 0.12, kain: W.kain[2] - 0.12,
  apoy: W.init[0] - 0.12, sahod: W.init[2] - 0.12, domino: W.domino[0] - 0.12, wallet: W.wallet[0] - 0.12, bilis: W.preno[0] - 0.12, preno: W.preno[1] - 0.1, traffic: W.taho[0] - 0.12, taho: W.taho[2] - 0.12,
  lto: W.lto[0] - 0.12, impound: W.lto[3] - 0.12, track: W.patas[0] - 0.12, gastos: W.patas[4] - 0.12, sundo: W.jowa[0] - 0.12, teka: W.teka[0] - 0.12,
};
export const AT = {
  bell: W.hook[1] + 0.02, bore: W.gym[1] + 0.2, swap: W.gym[3] + 0.05, lift: W.gym[4] + 0.05, drop59: W.math[3] + 0.45, cc: W.math[4] + 0.1, rice1: W.kain[3] + 0.05, rice2: W.kain[4] + 0.05, fall: W.domino[1] - 0.25, drill: W.wallet[1] + 0.1, hole: W.wallet[2] + 0.0,
  brake: W.preno[1] + 0.2, luck: W.preno[3] + 0.05, honk: W.taho[1] + 0.1, stamp: W.lto[1] + 0.05, tow: W.lto[3] + 0.35, ok: W.patas[1] + 0.05, bill: W.patas[4] + 0.3, stock: W.jowa[1] + 0.05, look: W.teka[1] + 0.2, hopOn: W.teka[1] + 1.55,
};
/** The dominoes: when each part falls. */
export const FALLS = [W.domino[1], W.domino[2], W.domino[3], W.domino[4]].map((t) => t + 0.12);
export { SECONDS };
