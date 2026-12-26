// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  tagay: 0, bilang: W.bilang[0] - 0.12, tumba: W.tayo[0] - 0.12, utak: W.tayo[2] - 0.12, ping: W.ping[0] - 0.12, track: W.test[0] - 0.12, lakad: W.lakad[0] - 0.12, poste: W.lakad[2] - 0.12, zero: W.zero[0] - 0.12,
  kulong: W.multa[0] - 0.12, sahig: W.multa[2] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  iling: W.hook[1] + 0.1, kotse: W.bilang[1], motor: W.bilang[3], bulong: W.bilang[4], tumba: W.tayo[1] + 0.1, preno: W.ping[2], load: W.ping[3], harang: W.test[2] + 0.4, pasado: W.lakad[1] + 0.55, labs: W.lakad[3] + 0.75, pula: W.lakad[3] + 1.75,
  k05: W.zero[1], k0: W.zero[3], huli: W.zero[5], rehas: W.multa[0] + 0.75, ticket: W.multa[1], tulog: W.multa[3],
};
export { SECONDS };
