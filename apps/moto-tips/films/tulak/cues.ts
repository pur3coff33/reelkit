// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, mali: W.mali[0] - 0.12, pusta: W.pusta[0] - 0.12, hilig: W.hilig[0] - 0.12, tubig: W.tubig[0] - 0.12, manok: W.manok[0] - 0.12, saan: W.saan[0] - 0.12, walis: W.walis[0] - 0.12, gulong: W.gulong[0] - 0.12, sagot: W.sagot[0] - 0.12, alam: W.alam[0] - 0.12, tawag: W.tawag[0] - 0.12, ensayo: W.ensayo[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  tama: W.mali[2], mali: W.mali[3], bitaw: W.pusta[2] - 0.05, bangga: W.hilig[2] + 1.0, tulak: W.manok[2] + 0.1, iwas: W.manok[2] + 1.0, palad: W.walis[5] + 0.05, bagsak: W.walis[5] + 0.75, kanan: W.gulong[1], kaliwa: W.gulong[4] - 0.1,
  itulak: W.sagot[1] + 0.1, tuloy: W.sagot[2], itulak2: W.sagot[3] + 0.1, tuloy2: W.sagot[4], baboy: W.tawag[2] + 0.75, ulit: W.follow[2] + 0.3,
};
export { SECONDS };
