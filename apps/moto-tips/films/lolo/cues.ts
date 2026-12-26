// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
const c = (t: number) => t - 0.12;
export const CUTS = {
  hook: 0, sobre: c(W.sobre[0]), pamilya: c(W.pamilya[0]), tingin: c(W.pamilya[3]), abogado: c(W.abogado[0]), gulat: c(W.abogado[3]), sino: c(W.sino[0]), cub: c(W.cub[0]), angkan: c(W.cub[3]), soba: c(W.noodles[0]), kamay: c(W.noodles[2]), paano: c(W.paano[0]), alis: c(W.alis[0]), loob: c(W.alis[2]),
  bata: c(W.bata[0]), ikot: c(W.bata[3]), sagot: c(W.sagot[0]), hindi: c(W.sagot[4]), kambyo: c(W.kambyo[0]), bitaw: c(W.kambyo[2]), apo: c(W.apo[0]), smash: c(W.apo[3]), mana: c(W.mana[0]), libre: c(W.mana[2]), sterling: c(W.sterling[0]), dulo: c(W.follow[0]),
};
export const AT = {
  sobre: W.sobre[1] - 0.05, hati: W.pamilya[3] + 0.75, bukas: W.abogado[0] + 0.35, papel: W.abogado[1] + 0.1, z1: W.abogado[3] + 0.05, z2: W.abogado[3] + 0.55, z3: W.abogado[3] + 1.05, himatay: W.abogado[3] + 1.6, hila: W.cub[0] - 0.05, taon: W.cub[2], dami: W.cub[3] + 0.05,
  tray: W.noodles[3] - 0.15, abot: W.paano[1] + 0.1, bagsak: W.paano[2] + 0.98, tanggal: W.alis[1], hawak: W.bata[2] - 0.2, bilis: W.bata[5] - 0.1, buka: W.bata[6], bilis2: W.sagot[1] - 0.1, buka2: W.sagot[2], kapit: W.sagot[3], piga: W.sagot[5], apak: W.kambyo[1] + 0.1, bitaw: W.kambyo[3],
  wave: W.apo[0] + 0.05, xrm: W.apo[1], smash: W.apo[3] + 0.05, hubad: W.apo[5], pop: W.mana[1], trapik: W.sterling[2] - 0.1, kuha: W.follow[0] + 1.0,
};
export { SECONDS };
