// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, plastik: W.plastik[0] - 0.12, dahan: W.dahan[0] - 0.12, pagong: W.pagong[0] - 0.12, mental: W.mental[0] - 0.12, birit: W.birit[0] - 0.12, luto: W.luto[0] - 0.12, taho: W.taho[0] - 0.12,
  sapatos: W.sapatos[0] - 0.12, itago: W.sapatos[2] - 0.12, itakbo: W.sapatos[3] - 0.12, lakad: W.sapatos[5] - 0.12, loob: W.loob[0] - 0.12, sagot: W.sagot[0] - 0.12, odo: W.sagot[3] - 0.12, libo: W.langis[0] - 0.12, langis: W.langis[1] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  dahan: W.hook[1], birit: W.hook[2], dulas: W.plastik[2], hapon: W.dahan[1] - 0.1, gabi: W.dahan[1] + 0.75, lampas: W.pagong[1] + 1.05, shades: W.mental[1] + 0.1, sagad: W.birit[1], luto: W.luto[0] + 0.25,
  takbo: [W.taho[1] - 0.08, W.taho[4] - 0.08], hinto: [W.taho[2] - 0.05, W.taho[5] - 0.05], taho: [W.taho[3], W.taho[6]], simboryo: W.sapatos[2] + 0.55, dapa: W.sapatos[4] + 0.75, kilala: W.loob[4], tuka: W.sagot[3] + 0.55, libo: W.langis[0] + 1.35, alis: W.langis[1] + 0.2, kinang: W.langis[2],
  balat: W.follow[1] + 0.15, isapa: W.follow[2] + 0.75, himatay: W.follow[3] + 0.9,
};
export { SECONDS };
