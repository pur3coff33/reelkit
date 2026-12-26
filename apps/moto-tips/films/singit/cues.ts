// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, kasya: W.kasya[0] - 0.12, salamin: W.kasya[2] - 0.12, tingin: W.tingin[0] - 0.12, taguan: W.taguan[0] - 0.12, laro: W.laro[0] - 0.12, liko: W.liko[0] - 0.12, fold: W.fold[0] - 0.12, mukha: W.mukha[0] - 0.12, multo: W.mukha[5] - 0.12, likod: W.likod[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  okM: W.kasya[0] + 0.5, okB: W.kasya[1] + 0.6, wala: W.kasya[3], abot: W.tingin[2] - 0.2, hep: W.tingin[3], busina: W.laro[3] + 0.25, liko: W.liko[0] + 0.3, ipit: W.liko[2] + 1.0,
  alis: W.fold[1] + 0.1, fold: W.fold[2] + 0.05, bukas: W.mukha[0] + 0.55, kaway: W.mukha[1] + 0.2, yuko: W.mukha[3] - 0.15, tingin: W.mukha[4] + 0.1, atras: W.likod[1] - 0.05, layo: W.likod[2] - 0.05, sikip: W.follow[2] - 0.1,
};
export { SECONDS };
