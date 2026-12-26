// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, plano: W.plano[0] - 0.12, cone: W.cone[0] - 0.12, buhat: W.buhat[0] - 0.12, bilang: W.bilang[0] - 0.12, kambing: W.kambing[0] - 0.12, kambal: W.kambing[3] - 0.12, laki: W.sagot[0] - 0.12, poste: W.sagot[2] - 0.12, patong: W.patong[0] - 0.12, ulti: W.ulti[0] - 0.12, gising: W.gising[0] - 0.12, dulo: W.follow[0] - 0.12 };
/** `AWAY`: when each motorcycle in the row disappears. */
export const AT = { klik: W.hook[0] + 0.45, silip: W.plano[1], papel: W.plano[2], tingin: W.cone[1] + 0.5, buhat: W.buhat[0] + 0.1, bilang: W.bilang[0] + 0.5, siyam: W.bilang[1] + 1.0, gabi: W.kambing[2] - 0.75, alis: W.kambing[4] - 0.05, bagsak: W.sagot[0] + 0.35, tayo: W.sagot[1] + 0.15, hila: W.sagot[2] + 0.5, suko: W.sagot[3] + 1.0, tilaok: W.ulti[0] + 0.95, kindat: W.follow[2] + 1.4 };
export const AWAY = Array.from({ length: 8 }, (_, i) => W.bilang[0] + 0.7 + i * 0.52);
export { SECONDS };
