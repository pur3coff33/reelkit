// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, kusina: W.kusina[0] - 0.12, sharmaine: W.sharmaine[0] - 0.12, kalsada: W.kalsada[0] - 0.12, handa: W.handa[0] - 0.12, wala: W.wala[0] - 0.12, maong: W.maong[0] - 0.12, sagot: W.sagot[0] - 0.12, pareho: W.sagot[2] - 0.12, multa: W.multa[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { bagsak: W.kusina[1] - 0.05, dilat: W.sharmaine[0] + 0.15, ngalan: W.sharmaine[2] - 0.05, pasok: W.kalsada[1], andar: W.kalsada[2] + 0.1, lunok: W.handa[1] + 0.75, giling: W.handa[1] + 1.35, ubos: W.handa[1] + 1.95, maong: W.maong[1] - 0.1, butas: W.maong[1] + 0.42, balat: W.maong[2], kard: W.maong[3] + 0.45, multo: W.sagot[0] + 0.35, palit: W.sagot[3] - 0.1, tiket: W.multa[2] - 0.05, alis: W.follow[2] + 0.35 };
export { SECONDS };
